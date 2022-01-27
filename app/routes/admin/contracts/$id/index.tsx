// remix
import {
  LoaderFunction,
  useLoaderData,
  json,
  ErrorBoundaryComponent,
  useCatch,
  useNavigate,
  Form,
  useOutletContext,
  ActionFunction,
} from 'remix';

// prisma
import { db } from '~/utils/db.server';

// services
import { getAuthUser } from '~/services/auth/index.server';

// third-party
import { notFound } from 'remix-utils';

// components
import { Link } from '~/components/common/remix';

// types
import type { Contract } from '@prisma/client';
import ContractForm from '~/components/pages/contract/contract';

type OutletData = {
  contract: Contract;
};

// (todo): add the loader her to fetch the contract here
// rather than fetching data in the layout route.

export default function ContractDetails() {
  const { contract } = useOutletContext<OutletData>();

  return (
    <section className='mb-12 overflow-x-hidden'>
      <section>
        <ContractForm type='readonly' disabled contract={contract} />
      </section>
    </section>
  );
}
