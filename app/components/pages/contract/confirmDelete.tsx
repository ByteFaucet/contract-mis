import { ActionIcon, Modal, Button } from '@mantine/core';
import { useTransition } from 'remix';
import { useUser } from '~/hooks';

import { useEffect, useState } from 'react';
import { TrashIcon } from '@primer/octicons-react';
import { Form } from '~/components/common/remix';

type ConfirmDeleteProps = {
  id: string;
  action?: string;
  size?: 'small' | 'large';
};

export function ConfirmContractDelete({
  id,
  action = '?index',
  size = 'small',
}: ConfirmDeleteProps) {
  let { office } = useUser();

  let [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  let transition = useTransition();

  let isDeleting =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'deleteContract' &&
    transition.submission?.formData.get('id') === id;

  useEffect(() => {
    if (isDeleting) setDeleteModalOpen(false);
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
          <span>Delete Contract</span>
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
              Delete Contract
            </h3>
            <div className='mt-2'>
              <p className='text-sm text-gray-500'>
                Are you sure you want to delete this contract? All of your data
                will be permanently removed. This action cannot be undone.
              </p>
            </div>
          </div>
          <div className='px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse'>
            <Form method='post' action={action} preserveParams>
              <input hidden name='officeId' value={office.id} />
              <input hidden name='id' value={id} />
              <button
                disabled={isDeleting}
                name='_action'
                value='deleteContract'
                type='submit'
                className='disabled:bg-red-200 disabled:text-red-800 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm'
              >
                Delete Contract
              </button>
            </Form>

            <button
              onClick={() => setDeleteModalOpen((state) => false)}
              data-autofocus
              type='button'
              className='mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm'
            >
              Cancel
            </button>
          </div>
        </section>
      </Modal>
    </section>
  );
}
