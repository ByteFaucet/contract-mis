/*
  Warnings:

  - You are about to drop the column `isAutomationBlocked` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Office" ADD COLUMN     "isAutomationBlocked" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "isAutomationBlocked";
