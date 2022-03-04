import { ActionIcon, Modal, Button } from '@mantine/core';
import { useTransition } from 'remix';
import { useUser } from '~/client/helpers/hooks';

import { useEffect, useState } from 'react';
import { TrashIcon } from '@primer/octicons-react';
import { Form } from '~/client/components/common/remix';
import { ActionButton } from '~/client/components/common';
import { useDidUpdate } from '@mantine/hooks';

type ConfirmAPGDeleteProps = {
  id: string;
  contractId: string;
  action?: string;
  size?: 'small' | 'large';
};

export function ConfirmAPGDelete({
  id,
  contractId,
  action = '?index',
  size = 'small',
}: ConfirmAPGDeleteProps) {
  let { office } = useUser();

  let [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  let transition = useTransition();

  let isDeleting =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'deletAPG' &&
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
          <span>Delete APG</span>
        </Button>
      )}

      <Modal
        opened={isDeleteModalOpen}
        size='lg'
        onClose={() => setDeleteModalOpen((state) => false)}
      >
        <section>
          <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
            <h3
              className='text-lg leading-6 font-medium text-gray-900'
              id='modal-title'
            >
              Delete Advanced Payment Guarantee
            </h3>
            <div className='mt-2'>
              <p className='text-sm text-gray-500'>
                Are you sure you want to delete this APG? All of your data will
                be permanently removed. This action cannot be undone. Also, this
                APG will not recieve email and sms.
              </p>
            </div>
          </div>
          <div className='px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse mt-4'>
            <Form method='post' action={action} preserveParams>
              <input hidden name='contractId' value={contractId} />
              <input hidden name='officeId' value={office.id} />
              <input hidden name='id' value={id} />
              <Button
                variant='filled'
                className='mr-2'
                color='red'
                leftIcon={<TrashIcon size={12} />}
                type='submit'
                name='_action'
                value='deleteAPG'
              >
                Delete APG
              </Button>
            </Form>

            <Button
              variant='outline'
              data-autofocus
              className='mr-2'
              onClick={() => setDeleteModalOpen((state) => false)}
            >
              Cancel
            </Button>
          </div>
        </section>
      </Modal>
    </section>
  );
}
