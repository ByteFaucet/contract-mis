// prisma
import { db } from '~/utils/db.server';

// third-party
import { isNumber } from 'lodash';

type FindContractProps = {
  total: number;
  page: number;
};

function clamp(value: number | undefined, min: number, max: number) {
  if (!value) return min;
  if (!isNumber(value)) return min;

  return Math.min(Math.max(value, min), max);
}

export async function findManyContracts(
  officeId: string,
  props?: Partial<FindContractProps>
) {
  const take = clamp(props?.total, 10, 100);

  const skip = ((props?.page ?? 1) - 1) * take;

  return await db.contract.findMany({
    take,
    skip,
    where: {
      officeId,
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
    },
  });
}
