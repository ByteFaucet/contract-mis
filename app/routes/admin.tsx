// react
import { useEffect, useState } from 'react';

// remix
import {
  Form,
  json,
  LoaderFunction,
  Outlet,
  useLoaderData,
  Link,
  useTransition,
} from 'remix';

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
  LoadingOverlay,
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
import { Emblem } from '~/components/common';
import { transitions } from '@mantine/core/lib/components/Transition/transitions';
import { useNotifications } from '@mantine/notifications';
import { useDebouncedValue, useScrollLock } from '@mantine/hooks';
import { PlusIcon } from '@primer/octicons-react';

export const loader: LoaderFunction = async ({ request }) => {
  const next = new URL(request.url).pathname;

  // (note): Protecting all /admin routes with authentication
  const user = (await authenticator.isAuthenticated(request, {
    failureRedirect: `/auth/login?next=${next}`,
  })) as User;

  return json({ user: await getUser(user.id) });
};

export default function AdminLayout() {
  const transition = useTransition();
  // const notifications = useNotifications();

  const isBusy =
    transition.state === 'submitting' || transition.state === 'loading';

  const [isBusyDebounced] = useDebouncedValue(isBusy, 250, {
    leading: false,
  });

  // useEffect(() => {
  //   const id = setTimeout(() => {
  //     if (isBusy) {
  //       notifications.showNotification({
  //         loading: true,
  //         id: 'Loading Content',
  //         title: 'Loading Content',
  //         message: '',
  //         disallowClose: true,
  //         autoClose: false,
  //       });
  //     }
  //     // only show the loading notification if the transition is still in progress
  //   }, 1000);

  //   return () => {
  //     cancel();
  //     clearTimeout(id);
  //     notifications.hideNotification('Loading Content');
  //   };
  // }, [isBusyDebounced]);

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

export const ErrorBoundary = (...props: any[]) => {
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
