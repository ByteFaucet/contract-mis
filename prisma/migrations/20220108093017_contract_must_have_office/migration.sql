/*
  Warnings:

  - A unique constraint covering the columns `[id,officeId]` on the table `Contract` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Contract_id_officeId_key" ON "Contract"("id", "officeId");
