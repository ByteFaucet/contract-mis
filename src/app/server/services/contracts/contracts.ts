import type { Prisma, ProjectLife } from '@prisma/client';
import { formatDistanceToNow } from 'date-fns';
import { db } from '~/server/db/index.server';
import { withFilter, withPagination } from './utils';

type FindContractProps = {
  total: number;
  page: number;
  search: string;
  global?: TContractStatus;
  flow?: TFlow;
  status?: TFlowStatus;
  projectLife?: ProjectLife;
};

type FindContractsForReportProps = Pick<
  FindContractProps,
  'global' | 'flow' | 'status' | 'projectLife' | 'search'
> & {
  where?: Prisma.ContractWhereInput;
  select?: Prisma.ContractSelect;
  orderBy?: Prisma.ContractOrderByRelevanceInput;
};

async function countContracts(
  officeId: string,
  props?: Partial<FindContractProps>
) {
  try {
    return await db.contract.count({
      where: {
        officeId,
        ...(await withFilter(officeId, props)),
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
  try {
    const contracts = await db.contract.findMany({
      ...withPagination({ total: props?.total, page: props?.page }),
      where: {
        officeId,
        ...(await withFilter(officeId, props)),
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        contractNo: true,
        amount: true,
        projectName: true,
        projectLocation: true,
        intendedCompletionDate: true,
        isContractClosed: true,
      },
    });

    return contracts.map((contract) => {
      return {
        ...contract,
        humanizedCompletion: formatDistanceToNow(
          contract.intendedCompletionDate,
          { addSuffix: true }
        ),
      };
    });
  } catch (error) {
    return [];
  }
}

async function findContractsForReport(
  officeId: string,
  props?: Partial<FindContractsForReportProps>
) {
  try {
    return await db.contract.findMany({
      where: {
        officeId,
        ...(props?.where ?? {}),
      },
      ...(props?.select ? { select: props.select } : {}),
      // (todo): Later add on
      // ...(props?.orderBy ? { orderBy: props.orderBy } : {}),
    });
  } catch (error) {
    return [];
  }
}

// CRUD
async function getContractForId(id: string, officeId: string) {
  return await db.contract.findFirst({
    where: {
      id,
      officeId,
    },
    include: {
      relatedDocuments: true,
      advancedPaymentGuarantees: {
        orderBy: {
          completionDate: 'desc',
        },
        include: {
          associatedPayments: true,
          RelatedDocument: true
        },
      },
    },
  });
}

async function toggleProjectCloseStatus({
  id,
  officeId,
  currentStatus,
}: {
  id: string;
  officeId: string;
  currentStatus: boolean;
}) {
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

async function createContract(data: Prisma.ContractCreateInput) {
  return await db.contract.create({
    data,
    select: {
      id: true,
    },
  });
}

async function checkForUniqueContract(
  findUnique: Prisma.ContractFindUniqueArgs
) {
  return await db.contract.findUnique(findUnique);
}

async function updateContract({
  id,
  officeId,
  updatedData,
}: {
  id: string;
  officeId: string;
  updatedData: Prisma.ContractUpdateInput;
}) {
  return await db.contract.update({
    where: {
      id_officeId: {
        id,
        officeId,
      },
    },
    data: updatedData,
    select: { id: true },
  });
}

async function deleteContract({
  id,
  officeId,
}: {
  id: string;
  officeId: string;
}) {
  return await db.contract.delete({
    where: {
      id_officeId: {
        id,
        officeId,
      },
    },
  });
}

export {
  findManyContracts,
  deleteContract,
  countContracts,
  getContractForId,
  toggleProjectCloseStatus,
  createContract,
  updateContract,
  checkForUniqueContract,
  findContractsForReport,
};
