// remix
import {
  Form,
  useSubmit,
  useTransition,
  ActionFunction,
  useActionData,
  redirect,
  LoaderFunction,
  json,
  useLoaderData,
} from 'remix';

// design-system
import { Group, Button, TextInput } from '@mantine/core';

// third-party
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { EnvelopeClosedIcon } from '@radix-ui/react-icons';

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

export const action: ActionFunction = async ({ request }) => {
  // (todo): handle ?next query for redirect
  // (todo): handle stupid auth api from remix-auth
  const notifySession = await notificationSession.getSession(
    request.headers.get('Cookie')
  );
  const formData = await request.formData();

  const __type = formData.get('__type');

  switch (__type) {
    // (todo): Do after connecting mail service with the application
    case 'INITIATE':
      return {};
    case 'RESET':
      return {};

    default:
      throw new Error(`[Unhandled __type]: ${__type}`);
  }
};

export const loader: LoaderFunction = async ({ request }) => {
  const encodedToken = new URL(request.url).searchParams.get('token') ?? '';

  try {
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

// form validation resolver:
const schema = z.object({
  email: z
    .string()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Please provide proper email' }),
});

export default function ResetRoute() {
  const {
    token: { valid, content },
  } = useLoaderData<{ token: { valid: boolean; content: string } }>();

  if (valid) {
    return <ResetForm token={content} />;
  }

  return <InitiateResetForm />;
}
