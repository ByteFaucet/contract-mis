// remix
import { useFetcher } from "@remix-run/react";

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
  color?: string;
  to?: string;
};

let ActionButton: React.FC<ActionButtonProps> = ({
  children,
  icon,
  className,
  action,
  payload,
  to = '',
  color = 'indigo',
}) => {
  let actionButtonFetcher = useFetcher();

  let hasActionDispatched =
    (actionButtonFetcher.submission?.formData.get('_action') === action &&
      actionButtonFetcher.state === 'submitting') ||
    actionButtonFetcher.state === 'loading';

  return (
    <actionButtonFetcher.Form
      method='post'
      action={to}
      className={clx(className)}
    >
      <HiddenInputFieldset
        values={{
          ...payload,
          _action: action,
        }}
      />
      <Button
        loading={hasActionDispatched}
        leftIcon={icon}
        color={color}
        type='submit'
      >
        {children}
      </Button>
    </actionButtonFetcher.Form>
  );
};

export { ActionButton };
