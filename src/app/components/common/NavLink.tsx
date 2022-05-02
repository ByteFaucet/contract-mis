// remix
import { NavLink as RemixNavlink, NavLinkProps as RemixNavLinkProps } from "@remix-run/react";

// design-system
import { Group, ThemeIcon, Text, UnstyledButton } from '@mantine/core';

// third-party
import clsx from 'clsx';

type ReactNode =
  | React.ReactChild
  | React.ReactFragment
  | React.ReactPortal
  | boolean
  | null
  | undefined;

type NavLinkProps = RemixNavLinkProps & {
  icon: ReactNode;
  label: string;
};

export function NavLink(props: NavLinkProps) {
  const { children, icon, label, ...rest } = props;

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
            aria-label={`Go to ${label} page`}
            className={clsx('hover:bg-gray-700 p-2 rounded w-full', {
              'bg-gray-700': isActive,
            })}
          >
            <Group>
              <ThemeIcon size={32} variant='filled' color='indigo'>
                {icon}
              </ThemeIcon>

              <Text className='hidden sm:inline-block text-white'>
                {children}
              </Text>
            </Group>
          </UnstyledButton>
        );
      }}
    </RemixNavlink>
  );
}
