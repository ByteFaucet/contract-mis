/*
  Warnings:

  - You are about to drop the column `emailSchedule` on the `Settings` table. All the data in the column will be lost.
  - You are about to drop the column `emailThreshold` on the `Settings` table. All the data in the column will be lost.
  - You are about to drop the column `smsSchedule` on the `Settings` table. All the data in the column will be lost.
  - You are about to drop the column `smsThreshold` on the `Settings` table. All the data in the column will be lost.
  - Added the required column `officeHead` to the `Office` table without a default value. This is not possible if the table is not empty.
  - Added the required column `officeHeadSign` to the `Office` table without a default value. This is not possible if the table is not empty.
  - Added the required column `officePaSha` to the `Office` table without a default value. This is not possible if the table is not empty.
  - Added the required column `officeStamp` to the `Office` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phoneNumber` to the `Office` table without a default value. This is not possible if the table is not empty.
  - Added the required column `postOfficeHead` to the `Office` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Office" ADD COLUMN     "keyPersonEmails" TEXT,
ADD COLUMN     "officeHead" TEXT NOT NULL,
ADD COLUMN     "officeHeadSign" TEXT NOT NULL,
ADD COLUMN     "officePaSha" TEXT NOT NULL,
ADD COLUMN     "officeStamp" TEXT NOT NULL,
ADD COLUMN     "phoneNumber" TEXT NOT NULL,
ADD COLUMN     "postOfficeHead" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Settings" DROP COLUMN "emailSchedule",
DROP COLUMN "emailThreshold",
DROP COLUMN "smsSchedule",
DROP COLUMN "smsThreshold";
