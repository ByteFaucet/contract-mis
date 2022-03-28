// third-party
import {
  GearIcon,
  StackIcon,
  VersionsIcon,
  CrossReferenceIcon,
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
    label: 'Invoice',
    to: 'invoice',
    icon: <CrossReferenceIcon />,
  },
  {
    label: 'Templates',
    to: 'templates',
    icon: <VersionsIcon />,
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
