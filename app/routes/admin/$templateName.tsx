import { LoaderFunction } from 'remix';
import { createPdf } from '~/services/pdf.server';

export let loader: LoaderFunction = async ({ params }) => {
  console.log('[Generating PDF]');

  let html = await createPdf({ name: params?.templateName ?? 'Gaurav' });

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html',
      'Cache-Control': `max-age=${60 * 60 * 24 * 365}`,
    },
  });
};
