// remix
import { Link, Outlet, useMatches } from 'remix';

// design-system
import {
  Anchor,
  Box,
  SimpleGrid,
  Group,
  Paper,
  Text,
  Image,
  Grid,
  Col,
} from '@mantine/core';

export default function AdminLayout() {
  const matches = useMatches();
  const type = matches.slice(-1)[0].pathname.split('/')[2];

  return (
    <Box className='overflow-hidden max-h-screen'>
      <Grid grow columns={6} className='overflow-hidden'>
        <Col span={2}>
          <Paper padding='xl' className='max-w-xl m-auto overflow-auto'>
            <Text size='lg' weight={500}>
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
        </Col>
        <Col span={3} className='hidden lg:block'>
          <div className='w-full h-full'>
            <img
              className='w-full h-full object-cover'
              src='https://i.imgur.com/Sopk0PQ.jpeg'
            />
          </div>
        </Col>
      </Grid>
    </Box>
  );
}
