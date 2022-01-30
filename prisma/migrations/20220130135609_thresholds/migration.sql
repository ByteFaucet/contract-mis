-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "bankThreshold" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "contractorThreshold" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "insuranceThreshold" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "workScheduleThreshold" INTEGER NOT NULL DEFAULT 5;
