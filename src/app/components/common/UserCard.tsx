// react
import { useState } from 'react';

// remix
import { Form } from 'remix';

// design-system
import {
  Text,
  Group,
  Avatar,
  Popover,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';

// third-party
import { PersonIcon, ChevronUpIcon, SignOutIcon } from '@primer/octicons-react';

// hooks
import { useUser } from '~/client/helpers/hooks';

function UserSettingPopup() {
  const [show, setShow] = useState(false);

  return (
    <Popover
      opened={show}
      onClose={() => setShow(false)}
      withArrow
      noFocusTrap
      position='bottom'
      placement='center'
      noEscape
      target={
        <UnstyledButton
          className='text-white rounded w-full'
          onClick={() => setShow((show) => !show)}
        >
          <ChevronUpIcon />
        </UnstyledButton>
      }
    >
      <section className='w-64'>Ok</section>
    </Popover>
  );
}

export function UserCard() {
  const user = useUser();

  if (!user) {
    console.warn(`UserCard: user is not defined`);
    return null;
  }

  return (
    <>
      <div className='flex sm:block justify-center my-2 sm:p-2'>
        <Form method='get' action='/auth/logout' className='mx-auto'>
          <UnstyledButton
            type='submit'
            className='hover:bg-gray-900 p-2 rounded w-full'
          >
            <Group>
              <ThemeIcon size={32} variant='filled' color='indigo'>
                <SignOutIcon />
              </ThemeIcon>

              <Text className='hidden sm:inline-block text-white'>Logout</Text>
            </Group>
          </UnstyledButton>
        </Form>
      </div>
      <section className='flex p-4 gap-4 bg-gray-900 items-center justify-center sm:justify-start'>
        <Avatar color='cyan' radius='xl'>
          <PersonIcon />
        </Avatar>

        <section className='hidden  text-left sm:grid '>
          <Text className='text-white text-md'>{user.name}</Text>
          <Text className='text-gray-50 text-xs'>{user.email}</Text>
        </section>
      </section>
    </>
  );
}
