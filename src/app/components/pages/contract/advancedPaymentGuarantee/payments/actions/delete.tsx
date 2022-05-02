import { ActionIcon, Button, Modal } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { TrashIcon } from '@primer/octicons-react';
import { useState } from 'react';
import { useTransition } from "@remix-run/react";
import { HiddenInputFieldset } from '~/client/components/common';
import { Form } from '~/client/components/common/remix';
import { useUser } from '~/client/helpers/hooks';

type ConfirmPaymentDeleteProps = {
  id: string;
  apgId: string;
  contractId: string;
  action?: string;
  size?: 'small' | 'large';
};

export function ConfirmPaymentDelete({
  id,
  apgId,
  contractId,
  action = '?index',
  size = 'small',
}: ConfirmPaymentDeleteProps) {
  let [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  let transition = useTransition();

  let isDeleting =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'deletePayment' &&
    transition.submission?.formData.get('id') === id;

  useDidUpdate(() => {
    if (!isDeleting) setDeleteModalOpen(false);
  }, [isDeleting]);

  return (
    <section>
      {size === 'small' ? (
        <ActionIcon
          color='red'
          variant='filled'
          className='ml-2'
          onClick={() => setDeleteModalOpen(true)}
        >
          <TrashIcon />
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          color='red'
          className='ml-2'
          onClick={() => setDeleteModalOpen(true)}
          leftIcon={<TrashIcon size={12} />}
        >
          <span>Delete Payment</span>
        </Button>
      )}

      <Modal
        opened={isDeleteModalOpen}
        size='lg'
        onClose={() => setDeleteModalOpen(false)}
      >
        <section>
          <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
            <h3
              className='text-lg leading-6 font-medium text-gray-900'
              id='modal-title'
            >
              Delete Payment
            </h3>
            <div className='mt-2'>
              <p className='text-sm text-gray-500'>
                Are you sure you want to delete this Payment? All of your data
                will be permanently removed. This action cannot be undone.
              </p>
            </div>
          </div>
          <div className='px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse mt-4'>
            <Form method='post'>
              <HiddenInputFieldset
                values={{
                  id,
                  apgId,
                  contractId,
                }}
              />

              <Button
                variant='filled'
                className='mr-2'
                color='red'
                leftIcon={<TrashIcon size={12} />}
                type='submit'
                name='_action'
                loading={isDeleting}
                value='deletePayment'
              >
                Delete Payment
              </Button>
            </Form>

            <Button
              variant='outline'
              data-autofocus
              className='mr-2'
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </section>
      </Modal>
    </section>
  );
}
