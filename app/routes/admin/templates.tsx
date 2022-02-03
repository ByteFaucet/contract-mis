// components
import { useUuid } from '@mantine/hooks';
import { useState } from 'react';
import { LoaderFunction, useLoaderData } from 'remix';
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

export default function TemplatesLayout() {
  let { name, tag } = useLoaderData();
  let [isLoading, setIsLoading] = useState(false);
  return (
    <section>
      <section className='w-[720px] h-[720px]'>
        <iframe
          className='w-[720px] h-[720px]'
          src={`/admin/${name}.pdf?hash=${tag}`}
        >
          <section>Loading...</section>
        </iframe>
      </section>

      <a href={`/admin/${name}.pdf?hash=${tag}`} download>
        Download Pdf
      </a>
    </section>
  );
}
