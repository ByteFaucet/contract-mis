// remix
import {
  Link,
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

export const handle = {
  title: 'Edit Contract',
};

export const action: ActionFunction = async ({ request }) => {
  const form = await request.formData();
  const data = Object.fromEntries(form.entries()) as unknown as Contract;
  return {};
};

export default function ContractDetails() {
  const { contract } = useOutletContext<OutletData>();

  return (
    <section className='mb-12 overflow-x-hidden'>
      <section>
        <ContractForm contract={contract} />
      </section>
    </section>
  );
}
