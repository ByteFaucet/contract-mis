import { LoaderFunction, redirect } from "@remix-run/node";

export let loader: LoaderFunction = () => {
  return redirect('/auth/login');
};
