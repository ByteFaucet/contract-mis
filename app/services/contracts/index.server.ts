import { isNumber } from 'lodash';
import { db } from '~/utils/db.server';

type FindContractProps = {
  take: number;
  skip: number;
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
  return await db.contract.findMany({
    take: clamp(props?.take, 10, 100),
    skip: clamp(props?.skip, 0, 100),
    where: {
      officeId,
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
