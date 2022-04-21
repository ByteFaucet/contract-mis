import { ActionIcon, Button, Modal, TextInput } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { PencilIcon } from '@primer/octicons-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTransition } from 'remix';
import { Form } from '~/client/components/common/remix';
import { useUser } from '~/client/helpers/hooks';

type EditPaymentProps = {
  id: string;
  payment: TAssociatedPayments;
  action?: string;
  size?: 'small' | 'large';
};

export function EditPayment({
  id,
  payment,
  action = '?index',
  size = 'small',
}: EditPaymentProps) {
  let { office } = useUser();

  let [isEditModalOpen, setEditModalOpen] = useState(false);
  let {
    register,
    formState: { errors },
  } = useForm({
    defaultValues: {
      amount: payment.amount,
    },
  });

  let transition = useTransition();

  let isUpdating =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'editPayment' &&
    transition.submission?.formData.get('id') === id;

  useDidUpdate(() => {
    if (!isUpdating) setEditModalOpen(false);
  }, [isUpdating]);

  return (
    <section>
      {size === 'small' ? (
        <ActionIcon
          color='blue'
          variant='filled'
          className='ml-2'
          onClick={() => setEditModalOpen(true)}
        >
          <PencilIcon />
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          color='blue'
          className='ml-2'
          onClick={() => setEditModalOpen(true)}
          leftIcon={<PencilIcon size={12} />}
        >
          <span>Edit Payment</span>
        </Button>
      )}

      <Modal
        opened={isEditModalOpen}
        size='sm'
        onClose={() => setEditModalOpen(false)}
      >
        <section>
          <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
            <h3
              className='text-lg leading-6 font-medium text-gray-900'
              id='modal-title'
            >
              Edit Payment
            </h3>
          </div>
          <div className='px-4 py-3'>
            <Form method='post' action={action} preserveParams>
              <input hidden name='officeId' value={office.id} />
              <input hidden name='id' value={id} />

              <TextInput
                label={'Payment Amount'}
                data-autofocus
                description={'Amount for received for the payment'}
                {...register('amount', {
                  required: 'Amount is Required',
                })}
                error={errors?.amount}
              />
              <section className='mt-4 sm:flex sm:flex-row-reverse '>
                <Button
                  variant='filled'
                  className='mr-2'
                  color='blue'
                  leftIcon={<PencilIcon size={12} />}
                  type='submit'
                  name='_action'
                  value='updatedPayment'
                >
                  Update Payment
                </Button>
                <Button
                  variant='outline'
                  data-autofocus
                  className='mr-2'
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancel
                </Button>
              </section>
            </Form>
          </div>
        </section>
      </Modal>
    </section>
  );
}
