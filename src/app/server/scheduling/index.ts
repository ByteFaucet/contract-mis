import {
  AdvancedPaymentGuarantee,
  Contract,
  Office,
  Prisma,
  Settings,
} from '@prisma/client';
import { addDays, subDays } from 'date-fns';
import { db } from '~/server/db/index.server';
import { chunk } from 'lodash';
import * as EXEC_FLOW from './flows';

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
    filter: (contract: Contract) => boolean = () => true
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

  const reminderThresholds = {
    eot: settings.reminderEotThreshold + 1,
    pbg: settings.reminderPbgThreshold + 1,
    apg: settings.reminderApgThreshold + 1,
    workSchedule: settings.reminderWorkScheduleThreshold + 1,
    insurance: settings.reminderInsuraceThreshold + 1,
  };
  const finalDeliveryThresholds = {
    eot: settings.finalDeliveryEotThreshold + 1,
    pbg: settings.finalDeliveryPbgThreshold + 1,
    apg: settings.finalDeliveryApgThreshold + 1,
    workSchedule: settings.finalDeliveryWorkScheduleThreshold + 1,
    insurance: settings.finalDeliveryInsuranceThreshold + 1,
  };

  let [
    // eot
    eotContractsForContractor,
    // pbg
    pbgContractsForContractor,
    pbgContractsForBank,
    // insurance
    insuraceContractsForContractor,
    insuraceContractsForFinal,
    // labor Insurance
    laborInsuraceContractsForContractor,
    laborInsuraceContractsForFinal,
    // workSchedule
    workScheduleContractsForContractor,
    workScheduleContractsForBank,
  ] = await Promise.all([
    // eot
    findContracts(
      {
        intendedCompletionDate: {
          lte: addDays(new Date(), reminderThresholds.eot),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        return compareToToday(
          subDays(contract.intendedCompletionDate, reminderThresholds.eot)
        );
      }
    ),
    // pbg
    findContracts(
      {
        pbgCompletionDate: {
          lte: addDays(new Date(), reminderThresholds.pbg),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract?.pbgCompletionDate) return false;

        return compareToToday(
          subDays(contract.pbgCompletionDate, reminderThresholds.pbg)
        );
      }
    ),
    findContracts(
      {
        pbgCompletionDate: {
          lte: addDays(new Date(), finalDeliveryThresholds.pbg),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract?.pbgCompletionDate) return false;
        return compareToToday(
          subDays(contract.pbgCompletionDate, finalDeliveryThresholds.pbg)
        );
      }
    ),
    // insurance
    findContracts(
      {
        contractInsuranceCompletionDate: {
          lte: addDays(new Date(), reminderThresholds.insurance),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract?.contractInsuranceCompletionDate) return false;

        return compareToToday(
          subDays(
            contract.contractInsuranceCompletionDate,
            reminderThresholds.insurance
          )
        );
      }
    ),
    findContracts(
      {
        contractInsuranceCompletionDate: {
          lte: addDays(new Date(), finalDeliveryThresholds.insurance),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract?.contractInsuranceCompletionDate) return false;

        return compareToToday(
          subDays(
            contract.contractInsuranceCompletionDate,
            finalDeliveryThresholds.insurance
          )
        );
      }
    ),

    // labor insurance
    findContracts(
      {
        laborInsuranceCompletionDate: {
          lte: addDays(new Date(), reminderThresholds.insurance),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract?.laborInsuranceCompletionDate) return false;

        return compareToToday(
          subDays(
            contract.laborInsuranceCompletionDate,
            reminderThresholds.insurance
          )
        );
      }
    ),
    findContracts(
      {
        laborInsuranceCompletionDate: {
          lte: addDays(new Date(), finalDeliveryThresholds.insurance),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract.laborInsuranceCompletionDate) return false;

        return compareToToday(
          subDays(
            contract.laborInsuranceCompletionDate,
            finalDeliveryThresholds.insurance
          )
        );
      }
    ),

    // work schedule
    findContracts(
      {
        workScheduleEnd: {
          lte: addDays(new Date(), reminderThresholds.workSchedule),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract.workScheduleEnd) return false;

        return compareToToday(
          subDays(contract.workScheduleEnd, reminderThresholds.workSchedule)
        );
      }
    ),
    findContracts(
      {
        workScheduleEnd: {
          lte: addDays(new Date(), finalDeliveryThresholds.workSchedule),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!contract.workScheduleEnd) return false;

        return compareToToday(
          subDays(
            contract.workScheduleEnd,
            finalDeliveryThresholds.workSchedule
          )
        );
      }
    ),
  ]);

  return {
    // eot
    eotContractorBucket: eotContractsForContractor,

    // pbg
    pbgContractorBucket: pbgContractsForContractor,
    pbgBankBucket: pbgContractsForBank,

    // insurance
    insuranceContractorBucket: insuraceContractsForContractor,
    insuranceFinalBucket: insuraceContractsForFinal,

    // labor insurance
    laborInsuraceContractorBucket: laborInsuraceContractsForContractor,
    laborInsuranceFinalBucket: laborInsuraceContractsForFinal,

    // workschedule
    workScheduleContractorBucket: workScheduleContractsForContractor,
    workScheduleBankBucket: workScheduleContractsForBank,
  };
}

