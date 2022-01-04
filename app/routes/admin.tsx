// react
import { useEffect, useState } from 'react';

// remix
import { Form, json, LoaderFunction, Outlet, useLoaderData } from 'remix';

// design-system
import {
  Text,
  Group,
  Burger,
  Header,
  Navbar,
  AppShell,
  MediaQuery,
  Button,
  ScrollArea,
  useMantineTheme,
  Image,
} from '@mantine/core';

// components
import { NavLink } from '~/components/common/NavLink';

// services
import { getUser } from '~/services/user/index.server';
import { authenticator } from '~/services/auth/index.server';
import { User } from '@prisma/client';

import Logo from '../../public/assets/logo.png';
import LogoSmall from '../../public/assets/logo-small.png';

import clsx from 'clsx';

export const loader: LoaderFunction = async ({ request }) => {
  const next = new URL(request.url).pathname;

  // (note): Protecting all /admin routes with authentication
  const user = (await authenticator.isAuthenticated(request, {
    failureRedirect: `/auth/login?next=${next}`,
  })) as User;

  return json({ user: await getUser(user.id) });
};

export default function AdminLayout() {
  return (
    <AppShell
      fixed
      navbar={
        <Navbar
          width={{
            base: 125,
            sm: 300,
          }}
          fixed
          className='shadow bg-gray-50'
        >
          <Navbar.Section>
            <h2>Brand</h2>
          </Navbar.Section>
          <Navbar.Section grow mt='lg' component={ScrollArea} className='p-4'>
            <Group direction='column' grow spacing='xl'>
              <NavLink to='dashboard' prefetch='intent'>
                Dashboard
              </NavLink>
              <NavLink to='contracts' prefetch='intent'>
                Contracts
              </NavLink>
              <NavLink to='users' prefetch='intent'>
                Users
              </NavLink>
              <NavLink to='settings' prefetch='intent'>
                Settings
              </NavLink>
              <Form method='get' action='/auth/logout'>
                <Button type='submit'>Logout</Button>
              </Form>
            </Group>
          </Navbar.Section>

          <Navbar.Section>
            <h2>User Card Render Here</h2>
          </Navbar.Section>
        </Navbar>
      }
    >
      <Outlet />
    </AppShell>
  );
}
