// remix
import { ActionFunction } from "@remix-run/node";
import { Outlet, useMatches } from "@remix-run/react";

// components
import { AppHeader } from '~/client/components/common';

// third-party
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { handleApplicationAction } from '~/server/services/actions';

export default function ContractsLayout() {
  let matches = useMatches();

  let routeWithHandle: {
    title: string;
    showBack: boolean;
    showRefresh: boolean;
  } = matches.map((match) => match.handle).filter(Boolean)?.[0] ?? {
    title: 'Contracts',
    showBack: false,
    showRefresh: true,
  };

  return (
    <>
      <section className='mr-4'>
        <AppHeader
          title={routeWithHandle.title}
          showBack={routeWithHandle.showBack}
          showRefresh={routeWithHandle.showRefresh}
          to='/admin/contracts'
        />
        <Outlet />
      </section>
    </>
  );
}

export let action: ActionFunction = handleApplicationAction;

export const ErrorBoundary = DefaultErrorBoundary;
