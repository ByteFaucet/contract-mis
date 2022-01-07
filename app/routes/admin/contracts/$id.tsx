import { Contract } from '@prisma/client';
import {
  LoaderFunction,
  useLoaderData,
  useNavigate,
  useOutlet,
  useOutletContext,
  useTransition,
} from 'remix';
import { getAuthUser } from '~/services/auth/index.server';
import { db } from '~/utils/db.server';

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
