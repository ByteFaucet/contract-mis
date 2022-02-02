// prisma
import { db } from '~/utils/db.server';
import type { Prisma } from '@prisma/client';

// third-party
import { isNumber } from 'lodash';
import { formatDistanceToNow } from 'date-fns';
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

type ApgBase = {
  id: string;
  contractId: string;
  officeId: string;
};

type UpdateApgProps = ApgBase & {
  data: Record<string, any>;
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
    return redirect(redirectTo ?? `/admin/contracts/${contractId}/edit`, {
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
    return redirect(redirectTo ?? `/admin/contracts/${contractId}/edit`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}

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
  toggleProjectCloseStatus,
};
