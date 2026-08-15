import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { initiateStkPush } from "@/lib/mpesa";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const orderId = body?.orderId as string | undefined;

  if (!orderId) {
    return NextResponse.json({ error: "orderId is required" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  if (order.paymentStatus === "PAID") {
    return NextResponse.json({ error: "Order is already paid" }, { status: 400 });
  }

  try {
    const { checkoutRequestId } = await initiateStkPush({
      phone: order.customerPhone,
      amount: order.total,
      accountReference: order.id,
      transactionDesc: "Lolim order",
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { mpesaCheckoutRequestId: checkoutRequestId, paymentStatus: "PENDING" },
    });

    return NextResponse.json({ checkoutRequestId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to start M-Pesa payment" },
      { status: 502 },
    );
  }
}
