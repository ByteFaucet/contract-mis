/*
  Warnings:

  - You are about to drop the column `isMulitYearProject` on the `Contract` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Contract" DROP COLUMN "isMulitYearProject",
ADD COLUMN     "projectLife" "ProjectLife" NOT NULL DEFAULT E'UNDETERMINED';
