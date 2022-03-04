// prisma
import { db } from '~/server/db/index.server';
import type { Prisma } from '@prisma/client';

// third-party
import { redirect } from 'remix';
import { getNotifySession } from '~/shared/utils/notification.server';

type ApgBase = {
  id: string;
  contractId: string;
  officeId: string;
};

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

export { createApg, updateApg, deleteApg };
