// remix
import { Anchor, Button, Group } from '@mantine/core';
import { PencilIcon } from '@primer/octicons-react';
import { useEffect } from 'react';
import { ActionFunction, json, LoaderFunction, useLoaderData } from 'remix';
import { notFound } from 'remix-utils';
import { Link } from '~/client/components/common/remix';
// components
import {
  ConfirmContractDelete,
  ContractDetails,
} from '~/client/components/pages/contract';
import { ToggleProjectActionButton } from '~/client/components/pages/contract/toggleClosed';
import {
  getContractForId,
  getEmailTemplatesForContract,
  handleApplicationAction,
} from '~/server/services/index.server';
import { generateEtag, notModified } from '~/shared/utils/etag.server';
import { requireUser } from '~/shared/utils/requireUser.server';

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

export const action: ActionFunction = handleApplicationAction;

// (todo): add the loader her to fetch the contract here
// rather than fetching data in the layout route.
export const loader: LoaderFunction = async ({ request, params }) => {
  return requireUser(request, async ({ user }) => {
    let contract = await getContractForId(params.id as string, user.office.id);
    if (!contract) throw notFound({ id: params.id });

    // email templates for the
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
              prefetch='intent'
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
