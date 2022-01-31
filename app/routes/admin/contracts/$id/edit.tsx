// remix
import { useLoaderData, LoaderFunction, json } from 'remix';

import {
  ConfirmContractDelete,
  ContractEditForm,
} from '~/components/pages/contract';
import { notFound } from 'remix-utils';
import { getAuthUser } from '~/services/auth/index.server';
import { getContractForId } from '~/services/contracts/index.server';
import { Button, Group } from '@mantine/core';
import { ToggleProjectActionButton } from '~/components/pages/contract/toggleClosed';
import { generateEtag, notModified } from '~/utils/etag.server';
import { PencilIcon, FileDiffIcon } from '@primer/octicons-react';

type LoaderData = {
  contract: TContractDetails;
};

export const handle = {
  title: 'Edit Contract',
  showBack: true,
};

export const loader: LoaderFunction = async ({ request, params }) => {
  const user = await getAuthUser(request);

  let contract = await getContractForId(params.id as string, user.office.id);
  if (!contract) throw notFound({ id: params.id });

  let etag = generateEtag(JSON.stringify(contract));
  let notModifiedResponse = notModified(request, etag);

  return (
    notModifiedResponse ??
    json({ contract } as LoaderData, {
      headers: {
        ETag: etag,
        Vary: 'cookie',
      },
    })
  );
};

// (todo): Add validation and action for update

export default function ContractDetails() {
  const { contract } = useLoaderData<LoaderData>();

  return (
    <section>
      <Group position='apart' className='mb-4 mt-2 items-center mx-2'>
        <Button
          variant='filled'
          color='indigo'
          leftIcon={<FileDiffIcon size={12} />}
        >
          <span>Update Contract</span>
        </Button>
        <section>
          <ToggleProjectActionButton
            id={contract.id}
            isClosed={contract.isContractClosed}
          />
        </section>
      </Group>
      <ContractEditForm contract={contract} />
    </section>
  );
}
