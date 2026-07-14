-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('MPESA', 'CARD');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED');

-- AlterTable: add customerPhone nullable first so existing rows don't break, backfill, then enforce NOT NULL
ALTER TABLE "Order" ADD COLUMN "customerPhone" TEXT;
UPDATE "Order" SET "customerPhone" = 'unknown' WHERE "customerPhone" IS NULL;
ALTER TABLE "Order" ALTER COLUMN "customerPhone" SET NOT NULL;

ALTER TABLE "Order" ADD COLUMN "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'MPESA';
ALTER TABLE "Order" ADD COLUMN "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "Order" ADD COLUMN "mpesaCheckoutRequestId" TEXT;
ALTER TABLE "Order" ADD COLUMN "mpesaReceiptNumber" TEXT;
