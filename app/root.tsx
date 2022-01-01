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
import { MantineProvider } from '@mantine/core';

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
    <html lang='en'>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width,initial-scale=1' />
        <Meta />
        <Links />
      </head>
      <body>
        <MantineProvider withGlobalStyles withNormalizeCSS>
          <Outlet />
        </MantineProvider>
        <ScrollRestoration />
        <Scripts />
        {process.env.NODE_ENV === 'development' && <LiveReload />}
      </body>
    </html>
  );
}
