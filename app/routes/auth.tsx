// remix
import { Link, Outlet, useMatches } from 'remix';

// design-system
import { Anchor, Group, Paper, Text } from '@mantine/core';

const routes = [
  {
    path: '/auth/login',
    label: 'Already have an account? Login',
  },
  {
    path: '/auth/register',
    label: "Don't have an account? Register",
  },
  {
    path: '/auth/reset',
    label: 'Forgot password?',
  },
];

export default function AdminLayout() {
  const matches = useMatches();

  const footerRoutes = routes.filter(
    (route) => route.path !== matches.slice(-1)[0].pathname
  );

  return (
    <div>
      <Paper
        padding='xl'
        shadow='xl'
        className='max-w-xl mx-auto my-20 md:mt-24 lg:mt-32'
      >
        <Text size='xl' weight={500} className='mb-4 text-center'>
          Welcome to Contract Management Information System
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
