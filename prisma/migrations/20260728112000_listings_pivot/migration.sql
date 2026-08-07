-- Drop the dropshipping domain (Product/Order/SiteSettings) — full pivot to a
-- Nairobi rental listings marketplace, confirmed with the user.
DROP TABLE IF EXISTS "Order";
DROP TABLE IF EXISTS "Product";
DROP TABLE IF EXISTS "SiteSettings";
DROP TYPE IF EXISTS "OrderStatus";
DROP TYPE IF EXISTS "PaymentMethod";
DROP TYPE IF EXISTS "Category";
DROP TYPE IF EXISTS "Subcategory";

-- PaymentStatus already exists (PENDING/PAID/FAILED) and is reused as-is for ViewingBooking.

CREATE TYPE "PropertyType" AS ENUM (
  'BEDSITTER',
  'SINGLE_ROOM',
  'STUDIO',
  'ONE_BEDROOM',
  'TWO_BEDROOM',
  'THREE_BEDROOM',
  'FOUR_PLUS_BEDROOM',
  'BUNGALOW',
  'MAISONETTE',
  'TOWNHOUSE'
);

CREATE TYPE "ListingStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "Listing" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "propertyType" "PropertyType" NOT NULL,
  "bedrooms" INTEGER NOT NULL,
  "bathrooms" INTEGER NOT NULL,
  "rentPerMonth" INTEGER NOT NULL,
  "depositAmount" INTEGER,
  "area" TEXT NOT NULL,
  "address" TEXT,
  "amenities" TEXT[],
  "images" TEXT[],
  "landlordId" TEXT NOT NULL,
  "landlordPhone" TEXT NOT NULL,
  "status" "ListingStatus" NOT NULL DEFAULT 'PENDING',
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "Listing_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Listing_status_idx" ON "Listing"("status");
CREATE INDEX "Listing_area_idx" ON "Listing"("area");

ALTER TABLE "Listing" ADD CONSTRAINT "Listing_landlordId_fkey"
  FOREIGN KEY ("landlordId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ViewingBooking" (
  "id" TEXT NOT NULL,
  "listingId" TEXT NOT NULL,
  "tenantName" TEXT NOT NULL,
  "tenantPhone" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "mpesaCheckoutRequestId" TEXT,
  "mpesaReceiptNumber" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ViewingBooking_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ViewingBooking" ADD CONSTRAINT "ViewingBooking_listingId_fkey"
  FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
