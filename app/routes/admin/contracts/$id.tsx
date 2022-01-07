// remix
import { LoaderFunction, useLoaderData } from 'remix';

// prisma
import { db } from '~/utils/db.server';

// services
import { getAuthUser } from '~/services/auth/index.server';

// types
import type { Contract } from '@prisma/client';

export const loader: LoaderFunction = async ({ request, params }) => {
  const user = await getAuthUser(request);

  return db.contract.findFirst({
    where: {
      id: params.id,
      officeId: user.office.id,
    },
    select: {
      id: true,
      contractNo: true,
      contractorEmail: true,
      intendedCompletionDate: true,
    },
  });
};

export default function Contract() {
  const data = useLoaderData<Contract | null>();

  return (
    <section className='mb-12 overflow-x-hidden'>
      {data && <pre className='p-2'>{JSON.stringify(data, null, 2)}</pre>}
    </section>
  );
}
