import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { VIEWING_FEE_KES } from "@/lib/site-config";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const listingId = body?.listingId as string | undefined;
  const tenantName = body?.tenantName as string | undefined;
  const tenantPhone = body?.tenantPhone as string | undefined;

  if (!listingId || !tenantName || !tenantPhone) {
    return NextResponse.json(
      { error: "listingId, tenantName, and tenantPhone are required" },
      { status: 400 },
    );
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status !== "APPROVED") {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const booking = await prisma.viewingBooking.create({
    data: { listingId, tenantName, tenantPhone, amount: VIEWING_FEE_KES },
  });

  return NextResponse.json({ booking });
}
