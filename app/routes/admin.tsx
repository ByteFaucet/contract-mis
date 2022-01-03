// react
import { useState } from 'react';

// remix
import {
  Form,
  json,
  LoaderFunction,
  NavLink,
  Outlet,
  useLoaderData,
} from 'remix';

// design-system
import {
  Text,
  Group,
  Burger,
  Header,
  Navbar,
  AppShell,
  MediaQuery,
  Button,
} from '@mantine/core';

// services
import { getUser } from '~/services/user/index.server';
import { authenticator } from '~/services/auth/index.server';
import { User } from '@prisma/client';

export const loader: LoaderFunction = async ({ request }) => {
  const next = new URL(request.url).pathname;

  // (note): Protecting all /admin routes with authentication
  const user = (await authenticator.isAuthenticated(request, {
    failureRedirect: `/auth/login?next=${next}`,
  })) as User;

  return json({ user: await getUser(user.id) });
};

export default function AdminLayout() {
  const [isNavShown, setShowNav] = useState(false);

  return (
    <AppShell
      navbarOffsetBreakpoint='sm'
      fixed
      navbar={
        <Navbar
          padding='md'
          hiddenBreakpoint='sm'
          hidden={!isNavShown}
          width={{ sm: 300, lg: 400 }}
        >
          <Navbar.Section>
            <h2>Brand</h2>
          </Navbar.Section>
          <Navbar.Section grow mt='lg'>
            <Group direction='column' grow spacing='xl'>
              <NavLink to='dashboard' prefetch='intent'>
                Dashboard
              </NavLink>
              <NavLink to='contracts' prefetch='intent'>
                Contracts
              </NavLink>
              <NavLink to='users' prefetch='intent'>
                Users
              </NavLink>
              <NavLink to='settings' prefetch='intent'>
                Settings
              </NavLink>
              <Form method='get' action='/auth/logout'>
                <Button type='submit'>Logout</Button>
              </Form>
            </Group>
          </Navbar.Section>

          <Navbar.Section>
            <h2>User Card Render Here</h2>
          </Navbar.Section>
        </Navbar>
      }
      header={
        <Header height={70} padding='md'>
          {/* Handle other responsive styles with MediaQuery component or createStyles function */}
          <div className='flex items-center h-full'>
            <MediaQuery largerThan='sm' styles={{ display: 'none' }}>
              <Burger
                opened={isNavShown}
                onClick={() => setShowNav((isNavShown) => !isNavShown)}
                size='sm'
                mr='xl'
              />
            </MediaQuery>

            <Text>Application header</Text>
          </div>
        </Header>
      }
    >
      <Outlet />
    </AppShell>
  );
}
