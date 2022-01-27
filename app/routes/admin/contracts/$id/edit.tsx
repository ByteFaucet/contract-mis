// remix
import { useOutletContext, ActionFunction } from 'remix';

// types
import type { Contract } from '@prisma/client';

import ContractForm from '~/components/pages/contract/contract';

type OutletData = {
  contract: Contract;
};

export const handle = {
  title: 'Edit Contract',
};

// (todo): Add validation and action for update

export default function ContractDetails() {
  const { contract } = useOutletContext<OutletData>();

  return (
    <section className='mb-12 overflow-x-hidden'>
      <section>
        <ContractForm
          type='edit'
          action='/admin/contracts/upsert'
          contract={contract}
        />
      </section>
    </section>
  );
}
