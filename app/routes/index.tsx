import { LoaderFunction, redirect } from 'remix';

export const loader: LoaderFunction = async () => {
  // check the authentcation if need be, but we handle that
  // in the admin layout loader so don't require to check it here.
  throw redirect('/admin/dashboard');
};
