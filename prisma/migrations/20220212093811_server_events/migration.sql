/*
  Warnings:

  - Added the required column `officeId` to the `Events` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Events" ADD COLUMN     "officeId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "ServerEvents" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "totalOfficeEvents" INTEGER NOT NULL DEFAULT 0,
    "totalContractEvents" INTEGER NOT NULL DEFAULT 0,
    "totalSMSEvents" INTEGER NOT NULL DEFAULT 0,
    "totalEmailEvents" INTEGER NOT NULL DEFAULT 0,
    "totalSuccessEvents" INTEGER NOT NULL DEFAULT 0,
    "totalPendingEvents" INTEGER NOT NULL DEFAULT 0,
    "totalFailedEvents" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ServerEvents_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Events" ADD CONSTRAINT "Events_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
