import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// Polled by the listing detail page's "waiting for payment" screen — returns
// only the status field, even though the id itself is an unguessable cuid.
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const booking = await prisma.viewingBooking.findUnique({
    where: { id: params.id },
    select: { status: true },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  return NextResponse.json(booking);
}
