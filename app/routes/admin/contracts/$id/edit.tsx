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
  showBack: true,
};

// (todo): Add validation and action for update

export default function ContractDetails() {
  const { contract } = useOutletContext<OutletData>();

  return (
    <ContractForm
      type='edit'
      action='/admin/contracts/upsert'
      contract={contract}
    />
  );
}
