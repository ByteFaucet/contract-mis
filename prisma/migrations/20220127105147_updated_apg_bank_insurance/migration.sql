/*
  Warnings:

  - You are about to drop the column `abgAmount` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `abgCompletionDate` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `abgDescription` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `abgIssuedDate` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `abgNo` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `bankAccountName` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `bankAccountNumber` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `bankBranch` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `bankEmail` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `bankName` on the `Contract` table. All the data in the column will be lost.
  - Added the required column `insuranceAmount` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `insuranceCompanyName` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `insuranceCompletionDate` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pbgBankEmail` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pbgBankName` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `workScheduleBankEmail` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `workScheduleBankName` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `workScheduleEnd` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `workScheduleStart` to the `Contract` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" DROP COLUMN "abgAmount",
DROP COLUMN "abgCompletionDate",
DROP COLUMN "abgDescription",
DROP COLUMN "abgIssuedDate",
DROP COLUMN "abgNo",
DROP COLUMN "bankAccountName",
DROP COLUMN "bankAccountNumber",
DROP COLUMN "bankBranch",
DROP COLUMN "bankEmail",
DROP COLUMN "bankName",
ADD COLUMN     "insuranceAmount" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "insuranceCompanyName" TEXT NOT NULL,
ADD COLUMN     "insuranceCompletionDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "insuranceDescription" TEXT,
ADD COLUMN     "insuranceIssuedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "pbgBankEmail" TEXT NOT NULL,
ADD COLUMN     "pbgBankName" TEXT NOT NULL,
ADD COLUMN     "workScheduleBankEmail" TEXT NOT NULL,
ADD COLUMN     "workScheduleBankName" TEXT NOT NULL,
ADD COLUMN     "workScheduleEnd" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "workScheduleStart" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "pbgDescription" DROP NOT NULL;

-- CreateTable
CREATE TABLE "AdvancedPaymentGuarantee" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "no" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "completionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "issuedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bankName" TEXT NOT NULL,
    "bankEmail" TEXT NOT NULL,
    "contractId" TEXT,
    "officeId" TEXT,

    CONSTRAINT "AdvancedPaymentGuarantee_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE SET NULL ON UPDATE CASCADE;
