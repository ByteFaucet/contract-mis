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
  useTransition,
  ActionFunction,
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
import { HiddenInputFieldset } from '~/components/common';
import { MailIcon, PaperAirplaneIcon } from '@primer/octicons-react';
import { sendMail } from '~/services/mail.server';
import { sendSMS } from '~/services/sms.service';

type LoaderData = {
  contract: Contract;
};

export const handle = {
  title: 'Contract Details',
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

export default function ContractDetails() {
  const { contract } = useLoaderData<LoaderData>();

  const transition = useTransition();

  const isBusy =
    transition.state === 'submitting' || transition.state === 'loading';

  return (
    <section className='mb-12 overflow-x-hidden'>
      <section className='flex'>
        <Form method='post' action='/admin/contracts/send'>
          {/* (todo): Later can be migrated so that we can handle templates */}
          <HiddenInputFieldset
            values={{
              __action: 'sendEmail',
              email: contract.contractorEmail,
              content: 'Your contract is expiring soon please update!',
            }}
          />
          <Button
            loading={isBusy}
            leftIcon={<MailIcon />}
            color='indigo'
            type='submit'
          >
            Send Email
          </Button>
        </Form>
        <Form method='post' className='ml-4' action='/admin/contracts/send'>
          <HiddenInputFieldset
            values={{
              __action: 'sendSMS',
              phone: contract.contractorPhone,
              content: 'Your contract is expiring soon please update!',
            }}
          />
          {/* (todo): Later can be migrated so that we can handle templates */}
          <Button
            loading={isBusy}
            leftIcon={<PaperAirplaneIcon />}
            color='indigo'
            type='submit'
          >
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
