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
import { withServerEvent } from './utils';

type OfficeBuckets = {
  id: string;
  office: Office;
  settings: Settings;
  buckets: {
    eotContractorBucket: Contract[];
    eotContractorFinalBucket: Contract[];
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
    apgForContractorBucket: (AdvancedPaymentGuarantee & {
      contract: Contract;
    })[];
    apgForBankBucket: (AdvancedPaymentGuarantee & { contract: Contract })[];
  };
};

export const CORN_ID = 'contract-mis-cron';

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
    eotContractsForExpiry,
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
        if (!(settings.sendEot === 'ALL' || settings.sendEot === 'REMINDER'))
          return false;

        return compareToToday(
          subDays(contract.intendedCompletionDate, reminderThresholds.eot)
        );
      }
    ),
    findContracts(
      {
        intendedCompletionDate: {
          lte: addDays(new Date(), finalDeliveryThresholds.eot),
          gte: subDays(new Date(), 1),
        },
      },
      (contract) => {
        if (!(settings.sendEot === 'ALL' || settings.sendEot === 'REMINDER'))
          return false;

        return compareToToday(
          subDays(contract.intendedCompletionDate, finalDeliveryThresholds.eot)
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
        if (!(settings.sendPbg === 'ALL' || settings.sendPbg === 'REMINDER'))
          return false;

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
        if (!(settings.sendPbg === 'ALL' || settings.sendPbg === 'REMINDER'))
          return false;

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
        if (
          !(
            settings.sendInsurance === 'ALL' ||
            settings.sendInsurance === 'REMINDER'
          )
        )
          return false;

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
        if (
          !(
            settings.sendInsurance === 'ALL' ||
            settings.sendInsurance === 'REMINDER'
          )
        )
          return false;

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
        if (
          !(
            settings.sendInsurance === 'ALL' ||
            settings.sendInsurance === 'REMINDER'
          )
        )
          return false;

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
        if (
          !(
            settings.sendInsurance === 'ALL' ||
            settings.sendInsurance === 'REMINDER'
          )
        )
          return false;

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
        if (
          !(
            settings.sendWorkSchedule === 'ALL' ||
            settings.sendWorkSchedule === 'REMINDER'
          )
        )
          return false;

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
        if (
          !(
            settings.sendWorkSchedule === 'ALL' ||
            settings.sendWorkSchedule === 'REMINDER'
          )
        )
          return false;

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
    eotContractorFinalBucket: eotContractsForExpiry,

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
  // check settings if the send flow control are active or not
  if (settings.sendApg === 'OFF')
    return {
      apgForContractorBucket: [],
      apgForBankBucket: [],
    };

  const findAPG = async (
    where: Prisma.AdvancedPaymentGuaranteeWhereInput = {},
    filter: (
      apg: AdvancedPaymentGuarantee & {
        contract: TContract;
        associatedPayments: { amount: number }[];
      }
    ) => boolean = () => true
  ) => {
    // auto filtering in the js land because
    // cannot figure out a way to do it in postgresql
    let allApgs = await db.advancedPaymentGuarantee.findMany({
      where: {
        ...where,
        isClosed: false,
        officeId: office.id,
        contract: {
          isContractClosed: false,
        },
      },
      include: {
        contract: true,
        associatedPayments: {
          select: {
            amount: true,
          },
          where: {
            isDraft: false
          }
        },
      },
    });

    return (
      allApgs
        // (note): Check if the associated payments amount are more than the apg payment
        .filter((apg) => {
          let totalAssociatedAmounts = apg.associatedPayments.reduce(
            (acc, ap) => acc + ap.amount,
            0
          );

          // (note): For Handling Associated Payments for APG
          // 10,000 > 10,000 -> false
          // 10,000 > 10 -> true
          // 10,000 > 20,000 -> false
          return apg.amount > totalAssociatedAmounts;
        })
        .filter(filter)
    );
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
        if (!(settings.sendApg === 'ALL' || settings.sendApg === 'REMINDER'))
          return false;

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
        if (!(settings.sendApg === 'ALL' || settings.sendApg === 'FINAL'))
          return false;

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

async function chunkAndExecute<T>(
  items: T[],
  proccessor: (entity: T) => void | Promise<void>,
  options: { chunkWidth: number } = { chunkWidth: 3 }
) {
  let chunks = chunk(items, options.chunkWidth);

  for (let chunk of chunks) {
    await Promise.all(chunk.map(proccessor));
  }
}

const BUCKET_TO_FLOWS: Record<
  string,
  (
    contract: Contract,
    office: Office & { settings: Settings },
    apg: (AdvancedPaymentGuarantee & { contract: Contract }) | null
  ) => Promise<void>
> = {
  // eot
  eotContractorBucket: EXEC_FLOW.reminderEotFlow,
  eotContractorFinalBucket: EXEC_FLOW.finalDeliveryEotFlow,
  // pbg
  pbgContractorBucket: EXEC_FLOW.reminderPbgFlow,
  pbgBankBucket: EXEC_FLOW.finalDeliveryPbgFlow,

  // insurance
  insuranceContractorBucket: EXEC_FLOW.reminderInsuranceFlow,
  insuranceFinalBucket: EXEC_FLOW.finalDeliveryInsuranceFlow,

  // labor
  laborInsuraceContractorBucket: EXEC_FLOW.reminderLaborInsuranceFlow,
  laborInsuranceFinalBucket: EXEC_FLOW.finalDeliveryLaborInsuranceFlow,

  // work schedule
  workScheduleContractorBucket: EXEC_FLOW.reminderWorkScheduleFlow,
  workScheduleBankBucket: EXEC_FLOW.finalDeliveryWorkScheduleFlow,

  // apg
  apgForContractorBucket: EXEC_FLOW.reminderApgFlow,
  apgForBankBucket: EXEC_FLOW.finalDeliveryApgFlow,
};

type Buckets = keyof typeof BUCKET_TO_FLOWS;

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
      eotContractorFinalBucket,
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
      eotContractorFinalBucket,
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
          eotContractorFinalBucket,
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

  // (note): Now, we chunk the office into multiple execution sequences
  // such that we don't do everything in parallel. We can chunk according to our
  // server capacity
  await chunkAndExecute(
    officeGroupingBuckets,
    async (officeChunk) => {
      console.log('Processing office chunk', officeChunk.id);

      // 1. Ones with Contract
      let allContractBuckets = Object.entries(officeChunk.buckets);
      await chunkAndExecute(
        allContractBuckets,
        async ([bucketName, contracts]) => {
          if (!contracts || contracts.length === 0) return;

          let flowExecutor = BUCKET_TO_FLOWS?.[bucketName as Buckets];
          if (!flowExecutor) return;

          await chunkAndExecute(
            contracts,
            async (contract) => {
              await flowExecutor(
                contract,
                {
                  ...officeChunk.office,
                  settings: officeChunk.settings,
                },
                null
              );
            },
            {
              chunkWidth: 10,
            }
          );
        },
        { chunkWidth: 10 }
      );

      // 2. Ones with APG
      let allAPGBuckets = Object.entries(officeChunk.apgBuckets);
      await chunkAndExecute(
        allAPGBuckets,
        async ([bucketName, apgs]) => {
          if (!apgs || apgs.length === 0) return;

          let flowExecutor = BUCKET_TO_FLOWS?.[bucketName as Buckets];
          if (!flowExecutor) return;

          await chunkAndExecute(
            apgs,
            async (apg) => {
              await flowExecutor(
                apg.contract,
                {
                  ...officeChunk.office,
                  settings: officeChunk.settings,
                },
                apg
              );
            },
            { chunkWidth: 10 }
          );
        },
        {
          chunkWidth: 2,
        }
      );
    },
    { chunkWidth: 5 }
  );
}

async function startScheduler(fireDate: Date) {
  console.log(`[Starting Scheduler for ${fireDate}]`);
  await automaticNofiticationSystem();
  console.log(`[Ending Scheduler for ${fireDate}]`);
}

if (process.env.MOCK === 'enabled') startScheduler(new Date());

export { startScheduler };
