// components
import { useUuid } from '@mantine/hooks';
import { useEffect, useRef, useState } from 'react';
import { LoaderFunction, useFetcher, useLoaderData } from 'remix';
import { UnderContruction } from '~/components/common';
import { createPdf } from '~/services/pdf.server';
import { generateEtag, getEmailTemplates } from '~/utils/etag.server';

export let loader: LoaderFunction = async ({ request }) => {
  let url = new URL(request.url);

  let name = url.searchParams.get('name') ?? 'Gaurav';
  let html = await createPdf({ name });

  return {
    name,
    html,
    tag: generateEtag(name + new Date().toISOString()),
    dir: await getEmailTemplates(),
  };
};

function TemplateViewer({ name, tag }: { name: string; tag: string }) {
  let fetcher = useFetcher();
  let printRef = useRef<HTMLIFrameElement | null>(null);

  let isLoading = fetcher.state === 'loading';

  useEffect(() => {
    fetcher.load(`/admin/${name}?hash=${tag}`);
  }, [name]);

  function print() {
    if (!printRef.current) return;
    printRef.current.contentWindow?.print();
  }

  return (
    <section>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <section className='flex justify-start w-full'>
          <section className='h-[720px] border rounded p-4 w-[720px]'>
            <iframe
              ref={printRef}
              srcDoc={`${fetcher.data ?? ''}`}
              className='w-full h-full'
            ></iframe>
          </section>
        </section>
      )}
    </section>
  );
}

export default function TemplatesLayout() {
  let { dir } = useLoaderData();

  return (
    <section>
      {dir.map(
        ({
          output,
          to,
          flow,
          template,
        }: {
          output: string;
          to: string;
          flow: string;
          template: string;
        }) => {
          return (
            <section>
              <h1>
                {output}: {to}: {flow}
              </h1>
              <section>
                {output === 'email' ? (
                  <section className='flex justify-start w-full'>
                    <section className='h-[720px] border rounded p-4 w-[720px]'>
                      <iframe
                        srcDoc={template}
                        className='w-full h-full'
                      ></iframe>
                    </section>
                  </section>
                ) : (
                  <p>{template}</p>
                )}
              </section>
            </section>
          );
        }
      )}
    </section>
  );
}
