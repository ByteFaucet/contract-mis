import { Office, Prisma, Settings } from '@prisma/client';
import { add, sub } from 'date-fns';
import { db } from './db';

export const CORN_ID = 'contract-mis-cron';

async function withServerEvent() {
  let { id } = await db.serverEvents.create({
    data: {},
  });

  async function serverEventsUpdater(data: Prisma.ServerEventsUpdateInput) {
    return await db.serverEvents.update({
      where: {
        id,
      },
      data,
    });
  }

  return {
    setOfficeEvents: async (total: number) => {
      serverEventsUpdater({
        totalOfficeEvents: total,
      });
    },
    setContractEvents: async (total: number) => {
      serverEventsUpdater({
        totalContractEvents: total,
      });
    },
    setSuccessEvents: async (total: number) => {
      serverEventsUpdater({
        totalSuccessEvents: total,
      });
    },
    setFailedEvents: async (total: number) => {
      serverEventsUpdater({
        totalFailedEvents: total,
      });
    },
    setPendingEvents: async (total: number) => {
      serverEventsUpdater({
        totalPendingEvents: total,
      });
    },
    setSMSEvents: async (total: number) => {
      serverEventsUpdater({
        totalSMSEvents: total,
      });
    },
    setEmailEvents: async (total: number) => {
      serverEventsUpdater({
        totalEmailEvents: total,
      });
    },

    fetch: async () => {
      return await db.serverEvents.findUnique({
        where: { id },
      });
    },

    clean: async () => {
      return await db.serverEvents.delete({
        where: { id },
      });
    },
  };
}

async function fetchContractsWithThresholds(
  office: Office,
  settings: Settings
) {
  const findContracts = async (where: Prisma.ContractWhereInput = {}) => {
    return await db.contract.findMany({
      where: {
        isContractClosed: false,
        officeId: office.id,
        ...where,
      },
    });
  };

  // new Date() + thresold =>  Date: x
  // completionDate => Date: y

  // new Date() - completionDate() == threshold
  // new Date() - 1, new Date()

  const thresholds = {
    eot: settings.contractorThreshold,
    pbg: settings.contractorThreshold,
    insurance: settings.insuranceThreshold,
    workSchedule: settings.workScheduleThreshold,
    pbgBank: settings.bankThreshold,
    workScheduleBank: settings.bankThreshold,
  };

  let [
    eotContractsForContractor,
    pbgContractsForContractor,
    insuraceContractsForContractor,
    workScheduleContractsForContractor,
    pbgContractsForBank,
    workScheduleContractsForBank,
  ] = await Promise.all([
    findContracts({
      intendedCompletionDate: {
        equals: add(new Date(), { days: thresholds.eot }),
        gte: sub(new Date(), { days: 1 }),
      },
    }),
    findContracts({
      pbgCompletionDate: {
        equals: add(new Date(), { days: thresholds.pbg }),
        gte: sub(new Date(), { days: 1 }),
      },
    }),
    findContracts({
      insuranceCompletionDate: {
        equals: add(new Date(), { days: thresholds.insurance }),
        gte: sub(new Date(), { days: 1 }),
      },
    }),
    findContracts({
      workScheduleEnd: {
        equals: add(new Date(), { days: thresholds.workSchedule }),
        gte: sub(new Date(), { days: 1 }),
      },
    }),
    findContracts({
      pbgCompletionDate: {
        equals: add(new Date(), { days: thresholds.pbgBank }),
        gte: sub(new Date(), { days: 1 }),
      },
    }),
    findContracts({
      workScheduleEnd: {
        equals: add(new Date(), { days: thresholds.workScheduleBank }),
        gte: sub(new Date(), { days: 1 }),
      },
    }),
  ]);

  console.log({
    thresholds,
    eotContractsForContractor,
    pbgContractsForContractor,
    insuraceContractsForContractor,
    workScheduleContractsForContractor,
    pbgContractsForBank,
    workScheduleContractsForBank,
  });

  return {
    eotContractsForContractor,
    pbgContractsForContractor,
    insuraceContractsForContractor,
    workScheduleContractsForContractor,
    pbgContractsForBank,
    workScheduleContractsForBank,
  };
}

async function automaticNofiticationSystem() {
  // create an entry on the event to
  let serverEvent = await withServerEvent();

  let allOfficeWithSettings = await db.office.findMany({
    where: {
      isAutomationBlocked: false,
    },
    include: {
      settings: true,
    },
  });

  await serverEvent.setOfficeEvents(allOfficeWithSettings.length);

  let eotBucket = [];
  let insuranceBucket = [];
  let pbgBucket = [];
  let workScheduleBucket = [];

  // bank buckets
  let pbgBankBucket = [];
  let workScheduleBankBucket = [];

  // chunk the office
  for (let office of allOfficeWithSettings) {
    let {
      eotContractsForContractor,
      insuraceContractsForContractor,
      pbgContractsForContractor,
      workScheduleContractsForContractor,
      pbgContractsForBank,
      workScheduleContractsForBank,
    } = await fetchContractsWithThresholds(office, office.settings);

    eotBucket.push(...eotContractsForContractor);
    insuranceBucket.push(...insuraceContractsForContractor);
    pbgBucket.push(...pbgContractsForContractor);
    workScheduleBucket.push(...workScheduleContractsForContractor);
    pbgBankBucket.push(...pbgContractsForBank);
    workScheduleBankBucket.push(...workScheduleContractsForBank);
  }

  await serverEvent.setContractEvents(
    [
      eotBucket,
      insuranceBucket,
      pbgBucket,
      workScheduleBucket,
      pbgBankBucket,
      workScheduleBankBucket,
    ].reduce((acc, total) => acc + total.length, 0)
  );
}

async function startScheduler() {
  console.log(`[Starting Scheduler for ${new Date()}]`);
  await automaticNofiticationSystem();
  console.log(`[Ending Scheduler for ${new Date()}]`);
}

if (process.env.MOCK === 'enabled') startScheduler();

export { startScheduler };
