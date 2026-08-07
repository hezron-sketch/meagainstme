import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// Polled by the "feature this listing" button's waiting-for-payment state.
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const payment = await prisma.featurePayment.findUnique({
    where: { id: params.id },
    select: { status: true },
  });

  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  return NextResponse.json(payment);
}
