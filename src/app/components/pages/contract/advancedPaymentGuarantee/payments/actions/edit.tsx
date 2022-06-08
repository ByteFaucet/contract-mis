import { zodResolver } from '@hookform/resolvers/zod';
import { ActionIcon, Button, Modal, TextInput } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { PencilIcon } from '@primer/octicons-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSubmit, useTransition } from "@remix-run/react";
import { HiddenInputFieldset } from '~/client/components/common';
import { Form } from '~/client/components/common/remix';

import {
  UpdatePaymentScehma,
  updatePaymentSchema,
} from '~/client/shared/schema/payment';
import { toFormData } from '~/client/shared/utils/form';
import { ContentEditSection } from '../../../sections/ContentEditForm';

type EditPaymentProps = {
  id: string;
  apgId: string;
  contractId: string;
  payment: TAssociatedPayments;
  action?: string;
  size?: 'small' | 'large';
};

export function EditPayment({
  id,
  apgId,
  contractId,
  payment,
  action = '?index',
  size = 'small',
}: EditPaymentProps) {
  let [isEditModalOpen, setEditModalOpen] = useState(false);
  let {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdatePaymentScehma>({
    defaultValues: {
      amount: payment.amount,
      id,
      apgId,
      contractId,
      _action: 'updatePayment',
      paymentMode: payment.isDraft ? 'DRAFT_PAYMENT' : 'DEFAULT_PAYMENT',
    },
    resolver: zodResolver(updatePaymentSchema),
  });

  let transition = useTransition();

  let submit = useSubmit();

  let isUpdating =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'updatePayment' &&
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
            <Form
              method='post'
              onSubmit={handleSubmit((values) => {
                submit(
                  toFormData({
                    ...values,
                    id,
                    apgId,
                    contractId,
                    _action: 'updatePayment',
                  }),
                  {
                    method: 'post',
                  }
                );
              })}
            >
              <HiddenInputFieldset
                values={{
                  id,
                  apgId,
                  contractId,
                  _action: 'updatePayment',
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
                  color='blue'
                  leftIcon={<PencilIcon size={12} />}
                  type='submit'
                  name='_action'
                  loading={isUpdating}
                  value='updatedPayment'
                >
                  Update Payment
                </Button>
                <Button
                  variant='outline'
                  data-autofocus
                  fullWidth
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
