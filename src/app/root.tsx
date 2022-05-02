// remix
import type { MetaFunction } from "@remix-run/node";
import { LinksFunction, LoaderFunction } from "@remix-run/node";

import {
  Links,
  LiveReload,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useCatch,
  useLoaderData,
  useMatches,
} from "@remix-run/react";

// styles
import tailwindCss from './styles/generated/tailwind.css';

// design-system
import { NotificationsProvider } from '@mantine/notifications';
import { MantineProvider, Button, Paper } from '@mantine/core';

// third-party
import { ArrowLeftIcon } from '@primer/octicons-react';

// components
import { FlashNotificationProvider } from './components/common/FlashNotification';

// assets
import TypicalNepali from '~/assets/nepali-back.png';

// session
import { notificationSession } from '~/server/services/index.server';
import { Emblem } from '~/client/components/common';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import HelperWidget from './components/Widget';

export const links: LinksFunction = () => {
  return [
    {
      rel: 'stylesheet',
      href: tailwindCss,
    },
    // Google Fonts
    {
      rel: 'preconnect',
      href: 'https://fonts.googleapis.com',
    },
    {
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
      crossOrigin: 'anonymous',
    },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap',
    },
  ];
};

export const meta: MetaFunction = () => {
  return {
    title: 'Contract Management Information System',
    description:
      'Information management system for government based contracts for respective public offices. ',
  };
};

export const loader: LoaderFunction = async ({ request }) => {
  const notifySession = await notificationSession.getSession(
    request.headers.get('Cookie')
  );
  const notification = notifySession.get('__notification__') || null;

  return { notification };
};

export default function App() {
  // check if auth and apply the banner
  const isAuth =
    useMatches().filter(({ pathname }) => pathname === '/auth').length > 0;

  const { notification } = useLoaderData() ?? {};

  return (
    <html lang='en' className='scroll-smooth'>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width,initial-scale=1' />
        <Meta />
        <Links />
      </head>
      <body
        className='isolate'
        style={{
          backgroundImage: isAuth ? `url(${TypicalNepali})` : 'none',
        }}
      >
        {!isAuth && <HelperWidget />}
        <MantineProvider withGlobalStyles withNormalizeCSS>
          <NotificationsProvider position='top-center' limit={3}>
            <FlashNotificationProvider notification={notification} />
            <Outlet />
          </NotificationsProvider>
        </MantineProvider>
        <ScrollRestoration />
        <Scripts />
        {process.env.NODE_ENV === 'development' && <LiveReload />}
      </body>
    </html>
  );
}

export function CatchBoundary() {
  const caught = useCatch();

  if (caught.status !== 404) {
    throw new Error('Unexpected error');
  }

  return (
    <html>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width,initial-scale=1' />
        <Links />
      </head>
      <body
        className='overflow-hidden'
        style={{
          backgroundImage: `url(${TypicalNepali})`,
        }}
      >
        <div className='h-screen w-screen '>
          <Paper
            p='xl'
            shadow='xl'
            className='max-w-lg mx-auto my-20 md:mt-24 lg:mt-32 grid gap-4'
          >
            <div className='grid place-content-center'>
              <div className='h-48 w-48'>
                <Emblem />
              </div>
            </div>
            <h2 className='font-bold text-gray-700 text-2xl text-center'>
              Page Not Found
            </h2>
            <section className='flex justify-center'>
              <a href='/'>
                <Button
                  variant='outline'
                  leftIcon={<ArrowLeftIcon size={12} />}
                >
                  <span>Go Back</span>
                </Button>
              </a>
            </section>
          </Paper>
        </div>
        <Scripts />
        <LiveReload />
      </body>
    </html>
  );
}

export let ErrorBoundary = DefaultErrorBoundary;
