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
  Outlet,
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

type LoaderData = {
  contract: Contract;
};

export const loader: LoaderFunction = async ({ request, params }) => {
  const user = await getAuthUser(request);

  return json(
    {
      contract: await db.contract.findFirst({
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
        rejectOnNotFound: () => {
          throw notFound({ id: params.id });
        },
      }),
    } as LoaderData,
    {
      headers: {
        'Cache-Control': `private, max-age=10, stale-while-revalidate=10`,
      },
    }
  );
};

export default function ContractDetails() {
  const { contract } = useLoaderData<LoaderData>();

  return (
    <section className='mb-12 overflow-x-hidden'>
      <section>
        <Form>
          {/* (todo): Later can be migrated so that we can handle templates */}
          <button type='submit'>Send Email</button>
        </Form>
        <Form>
          {/* (todo): Later can be migrated so that we can handle templates */}
          <button type='submit'>Send SMS</button>
        </Form>
      </section>

      <Outlet context={{ contract }} />
    </section>
  );
}

export const ErrorBoundary: ErrorBoundaryComponent = ({ children, error }) => {
  console.error('Handling $id error;', error);

  return (
    <div>
      Oops contract retriving error
      <Anchor component={Link} to='/admin/contracts'>
        Go back
      </Anchor>
      {children}
    </div>
  );
};

export const CatchBoundary: CatchBoundaryComponent = () => {
  const caught = useCatch();
  const navigate = useNavigate();
  const notifications = useNotifications();

  useEffect(() => {
    if (caught.status === 404) {
      const {
        data: { id },
      } = caught;
      notifications.showNotification({
        id: 'contract-not-found',
        color: 'red',
        title: 'Contract Not Found',
        message: `Contract with id ${id} not found`,
      });

      navigate('/admin/contracts');
    }
  }, [caught.status]);

  switch (caught.status) {
    case 404:
      return null;
    default:
      return (
        <div>
          Oops contract retriving error
          <Anchor component={Link} to='/admin/contracts'>
            Go back
          </Anchor>
        </div>
      );
  }
};
