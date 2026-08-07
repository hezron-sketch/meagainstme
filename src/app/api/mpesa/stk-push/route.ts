import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { initiateStkPush } from "@/lib/mpesa";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const bookingId = body?.bookingId as string | undefined;
  const featurePaymentId = body?.featurePaymentId as string | undefined;

  if (bookingId) return handleBooking(bookingId);
  if (featurePaymentId) return handleFeaturePayment(featurePaymentId);
  return NextResponse.json({ error: "bookingId or featurePaymentId is required" }, { status: 400 });
}

async function handleBooking(bookingId: string) {
  const booking = await prisma.viewingBooking.findUnique({ where: { id: bookingId } });
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (booking.status === "PAID") {
    return NextResponse.json({ error: "Booking is already paid" }, { status: 400 });
  }

  try {
    const { checkoutRequestId } = await initiateStkPush({
      phone: booking.tenantPhone,
      amount: booking.amount,
      accountReference: booking.id,
      transactionDesc: "Viewing fee",
    });

    await prisma.viewingBooking.update({
      where: { id: booking.id },
      data: { mpesaCheckoutRequestId: checkoutRequestId, status: "PENDING" },
    });

    return NextResponse.json({ checkoutRequestId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to start M-Pesa payment" },
      { status: 502 },
    );
  }
}

async function handleFeaturePayment(featurePaymentId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const payment = await prisma.featurePayment.findUnique({
    where: { id: featurePaymentId },
    include: { listing: true },
  });
  if (!payment || payment.listing.landlordId !== session.user.id) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  if (payment.status === "PAID") {
    return NextResponse.json({ error: "Already paid" }, { status: 400 });
  }

  try {
    const { checkoutRequestId } = await initiateStkPush({
      phone: payment.listing.landlordPhone,
      amount: payment.amount,
      accountReference: payment.id,
      transactionDesc: "Feature listing",
    });

    await prisma.featurePayment.update({
      where: { id: payment.id },
      data: { mpesaCheckoutRequestId: checkoutRequestId, status: "PENDING" },
    });

    return NextResponse.json({ checkoutRequestId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to start M-Pesa payment" },
      { status: 502 },
    );
  }
}
