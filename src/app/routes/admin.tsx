// remix
import { json, LoaderFunction } from '@remix-run/node';
import { Outlet } from '@remix-run/react';

// design-system
import { Group, Navbar, AppShell, ScrollArea } from '@mantine/core';

// components
import { Emblem, NavLink, UserCard } from '~/client/components/common';

// constants
// import { motion } from 'framer-motion';
import { NAVLINKS } from '~/client/helpers/constants/navbar';

// types
import { generateEtag, notModified } from '~/shared/utils/etag.server';

import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { requireUser } from '~/shared/utils/requireUser.server';
import { useUser } from '../helpers/hooks';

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

const marqueeVariants = {
  animate: {
    y: [125, -125],
    transition: {
      y: {
        repeat: Infinity,
        repeatType: 'loop',
        duration: 3.5,
        ease: 'linear',
      },
    },
  },
};

export default function AdminLayout() {
  let user = useUser();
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
          <Navbar.Section className='mt-6'>
            <div className='grid place-content-center w-full'>
              <div className='h-12 w-12 sm:h-32 sm:w-32'>
                <Emblem />
              </div>
            </div>
            <div className='h-32 overflow-hidden'>
              <div className='font-noto text-center text-blue-100 text-sm'>
                <p>{user.office.province} सरकार</p>
                {user.office.letterHeadTitle.split('\n').map((para) => (
                  <p key={para}>{para}</p>
                ))}
                {user.office.letterHeadSubtitle.split('\n').map((para) => (
                  <p key={para} className='font-bold text-lg'>
                    {para}
                  </p>
                ))}
                <p className='font-semibold'>
                  {user.office.province}, {user.office.district}
                </p>
              </div>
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

          <Navbar.Section>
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
