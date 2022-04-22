// auth-strats
import { FormStrategy } from './strategies/form';

// services
import { db } from '~/server/db/index.server';
import { comparePassword, hashPassword } from '../crypto';
import { getUser } from '../user';
import { sessionStorage } from '../session';

// thrid-party
import { Authenticator, AuthorizationError } from 'remix-auth';
import { loginSchema, RegisterSchema } from '~/shared/schema/auth';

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
      office: {
        select: {
          id: true,
        },
      },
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

export async function register(registrationData: RegisterSchema) {
  let {
    password,
    email,
    name,
    phoneNumber,
    officeName,
    district,
    ward,
    municipality,
    province,
    officeHead,
    officeHeadSign,
    officeStamp,
    postOfficeHead,
    officePaSha,
    bankAccountNumber,
  } = registrationData;
  return await db.user.create({
    data: {
      email,
      name,
      password: hashPassword(password),
      isFirstPasswordSet: true,
      phoneNumber,
      office: {
        create: {
          phoneNumber,
          officeHead,
          officePaSha,
          postOfficeHead,
          officeHeadSign,
          officeStamp,
          name: officeName,
          district,
          ward,
          municipality,
          province,
          bankAccountNumber,
          settings: {
            create: {
              sendApg: 'ALL',
              sendPbg: 'ALL',
              sendEot: 'ALL',
              sendInsurance: 'ALL',
              sendWorkSchedule: 'ALL',

              transportApg: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportEot: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportInsurance: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportPbg: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportWorkSchedule: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
            },
          },
        },
      },
    },
  });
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
    const { email, password } = loginSchema.parse(form);

    return await login({ email, password });
  }),
  'form-based'
);

// reset password
export * from './reset';
