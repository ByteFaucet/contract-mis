-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "finalDeliveryApgThreshold" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "finalDeliveryEotThreshold" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "finalDeliveryInsuranceThreshold" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "finalDeliveryPbgThreshold" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "finalDeliveryWorkScheduleThreshold" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "reminderApgThreshold" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "reminderEotThreshold" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "reminderInsuraceThreshold" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "reminderPbgThreshold" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "reminderWorkScheduleThreshold" INTEGER NOT NULL DEFAULT 15;
