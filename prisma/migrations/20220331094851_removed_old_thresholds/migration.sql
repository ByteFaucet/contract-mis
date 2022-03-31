/*
  Warnings:

  - You are about to drop the column `bankThreshold` on the `Settings` table. All the data in the column will be lost.
  - You are about to drop the column `contractorThreshold` on the `Settings` table. All the data in the column will be lost.
  - You are about to drop the column `insuranceThreshold` on the `Settings` table. All the data in the column will be lost.
  - You are about to drop the column `workScheduleThreshold` on the `Settings` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Settings" DROP COLUMN "bankThreshold",
DROP COLUMN "contractorThreshold",
DROP COLUMN "insuranceThreshold",
DROP COLUMN "workScheduleThreshold";
