import { LoaderFunction } from 'remix';
import { createPdf } from '~/services/pdf.server';

export let loader: LoaderFunction = async ({ params }) => {
  console.log('[Generating PDF]');

  let pdf = await createPdf({ name: params?.templateName ?? 'Gaurav' });
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Cache-Control': `max-age=${60 * 60 * 24 * 365}`,
    },
  });
};
