// third-party
import {
  GearIcon,
  StackIcon,
  PeopleIcon,
  DuplicateIcon,
  CodespacesIcon,
} from '@primer/octicons-react';

// (note): We are using relative routes right now
// if need be in the future you can make them absolute
export const navlinks = () => [
  {
    label: 'Dashboard',
    to: 'dashboard',
    icon: <CodespacesIcon />,
  },
  {
    label: 'Contracts',
    to: 'contracts',
    icon: <StackIcon />,
  },
  {
    label: 'Users',
    to: 'users',
    icon: <PeopleIcon />,
  },
  {
    label: 'Templates',
    to: 'templates',
    icon: <DuplicateIcon />,
  },
  {
    label: 'Settings',
    to: 'settings',
    icon: <GearIcon />,
  },
];

// (note): this is just for default cases
// need to call the function navlinks() for translation
// later on
export const NAVLINKS = navlinks();
