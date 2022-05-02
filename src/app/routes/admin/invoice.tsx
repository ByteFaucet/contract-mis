// remix
import { Outlet, useMatches } from "@remix-run/react";

// components
import { AppHeader } from '~/client/components/common';

// third-party
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';

export default function ReferenceNumberLayout() {
  let matches = useMatches();

  let routeWithHandle: {
    title: string;
    showBack: boolean;
    showRefresh: boolean;
  } = matches.map((match) => match.handle).filter(Boolean)?.[0] ?? {
    title: 'चलानी नम्बर',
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
          to='/admin/invoice'
        />
        <Outlet />
      </section>
    </>
  );
}

export const ErrorBoundary = DefaultErrorBoundary;
