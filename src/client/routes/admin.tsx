// remix
import { json, Outlet, LoaderFunction } from 'remix';

// design-system
import { Group, Navbar, AppShell, ScrollArea } from '@mantine/core';

// components
import { Emblem } from '~/client/components/common';
import { NavLink } from '~/client/components/common/NavLink';
import { UserCard } from '~/client/components/common/UserCard';

// constants
import { NAVLINKS } from '~/client/helpers/constants/navbar';

// types
import { generateEtag, notModified } from '~/shared/utils/etag.server';

import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { requireUser } from '~/shared/utils/requireUser.server';

export const loader: LoaderFunction = async ({ request, context }) => {
  return requireUser(request, async ({ user }) => {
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
          },
        }
      )
    );
  });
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

export let ErrorBoundary = DefaultErrorBoundary;
