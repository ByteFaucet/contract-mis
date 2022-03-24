import { ActionButton } from '~/client/components/common/ActionButton';
import { useUser } from '~/client/helpers/hooks';

import { LockIcon, TrashIcon, UnlockIcon } from '@primer/octicons-react';
import { useState, useEffect } from 'react';
import { useFetchers, useTransition } from 'remix';
import { ActionIcon, Button, Modal } from '@mantine/core';

import { Form } from '~/client/components/common/remix';
import { useDidUpdate } from '@mantine/hooks';

type ToggleProjectCloseStatusProps = {
  isClosed: boolean;
  id: string;
  size?: 'large' | 'small';
};

function ToggleProjectActionButton({
  isClosed,
  id,
  size = 'large',
}: ToggleProjectCloseStatusProps) {
  let user = useUser();

  let [isProjectToggle, setProjectToggle] = useState(false);

  let [projectTogglingTransition] = useFetchers().filter(
    (fetcher) =>
      fetcher.submission?.formData.get('_action') === 'toggleProjectClosing'
  );

  useDidUpdate(() => {
    if (!projectTogglingTransition) {
      setProjectToggle(false);
    }
  }, [projectTogglingTransition]);

  return (
    <>
      {size === 'small' ? (
        <ActionIcon
          color={isClosed ? 'red' : 'indigo'}
          variant='outline'
          className='ml-2'
          onClick={() => setProjectToggle(true)}
        >
          {isClosed ? <UnlockIcon /> : <LockIcon />}
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          color={isClosed ? 'red' : 'indigo'}
          className='ml-2'
          onClick={() => setProjectToggle(true)}
          leftIcon={
            isClosed ? <UnlockIcon size={12} /> : <LockIcon size={12} />
          }
        >
          {isClosed ? 'Open Project' : 'Close Project'}
        </Button>
      )}

      <Modal
        opened={isProjectToggle}
        size='lg'
        onClose={() => setProjectToggle((state) => false)}
      >
        <section>
          <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
            <h3
              className='text-lg leading-6 font-medium text-gray-900'
              id='modal-title'
            >
              {isClosed ? 'Open Project' : 'Close Project'}
            </h3>
            <div className='mt-2'>
              <p className='text-sm text-gray-500'>
                {isClosed ? (
                  <span>
                    Are you sure you want to open this contract? Opening this
                    contract will make it available for sending sms and email
                  </span>
                ) : (
                  <span>
                    Are you sure you want to close this contract? This contract
                    will not recieve any sms or email.
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className='px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse mt-4'>
            <ActionButton
              color={isClosed ? 'red' : 'indigo'}
              icon={
                isClosed ? <UnlockIcon size={12} /> : <LockIcon size={12} />
              }
              to='/admin/contracts?index'
              action='toggleProjectClosing'
              payload={{
                isClosed,
                id,
                officeId: user.office.id,
              }}
            >
              {isClosed ? 'Open Project' : 'Close Project'}
            </ActionButton>
            <Button
              variant='outline'
              data-autofocus
              className='mr-2'
              onClick={() => setProjectToggle((state) => false)}
            >
              Cancel
            </Button>
          </div>
        </section>
      </Modal>
    </>
  );
}

export { ToggleProjectActionButton };
