// react
import { useEffect, useState } from 'react';

// remix
import { Form, json, LoaderFunction, Outlet, useLoaderData, Link } from 'remix';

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
  Anchor,
  Breadcrumbs,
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

// constants
import { NAVLINKS } from '~/constants/navbar';
import { UserCard } from '~/components/common/UserCard';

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
            base: 100,
            sm: 300,
          }}
          fixed
          className='bg-gray-800 shadow-lg text-white overflow-hidden'
        >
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
            <Form method='get' action='/auth/logout'>
              <Button type='submit'>Logout</Button>
            </Form>
            <UserCard />
            {/* <h2>User Card Render Here</h2> */}
          </Navbar.Section>
        </Navbar>
      }
    >
      <Outlet />
    </AppShell>
  );
}
