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
  useFetcher,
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
import { ActionButton, HiddenInputFieldset } from '~/components/common';
import { MailIcon, PaperAirplaneIcon } from '@primer/octicons-react';
import { sendMail } from '~/services/mail.server';
import { sendSMS } from '~/services/sms.service';

type LoaderData = {
  contract: Contract;
};

export const handle = {
  title: 'Contract Details',
};

export let action: ActionFunction = async ({ request }) => {
  let form = await request.formData();
  let action = form.get('_action');
  switch (action) {
    case 'sendEmail':
      break;
    case 'sendSMS':
      break;
  }

  return { ok: true };
};

export const loader: LoaderFunction = async ({ request, params }) => {
  const user = await getAuthUser(request);

  // (todo): we can fetch the contract leter no
  // no need to fetch for unnecessary routes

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

  // (todo): remove the similar component
  // just use it inside routes

  return (
    <section className='mb-12 overflow-x-hidden'>
      <section className='flex'>
        <ActionButton
          icon={<MailIcon />}
          action='sendEmail'
          payload={{
            email: contract.contractorEmail,
            content: 'Your contract is expiring soon please update!',
          }}
        >
          Send Email
        </ActionButton>
        <ActionButton
          icon={<PaperAirplaneIcon />}
          className='ml-4'
          action='sendSms'
          payload={{
            phone: contract.contractorPhone,
            content: 'Your contract is expiring soon please update!',
          }}
        >
          Send SMS
        </ActionButton>
      </section>

      <Outlet context={{ contract }} />
    </section>
  );
}

// error-boundary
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

// catch-boundary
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
