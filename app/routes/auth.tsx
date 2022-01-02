// remix
import { Link, Outlet, useMatches } from 'remix';

// design-system
import { Anchor, Group, Paper, Text } from '@mantine/core';

export default function AdminLayout() {
  const matches = useMatches();
  const type = matches.slice(-1)[0].pathname.split('/')[2];

  return (
    <div>
      <Paper
        padding='xl'
        shadow='xl'
        className='max-w-xl mx-auto mt-20 md:mt-24 lg:mt-32'
      >
        <Text size='xl' weight={500} className='mb-4 text-center'>
          Welcome to Contract Management Information System
        </Text>
        <Outlet />
        <Group className='py-4'>
          <Anchor
            component={Link}
            type='button'
            color='gray'
            size='xs'
            prefetch='render'
            to={type === 'register' ? '/auth/login' : '/auth/register'}
          >
            {type === 'register'
              ? 'Already have an account? Login'
              : "Don't have an account? Register"}
          </Anchor>
          <Anchor
            component={Link}
            type='button'
            color='gray'
            size='xs'
            prefetch='render'
            to='/auth/reset'
          >
            Forgot password?
          </Anchor>
        </Group>
      </Paper>
    </div>
  );
}
