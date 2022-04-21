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

async function createApg({
  createAPGData,
}: {
  createAPGData: Prisma.AdvancedPaymentGuaranteeCreateInput;
}) {
  await db.advancedPaymentGuarantee.create({
    data: createAPGData,
  });
}
async function updateApg({
  id,
  contractId,
  officeId,
  updateAPGData,
}: {
  id: string;
  contractId: string;
  officeId: string;
  updateAPGData: Prisma.AdvancedPaymentGuaranteeUpdateInput;
}) {
  return await db.advancedPaymentGuarantee.update({
    where: {
      id_contractId_officeId: {
        id,
        contractId,
        officeId,
      },
    },
    data: updateAPGData,
  });
}

async function deleteApg({ id, contractId, officeId }: ApgBase) {
  return await db.advancedPaymentGuarantee.delete({
    where: {
      id_contractId_officeId: {
        id,
        contractId,
        officeId,
      },
    },
  });
}

export { createApg, updateApg, deleteApg };
