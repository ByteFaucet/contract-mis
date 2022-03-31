import { formatDistanceToNow } from 'date-fns';
import { db } from '~/server/db/index.server';
import { withFilter, withPagination } from './utils';
import { getNotifySession } from '~/shared/utils/notification.server';
import { json, redirect } from 'remix';
import type { Prisma, ProjectLife } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';

type FindContractProps = {
  total: number;
  page: number;
  search: string;
  global?: TContractStatus;
  flow?: TFlow;
  status?: TFlowStatus;
  projectLife?: ProjectLife;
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

// CRUD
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

async function checkForUniqueContract(
  findUnique: Prisma.ContractFindUniqueArgs
) {
  return await db.contract.findUnique(findUnique);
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
    if (error instanceof PrismaClientKnownRequestError) {
      switch (error.code) {
        case 'P2002':
          notification.notify({
            type: 'error',
            title: 'Duplicate Contract No',
            message: 'Please use different contract no',
          });
          break;
        default:
          notification.notify({
            title: 'Error Updating Contract',
            type: 'error',
            message: 'Contract could not be updated',
          });
      }
    } else {
      notification.notify({
        title: 'Error Updating Contract',
        type: 'error',
        message: 'Contract could not be updated',
      });
    }

    return redirect(`/admin/contracts/${id}/edit`, {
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

export {
  findManyContracts,
  deleteContract,
  countContracts,
  getContractForId,
  toggleProjectCloseStatus,
  createContract,
  updateContract,
  checkForUniqueContract,
};
