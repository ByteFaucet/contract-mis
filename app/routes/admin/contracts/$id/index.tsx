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
import { Anchor } from '@mantine/core';
import { CatchBoundaryComponent } from '@remix-run/server-runtime/routeModules';
import { useNotifications } from '@mantine/notifications';
import { useEffect } from 'react';
import ContractForm from '~/components/pages/contract/contract';

type OutletData = {
  contract: Contract;
};

export default function ContractDetails() {
  const { contract } = useOutletContext<OutletData>();

  return (
    <section className='mb-12 overflow-x-hidden'>
      <Link preserveParams to={`/admin/contracts/${contract.id}/edit`}>
        Edit
      </Link>

      <section>
        <ContractForm disabled contract={contract} />
      </section>
    </section>
  );
}
