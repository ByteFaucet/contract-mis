-- DropForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" DROP CONSTRAINT "AdvancedPaymentGuarantee_contractId_fkey";

-- DropForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" DROP CONSTRAINT "AdvancedPaymentGuarantee_officeId_fkey";

-- DropForeignKey
ALTER TABLE "Contract" DROP CONSTRAINT "Contract_officeId_fkey";

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE;