async function fetchAPGWithThresholds(office: Office, settings: Settings) {
  const findAPG = async (
    where: Prisma.AdvancedPaymentGuaranteeWhereInput = {},
    filter: (apg: AdvancedPaymentGuarantee) => boolean = () => true
  ) => {
    // auto filtering in the js land because
    // cannot figure out a way to do it in postgresql
    let apg = await db.advancedPaymentGuarantee.findMany({
      where: {
        ...where,
        officeId: office.id,
        contract: {
          isContractClosed: false,
        },
      },
      include: {
        contract: true,
      },
    });

    return apg.filter(filter);
  };

  let [apgForContractorBucket, apgForBankBucket] = await Promise.all([
    findAPG(
      {
        completionDate: {
          lte: addDays(new Date(), settings.reminderApgThreshold + 1),
          gte: subDays(new Date(), 1),
        },
      },
      (apg) => {
        return compareToToday(
          subDays(apg.completionDate, settings.reminderApgThreshold + 1)
        );
      }
    ),
    findAPG(
      {
        completionDate: {
          lte: addDays(new Date(), settings.finalDeliveryApgThreshold + 1),
          gte: subDays(new Date(), 1),
        },
      },
      (apg) => {
        return compareToToday(
          subDays(apg.completionDate, settings.finalDeliveryApgThreshold + 1)
        );
      }
    ),
  ]);

  return {
    apgForContractorBucket,
    apgForBankBucket,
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
    insuranceFinalBucket: Contract[];
    laborInsuraceContractorBucket: Contract[];
    laborInsuranceFinalBucket: Contract[];
    pbgBankBucket: Contract[];
    workScheduleBankBucket: Contract[];
  };
  apgBuckets: {
    apgForContractorBucket: AdvancedPaymentGuarantee[];
    apgForBankBucket: AdvancedPaymentGuarantee[];
  };
};

let BUCKET_TO_FLOWS = {
  // eot
  eotContractorBucket: EXEC_FLOW.eotContractorFlow,

  // pbg
  pbgContractorBucket: EXEC_FLOW.pbgContractorFlow,
  pbgBankBucket: EXEC_FLOW.pbgBankFlow,

  // insurance
  insuranceContractorBucket: EXEC_FLOW.insuranceContractorFlow,
  insuranceFinalBucket: EXEC_FLOW.insuranceFinalFlow,

  // labor
  laborInsuraceContractorBucket: EXEC_FLOW.laborInsuranceContractorFlow,
  laborInsuranceFinalBucket: EXEC_FLOW.laborInsuranceFinalFlow,

  // work schedule
  workScheduleContractorBucket: EXEC_FLOW.workScheduleContractorFlow,
  workScheduleBankBucket: EXEC_FLOW.workScheduleBankFlow,

  // apg
  apgForContractorBucket: EXEC_FLOW.apgContractorFlow,
  apgForBankBucket: EXEC_FLOW.apgBankFlow,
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
      insuranceFinalBucket,
      laborInsuraceContractorBucket,
      laborInsuranceFinalBucket,
      pbgBankBucket,
      workScheduleBankBucket,
    } = await fetchContractsWithThresholds(office, office.settings);

    let { apgForBankBucket, apgForContractorBucket } =
      await fetchAPGWithThresholds(office, office.settings);

    // (for) events
    let currentOfficeContractEvents = [
      eotContractorBucket,
      insuranceContractorBucket,
      pbgContractorBucket,
      workScheduleContractorBucket,
      insuranceFinalBucket,
      laborInsuraceContractorBucket,
      laborInsuranceFinalBucket,
      pbgBankBucket,
      workScheduleBankBucket,
      apgForBankBucket,
      apgForContractorBucket,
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
          insuranceFinalBucket,
          laborInsuraceContractorBucket,
          laborInsuranceFinalBucket,
          pbgBankBucket,
          workScheduleBankBucket,
        },
        apgBuckets: {
          apgForBankBucket,
          apgForContractorBucket,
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

        // 1. Ones with the contracts
        await Promise.all(
          Object.entries(chunk.buckets).map(async ([bucketName, contracts]) => {
            if (!contracts || contracts.length === 0) return;

            // @ts-ignore
            let flowExecutor = BUCKET_TO_FLOWS?.[bucketName];
            if (!flowExecutor) return;
            await Promise.all(
              contracts.map(
                async (contract) =>
                  await flowExecutor(contract, {
                    ...chunk.office,
                    settings: chunk.settings,
                  })
              )
            );
          })
        );

        // 2. Ones with the advanced payment guarentee
        await Promise.all(
          Object.entries(chunk.apgBuckets).map(async ([bucketName, apgs]) => {
            if (!apgs || apgs.length === 0) return;

            // @ts-ignore
            let flowExecutor = BUCKET_TO_FLOWS?.[bucketName];
            if (!flowExecutor) return;
            await Promise.all(
              apgs.map(
                async (apg) =>
                  await flowExecutor(apg, {
                    ...chunk.office,
                    settings: chunk.settings,
                  })
              )
            );
          })
        );
      })
    );
  }
}

async function startScheduler(fireDate: Date) {
  console.log(`[Starting Scheduler for ${fireDate}]`);
  await automaticNofiticationSystem();
  console.log(`[Ending Scheduler for ${fireDate}]`);
}

if (process.env.MOCK === 'enabled') startScheduler(new Date());

export { startScheduler };
