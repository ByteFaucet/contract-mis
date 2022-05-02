// remix
import { useMatches } from "@remix-run/react";

// types
import type { Office, UserRole, Settings } from '@prisma/client';

import invariant from 'tiny-invariant';

type AuthenticationUser = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginDate: Date;
  isBlocked: boolean;
  isActive: boolean;
  isFirstPasswordSet: boolean;
  email: string;
  name: string | null;
  phoneNumber: string | null;
  role: UserRole;
  officeId: string;
  office: Office & { settings: Settings };
};

export function useUser() {
  // use the useMatch API to get the user from the admin layout route
  // if necessary anywhere inside the application
  // checks if under authenticated routes
  // if not throws a warning in the console in dev mode
  const matches = useMatches();

  let user = matches.find(({ pathname }) => pathname === '/admin')?.data
    ?.user as AuthenticationUser;

  invariant(user, 'Protected Hook, requires user to access it');

  return user;
}
