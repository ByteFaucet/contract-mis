import { ActionIcon, Button, Modal } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { LockIcon, UnlockIcon } from '@primer/octicons-react';
import { useState } from 'react';
import { useFetchers } from "@remix-run/react";
import { ActionButton } from '~/client/components/common/ActionButton';
import { useUser } from '~/client/helpers/hooks';

type ToggleProjectCloseStatusProps = {
  isRetryable: boolean;
  id: string;
  invoiceId: string | null;
  size?: 'large' | 'small';
};

function ConfirmRetryEvent({
  isRetryable,
  id,
  invoiceId,
  size = 'large',
}: ToggleProjectCloseStatusProps) {
  let user = useUser();

  let [isRetrying, setRetrying] = useState(false);

  let [retryingEventTransition] = useFetchers().filter(
    (fetcher) =>
      fetcher.submission?.formData.get('_action') === 'retryFailedEvent'
  );

  useDidUpdate(() => {
    if (!retryingEventTransition) {
      setRetrying(false);
    }
  }, [retryingEventTransition]);

  if (!isRetryable) return null;

  return (
    <>
      {size === 'small' ? (
        <ActionIcon
          color={isRetryable ? 'red' : 'indigo'}
          variant='outline'
          onClick={() => setRetrying(true)}
        >
          {isRetryable ? <UnlockIcon /> : <LockIcon />}
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          fullWidth
          disabled={!isRetryable || !invoiceId}
          color={isRetryable ? 'red' : 'indigo'}
          onClick={() => setRetrying(true)}
          leftIcon={
            isRetryable ? <UnlockIcon size={12} /> : <LockIcon size={12} />
          }
        >
          {isRetryable ? 'Click to Retry' : 'Already Delivered'}
        </Button>
      )}

      <Modal
        opened={isRetrying}
        size='lg'
        onClose={() => setRetrying(() => false)}
      >
        <section>
          <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
            <h3
              className='text-lg leading-6 font-medium text-gray-900'
              id='modal-title'
            >
              Retry Reminder
            </h3>
            <div className='mt-2'>
              <p className='text-sm text-gray-500'>
                <span>
                  Are you sure you want to retry this event? All respective
                  parties will receive the notification.
                </span>
              </p>
            </div>
          </div>
          <div className='px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse mt-4'>
            <ActionButton
              color={isRetryable ? 'red' : 'indigo'}
              icon={
                isRetryable ? <UnlockIcon size={12} /> : <LockIcon size={12} />
              }
              to={`/admin/invoice/${invoiceId}`}
              action='retryFailedEvent'
              payload={{
                id,
                officeId: user.office.id,
              }}
            >
              Retry
            </ActionButton>
            <Button
              variant='outline'
              data-autofocus
              className='mr-2'
              onClick={() => setRetrying(() => false)}
            >
              Cancel
            </Button>
          </div>
        </section>
      </Modal>
    </>
  );
}

export { ConfirmRetryEvent };
