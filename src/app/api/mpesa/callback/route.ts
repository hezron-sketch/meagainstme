import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { FEATURE_DURATION_DAYS } from "@/lib/site-config";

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

  const checkoutRequestId = stkCallback?.CheckoutRequestID;
  if (!checkoutRequestId) return ack;

  const items: CallbackItem[] = stkCallback.CallbackMetadata?.Item ?? [];
  const receipt = items.find((item) => item.Name === "MpesaReceiptNumber")?.Value;
  const paid = stkCallback.ResultCode === 0;

  const booking = await prisma.viewingBooking.findFirst({ where: { mpesaCheckoutRequestId: checkoutRequestId } });
  if (booking) {
    await prisma.viewingBooking.update({
      where: { id: booking.id },
      data: paid
        ? { status: "PAID", mpesaReceiptNumber: receipt ? String(receipt) : null }
        : { status: "FAILED" },
    });
    return ack;
  }

  const featurePayment = await prisma.featurePayment.findFirst({
    where: { mpesaCheckoutRequestId: checkoutRequestId },
  });
  if (featurePayment) {
    await prisma.featurePayment.update({
      where: { id: featurePayment.id },
      data: paid
        ? { status: "PAID", mpesaReceiptNumber: receipt ? String(receipt) : null }
        : { status: "FAILED" },
    });
    if (paid) {
      const featuredUntil = new Date(Date.now() + FEATURE_DURATION_DAYS * 24 * 60 * 60 * 1000);
      await prisma.listing.update({
        where: { id: featurePayment.listingId },
        data: { featuredUntil },
      });
    }
  }

  return ack;
}
