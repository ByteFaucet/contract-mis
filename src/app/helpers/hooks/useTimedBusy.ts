// remix
import { useTransition } from "@remix-run/react";

// third-party
import { useDebouncedValue } from '@mantine/hooks';

export function useTimedBusy(debouncedTime: number = 250) {
  const transition = useTransition();

  return useDebouncedValue(
    transition.state === 'submitting' || transition.state === 'loading',
    debouncedTime,
    {
      leading: false,
    }
  );
}
