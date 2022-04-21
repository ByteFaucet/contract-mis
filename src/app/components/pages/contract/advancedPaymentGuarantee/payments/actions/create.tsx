import { ActionIcon, Button, Modal, TextInput } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { PlusIcon } from '@primer/octicons-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSubmit, useTransition } from 'remix';
import { Form } from '~/client/components/common/remix';
import { useUser } from '~/client/helpers/hooks';
import { toFormData } from '~/client/shared/utils/form';

type EditPaymentProps = {
  apgId: string;
  action?: string;
  size?: 'small' | 'large';
};

export function CreatePayment({
  apgId,
  action = '?index',
  size = 'small',
}: EditPaymentProps) {
  let { office } = useUser();

  let [isCreateModalOpen, setCreateModalOpen] = useState(false);
  let submit = useSubmit();
  let {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  let transition = useTransition();

  let isCreating =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'createPayment' &&
    transition.submission?.formData.get('apgId') === apgId;

  useDidUpdate(() => {
    if (!isCreating) setCreateModalOpen(false);
  }, [isCreating]);

  return (
    <section>
      {size === 'small' ? (
        <ActionIcon
          color='blue'
          variant='filled'
          onClick={() => setCreateModalOpen(true)}
        >
          <PlusIcon />
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          color='blue'
          onClick={() => setCreateModalOpen(true)}
          leftIcon={<PlusIcon size={12} />}
        >
          <span>Create Payment</span>
        </Button>
      )}

      <Modal
        opened={isCreateModalOpen}
        size='sm'
        onClose={() => setCreateModalOpen(false)}
      >
        <section>
          <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
            <h3
              className='text-lg leading-6 font-medium text-gray-900'
              id='modal-title'
            >
              Create Payment
            </h3>
          </div>
          <div className='px-4 py-3'>
            <Form
              method='post'
              action={action}
              onSubmit={handleSubmit((values) => {
                console.log({ values, errors });
                submit(toFormData(values), { method: 'post', action });
              })}
            >
              <input hidden name='officeId' value={office.id} />
              <input hidden name='apgId' value={apgId} />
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
                  fullWidth
                  className='mr-2'
                  color='blue'
                  leftIcon={<PlusIcon size={12} />}
                  type='submit'
                  name='_action'
                  value='createPayment'
                >
                  Create Payment
                </Button>
                <Button
                  variant='outline'
                  data-autofocus
                  fullWidth
                  className='mr-2'
                  onClick={() => setCreateModalOpen(false)}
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
