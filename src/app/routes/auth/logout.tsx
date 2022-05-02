// remix
import { LoaderFunction, redirect } from "@remix-run/node";

// services
import { getSession, destroySession } from '~/server/services/index.server';

// (note): This is only a resource route that handles session deletion
// we can link to this route or useSubmit with 'get' to this route to delete the session
// and logout the user.
export const loader: LoaderFunction = async ({ request }) => {
  const session = await getSession(request.headers.get('Cookie'));
  const url = new URL(request.url);

  let next = url.searchParams.get('next');

  return redirect(next ? `/auth/login?next=${next}` : '/auth/login', {
    headers: {
      'Set-Cookie': await destroySession(session),
      'Clear-Site-Data': '"cookies"',
    },
  });
};
