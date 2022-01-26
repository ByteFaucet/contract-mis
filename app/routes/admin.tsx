// remix
import { json, Outlet, useTransition, LoaderFunction } from 'remix';

// design-system
import {
  Group,
  Navbar,
  Button,
  AppShell,
  ScrollArea,
  LoadingOverlay,
} from '@mantine/core';

// hooks
import { useDebouncedValue } from '@mantine/hooks';

// components
import { Emblem } from '~/components/common';
import { NavLink } from '~/components/common/NavLink';
import { UserCard } from '~/components/common/UserCard';

// constants
import { NAVLINKS } from '~/constants/navbar';

// services
import { getUser } from '~/services/user/index.server';
import { authenticator } from '~/services/auth/index.server';

// third-party
import { PlusIcon } from '@primer/octicons-react';

// types
import type { User } from '@prisma/client';
import { db } from '~/utils/db.server';
import { generateEtag } from '~/utils/etag.server';
import { useTimedBusy } from '~/hooks/useTimedBusy';
import { notFound } from 'remix-utils';

export const loader: LoaderFunction = async ({ request }) => {
  const url = new URL(request.url);
  const next = `${url.pathname}?${url.searchParams.toString()}`;

  // (note): Protecting all /admin routes with authentication
  const authUser = (await authenticator.isAuthenticated(request, {
    failureRedirect: `/auth/login?next=${next}`,
  })) as User;

  const user = await getUser(authUser.id);

  if (!user) throw notFound({ message: 'User not found' });

  return json(
    { user },
    {
      headers: {
        'Cache-Control': 'private, max-age=300, stale-while-revalidate=300',
        ETag: generateEtag(user.updatedAt.toDateString()),
      },
    }
  );
};

export default function AdminLayout() {
  const [isBusy] = useTimedBusy();

  return (
    <AppShell
      fixed
      navbar={
        <Navbar
          fixed
          width={{
            base: 100,
            sm: 232,
          }}
          className='bg-gray-800 shadow-lg text-white overflow-hidden w-100px sm:w-[232px] border-0'
        >
          <Navbar.Section className='grid place-content-center  mt-6'>
            <div className='h-12 w-12 sm:h-32 sm:w-32'>
              <Emblem />
            </div>
          </Navbar.Section>
          <Navbar.Section
            grow
            component={ScrollArea}
            className='p-4 mx-auto sm:mx-0'
          >
            <Group direction='column' grow spacing='sm'>
              {NAVLINKS.map((link) => (
                <NavLink
                  icon={link.icon}
                  key={link.to}
                  to={link.to}
                  prefetch='intent'
                >
                  {link.label}
                </NavLink>
              ))}
            </Group>
          </Navbar.Section>

          <Navbar.Section className='text-center'>
            <UserCard />
          </Navbar.Section>
        </Navbar>
      }
    >
      <section className='mb-8 w-full h-full relative'>
        <LoadingOverlay visible={isBusy} />
        <Outlet />
      </section>
    </AppShell>
  );
}

export const ErrorBoundary = () => {
  return (
    <div>
      <a href='/admin/dashboard'>
        <Button variant='outline' leftIcon={<PlusIcon size={12} />}>
          <span>Back</span>
        </Button>
      </a>
    </div>
  );
};
