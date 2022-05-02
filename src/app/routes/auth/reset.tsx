// remix
import { ActionFunction, json, LoaderFunction, redirect } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import invariant from 'tiny-invariant';

// components
import InitiateResetForm from '~/client/components/pages/reset/initiateForm';
import ResetForm from '~/client/components/pages/reset/resetPassword';
import {
  ResetPasswordSchema,
  InitiatePasswordSchema,
} from '~/client/shared/schema/auth';

// services
import { verify } from '~/server/services/index.server';

// sessions
import {
  notificationSession,
  resetPassword,
  initiateResetPassword,
  validateToken,
} from '~/server/services/index.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import { getNotifySession } from '~/shared/utils/notification.server';

export const action: ActionFunction = async ({ request, context }) => {
  // (todo): handle ?next query for redirect
  // (todo): handle stupid auth api from remix-auth
  const formData = await request.formData();

  const action = formData.get('_action') as Extract<
    TActions,
    'initiateResetPassword' | 'resetPassword'
  >;

  invariant(
    ['initiateResetPassword', 'resetPassword'].includes(action),
    `Invalid Dispatch for action: ${action}`
  );

  switch (action) {
    case 'resetPassword':
      let resetForm = Object.fromEntries(
        formData
      ) as unknown as ResetPasswordSchema;
      return resetPassword(request, {
        password: resetForm.password,
        token: resetForm.token,
      });
    case 'initiateResetPassword':
      let initiateForm = Object.fromEntries(
        formData
      ) as unknown as InitiatePasswordSchema;

      console.log({ initiateForm });
      return initiateResetPassword(
        request,
        {
          email: initiateForm.email,
        },
        context.origin
      );
  }
};

export const loader: LoaderFunction = async ({ request }) => {
  const encodedToken = new URL(request.url).searchParams.get('token') ?? '';
  let notification = await getNotifySession(request);

  try {
    if (!encodedToken) return json({ jwt: { valid: false, content: '' } });
    verify(encodedToken);

    return json({
      jwt: {
        valid: true,
        token: encodedToken,
      },
    });
  } catch (error) {
    notification.notify({
      title: 'Invalid Reset Request',
      type: 'error',
      message: 'Request is either expired or invalid. Please try again',
    });

    return redirect('/auth/reset', {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

export default function ResetRoute() {
  const {
    jwt: { valid, token },
  } = useLoaderData<{ jwt: { valid: boolean; token: string } }>();

  if (!valid) return <InitiateResetForm />;

  return <ResetForm token={token} />;
}
