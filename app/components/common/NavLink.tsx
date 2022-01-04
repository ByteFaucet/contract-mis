import {
  NavLink as RemixNavlink,
  NavLinkProps as RemixNavLinkProps,
} from 'remix';

import { createStyles } from '@mantine/styles';

import clsx from 'clsx';
import {
  Group,
  ThemeIcon,
  Text,
  UnstyledButton,
  MediaQuery,
} from '@mantine/core';

type ReactNode =
  | React.ReactChild
  | React.ReactFragment
  | React.ReactPortal
  | boolean
  | null
  | undefined;

type NavLinkProps = RemixNavLinkProps & {
  icon: ReactNode;
};

export function NavLink(props: NavLinkProps) {
  const { children, icon, ...rest } = props;

  return (
    <RemixNavlink
      {...rest}
      style={{
        textDecoration: 'none',
      }}
    >
      {({ isActive }) => {
        return (
          <UnstyledButton
            className={clsx('hover:bg-gray-700 p-2 rounded w-full', {
              'bg-gray-700': isActive,
            })}
          >
            <Group>
              <ThemeIcon size={32} variant='gradient'>
                {icon}
              </ThemeIcon>
              <MediaQuery
                smallerThan='sm'
                styles={{
                  display: 'none',
                }}
              >
                <Text className='text-white'>{children}</Text>
              </MediaQuery>
            </Group>
          </UnstyledButton>
        );
      }}
    </RemixNavlink>
  );
}
