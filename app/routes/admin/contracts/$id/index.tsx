// remix
import { Group, Button, Anchor } from '@mantine/core';
import { json, LoaderFunction, useLoaderData, useOutletContext } from 'remix';
import { Link } from '~/components/common/remix';

import { PencilIcon } from '@primer/octicons-react';

// components
import {
  ConfirmContractDelete,
  ContractDetails,
} from '~/components/pages/contract';
import { notFound } from 'remix-utils';
import { getAuthUser } from '~/services/auth/index.server';
import { getContractForId } from '~/services/contracts/index.server';
import { ToggleProjectActionButton } from '~/components/pages/contract/toggleClosed';
import { generateEtag, notModified } from '~/utils/etag.server';
import { useEffect } from 'react';
import { getEmailTemplatesForContract } from '~/services/templates.server';

type LoaderData = {
  contract: TContractDetails;
  templates: {
    output: 'email';
    flow: 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule';
    to: 'bank' | 'contractor' | 'insurance';
    template: string;
  }[];
};

export let handle = {
  title: 'Contract Details',
  showBack: true,
};

// (todo): add the loader her to fetch the contract here
// rather than fetching data in the layout route.
export const loader: LoaderFunction = async ({ request, params }) => {
  return requireUser(request, async ({ user }) => {
    let contract = await getContractForId(params.id as string, user.office.id);
    if (!contract) throw notFound({ id: params.id });

    // email templates for the
    // @ts-ignore
    let templates = await getEmailTemplatesForContract(user.office, contract);

    let etag = generateEtag(JSON.stringify({ contract, templates }));
    let notModifiedResponse = notModified(request, etag);

    return (
      notModifiedResponse ??
      json({ contract, templates } as LoaderData, {
        headers: {
          ETag: etag,
          Vary: 'cookie',
        },
      })
    );
  });
};

export default function ContractDetailsRoute() {
  const { contract, templates } = useLoaderData<LoaderData>();

  useEffect(() => {
    window.scroll({
      top: 0,
      behavior: 'smooth',
    });
  }, []);

  console.log({ templates });

  return (
    <section>
      <Group position='apart' className='mb-4 -mt-2 items-center mx-2'>
        <section className='mt-4 flex items-center'>
          {contract.isContractClosed ? (
            <Button
              disabled
              variant='filled'
              color='indigo'
              aria-label='Project closed cannot edit'
              leftIcon={<PencilIcon size={12} />}
            >
              <span>Edit Contract</span>
            </Button>
          ) : (
            <Anchor
              component={Link}
              prefetch='render'
              to='edit'
              preserveParams
              variant='link'
            >
              <Button
                variant='filled'
                color='indigo'
                leftIcon={<PencilIcon size={12} />}
              >
                <span>Edit Contract</span>
              </Button>
            </Anchor>
          )}

          <ConfirmContractDelete
            id={contract.id}
            size='large'
            action='/admin/contracts?index'
          />
        </section>

        <section className='mt-4'>
          <ToggleProjectActionButton
            id={contract.id}
            isClosed={contract.isContractClosed}
          />
        </section>
      </Group>
      <ContractDetails contract={contract} templates={templates} />
    </section>
  );
}
