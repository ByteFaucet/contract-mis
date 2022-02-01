/*
  Warnings:

  - Added the required column `insuranceCompanyEmail` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `projectLocation` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `projectName` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `workFineAmount` to the `Contract` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "insuranceCompanyEmail" TEXT NOT NULL,
ADD COLUMN     "projectLocation" TEXT NOT NULL,
ADD COLUMN     "projectName" TEXT NOT NULL,
ADD COLUMN     "workFineAmount" DOUBLE PRECISION NOT NULL;
