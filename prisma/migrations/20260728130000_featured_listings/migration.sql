ALTER TABLE "Listing" ADD COLUMN "featuredUntil" TIMESTAMP(3);

CREATE TABLE "FeaturePayment" (
  "id" TEXT NOT NULL,
  "listingId" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "mpesaCheckoutRequestId" TEXT,
  "mpesaReceiptNumber" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "FeaturePayment_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "FeaturePayment" ADD CONSTRAINT "FeaturePayment_listingId_fkey"
  FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
