// remix
import { LoaderFunction, redirect } from "@remix-run/node";

export const loader: LoaderFunction = () => {
  // /admin or /admin/ route should redirect
  // because it doesn't have anything
  return redirect('/admin/dashboard');
};
