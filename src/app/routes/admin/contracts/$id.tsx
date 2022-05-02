// remix
import { useNotifications } from '@mantine/notifications';
import { ArrowLeftIcon, TelescopeIcon } from '@primer/octicons-react';
import { CatchBoundaryComponent } from '@remix-run/server-runtime/routeModules';
import { useEffect } from 'react';
import { ActionFunction } from "@remix-run/node";
import { Outlet, useCatch, useNavigate } from "@remix-run/react";
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
// components
import { Link } from '~/client/components/common/remix';
import { handleApplicationAction } from '~/server/services/index.server';

export let action: ActionFunction = handleApplicationAction;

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
