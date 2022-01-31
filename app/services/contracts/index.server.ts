// prisma
import { db } from '~/utils/db.server';

// third-party
import { isNumber } from 'lodash';
import { formatDistanceToNow, isPast, sub } from 'date-fns';

type FindContractProps = {
  total: number;
  page: number;
  search: string;
};

function clamp(value: number | undefined, min: number, max: number) {
  if (!value) return min;
  if (!isNumber(value)) return min;

  return Math.min(Math.max(value, min), max);
}

function getStatus(completionDate: Date, threshold = 45) {
  if (isPast(completionDate)) return 'expired';

  if (isPast(sub(completionDate, { days: threshold })))
    return 'about to expire';

  return 'on-going';
}

async function countContracts(
  officeId: string,
  props?: Partial<FindContractProps>
) {
  const searchParty: any = props?.search
    ? {
        OR: [
          {
            contractNo: {
              contains: props?.search,
              mode: 'insensitive',
            },
          },
          {
            contractorEmail: {
              contains: props?.search,
              mode: 'insensitive',
            },
          },
        ],
      }
    : {};
  try {
    return await db.contract.count({
      where: {
        officeId,
        ...searchParty,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  } catch (error) {
    return 0;
  }
}

async function findManyContracts(
  officeId: string,
  props?: Partial<FindContractProps>
) {
  const take = clamp(props?.total, 10, 100);
  const skip = ((props?.page ?? 1) - 1) * take;

  const searchParty: any = props?.search
    ? {
        OR: [
          {
            contractNo: {
              contains: props?.search,
              mode: 'insensitive',
            },
          },
          {
            contractorEmail: {
              contains: props?.search,
              mode: 'insensitive',
            },
          },
        ],
      }
    : {};

  try {
    const contracts = await db.contract.findMany({
      take,
      skip,
      where: {
        officeId,
        ...searchParty,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        contractNo: true,
        amount: true,
        contractorEmail: true,
        contractorPhone: true,
        intendedCompletionDate: true,
      },
    });

    return contracts.map((contract) => {
      return {
        ...contract,
        intendedCompletionDate: formatDistanceToNow(
          contract.intendedCompletionDate,
          { addSuffix: true }
        ),
        status: getStatus(contract.intendedCompletionDate),
      };
    });
  } catch (error) {
    return [];
  }
}

// (note): CURD Operations for contract
async function getContractForId(id: string, officeId: string) {
  return await db.contract.findFirst({
    where: {
      id,
      officeId,
    },
    include: {
      advancedPaymentGuarantees: {
        orderBy: {
          completionDate: 'desc',
        },
      },
    },
  });
}

async function toggleProjectCloseStatus(
  id: string,
  officeId: string,
  currentStatus: boolean = false
) {
  return await db.contract.update({
    where: {
      id_officeId: {
        id,
        officeId,
      },
    },
    data: {
      isContractClosed: !currentStatus,
    },
  });
}

async function createContract() {}

async function updateContract() {}

async function deleteContract({
  id,
  officeId,
}: {
  id: string;
  officeId: string;
}) {
  await db.contract.delete({
    where: {
      id_officeId: {
        id,
        officeId,
      },
    },
  });
}

type ApgBase = {
  id: string;
  contractId: string;
  officeId: string;
};

type UpdateApgProps = ApgBase & {
  data: Record<string, any>;
};

// (note): CURD operations for apg items
async function createApg({
  contractId,
  officeId,
  data,
}: Pick<ApgBase, 'contractId' | 'officeId'> & {
  data: Record<string, any>;
}) {}

async function deleteApg({ id, contractId, officeId }: ApgBase) {}

async function updateApg({ id, contractId, officeId, data }: UpdateApgProps) {}

export {
  countContracts,
  findManyContracts,
  getContractForId,
  toggleProjectCloseStatus,
};
