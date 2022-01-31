// remix
import { useLoaderData, LoaderFunction, json } from 'remix';

import ContractForm from '~/components/pages/contract/contract';
import { notFound } from 'remix-utils';
import { getAuthUser } from '~/services/auth/index.server';
import { getContractForId } from '~/services/contracts/index.server';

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

  return json({ contract } as LoaderData, {
    headers: {
      'Cache-Control': `private, max-age=10, stale-while-revalidate=10`,
    },
  });
};

// (todo): Add validation and action for update

export default function ContractDetails() {
  const { contract } = useLoaderData<LoaderData>();

  return (
    <ContractForm
      type='edit'
      action='/admin/contracts/upsert'
      contract={contract}
    />
  );
}
