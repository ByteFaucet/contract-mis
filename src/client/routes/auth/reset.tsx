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
} from '~/client/components/pages/reset/initiateForm';
import ResetForm, {
  schema as ResetFormSchema,
} from '~/client/components/pages/reset/resetPassword';

// services
import { verify } from '~/server/services/jwt.server';

// sessions
import { notificationSession } from '~/server/services/session.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import { getNotifySession } from '~/shared/utils/notification.server';

export const action: ActionFunction = async ({ request }) => {
  // (todo): handle ?next query for redirect
  // (todo): handle stupid auth api from remix-auth
  const formData = await request.formData();

  const action = formData.get('_action') as Extract<
    TActions,
    'initiateResetPassword' | 'resetPassword'
  >;

  switch (action) {
    // (todo): Do after connecting mail service with the application
    case 'resetPassword':
      return redirect('/auth/login');
    case 'initiateResetPassword':
      return redirect('/auth/login');

    default:
      throw new Error(`[Unhandled action]: ${action}`);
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
