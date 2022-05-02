import type { EntryContext } from "@remix-run/node";
import { RemixServer } from "@remix-run/react";
import { renderToString } from 'react-dom/server';
import { injectStylesIntoStaticMarkup, getSSRStyles } from '@mantine/ssr';

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  remixContext: EntryContext
) {
  // (todo): Add Internationalization support
  // Here you also ned to initialize i18next using initReactI18next, you should
  // use the same configuration as in your client side.
  // await i18next.use(initReactI18next).init({
  //   supportedLngs: ['en', 'es'],
  //   defaultNS: 'common',
  //   fallbackLng: 'en',
  //   react: { useSuspense: false },
  // });

  // Then you can render your app wrapped in the RemixI18NextProvider as in the
  // entry.client file
  // let markup = renderToString(
  //   <RemixI18NextProvider i18n={i18next}>
  //     <RemixServer context={remixContext} url={request.url} />
  //   </RemixI18NextProvider>
  // );

  let markup = renderToString(
    <RemixServer context={remixContext} url={request.url} />
  );

  responseHeaders.set('Content-Type', 'text/html');

  // (todo): find a way to extract styles to file such that
  // it will be cache and fast

  return new Response(
    '<!DOCTYPE html>' + injectStylesIntoStaticMarkup(markup),
    {
      status: responseStatusCode,
      headers: responseHeaders,
    }
  );
}
