import ContractForm from '~/components/pages/contract/contract';

export const handle = {
  title: 'Create a new contract',
};

// (todo): Add action for creation within this ui
// no need to transfer into upsert

export default function ContractNew() {
  return (
    <section className='mb-24 overflow-x-hidden'>
      <section>
        <ContractForm type='create' action='/admin/contracts/upsert' />
      </section>
    </section>
  );
}
