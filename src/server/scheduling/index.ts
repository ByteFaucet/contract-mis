import { Contract, Office, Prisma, Settings } from '@prisma/client';
import { addDays, subDays } from 'date-fns';
import { db } from '~/server/db/index.server';
import { chunk } from 'lodash';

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

function compareToToday(endDate: Date): boolean {
  let today = new Date();

  let isYearSame = today.getFullYear() === endDate.getFullYear();
  let isMonthSame = today.getMonth() === endDate.getMonth();
  let isDaySame = today.getDate() === endDate.getDate();

  return isYearSame && isMonthSame && isDaySame;
}

async function fetchContractsWithThresholds(
  office: Office,
  settings: Settings
) {
  const findContracts = async (
    where: Prisma.ContractWhereInput = {},
    filter: (contarct: Contract) => boolean = () => true
  ) => {
    // auto filtering in the js land because
    // cannot figure out a way to do it in postgresql
    let contracts = await db.contract.findMany({
      where: {
        isContractClosed: false,
        officeId: office.id,
        ...where,
      },
    });

    return contracts.filter(filter);
  };

  const thresholds = {
    eot: settings.contractorThreshold + 1,
    pbg: settings.contractorThreshold + 1,
    insurance: settings.insuranceThreshold + 1,
    workSchedule: settings.workScheduleThreshold + 1,
  };

  let [
    eotContractsForContractor,
    pbgContractsForContractor,
    insuraceContractsForContractor,
    workScheduleContractsForContractor,
  ] = await Promise.all([
    findContracts(
      {
        intendedCompletionDate: {
          lte: addDays(new Date(), thresholds.eot),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        return compareToToday(
          subDays(contract.intendedCompletionDate, thresholds.eot)
        );
      }
    ),
    findContracts(
      {
        pbgCompletionDate: {
          lte: addDays(new Date(), thresholds.pbg),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        return compareToToday(
          subDays(contract.pbgCompletionDate, thresholds.pbg)
        );
      }
    ),
    findContracts(
      {
        contractInsuranceCompletionDate: {
          lte: addDays(new Date(), thresholds.insurance),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        return compareToToday(
          subDays(
            contract.contractInsuranceCompletionDate,
            thresholds.insurance
          )
        );
      }
    ),
    findContracts(
      {
        workScheduleEnd: {
          lte: addDays(new Date(), thresholds.workSchedule),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        return compareToToday(
          subDays(contract.workScheduleEnd, thresholds.workSchedule)
        );
      }
    ),
  ]);

  return {
    eotContractorBucket: eotContractsForContractor,
    pbgContractorBucket: pbgContractsForContractor,
    insuranceContractorBucket: insuraceContractsForContractor,
    workScheduleContractorBucket: workScheduleContractsForContractor,
  };
}

type OfficeBuckets = {
  id: string;
  office: Office;
  settings: Settings;
  buckets: {
    eotContractorBucket: Contract[];
    pbgContractorBucket: Contract[];
    insuranceContractorBucket: Contract[];
    workScheduleContractorBucket: Contract[];
  };
};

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

  let officeGroupingBuckets: OfficeBuckets[] = [];

  let totalContractEvents = 0;

  // fetch all the contracts
  for (let office of allOfficeWithSettings) {
    let {
      eotContractorBucket,
      insuranceContractorBucket,
      pbgContractorBucket,
      workScheduleContractorBucket,
    } = await fetchContractsWithThresholds(office, office.settings);

    // (for) events
    let currentOfficeContractEvents = [
      eotContractorBucket,
      insuranceContractorBucket,
      pbgContractorBucket,
      workScheduleContractorBucket,
    ].reduce((acc, total) => acc + total.length, 0);

    // we can skip add these data in memory because these office don't have anything
    if (currentOfficeContractEvents == 0) continue;

    totalContractEvents += currentOfficeContractEvents;

    officeGroupingBuckets = [
      ...officeGroupingBuckets,
      {
        id: office.id,
        office,
        settings: office.settings,
        buckets: {
          eotContractorBucket,
          insuranceContractorBucket,
          pbgContractorBucket,
          workScheduleContractorBucket,
        },
      },
    ];
  }
  await serverEvent.setOfficeEvents(officeGroupingBuckets.length);
  await serverEvent.setContractEvents(totalContractEvents);

  let officeChunks = chunk(officeGroupingBuckets, 3);

  for (let officeChunk of officeChunks) {
    await Promise.all(
      officeChunk.map(async (chunk) => {
        console.log('Processing office chunk', chunk.id);
        console.dir({
          buckets: chunk.buckets,
        });
      })
    );
  }
}

async function startScheduler() {
  console.log(`[Starting Scheduler for ${new Date()}]`);
  await automaticNofiticationSystem();
  console.log(`[Ending Scheduler for ${new Date()}]`);
}

if (process.env.MOCK === 'enabled') startScheduler();

export { startScheduler };
