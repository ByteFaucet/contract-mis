/*
  Warnings:

  - A unique constraint covering the columns `[id,officeId]` on the table `AssociatedPayments` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "AssociatedPayments_id_officeId_key" ON "AssociatedPayments"("id", "officeId");
