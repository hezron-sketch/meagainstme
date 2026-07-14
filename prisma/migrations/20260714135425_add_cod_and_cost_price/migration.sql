-- AlterEnum
ALTER TYPE "PaymentMethod" ADD VALUE 'COD';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "costPrice" INTEGER;
