// components
import ContractForm from '~/components/pages/contract/contract';

// services
import { getUserFromRequest } from '~/services/user/index.server';

// utils
import { getNotifySession } from '~/utils/notification.server';

// types
import type { ActionFunction } from 'remix';

export const handle = {
  title: 'Create a new contract',
  showBack: true,
};

// (todo): Add action for creation within this ui
// no need to transfer into upsert
export let action: ActionFunction = async ({ request }) => {
  let notification = await getNotifySession(request);

  let {
    id,
    office: { id: officeId },
  } = await getUserFromRequest(request);
};

export default function ContractNew() {
  return (
    <section className='mb-24 overflow-x-hidden'>
      <section>
        <ContractForm type='create' />
      </section>
    </section>
  );
}
