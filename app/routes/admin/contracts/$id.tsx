// remix
import {
  Link,
  LoaderFunction,
  useLoaderData,
  json,
  ErrorBoundaryComponent,
  useCatch,
  useNavigate,
  Outlet,
} from 'remix';

// prisma
import { db } from '~/utils/db.server';

// services
import { getAuthUser } from '~/services/auth/index.server';

// third-party
import { notFound } from 'remix-utils';

// components
import { Form } from '~/components/common/remix';

// types
import type { Contract } from '@prisma/client';
import { Anchor, Button } from '@mantine/core';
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

function HiddenInputFieldset({ values }: { values: Record<string, string> }) {
  return (
    <>
      {Object.entries(values).map(([key, value]) => (
        <input key={key} name={key} value={value} type='hidden' />
      ))}
    </>
  );
}

export default function ContractDetails() {
  const { contract } = useLoaderData<LoaderData>();

  return (
    <section className='mb-12 overflow-x-hidden'>
      <section className='flex justify-between'>
        <Form preserveParams method='post'>
          {/* (todo): Later can be migrated so that we can handle templates */}
          <HiddenInputFieldset
            values={{
              __action: 'sendEmail',
              email: contract.contractorEmail,
              content: 'Your contract is expiring soon please update!',
            }}
          />
          <Button color='indigo' type='submit'>
            Send Email
          </Button>
        </Form>
        <Form preserveParams method='post'>
          <HiddenInputFieldset
            values={{
              __action: 'sendSMS',
              email: contract.contractorPhone,
              content: 'Your contract is expiring soon please update!',
            }}
          />
          {/* (todo): Later can be migrated so that we can handle templates */}
          <Button color='indigo' type='submit'>
            Send SMS
          </Button>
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

  console.log({ caught });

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
