import { LoaderFunction, redirect } from 'remix';

export const loader: LoaderFunction = async () => {
  throw redirect('/admin/dashboard');
};
