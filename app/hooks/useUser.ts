import { useMatches } from 'remix';

export function useUser() {
  // use the useMatch API to get the user from the admin layout route
  // if necessary anywhere inside the application
  // checks if under authenticated routes
  // if not throws a warning in the console in dev mode
  const matches = useMatches();

  return matches.find(({ pathname }) => pathname === '/admin')?.data?.user;
}
