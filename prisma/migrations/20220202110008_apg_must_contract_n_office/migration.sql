/*
  Warnings:

  - A unique constraint covering the columns `[id,contractId,officeId]` on the table `AdvancedPaymentGuarantee` will be added. If there are existing duplicate values, this will fail.
  - Made the column `contractId` on table `AdvancedPaymentGuarantee` required. This step will fail if there are existing NULL values in that column.
  - Made the column `officeId` on table `AdvancedPaymentGuarantee` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" DROP CONSTRAINT "AdvancedPaymentGuarantee_contractId_fkey";

-- DropForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" DROP CONSTRAINT "AdvancedPaymentGuarantee_officeId_fkey";

-- AlterTable
ALTER TABLE "AdvancedPaymentGuarantee" ALTER COLUMN "contractId" SET NOT NULL,
ALTER COLUMN "officeId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "AdvancedPaymentGuarantee_id_contractId_officeId_key" ON "AdvancedPaymentGuarantee"("id", "contractId", "officeId");

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
