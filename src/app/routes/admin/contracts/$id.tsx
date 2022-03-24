// remix
import {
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
  redirect,
} from 'remix';

// prisma
import { db } from '~/server/db/index.server';

// services
import { getAuthUser } from '~/server/services/auth/index.server';

// third-party
import { notFound } from 'remix-utils';

// components
import { Link } from '~/client/components/common/remix';

import { PlusIcon, TelescopeIcon, ArrowLeftIcon } from '@primer/octicons-react';

// types
import type { Contract } from '@prisma/client';
import { Anchor, Button } from '@mantine/core';
import { CatchBoundaryComponent } from '@remix-run/server-runtime/routeModules';
import { useNotifications } from '@mantine/notifications';
import { useEffect } from 'react';
import { useScrollIntoView } from '@mantine/hooks';
import {
  getContractForId,
  createApg,
  updateApg,
  deleteApg,
} from '~/server/services/contracts/index.server';
import { editAPGSchema, newAPGSchema } from '~/shared/schema/contract';

import invariant from 'tiny-invariant';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { requireUser } from '~/shared/utils/requireUser.server';

export let action: ActionFunction = async ({ request, params }) => {
  return requireUser(request, async ({ user }) => {
    let form = await request.formData();
    let _action = form.get('_action') as Extract<
      TActions,
      'editAPG' | 'createAPG' | 'deleteAPG'
    >;

    invariant(
      ['editAPG', 'createAPG', 'deleteAPG'].includes(_action),
      'Invalid APG Action'
    );

    try {
      switch (_action) {
        case 'createAPG':
          let {
            _action: newAction,
            contractId: createContractId,
            // (todo): remove this
            officeId: createOfficeId,
            ...createAPGData
          } = newAPGSchema.parse(form);

          return await createApg(
            request,
            {
              contractId: createContractId as string,
              officeId: user.office.id,
              createAPGData: {
                ...createAPGData,
                office: {
                  connect: {
                    id: user.office.id,
                  },
                },
                contract: {
                  connect: {
                    id: createContractId as string,
                  },
                },
              },
            },
            request.url
          );
        case 'editAPG':
          let {
            _action: editAction,
            id,
            // (todo): remove this
            officeId: editOfficeId,
            contractId: updateContractId,
            ...updateAPGData
          } = editAPGSchema.parse(form);

          return await updateApg(request, {
            id: id!,
            contractId: updateContractId!,
            officeId: user.office.id,
            updateAPGData,
          });
        case 'deleteAPG':
          let {
            _action: deleteAction,
            id: deleteAPGId,
            contractId: deleteAPGContractId,
            officeId: deleteAPGOfficeId,
          } = Object.fromEntries(form);
          return await deleteApg(request, {
            id: deleteAPGId as string,
            contractId: deleteAPGContractId as string,
            officeId: user.office.id,
          });
      }
    } catch (error) {
      console.log(`Handling ${_action} error: `, { error });
    } finally {
      return redirect(`/admin/contracts/${params.id}`);
    }
  });
};

export default function ContractDetails() {
  return (
    <section className='mb-12 overflow-x-hidden'>
      <section className='mb-12 overflow-x-hidden'>
        <section>
          <Outlet />
        </section>
      </section>
    </section>
  );
}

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
    }
  }, [caught.status]);

  switch (caught.status) {
    case 404:
      return (
        <section className='w-full grid place-content-center h-64 bg-gray-50 rounded border'>
          <section className='text-center text-gray-500'>
            <TelescopeIcon size={32} />
          </section>
          <p className='font-bold text-gray-500'>
            Contract with id {caught.data?.id} not found
          </p>

          <section className='grid place-content-center my-4 w-full'>
            <Link
              to='/admin/contracts'
              className='flex items-center text-blue-600 mr-2 flex-shrink-0 mb-2'
              preserveParams
            >
              <ArrowLeftIcon />
              <span className='ml-2 text-sm flex-shrink-0'>Go back</span>
            </Link>
          </section>
        </section>
      );
    default:
      return (
        <section className='w-full grid place-content-center h-64 bg-gray-50 rounded border'>
          <section className='text-center text-gray-500'>
            <TelescopeIcon size={32} />
          </section>
          <p className='font-bold text-gray-500'>
            Error retriving contract. Please try again
          </p>

          <section className='grid place-content-center my-4 w-full'>
            <Link
              to='/admin/contracts'
              className='flex items-center text-blue-600 mr-2 flex-shrink-0 mb-2'
              preserveParams
            >
              <ArrowLeftIcon />
              <span className='ml-2 text-sm flex-shrink-0'>Go back</span>
            </Link>
          </section>
        </section>
      );
  }
};

export let ErrorBoundary = DefaultErrorBoundary;
