// remix
import { Link, Outlet, useMatches } from 'remix';

// design-system
import { Anchor, Group, Paper, Text } from '@mantine/core';

// components
import { Emblem } from '~/client/components/common';

const routes = [
  {
    path: '/auth/login',
    label: 'Already have an account? Login',
    heading: 'Contract Management Information System',
  },
  // (note): is protected through basic auth
  // {
  //   path: '/auth/register',
  //   label: "Don't have an account? Register",
  //   heading: 'Register for an account',
  // },
  {
    path: '/auth/reset',
    label: 'Forgot password?',
    heading: 'Reset your password',
  },
];

type RouteProp = typeof routes[number];

export default function AdminLayout() {
  const matches = useMatches();
  const pathname = matches.slice(-1)[0].pathname;

  const footerRoutes = routes.filter((route) => route.path !== pathname);

  const { heading } = (routes.find(
    (route) => route.path === pathname
  ) as RouteProp) ?? {
    path: '/auth/register',
    label: "Don't have an account? Register",
    heading: 'Register for an account',
  };

  return (
    <div>
      <Paper
        p='xl'
        shadow='xl'
        className='max-w-lg mx-auto my-20 md:mt-24 lg:mt-32'
      >
        <div className='flex items-center justify-center mb-2'>
          <div className='h-auto w-32'>
            <Emblem />
          </div>
          <div className='h-48 overflow-hidden'>
            <div className='font-noto text-center text-gray-700 text-sm'>
              <p>प्रदेश सरकार</p>
              <p>भौतिक पूर्वाधार विकास मन्त्रालय</p>
              <p>यातायात पूर्वाधार निर्देशनालय</p>
              <p className='font-bold text-lg'>पूर्वाधार विकास कार्यालय</p>
            </div>
          </div>
        </div>
        <Text size='xl' weight={500} className='mb-4 text-center'>
          {heading}
        </Text>

        <Outlet />
        <Group className='py-4'>
          {footerRoutes.map((route) => (
            <Anchor
              component={Link}
              type='button'
              color='gray'
              size='xs'
              prefetch='render'
              to={route.path}
              key={route.path}
            >
              {route.label}
            </Anchor>
          ))}
        </Group>
      </Paper>
    </div>
  );
}
