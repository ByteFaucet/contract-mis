/*
  Warnings:

  - You are about to drop the column `insuranceAmount` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `insuranceCompanyEmail` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `insuranceCompanyName` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `insuranceCompletionDate` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `insuranceDescription` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `insuranceIssuedDate` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `insuranceNo` on the `Contract` table. All the data in the column will be lost.
  - Added the required column `contractInsuranceAmount` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contractInsuranceCompanyEmail` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contractInsuranceCompanyName` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contractInsuranceCompletionDate` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contractInsuranceNo` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `laborInsuranceAmount` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `laborInsuranceCompanyEmail` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `laborInsuranceCompanyName` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `laborInsuranceCompletionDate` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `laborInsuranceNo` to the `Contract` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" DROP COLUMN "insuranceAmount",
DROP COLUMN "insuranceCompanyEmail",
DROP COLUMN "insuranceCompanyName",
DROP COLUMN "insuranceCompletionDate",
DROP COLUMN "insuranceDescription",
DROP COLUMN "insuranceIssuedDate",
DROP COLUMN "insuranceNo",
ADD COLUMN     "contractInsuranceAmount" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "contractInsuranceCompanyEmail" TEXT NOT NULL,
ADD COLUMN     "contractInsuranceCompanyName" TEXT NOT NULL,
ADD COLUMN     "contractInsuranceCompletionDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "contractInsuranceDescription" TEXT,
ADD COLUMN     "contractInsuranceIssuedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "contractInsuranceNo" TEXT NOT NULL,
ADD COLUMN     "laborInsuranceAmount" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "laborInsuranceCompanyEmail" TEXT NOT NULL,
ADD COLUMN     "laborInsuranceCompanyName" TEXT NOT NULL,
ADD COLUMN     "laborInsuranceCompletionDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "laborInsuranceDescription" TEXT,
ADD COLUMN     "laborInsuranceIssuedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "laborInsuranceNo" TEXT NOT NULL;
