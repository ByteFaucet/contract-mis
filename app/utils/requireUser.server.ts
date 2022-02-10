import { ActionFunction, LoaderFunction, redirect } from 'remix';
import { getUser, getUserFromRequest } from '~/services/user/index.server';

type RequireUserProps = {
  user: TAuthenticationUser;
};

async function requireUser(
  request: Request,
  cb: (props: RequireUserProps) => Promise<Response> | Promise<any>
) {
  let { id } = await getUserFromRequest(request);
  let user = await getUser(id);

  if (!user) throw redirect('/auth/logout');

  return await cb({ user });
}

export { requireUser };
