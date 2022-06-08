import { zodResolver } from '@hookform/resolvers/zod';
import { ActionIcon, Button, Modal } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { PlusIcon } from '@primer/octicons-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSubmit, useTransition } from "@remix-run/react";
import { HiddenInputFieldset } from '~/client/components/common';
import { Form } from '~/client/components/common/remix';
import {
  newPaymentSchema,
  CreatePaymentSchema,
} from '~/client/shared/schema/payment';
import { toFormData } from '~/client/shared/utils/form';
import { ContentEditSection } from '../../../sections/ContentEditForm';

type CreatePaymentProps = {
  apgId: string;
  contractId: string;

  action?: string;
  size?: 'small' | 'large';
};

export function CreatePayment({
  apgId,
  contractId,
  action = '?index',
  size = 'small',
}: CreatePaymentProps) {
  let [isCreateModalOpen, setCreateModalOpen] = useState(false);
  let submit = useSubmit();
  let {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreatePaymentSchema>({
    defaultValues: {
      _action: 'createPayment',
      apgId,
      contractId,
      paymentMode: "DEFAULT_PAYMENT",
    },
    resolver: zodResolver(newPaymentSchema),
  });

  let transition = useTransition();

  let isCreating =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'createPayment' &&
    transition.submission?.formData.get('apgId') === apgId;

  useDidUpdate(() => {
    if (!isCreating) {
      setCreateModalOpen(false);
    }
  }, [isCreating]);

  useEffect(() => {
    reset();
  }, [isCreateModalOpen]);

  return (
    <section>
      {size === 'small' ? (
        <ActionIcon
          color='indigo'
          variant='filled'
          onClick={() => setCreateModalOpen(true)}
        >
          <PlusIcon />
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          color='indigo'
          onClick={() => setCreateModalOpen(true)}
          leftIcon={<PlusIcon size={12} />}
        >
          <span>New Payment</span>
        </Button>
      )}

      <Modal
        opened={isCreateModalOpen}
        size='sm'
        title='New Payment'
        onClose={() => setCreateModalOpen(false)}
      >
        <section>
          <div className='py-3'>
            <Form
              method='post'
              onSubmit={handleSubmit((values) => {
                submit(
                  toFormData({
                    ...values,
                    apgId,
                    contractId,
                    _action: 'createPayment',
                  }),
                  {
                    method: 'post',
                  }
                );
              })}
            >
              <HiddenInputFieldset
                values={{
                  apgId,
                  contractId,
                  _action: 'createPayment',
                }}
              />

              <ContentEditSection
                label={'Payment Amount'}
                description={'Amount for received for the payment'}
                errorMessage={errors?.amount?.message}
                type='amount'
                control={control}
                name='amount'
              />
              
              <ContentEditSection 
                label='Payment Mode'
                description='Indicates whether the payment should be used for calculations.'
                errorMessage={errors?.paymentMode?.message}
                type="select"
                control={control}
                name="paymentMode"
                selectOptions={
                  [
                    {
                       label: "Default Payment",
                       value: "DEFAULT_PAYMENT"
                    },
                    {
                      label: "Draft Payment",
                      value: "DRAFT_PAYMENT"
                    }
                  ]
                }
              />

              <section className='mt-4 sm:flex sm:flex-row-reverse '>
                <Button
                  variant='filled'
                  fullWidth
                  className='mr-2'
                  color='indigo'
                  leftIcon={<PlusIcon size={12} />}
                  type='submit'
                  name='_action'
                  loading={isCreating}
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
