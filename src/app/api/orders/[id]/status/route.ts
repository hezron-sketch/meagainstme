import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// Polled by the checkout "waiting for payment" screen — deliberately returns
// only the status fields, not the full order (name/email/address), even
// though the id itself is an unguessable cuid.
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    select: { paymentStatus: true, status: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json(order);
}
