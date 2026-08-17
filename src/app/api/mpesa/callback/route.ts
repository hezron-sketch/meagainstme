import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { submitOrderToSupplier } from "@/lib/fulfillment";

interface CallbackItem {
  Name: string;
  Value?: string | number;
}

// Safaricom POSTs here after the customer approves/declines/ignores the STK
// push. It always expects a 200 with this exact ack shape — regardless of
// whether the payment itself succeeded — or it will keep retrying.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const stkCallback = body?.Body?.stkCallback;
  const ack = NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });

  if (!stkCallback?.CheckoutRequestID) return ack;

  const order = await prisma.order.findFirst({
    where: { mpesaCheckoutRequestId: stkCallback.CheckoutRequestID },
  });
  if (!order) return ack;

  if (stkCallback.ResultCode === 0) {
    const items: CallbackItem[] = stkCallback.CallbackMetadata?.Item ?? [];
    const receipt = items.find((item) => item.Name === "MpesaReceiptNumber")?.Value;
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: "PAID", mpesaReceiptNumber: receipt ? String(receipt) : null },
    });
    await submitOrderToSupplier(order.id);
  } else {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
  }

  return ack;
}
