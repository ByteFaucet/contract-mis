-- CreateEnum
CREATE TYPE "AssociatedPaymentsType" AS ENUM ('CONTRACT', 'ADVANCED_PAYMENT_GUARANTEE');

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "bidAmount" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "AssociatedPayments" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "type" "AssociatedPaymentsType" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "officeId" TEXT NOT NULL,
    "apgId" TEXT,
    "contractId" TEXT,

    CONSTRAINT "AssociatedPayments_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AssociatedPayments" ADD CONSTRAINT "AssociatedPayments_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssociatedPayments" ADD CONSTRAINT "AssociatedPayments_apgId_fkey" FOREIGN KEY ("apgId") REFERENCES "AdvancedPaymentGuarantee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssociatedPayments" ADD CONSTRAINT "AssociatedPayments_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;
