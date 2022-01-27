// auth-strats
import { FormStrategy } from './strategies/form';

// services
import { db } from '~/utils/db.server';
import { comparePassword, hashPassword } from '../crypto.server';
import { getUser } from '../user/index.server';
import { sessionStorage } from '../session.server';

// thrid-party
import { Authenticator, AuthorizationError } from 'remix-auth';

export async function login({ email, password }: LoginProps) {
  // (todo): Handle Error Checking
  // probably need to throw a response.
  // (todo): fetch all the user and add it to the session itself
  // probably don't need the fetch everytime
  // our permission is handled by the officeId and it's own system.
  const { password: savedPassword, ...user } = await db.user.findFirst({
    where: {
      email,
      isActive: true,
      isBlocked: false,
    },
    include: {
      office: true,
    },

    rejectOnNotFound: () => {
      throw new AuthorizationError('Invalid email or password');
    },
  });

  // check if the password is correct
  if (!comparePassword(password, savedPassword)) {
    throw new AuthorizationError('Invalid email or password');
  }

  return user;
}

export async function register({
  name,
  email,
  password,
  officeName,
  phoneNumber,
  district,
  ward,
  municipality,
  province,
}: RegisterProps) {
  return await db.user.create({
    data: {
      email,
      name,
      password: hashPassword(password),
      isFirstPasswordSet: true,
      phoneNumber,
      office: {
        create: {
          name: officeName,
          district,
          ward,
          municipality,
          province,
          settings: {
            create: {},
          },
        },
      },
    },
  });
}

export async function resetPassword({}: ResetPasswordProps) {
  return;
}

export const authenticator = new Authenticator(sessionStorage);

export async function getAuthUser(request: Request) {
  const { id } = (await authenticator.isAuthenticated(request)) as {
    id: string;
  };

  const user = await getUser(id);

  if (!user) throw new Error('User Not Found');

  return user;
}

// load authenticator with form strategy for handling login
authenticator.use(
  new FormStrategy(async ({ form }) => {
    // basic validation if need be for authentication form
    // probably can do it without this too
    const email = form.get('email') as string;
    const password = form.get('password') as string;

    return await login({ email, password });
  }),
  'form-based'
);
