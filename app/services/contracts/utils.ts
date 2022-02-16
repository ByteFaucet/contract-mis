import { addDays, subDays } from 'date-fns';
import type { Prisma } from '@prisma/client';
import { db } from '~/utils/db.server';
import { isNumber } from 'lodash';

type ThresholdProps = {
  contracts: number;
  pbg: number;
  insurance: number;
  workSchedule: number;
  apg: number;
};
type FindContractProps = {
  total: number;
  page: number;
  search: string;
  global?: TContractStatus;
  flow?: TFlow;
  status?: TFlowStatus;
};

function clamp(value: number | undefined, min: number, max: number) {
  if (!value) return min;
  if (!isNumber(value)) return min;

  return Math.min(Math.max(value, min), max);
}

async function createFilterQueries(
  threshold: ThresholdProps,
  isContractClosed = false
) {
  let contractsReportsQuery: {
    'about to expire': Prisma.ContractWhereInput;
    'on time': Prisma.ContractWhereInput;
    expired: Prisma.ContractWhereInput;
  } = {
    'about to expire': {
      intendedCompletionDate: {
        lte: addDays(new Date(), threshold.contracts),
        gt: new Date(),
      },
      isContractClosed: false,
    },
    'on time': {
      intendedCompletionDate: {
        gt: addDays(new Date(), threshold.contracts),
      },
      isContractClosed: false,
    },
    expired: {
      intendedCompletionDate: {
        lte: new Date(),
      },
      isContractClosed,
    },
  };

  let pbgReportsQuery: {
    'about to expire': Prisma.ContractWhereInput;
    'on time': Prisma.ContractWhereInput;
    expired: Prisma.ContractWhereInput;
  } = {
    'about to expire': {
      pbgCompletionDate: {
        lte: addDays(new Date(), threshold.pbg),
        gt: new Date(),
      },
      isContractClosed,
    },
    'on time': {
      pbgCompletionDate: {
        gt: addDays(new Date(), threshold.pbg),
      },
      isContractClosed,
    },
    expired: {
      pbgCompletionDate: {
        lte: new Date(),
      },
      isContractClosed,
    },
  };

  let insuranceQuery: {
    'about to expire': Prisma.ContractWhereInput;
    'on time': Prisma.ContractWhereInput;
    expired: Prisma.ContractWhereInput;
  } = {
    'about to expire': {
      insuranceCompletionDate: {
        lte: addDays(new Date(), threshold.insurance),
        gt: new Date(),
      },
      isContractClosed,
    },
    'on time': {
      insuranceCompletionDate: {
        gt: addDays(new Date(), threshold.insurance),
      },
      isContractClosed,
    },
    expired: {
      insuranceCompletionDate: {
        lte: new Date(),
      },
      isContractClosed,
    },
  };

  let workScheduleQuery: {
    'about to expire': Prisma.ContractWhereInput;
    'on time': Prisma.ContractWhereInput;
    expired: Prisma.ContractWhereInput;
  } = {
    'about to expire': {
      workScheduleEnd: {
        lte: addDays(new Date(), threshold.workSchedule),
        gt: new Date(),
      },
      isContractClosed,
    },
    'on time': {
      workScheduleEnd: {
        gt: addDays(new Date(), threshold.workSchedule),
      },
      isContractClosed,
    },
    expired: {
      workScheduleEnd: {
        lte: new Date(),
      },
      isContractClosed,
    },
  };

  let apgQuery: {
    'about to expire': Prisma.AdvancedPaymentGuaranteeWhereInput;
    'on time': Prisma.AdvancedPaymentGuaranteeWhereInput;
    expired: Prisma.AdvancedPaymentGuaranteeWhereInput;
  } = {
    'about to expire': {
      completionDate: {
        lte: addDays(new Date(), threshold.apg),
        gt: new Date(),
      },
      contract: {
        isContractClosed,
      },
    },
    'on time': {
      completionDate: {
        gt: addDays(new Date(), threshold.apg),
      },
      contract: {
        isContractClosed,
      },
    },
    expired: {
      completionDate: {
        lte: new Date(),
      },
      contract: {
        isContractClosed,
      },
    },
  };

  return {
    contractsReportsQuery,
    pbgReportsQuery,
    insuranceQuery,
    workScheduleQuery,
    apgQuery,
  };
}

async function generateThresholdFromSettings(
  officeId: string
): Promise<ThresholdProps> {
  let settings = await db.settings.findFirst({
    where: {
      office: {
        id: officeId,
      },
    },
  });

  if (!settings)
    return {
      contracts: 0,
      pbg: 0,
      insurance: 0,
      workSchedule: 0,
      apg: 0,
    };

  return {
    contracts: settings.contractorThreshold,
    pbg: settings.contractorThreshold,
    insurance: settings.insuranceThreshold,
    workSchedule: settings.workScheduleThreshold,
    apg: settings.contractorThreshold,
  };
}

function withPagination(
  props?: Partial<FindContractProps>,
  options: {
    perPage: {
      max: number;
      min: number;
    };
  } = {
    perPage: {
      max: 100,
      min: 10,
    },
  }
): {
  take: number;
  skip: number;
} {
  const take = clamp(props?.total, options.perPage.min, options.perPage.max);
  const skip = ((props?.page ?? 1) - 1) * take;

  return {
    take,
    skip,
  };
}

async function withFilter(
  officeId: string,
  props?: Partial<FindContractProps>
): Promise<Prisma.ContractWhereInput> {
  console.log({ props });
  let searchParty: Prisma.ContractWhereInput = props?.search
    ? {
        OR: [
          {
            projectName: {
              mode: 'insensitive',
              contains: props?.search,
            },
          },
          {
            contractNo: {
              mode: 'insensitive',
              contains: props?.search,
            },
          },
          {
            contractorEmail: {
              mode: 'insensitive',
              contains: props?.search,
            },
          },
        ],
      }
    : {};

  let thresholds = await generateThresholdFromSettings(officeId);
  let queries = await createFilterQueries(
    thresholds,
    props?.global === 'project closed'
  );

  const FLOW_TO_QUERY_MAP = {
    apg: queries.apgQuery,
    pbg: queries.pbgReportsQuery,
    insurance: queries.insuranceQuery,
    workSchedule: queries.workScheduleQuery,
    eot: queries.contractsReportsQuery,
  };
  const flow = props?.flow
    ? FLOW_TO_QUERY_MAP?.[props?.flow] ?? undefined
    : undefined;
  const query = flow && props?.status ? flow?.[props?.status] ?? {} : {};

  let whereInput: Prisma.ContractWhereInput =
    props?.flow !== 'apg'
      ? (query as Prisma.ContractWhereInput)
      : {
          advancedPaymentGuarantees: {
            some: {
              ...(query as Prisma.AdvancedPaymentGuaranteeWhereInput),
            },
          },
        };

  if (props?.global === 'project closed')
    whereInput = {
      isContractClosed: true,
    };

  console.log({
    searchParty,
    whereInput,
  });

  return {
    ...searchParty,
    ...whereInput,
  };
}

export {
  withFilter,
  withPagination,
  generateThresholdFromSettings,
  createFilterQueries,
};
