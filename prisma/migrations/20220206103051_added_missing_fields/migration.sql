/*
  Warnings:

  - The values [SCHEDULED] on the enum `EventStatus` will be removed. If these variants are still used in the database, this will fail.
  - The `type` column on the `Events` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `type` on the `Templates` table. All the data in the column will be lost.
  - Added the required column `insuranceNo` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `flow` to the `Events` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sentTemplate` to the `Events` table without a default value. This is not possible if the table is not empty.
  - Added the required column `templateType` to the `Events` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bankAccountNumber` to the `Office` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('MANUAL', 'AUTOMATIC');

-- CreateEnum
CREATE TYPE "BusinessFlow" AS ENUM ('INSURANCE', 'END_OF_TIME', 'WORK_SCHEDULE', 'ADVANCED_PAYMENT_GUARANTEE', 'PERFORMANCE_BANK_GUARANTEE');

-- AlterEnum
BEGIN;
CREATE TYPE "EventStatus_new" AS ENUM ('PENDING', 'DELIVERED');
ALTER TABLE "Events" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Events" ALTER COLUMN "status" TYPE "EventStatus_new" USING ("status"::text::"EventStatus_new");
ALTER TYPE "EventStatus" RENAME TO "EventStatus_old";
ALTER TYPE "EventStatus_new" RENAME TO "EventStatus";
DROP TYPE "EventStatus_old";
ALTER TABLE "Events" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "insuranceNo" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Events" ADD COLUMN     "flow" "BusinessFlow" NOT NULL,
ADD COLUMN     "sentTemplate" TEXT NOT NULL,
ADD COLUMN     "templateType" "TemplateType" NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" "EventType" NOT NULL DEFAULT E'AUTOMATIC';

-- AlterTable
ALTER TABLE "Office" ADD COLUMN     "bankAccountNumber" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Templates" DROP COLUMN "type";
