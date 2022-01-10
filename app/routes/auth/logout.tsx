// remix
import { LoaderFunction, redirect } from 'remix';

// services
import { getSession, destroySession } from '~/services/session.server';

// (note): This is only a resource route that handles session deletion
// we can link to this route or useSubmit with 'get' to this route to delete the session
// and logout the user.
export const loader: LoaderFunction = async ({ request }) => {
  const session = await getSession(request.headers.get('Cookie'));

  return redirect('/auth/login', {
    headers: {
      'Set-Cookie': await destroySession(session),
      'Clear-Site-Data': 'cookies, storage',
    },
  });
};
