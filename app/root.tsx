// remix
import {
  Meta,
  Links,
  Outlet,
  Scripts,
  LiveReload,
  LinksFunction,
  ScrollRestoration,
} from 'remix';
import type { MetaFunction } from 'remix';

// styles
import tailwindCss from './styles/tailwind.css';

// design-system
import { MantineProvider } from '@mantine/core';
import { NotificationsProvider } from '@mantine/notifications';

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

export default function App() {
  return (
    <html lang='en' className='scroll-smooth'>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width,initial-scale=1' />
        <Meta />
        <Links />
      </head>
      <body>
        <MantineProvider withGlobalStyles withNormalizeCSS>
          <NotificationsProvider position='top-right' limit={3}>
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
