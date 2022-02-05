// components
import { useUuid } from '@mantine/hooks';
import { useEffect, useRef, useState } from 'react';
import { LoaderFunction, useFetcher, useLoaderData } from 'remix';
import { UnderContruction } from '~/components/common';
import { generateEtag } from '~/utils/etag.server';

export let loader: LoaderFunction = async ({ request }) => {
  let url = new URL(request.url);

  let name = url.searchParams.get('name') ?? 'Gaurav';

  return {
    name,
    tag: generateEtag(name),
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
        <section className='w-[720px] h-[720px]'>
          <section className='flex justify-end'>
            <button onClick={print}>Print</button>
          </section>
          <iframe ref={printRef} srcDoc={`${fetcher.data ?? ''}`}></iframe>
        </section>
      )}
    </section>
  );
}

export default function TemplatesLayout() {
  let { name, tag } = useLoaderData();
  let [isLoading, setIsLoading] = useState(false);
  return (
    <section>
      <section className='w-[720px] h-[720px]'>
        <TemplateViewer name={name} tag={tag} />
      </section>
    </section>
  );
}
