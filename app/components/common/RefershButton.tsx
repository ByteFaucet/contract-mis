import { Button } from '@mantine/core';
import { IssueReopenedIcon } from '@primer/octicons-react';
import { useNavigate, useTransition } from 'remix';

function RefreshButton({ refreshPath }: { refreshPath: string }) {
  let transition = useTransition();
  let navigate = useNavigate();

  let isFetching =
    transition.location?.pathname === refreshPath &&
    transition.state === 'loading';

  return (
    <Button
      loading={isFetching}
      color='indigo'
      className='mr-2'
      onClick={() => {
        navigate(refreshPath, { replace: true });
      }}
      leftIcon={<IssueReopenedIcon size={14} />}
    >
      Refresh Page
    </Button>
  );
}

export { RefreshButton };
