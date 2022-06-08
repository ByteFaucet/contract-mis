import { ActionIcon, Button, Modal } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { LockIcon, UnlockIcon } from '@primer/octicons-react';
import { useState } from 'react';
import { useFetchers } from '@remix-run/react';
import { ActionButton } from '~/client/components/common/ActionButton';
import { useUser } from '~/client/helpers/hooks';

type ToggleApgActionButtonProps = {
  isClosed: boolean;
  id: string;
  contractId: string;
  size?: 'large' | 'small';
};

function ToggleApgActionButton({
  isClosed,
  id,
  contractId,
  size = 'large',
}: ToggleApgActionButtonProps) {
  let user = useUser();

  let [isApgClosed, setApgToggle] = useState(false);

  let [apgTogglingTransition] = useFetchers().filter(
    (fetcher) =>
      fetcher.submission?.formData.get('_action') === 'toggleApgClosing'
  );

  useDidUpdate(() => {
    if (!apgTogglingTransition) {
      setApgToggle(false);
    }
  }, [apgTogglingTransition]);

  return (
    <>
      {size === 'small' ? (
        <ActionIcon
          color={isClosed ? 'red' : 'indigo'}
          variant='outline'
          className='ml-2'
          onClick={() => setApgToggle(true)}
        >
          {isClosed ? <UnlockIcon /> : <LockIcon />}
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          color={isClosed ? 'red' : 'indigo'}
          className='ml-2'
          onClick={() => setApgToggle(true)}
          leftIcon={
            isClosed ? <UnlockIcon size={12} /> : <LockIcon size={12} />
          }
        >
          {isClosed ? 'Open APG' : 'Close APG'}
        </Button>
      )}

      <Modal opened={isApgClosed} size='lg' onClose={() => setApgToggle(false)}>
        <section>
          <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
            <h3
              className='text-lg leading-6 font-medium text-gray-900'
              id='modal-title'
            >
              {isClosed ? 'Open APG' : 'Close APG'}
            </h3>
            <div className='mt-2'>
              <p className='text-sm text-gray-500'>
                {isClosed ? (
                  <span>
                    Are you sure you want to open this apg? Opening this apg
                    will make it available for sending sms and email
                  </span>
                ) : (
                  <span>
                    Are you sure you want to close this apg? This apg will not
                    recieve any sms or email.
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
              action='toggleApgClosing'
              payload={{
                isClosed,
                id,
                contractId,
                officeId: user.office.id,
              }}
            >
              {isClosed ? 'Open APG' : 'Close APG'}
            </ActionButton>
            <Button
              variant='outline'
              data-autofocus
              className='mr-2'
              onClick={() => setApgToggle(false)}
            >
              Cancel
            </Button>
          </div>
        </section>
      </Modal>
    </>
  );
}

export { ToggleApgActionButton };
