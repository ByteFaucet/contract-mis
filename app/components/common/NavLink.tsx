import {
  NavLink as RemixNavlink,
  NavLinkProps as RemixNavLinkProps,
} from 'remix';

import clsx from 'clsx';

type NavLinkProps = RemixNavLinkProps;

export function NavLink(props: NavLinkProps) {
  const { children, ...rest } = props;

  return (
    <RemixNavlink {...rest}>
      {({ isActive }) => {
        return (
          <span
            className={clsx({
              'text-red-700': isActive,
            })}
          >
            {children}
          </span>
        );
      }}
    </RemixNavlink>
  );
}
