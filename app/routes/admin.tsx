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

export const loader: LoaderFunction = async ({ request }) => {
  const url = new URL(request.url);
  const next = `${url.pathname}?${url.searchParams.toString()}`;

  // (note): Protecting all /admin routes with authentication
  const user = (await authenticator.isAuthenticated(request, {
    failureRedirect: `/auth/login?next=${next}`,
  })) as User;

  const { updatedAt } = await db.user.findFirst({
    where: {
      id: user.id,
    },
    select: {
      updatedAt: true,
    },
    rejectOnNotFound: () => {
      throw new Response('Not-found', {
        status: 404,
      });
    },
  });

  return json(
    { user: await getUser(user.id) },
    {
      headers: {
        'Cache-Control': 'private, max-age=5, stale-while-revalidate=5',
        ETag: generateEtag(updatedAt.toDateString()),
      },
    }
  );
};

export default function AdminLayout() {
  const transition = useTransition();

  const isBusy =
    transition.state === 'submitting' || transition.state === 'loading';

  const [isBusyDebounced] = useDebouncedValue(isBusy, 250, {
    leading: false,
  });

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
        <LoadingOverlay visible={isBusyDebounced} />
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
