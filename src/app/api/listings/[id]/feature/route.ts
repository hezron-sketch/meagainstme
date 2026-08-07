import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { FEATURE_FEE_KES } from "@/lib/site-config";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const listing = await prisma.listing.findUnique({ where: { id: params.id } });
  if (!listing || listing.landlordId !== session.user.id) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  if (listing.status !== "APPROVED") {
    return NextResponse.json({ error: "Only approved listings can be featured" }, { status: 400 });
  }
  if (listing.featuredUntil && listing.featuredUntil > new Date()) {
    return NextResponse.json({ error: "Listing is already featured" }, { status: 400 });
  }

  const payment = await prisma.featurePayment.create({
    data: { listingId: listing.id, amount: FEATURE_FEE_KES },
  });

  return NextResponse.json({ payment });
}
