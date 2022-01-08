// prisma
import { db } from '~/utils/db.server';

// third-party
import { isNumber } from 'lodash';
import { formatDistanceToNow } from 'date-fns';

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

  const contracts = await db.contract.findMany({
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

  return contracts.map((contract) => {
    return {
      ...contract,
      intendedCompletionDate: formatDistanceToNow(
        contract.intendedCompletionDate,
        { addSuffix: true }
      ),
    };
  });
}
