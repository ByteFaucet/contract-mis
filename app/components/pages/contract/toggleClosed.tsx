import { ActionButton } from '~/components/common/ActionButton';
import { useUser } from '~/hooks';

import { LockIcon, UnlockIcon } from '@primer/octicons-react';

type ToggleProjectCloseStatusProps = {
  isClosed: boolean;
  id: string;
};

function ToggleProjectActionButton({
  isClosed,
  id,
}: ToggleProjectCloseStatusProps) {
  let user = useUser();

  return (
    <ActionButton
      color={isClosed ? 'indigo' : 'red'}
      icon={isClosed ? <UnlockIcon size={12} /> : <LockIcon size={12} />}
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
  );
}

export { ToggleProjectActionButton };
