import ContractForm from '~/components/pages/contract/contract';

export const handle = {
  title: 'Create a new contract',
};

export default function ContractNew() {
  return (
    <section className='mb-24 overflow-x-hidden'>
      <section>
        <ContractForm type='create' action='/admin/contracts/upsert' />
      </section>
    </section>
  );
}
