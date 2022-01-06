// remix
import {
  Meta,
  Links,
  Outlet,
  Scripts,
  LiveReload,
  LinksFunction,
  ScrollRestoration,
  useMatches,
  LoaderFunction,
  useLoaderData,
} from 'remix';
import type { MetaFunction } from 'remix';

// styles
import tailwindCss from './styles/generated/tailwind.css';

// design-system
import { MantineProvider, ScrollArea } from '@mantine/core';
import { NotificationsProvider } from '@mantine/notifications';

// assets
import TypicalNepali from '../public/assets/nepali-back.png';
import { FlashNotificationProvider } from './components/common/FlashNotification';

// session
import { notificationSession } from '~/services/session.server';

export const links: LinksFunction = () => {
  return [
    {
      rel: 'stylesheet',
      href: tailwindCss,
    },
  ];
};

export const meta: MetaFunction = () => {
  return { title: 'Contract Management Information System' };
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

  const { notification } = useLoaderData();

  return (
    <html lang='en' className='scroll-smooth'>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width,initial-scale=1' />
        <Meta />
        <Links />
      </head>
      <body
        className='overflow-hidden'
        style={{
          backgroundImage: isAuth ? `url(${TypicalNepali})` : 'none',
        }}
      >
        <MantineProvider withGlobalStyles withNormalizeCSS>
          <NotificationsProvider position='top-right' limit={3}>
            <FlashNotificationProvider notification={notification}>
              <ScrollArea
                className='h-screen isolate z-5'
                type='auto'
                offsetScrollbars
              >
                <Outlet />
              </ScrollArea>
            </FlashNotificationProvider>
          </NotificationsProvider>
        </MantineProvider>
        <ScrollRestoration />
        <Scripts />
        {process.env.NODE_ENV === 'development' && <LiveReload />}
      </body>
    </html>
  );
}
