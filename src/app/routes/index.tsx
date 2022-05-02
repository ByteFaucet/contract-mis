// remix
import { LoaderFunction, redirect } from "@remix-run/node";

// services
import { authenticator } from '~/server/services/index.server';

export const loader: LoaderFunction = async ({ request }) => {
  // check the authentcation if need be, but we handle that
  // in the admin layout loader so don't require to check it here.
  await authenticator.isAuthenticated(request, {
    failureRedirect: '/auth/login',
  });

  return redirect('/admin/dashboard');
};
