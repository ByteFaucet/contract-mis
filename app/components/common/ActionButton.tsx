// remix
import { useFetcher } from 'remix';

// third-party
import clx from 'clsx';

// design-system
import { Button } from '@mantine/core';

// components
import { HiddenInputFieldset } from './HiddenInputFieldset';

type ActionButtonProps = {
  className?: string;
  action: string;
  payload: Record<string, any>;
  icon: React.ReactNode;
};

let ActionButton: React.FC<ActionButtonProps> = ({
  children,
  icon,
  className,
  action,
  payload,
}) => {
  let actionButtonFetcher = useFetcher();

  let hasActionDispatched =
    actionButtonFetcher.submission?.formData.get('_action') === action &&
    actionButtonFetcher.state === 'submitting';

  return (
    <actionButtonFetcher.Form method='post' className={clx(className)}>
      <HiddenInputFieldset values={payload} />
      <Button
        loading={hasActionDispatched}
        leftIcon={icon}
        color='indigo'
        type='submit'
        name='_action'
        value={action}
      >
        {children}
      </Button>
    </actionButtonFetcher.Form>
  );
};

export { ActionButton };
