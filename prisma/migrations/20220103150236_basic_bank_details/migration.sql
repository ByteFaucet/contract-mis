/*
  Warnings:

  - Added the required column `bankAccountName` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bankAccountNumber` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bankBranch` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bankEmail` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bankName` to the `Contract` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "bankAccountName" TEXT NOT NULL,
ADD COLUMN     "bankAccountNumber" TEXT NOT NULL,
ADD COLUMN     "bankBranch" TEXT NOT NULL,
ADD COLUMN     "bankEmail" TEXT NOT NULL,
ADD COLUMN     "bankName" TEXT NOT NULL;
