/*
 Warnings:
 
 - The values [EMAIL,SMS,ALL] on the enum `TransportControlType` will be removed. If these variants are still used in the database, this will fail.
 - Changed the column `transportApg` on the `Settings` table from a scalar field to a list field. If there are non-null values in that column, this step will fail.
 - Changed the column `transportEot` on the `Settings` table from a scalar field to a list field. If there are non-null values in that column, this step will fail.
 - Changed the column `transportInsurance` on the `Settings` table from a scalar field to a list field. If there are non-null values in that column, this step will fail.
 - Changed the column `transportPbg` on the `Settings` table from a scalar field to a list field. If there are non-null values in that column, this step will fail.
 - Changed the column `transportWorkSchedule` on the `Settings` table from a scalar field to a list field. If there are non-null values in that column, this step will fail.
 
 */
-- cleaning out the old value columns forcefully
ALTER TABLE
  "Settings" DROP COLUMN "transportApg",
  DROP COLUMN "transportEot",
  DROP COLUMN "transportInsurance",
  DROP COLUMN "transportPbg",
  DROP COLUMN "transportWorkSchedule";

-- Creating the new enums
BEGIN;

CREATE TYPE "TransportControlType_new" AS ENUM (
  'EMAIL_REMINDER',
  'SMS_REMINDER',
  'EMAIL_FINAL',
  'SMS_FINAL'
);

ALTER TYPE "TransportControlType" RENAME TO "TransportControlType_old";

ALTER TYPE "TransportControlType_new" RENAME TO "TransportControlType";

DROP TYPE "TransportControlType_old";

COMMIT;

-- Creating the settings
ALTER TABLE
  "Settings"
ADD
  COLUMN "transportApg" "TransportControlType" [],
ADD
  COLUMN "transportEot" "TransportControlType" [],
ADD
  COLUMN "transportInsurance" "TransportControlType" [],
ADD
  COLUMN "transportPbg" "TransportControlType" [],
ADD
  COLUMN "transportWorkSchedule" "TransportControlType" [];