import { LoaderFunction, redirect } from 'remix';
import { getUser, getUserFromRequest } from '~/services/user/index.server';

type RequireUserProps = {
  user: TAuthenticationUser;
};

async function requireUser(
  request: Request,
  cb: (props: RequireUserProps) => Response | Promise<Response>
) {
  let { id } = await getUserFromRequest(request);
  let user = await getUser(id);

  if (!user) throw redirect('/auth/logout');

  return cb({ user });
}

export { requireUser };
