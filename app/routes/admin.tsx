import { useState } from 'react';
import {
  AppShell,
  Burger,
  Header,
  MediaQuery,
  Navbar,
  Text,
  Group,
} from '@mantine/core';
import { LoaderFunction, NavLink, Outlet, redirect } from 'remix';

export const loader: LoaderFunction = ({ request }) => {
  const url = new URL(request.url);

  // check if the user can access the admin panel

  // else throw the user to the login page;
  throw redirect(`/auth/login?next=${url.pathname}`);

  // return {};
};

export default function AdminLayout() {
  const [opened, setOpened] = useState(false);

  return (
    <AppShell
      // navbarOffsetBreakpoint controls when navbar should no longer be offset with padding-left
      navbarOffsetBreakpoint='sm'
      // fixed prop on AppShell will be automatically added to Header and Navbar
      fixed
      navbar={
        <Navbar
          padding='md'
          hiddenBreakpoint='sm'
          hidden={!opened}
          width={{ sm: 300, lg: 400 }}
        >
          <Navbar.Section>
            <h2>Brand</h2>
          </Navbar.Section>
          <Navbar.Section grow mt='lg'>
            <Group direction='column' grow spacing='xl'>
              <NavLink to='dashboard' prefetch='render'>
                Dashboard
              </NavLink>
              <NavLink to='contracts' prefetch='render'>
                Contracts
              </NavLink>
              <NavLink to='users' prefetch='render'>
                Users
              </NavLink>
              <NavLink to='settings' prefetch='render'>
                Settings
              </NavLink>
            </Group>
          </Navbar.Section>
          <Navbar.Section>
            <h2>Logged In User</h2>
          </Navbar.Section>
        </Navbar>
      }
      header={
        <Header height={70} padding='md'>
          {/* Handle other responsive styles with MediaQuery component or createStyles function */}
          <div className='flex items-center h-full'>
            <MediaQuery largerThan='sm' styles={{ display: 'none' }}>
              <Burger
                opened={opened}
                onClick={() => setOpened((o) => !o)}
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
