/*
  Warnings:

  - The `sendApg` column on the `Settings` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `sendEot` column on the `Settings` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `sendInsurance` column on the `Settings` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `sendPbg` column on the `Settings` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `sendWorkSchedule` column on the `Settings` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "FlowControlType" AS ENUM ('FINAL', 'REMINDER', 'ALL', 'OFF');

-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "transportApg" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "transportEot" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "transportInsurance" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "transportPbg" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "transportWorkSchedule" "TransportControlType" NOT NULL DEFAULT E'ALL',
DROP COLUMN "sendApg",
ADD COLUMN     "sendApg" "FlowControlType" NOT NULL DEFAULT E'ALL',
DROP COLUMN "sendEot",
ADD COLUMN     "sendEot" "FlowControlType" NOT NULL DEFAULT E'ALL',
DROP COLUMN "sendInsurance",
ADD COLUMN     "sendInsurance" "FlowControlType" NOT NULL DEFAULT E'ALL',
DROP COLUMN "sendPbg",
ADD COLUMN     "sendPbg" "FlowControlType" NOT NULL DEFAULT E'ALL',
DROP COLUMN "sendWorkSchedule",
ADD COLUMN     "sendWorkSchedule" "FlowControlType" NOT NULL DEFAULT E'ALL';
