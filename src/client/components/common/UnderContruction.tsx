// design-system
import { Group, Text } from '@mantine/core';

// third-party
import { AlertIcon } from '@primer/octicons-react';

export function UnderContruction() {
  return (
    <section className='h-full grid place-content-center'>
      <Group direction='column' align='center'>
        <AlertIcon className='text-yellow-500' size={64} />
        <Text size='xl' className='text-gray-400'>
          Under Construction
        </Text>
      </Group>
    </section>
  );
}
