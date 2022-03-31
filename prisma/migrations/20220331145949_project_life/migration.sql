/*
  Warnings:

  - The `isMulitYearProject` column on the `Contract` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "ProjectLife" AS ENUM ('UNDETERMINED', 'MULTI_YEAR', 'SINGLE_YEAR');

-- AlterTable
ALTER TABLE "Contract" DROP COLUMN "isMulitYearProject",
ADD COLUMN     "isMulitYearProject" "ProjectLife" NOT NULL DEFAULT E'UNDETERMINED';
