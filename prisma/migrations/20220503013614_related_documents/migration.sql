-- CreateEnum
CREATE TYPE "RelatedDocumentType" AS ENUM ('PBG_DOC', 'APG_DOC', 'WORK_SCHEDULE_DOC');

-- CreateTable
CREATE TABLE "RelatedDocument" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "type" "RelatedDocumentType" NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "officeId" TEXT NOT NULL,
    "apgId" TEXT,
    "contractId" TEXT,

    CONSTRAINT "RelatedDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RelatedDocument_id_officeId_key" ON "RelatedDocument"("id", "officeId");

-- AddForeignKey
ALTER TABLE "RelatedDocument" ADD CONSTRAINT "RelatedDocument_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelatedDocument" ADD CONSTRAINT "RelatedDocument_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelatedDocument" ADD CONSTRAINT "RelatedDocument_apgId_fkey" FOREIGN KEY ("apgId") REFERENCES "AdvancedPaymentGuarantee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
