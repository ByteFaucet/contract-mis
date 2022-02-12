-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('MANUAL', 'AUTOMATIC');

-- CreateEnum
CREATE TYPE "TemplateType" AS ENUM ('SMS', 'EMAIL');

-- CreateEnum
CREATE TYPE "BusinessFlow" AS ENUM ('INSURANCE', 'END_OF_TIME', 'WORK_SCHEDULE', 'ADVANCED_PAYMENT_GUARANTEE', 'PERFORMANCE_BANK_GUARANTEE');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('PENDING', 'DELIVERED', 'FAILED');

-- CreateEnum
CREATE TYPE "ContractCategory" AS ENUM ('ROAD', 'BRIDGE', 'BUILDING');

-- CreateTable
CREATE TABLE "Office" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "officePaSha" TEXT NOT NULL,
    "keyPersonEmails" TEXT,
    "officeHead" TEXT NOT NULL,
    "postOfficeHead" TEXT NOT NULL,
    "bankAccountNumber" TEXT NOT NULL,
    "officeHeadSign" TEXT,
    "officeStamp" TEXT,
    "province" TEXT,
    "district" TEXT NOT NULL,
    "municipality" TEXT NOT NULL,
    "ward" TEXT NOT NULL,
    "remainingSMS" INTEGER NOT NULL DEFAULT 1000,
    "remainingEmail" INTEGER NOT NULL DEFAULT 1000,
    "isAutomationBlocked" BOOLEAN NOT NULL DEFAULT true,
    "settingsId" TEXT NOT NULL,

    CONSTRAINT "Office_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastLoginDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "password" TEXT NOT NULL,
    "isBlocked" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFirstPasswordSet" BOOLEAN NOT NULL DEFAULT false,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "phoneNumber" TEXT,
    "role" "UserRole" NOT NULL DEFAULT E'ADMIN',
    "officeId" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contract" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isContractClosed" BOOLEAN NOT NULL DEFAULT false,
    "contractNo" TEXT NOT NULL,
    "intendedCompletionDate" TIMESTAMP(3) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "projectName" TEXT NOT NULL,
    "projectLocation" TEXT NOT NULL,
    "contractorName" TEXT NOT NULL,
    "contractorAddress" TEXT NOT NULL,
    "contractorPhone" TEXT NOT NULL,
    "contractorEmail" TEXT NOT NULL,
    "pbgNo" TEXT NOT NULL,
    "pbgDescription" TEXT,
    "pbgAmount" DOUBLE PRECISION NOT NULL,
    "pbgCompletionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pbgIssuedDate" TIMESTAMP(3) NOT NULL,
    "pbgBankName" TEXT NOT NULL,
    "pbgBankEmail" TEXT NOT NULL,
    "insuranceNo" TEXT NOT NULL,
    "insuranceCompanyName" TEXT NOT NULL,
    "insuranceCompanyEmail" TEXT NOT NULL,
    "insuranceAmount" DOUBLE PRECISION NOT NULL,
    "insuranceIssuedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "insuranceCompletionDate" TIMESTAMP(3) NOT NULL,
    "insuranceDescription" TEXT,
    "workScheduleStart" TIMESTAMP(3) NOT NULL,
    "workScheduleEnd" TIMESTAMP(3) NOT NULL,
    "workFineAmount" DOUBLE PRECISION NOT NULL,
    "workScheduleBankName" TEXT NOT NULL,
    "workScheduleBankEmail" TEXT NOT NULL,
    "officeId" TEXT,
    "userId" TEXT,

    CONSTRAINT "Contract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdvancedPaymentGuarantee" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "no" TEXT NOT NULL,
    "description" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "completionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "issuedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bankName" TEXT NOT NULL,
    "bankEmail" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "officeId" TEXT NOT NULL,

    CONSTRAINT "AdvancedPaymentGuarantee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "bankThreshold" INTEGER NOT NULL DEFAULT 1,
    "insuranceThreshold" INTEGER NOT NULL DEFAULT 1,
    "contractorThreshold" INTEGER NOT NULL DEFAULT 15,
    "workScheduleThreshold" INTEGER NOT NULL DEFAULT 5,
    "officeId" TEXT,

    CONSTRAINT "Settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Templates" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "content" TEXT NOT NULL,

    CONSTRAINT "Templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Events" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "to" TEXT NOT NULL,
    "templateType" "TemplateType" NOT NULL,
    "sentTemplate" TEXT NOT NULL,
    "flow" "BusinessFlow" NOT NULL,
    "type" "EventType" NOT NULL DEFAULT E'AUTOMATIC',
    "status" "EventStatus" NOT NULL DEFAULT E'PENDING',
    "officeId" TEXT NOT NULL,

    CONSTRAINT "Events_pkey" PRIMARY KEY ("id")
);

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

-- CreateIndex
CREATE UNIQUE INDEX "Office_settingsId_key" ON "Office"("settingsId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Contract_id_officeId_key" ON "Contract"("id", "officeId");

-- CreateIndex
CREATE UNIQUE INDEX "AdvancedPaymentGuarantee_id_contractId_officeId_key" ON "AdvancedPaymentGuarantee"("id", "contractId", "officeId");

-- CreateIndex
CREATE UNIQUE INDEX "Settings_officeId_key" ON "Settings"("officeId");

-- AddForeignKey
ALTER TABLE "Office" ADD CONSTRAINT "Office_settingsId_fkey" FOREIGN KEY ("settingsId") REFERENCES "Settings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvancedPaymentGuarantee" ADD CONSTRAINT "AdvancedPaymentGuarantee_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Events" ADD CONSTRAINT "Events_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
