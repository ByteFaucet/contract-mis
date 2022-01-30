// remix
import { Group, Button, Anchor } from '@mantine/core';
import { useOutletContext } from 'remix';
import { Link } from '~/components/common/remix';

import { PencilIcon } from '@primer/octicons-react';

// components
import { ContractDetails } from '~/components/pages/contract';

type OutletData = {
  contract: TContractDetails;
};

export let handle = {
  title: 'Contract Details',
  showBack: true,
};

// (todo): add the loader her to fetch the contract here
// rather than fetching data in the layout route.

export default function ContractDetailsRoute() {
  const { contract } = useOutletContext<OutletData>();

  return (
    <section>
      <Group position='right' className='mb-4 -mt-2'>
        <Anchor
          component={Link}
          prefetch='render'
          to='edit'
          preserveParams
          variant='link'
        >
          <Button
            variant='light'
            className='mt-4'
            leftIcon={<PencilIcon size={12} />}
          >
            <span>Edit Contract</span>
          </Button>
        </Anchor>
      </Group>
      <ContractDetails contract={contract} />
    </section>
  );
}
