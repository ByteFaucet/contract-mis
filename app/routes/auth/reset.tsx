// remix
import {
  json,
  redirect,
  useLoaderData,
  ActionFunction,
  LoaderFunction,
} from 'remix';

// components
import InitiateResetForm, {
  schema as InitiateFormSchema,
} from '~/components/pages/reset/initiateForm';
import ResetForm, {
  schema as ResetFormSchema,
} from '~/components/pages/reset/resetPassword';

// services
import { verify } from '~/services/jwt.server';

// sessions
import { notificationSession } from '~/services/session.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/utils/form';
import { getNotifySession } from '~/utils/notification.server';

export const action: ActionFunction = async ({ request }) => {
  // (todo): handle ?next query for redirect
  // (todo): handle stupid auth api from remix-auth
  let notification = await getNotifySession(request);
  const formData = await request.formData();

  const __type = formData.get('__type');

  switch (__type) {
    // (todo): Do after connecting mail service with the application
    case 'INITIATE':
      return redirect('/auth/login');
    case 'RESET':
      return redirect('/auth/login');

    default:
      throw new Error(`[Unhandled __type]: ${__type}`);
  }
};

export const loader: LoaderFunction = async ({ request }) => {
  const encodedToken = new URL(request.url).searchParams.get('token') ?? '';

  try {
    // (todo): add validation after email service is built
    // const token = verify(encodedToken);
    if (!encodedToken) throw new Error('Invalid token');
    return {
      token: {
        valid: true,
        content: '',
      },
    };
  } catch (error) {
    return json({
      token: {
        valid: false,
        content: '',
      },
    });
  }
};

export default function ResetRoute() {
  const {
    token: { valid, content },
  } = useLoaderData<{ token: { valid: boolean; content: string } }>();

  if (valid) {
    return <ResetForm token={content} />;
  }

  return <InitiateResetForm />;
}
