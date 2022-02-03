// prisma
import { db } from '~/utils/db.server';
import type { Prisma } from '@prisma/client';

// third-party
import { isNumber } from 'lodash';
import { formatDistanceToNow, addDays } from 'date-fns';
import { getNotifySession } from '~/utils/notification.server';
import { json, redirect } from 'remix';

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

async function countContracts(
  officeId: string,
  props?: Partial<FindContractProps>
) {
  const searchParty: Prisma.ContractWhereInput = props?.search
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

// #region (Dashboard)

type ThresholdProps = {
  contracts: number;
  pbg: number;
  insurance: number;
  workSchedule: number;
  apg: number;
};

async function createDashboardReportQueries(threshold: ThresholdProps) {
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
      isContractClosed: false,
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
      isContractClosed: false,
    },
    'on time': {
      pbgCompletionDate: {
        gt: addDays(new Date(), threshold.pbg),
      },
      isContractClosed: false,
    },
    expired: {
      pbgCompletionDate: {
        lte: new Date(),
      },
      isContractClosed: false,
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
      isContractClosed: false,
    },
    'on time': {
      insuranceCompletionDate: {
        gt: addDays(new Date(), threshold.insurance),
      },
      isContractClosed: false,
    },
    expired: {
      insuranceCompletionDate: {
        lte: new Date(),
      },
      isContractClosed: false,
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
      isContractClosed: false,
    },
    'on time': {
      workScheduleEnd: {
        gt: addDays(new Date(), threshold.workSchedule),
      },
      isContractClosed: false,
    },
    expired: {
      workScheduleEnd: {
        lte: new Date(),
      },
      isContractClosed: false,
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
        isContractClosed: false,
      },
    },
    'on time': {
      completionDate: {
        gt: addDays(new Date(), threshold.apg),
      },
      contract: {
        isContractClosed: false,
      },
    },
    expired: {
      completionDate: {
        lte: new Date(),
      },
      contract: {
        isContractClosed: false,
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

async function officeSettingsToThresholds(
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

async function generateDashboardReports(officeId: string) {
  let counter = async (filters: Prisma.ContractWhereInput) =>
    await db.contract.count({
      where: {
        ...filters,
        officeId,
      },
    });

  let apgCounter = async (filters: Prisma.AdvancedPaymentGuaranteeWhereInput) =>
    await db.advancedPaymentGuarantee.count({
      where: {
        ...filters,
        officeId,
      },
    });

  let threshold = await officeSettingsToThresholds(officeId);
  let queries = await createDashboardReportQueries(threshold);

  const reportGenerator = async (query: {
    'about to expire': Prisma.ContractWhereInput;
    'on time': Prisma.ContractWhereInput;
    expired: Prisma.ContractWhereInput;
  }) => {
    let [expired, aboutTo, onTime] = await Promise.all([
      counter(query['expired']),
      counter(query['about to expire']),
      counter(query['on time']),
    ]);

    return {
      'about to expire': aboutTo,
      'on time': onTime,
      expired,
    };
  };

  const apgReporter = async () => {
    let [expired, aboutTo, onTime] = await Promise.all([
      apgCounter(queries.apgQuery['expired']),
      apgCounter(queries.apgQuery['about to expire']),
      apgCounter(queries.apgQuery['on time']),
    ]);

    return {
      'about to expire': aboutTo,
      'on time': onTime,
      expired,
    };
  };

  const closedProjectReporter = async () => {
    return {
      closedProjects: await counter({
        isContractClosed: true,
      }),
    };
  };

  let [
    contractReports,
    pbgReports,
    insuranceReports,
    workScheduleReports,
    apgReports,
    closedProjects,
    openProjects,
  ] = await Promise.all([
    reportGenerator(queries.contractsReportsQuery),
    reportGenerator(queries.pbgReportsQuery),
    reportGenerator(queries.insuranceQuery),
    reportGenerator(queries.workScheduleQuery),
    apgReporter(),
    closedProjectReporter(),
    counter({
      isContractClosed: false,
    }),
  ]);

  return {
    contractReports: {
      ...contractReports,
      ...closedProjects,
      openProjects,
    },
    pbgReports,
    insuranceReports,
    workScheduleReports,
    apgReports,
  };
}

// #endregion

// #region (Contracts)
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
        updatedAt: 'desc',
      },
      select: {
        id: true,
        contractNo: true,
        amount: true,
        contractorEmail: true,
        contractorPhone: true,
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
  request: Request,
  {
    id,
    officeId,
    currentStatus,
  }: { id: string; officeId: string; currentStatus: boolean }
) {
  let notification = await getNotifySession(request);

  try {
    await db.contract.update({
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
    notification.notify({
      title: `Contract is ${currentStatus ? 'opened' : 'closed'}`,
      type: 'success',
      message: 'Contract Status has been changed!',
    });
  } catch (error) {
    console.log('Error handling project status: ', error);
    notification.notify({
      title: "Contract Status couldn't be changed",
      type: 'error',
      message: "Contract Status couldn't be changed",
    });
  } finally {
    return json(
      { ok: true },
      {
        headers: {
          'Set-Cookie': await notification.commit(),
        },
      }
    );
  }
}

async function createContract(data: Prisma.ContractCreateInput) {
  return await db.contract.create({
    data,
    select: {
      id: true,
    },
  });
}

async function updateContract(
  request: Request,
  {
    id,
    officeId,
    updatedData,
  }: {
    id: string;
    officeId: string;
    updatedData: Prisma.ContractUpdateInput;
  }
) {
  let notification = await getNotifySession(request);

  try {
    let { id: updatedId } = await db.contract.update({
      where: {
        id_officeId: {
          id,
          officeId,
        },
      },
      data: updatedData,
      select: { id: true },
    });

    notification.notify({
      title: 'Successfully Updated',
      type: 'success',
      message: 'Contract has been updated',
    });
    return redirect(`/admin/contracts/${updatedId}`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  } catch (error) {
    console.log('Updating contract error: ', error);
    notification.notify({
      title: 'Error Updating Contract',
      type: 'error',
      message: 'Contract could not be updated',
    });
    return redirect(`/admin/contracts/${id}`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}

async function deleteContract(
  request: Request,
  {
    id,
    officeId,
  }: {
    id: string;
    officeId: string;
  }
): Promise<Response> {
  let notification = await getNotifySession(request);
  try {
    await db.contract.delete({
      where: {
        id_officeId: {
          id,
          officeId,
        },
      },
    });
    notification.notify({
      title: 'Successfully Deleted',
      type: 'success',
      message: 'Contract has been deleted',
    });
  } catch (error) {
    console.log('Deleting contract error: ', error);
    notification.notify({
      title: 'Error Deleting Contract',
      type: 'error',
      message: 'Contract could not be deleted',
    });
  } finally {
    return redirect('/admin/contracts', {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}

// #endregion

// #region (Advanced Payment Guarantees)
type ApgBase = {
  id: string;
  contractId: string;
  officeId: string;
};

// (note): CURD operations for apg items
async function createApg(
  request: Request,
  {
    contractId,
    createAPGData,
  }: {
    contractId: string;
    officeId: string;
    createAPGData: Prisma.AdvancedPaymentGuaranteeCreateInput;
  },
  redirectTo?: string
) {
  let notification = await getNotifySession(request);
  try {
    await db.advancedPaymentGuarantee.create({
      data: createAPGData,
    });
    notification.notify({
      title: 'Successfully Created',
      type: 'success',
      message: 'Advanced Bank Guarantee has been created',
    });
  } catch (error) {
    console.log('Creating APG error: ', error);
    notification.notify({
      title: 'Error Creating APG',
      type: 'error',
      message: 'APG could not be created',
    });
  } finally {
    return redirect(redirectTo ?? `/admin/contracts/${contractId}`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}
async function updateApg(
  request: Request,
  {
    id,
    contractId,
    officeId,
    updateAPGData,
  }: {
    id: string;
    contractId: string;
    officeId: string;
    updateAPGData: Prisma.AdvancedPaymentGuaranteeUpdateInput;
  },
  redirectTo?: string
) {
  let notification = await getNotifySession(request);
  try {
    await db.advancedPaymentGuarantee.update({
      where: {
        id_contractId_officeId: {
          id,
          contractId,
          officeId,
        },
      },
      data: updateAPGData,
    });
    notification.notify({
      title: 'Successfully updated',
      type: 'success',
      message: 'Advanced Bank Guarantee has been updated',
    });
  } catch (error) {
    console.log('Updating APG error: ', error);
    notification.notify({
      title: 'Error Updating APG',
      type: 'error',
      message: 'APG could not be updated',
    });
  } finally {
    return redirect(`/admin/contracts/${contractId}/edit`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}

async function deleteApg(
  request: Request,
  { id, contractId, officeId }: ApgBase,
  redirectTo?: string
) {
  let notification = await getNotifySession(request);
  try {
    await db.advancedPaymentGuarantee.delete({
      where: {
        id_contractId_officeId: {
          id,
          contractId,
          officeId,
        },
      },
    });
    notification.notify({
      title: 'Successfully deleted',
      type: 'success',
      message: 'Advanced Bank Guarantee has been deleted',
    });
  } catch (error) {
    console.log('Deleting APG error: ', error);
    notification.notify({
      title: 'Error Deleting APG',
      type: 'error',
      message: 'APG could not be deleted',
    });
  } finally {
    return redirect(`/admin/contracts/${contractId}/edit`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}
// #endregion

export {
  countContracts,
  findManyContracts,
  getContractForId,
  createContract,
  updateContract,
  deleteContract,
  createApg,
  updateApg,
  deleteApg,
  generateDashboardReports,
  toggleProjectCloseStatus,
};
