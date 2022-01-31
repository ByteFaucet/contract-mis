// remix
import { json, Outlet, LoaderFunction } from 'remix';

// design-system
import { Group, Navbar, Button, AppShell, ScrollArea } from '@mantine/core';

// components
import { Emblem } from '~/components/common';
import { NavLink } from '~/components/common/NavLink';
import { UserCard } from '~/components/common/UserCard';

// constants
import { NAVLINKS } from '~/constants/navbar';

// services
import * as jwt from '~/services/jwt.server';
import { getUserFromRequest, getUser } from '~/services/user/index.server';

// third-party
import { PlusIcon } from '@primer/octicons-react';

// types
import { generateEtag, notModified } from '~/utils/etag.server';

export const loader: LoaderFunction = async ({ request }) => {
  let { id } = await getUserFromRequest(request);
  let user = await getUser(id);

  let etag = generateEtag(JSON.stringify(user));
  let notModifiedResponse = notModified(request, etag);

  return (
    notModifiedResponse ??
    json(
      { user },
      {
        headers: {
          ETag: etag,
          Vary: 'cookie',
          'x-user': jwt.sign({ user }),
        },
      }
    )
  );
};

export default function AdminLayout() {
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
                  label={link.label}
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
        <Outlet />
      </section>
    </AppShell>
  );
}

export const ErrorBoundary = () => {
  // (todo): add better error boundary for the layout admin route.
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
