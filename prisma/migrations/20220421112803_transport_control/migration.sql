-- CreateEnum
CREATE TYPE "TransportControlType" AS ENUM ('EMAIL', 'SMS', 'ALL');

-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "sendApg" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "sendEot" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "sendInsurance" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "sendPbg" "TransportControlType" NOT NULL DEFAULT E'ALL',
ADD COLUMN     "sendWorkSchedule" "TransportControlType" NOT NULL DEFAULT E'ALL';
