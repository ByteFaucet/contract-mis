// remix
import { Outlet, useMatches, LoaderFunction } from 'remix';

// design-system
import { Button } from '@mantine/core';

// components
import { AppHeader } from '~/components/common';

// third-party
import { PlusIcon } from '@primer/octicons-react';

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
        />
        <Outlet />
      </section>
    </>
  );
}

export const ErrorBoundary = (...props: any[]) => {
  return (
    <div>
      <a href='/admin/contracts'>
        <Button variant='outline' leftIcon={<PlusIcon size={12} />}>
          <span>Back</span>
        </Button>
      </a>
    </div>
  );
};
