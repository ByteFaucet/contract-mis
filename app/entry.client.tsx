import { hydrate } from 'react-dom';
import { RemixBrowser } from 'remix';
import { NotificationsProvider } from '@mantine/notifications';
import { MantineProvider, ScrollArea, Button, Paper } from '@mantine/core';

// (todo): Add Internationalization support
// i18next
//   .use(initReactI18next)
//   .init({
//     supportedLngs: ['en', 'np'],
//     defaultNS: 'common',
//     fallbackLng: 'en',
//     react: { useSuspense: false },
//   })
//   .then(() => {
//     return hydrate(
//       <RemixI18NextProvider i18n={i18next}>
//         <RemixBrowser />
//       </RemixI18NextProvider>,
//       document
//     );
//   });

hydrate(
  <MantineProvider withGlobalStyles withNormalizeCSS>
    <NotificationsProvider>
      <RemixBrowser />
    </NotificationsProvider>
  </MantineProvider>,
  document
);
