import { Button, Modal } from '@mantine/core';
import { AdvancedPaymentGuarantee } from '@prisma/client';
import { useState } from 'react';
import { useUser } from '~/hooks';
import { PlusIcon } from '@primer/octicons-react';
import { Form, useFetcher, useFetchers } from 'remix';
import { ContentEditSection } from './ContentEditForm';
import { useForm } from 'react-hook-form';
import { mapErrorToMessage } from '~/utils/form';

type Maybe<T> = {
  [P in keyof T]?: T[P];
};

type APGEditFormProps = {
  apg: Maybe<AdvancedPaymentGuarantee>;
  type: 'edit' | 'create';
};

function APGForm({
  apg: {
    no,
    amount,
    bankEmail,
    bankName,
    completionDate,
    description,
    issuedDate,
  },
  type = 'edit',
}: APGEditFormProps) {
  let user = useUser();

  let [isEditFormOpen, setEditFormOpen] = useState(false);
  let {
    control,
    formState: { errors: formErrors },
  } = useForm({
    defaultValues: {
      no,
      amount,
      bankEmail,
      bankName,
      completionDate,
      description,
      issuedDate,
    },
  });

  let apgFormHandle = useFetcher();

  let errors = mapErrorToMessage(formErrors);

  return (
    <>
      <Button
        variant={type === 'edit' ? 'light' : 'filled'}
        color='indigo'
        onClick={() => setEditFormOpen(true)}
        leftIcon={<PlusIcon size={12} />}
      >
        {type === 'edit' ? 'Edit' : 'Create Advanced Payment Guarantees'}
      </Button>
      <Modal
        title='Edit Advanced Payment Guarantee'
        opened={isEditFormOpen}
        size='lg'
        onClose={() => setEditFormOpen((state) => false)}
      >
        <section>
          <Form
            method='post'
            id='apg-form'
            className='grid grid-cols-1 lg:grid-cols-2 gap-4 mb-2'
          >
            <ContentEditSection
              name='no'
              label='APG Number'
              description='Advanced Payment Guarantee Number'
              type='text'
              errorMessage={errors?.no}
              required
              control={control}
            />
            <ContentEditSection
              name='amount'
              label='APG Amount'
              description='Advanced Payment Guarantee Amount'
              type='amount'
              required
              control={control}
            />
            <ContentEditSection
              name='bankName'
              label='Bank Name'
              description='APG issuing bank name'
              type='text'
              required
              control={control}
            />
            <ContentEditSection
              name='bankEmail'
              label='Bank Email'
              description='APG issuing bank email'
              type='text'
              required
              control={control}
            />
            <section className='col-span-2'>
              <ContentEditSection
                name='issuedDate'
                label='APG Issued Date'
                description='Advanced Payment Guarantee Issued Date'
                type='date'
                required
                control={control}
              />
            </section>
            <section className='col-span-2'>
              <ContentEditSection
                name='completionDate'
                label='APG Completion Date'
                description='Advanced Payment Guarantee Completion Date'
                type='date'
                required
                control={control}
              />
            </section>
          </Form>
          <div className='py-3 flex-col flex sm:flex-row-reverse'>
            <Button
              type='submit'
              form='apg-form'
              name='_action'
              value={`${type}APG`}
              fullWidth
              variant='filled'
              color='indigo'
              className='mb-2 sm:mb-0'
              onClick={() => setEditFormOpen(true)}
              leftIcon={<PlusIcon size={12} />}
            >
              {type === 'edit' ? 'Update' : 'Create'}
            </Button>
            <Button
              fullWidth
              variant='outline'
              data-autofocus
              className='mr-0 sm:mr-2'
              onClick={() => setEditFormOpen((state) => false)}
            >
              Cancel
            </Button>
          </div>
        </section>
      </Modal>
    </>
  );
}

export { APGForm };
