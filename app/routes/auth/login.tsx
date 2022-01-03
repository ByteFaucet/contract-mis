// react
import { useEffect } from 'react';

// remix
import {
  Form,
  useSubmit,
  useTransition,
  ActionFunction,
  LoaderFunction,
  useActionData,
  json,
  useLoaderData,
} from 'remix';

// design-system
import { Group, Button, TextInput, PasswordInput } from '@mantine/core';

// third-party
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockClosedIcon, EnvelopeClosedIcon } from '@radix-ui/react-icons';

// services
import { authenticator } from '~/services/auth/index.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/utils/form';

// session
import { notificationSession } from '~/services/session.server';

export let action: ActionFunction = async ({ request }) => {
  const notifySession = await notificationSession.getSession(
    request.headers.get('Cookie')
  );

  const next = new URL(request.url).searchParams.get('next');

  try {
    await authenticator.authenticate('form-based', request, {
      successRedirect: '/admin/dashboard',
      throwOnError: true,
    });
  } catch (errorOrResponse) {
    if (errorOrResponse instanceof Response) {
      notifySession.flash('__notification__', {
        title: 'Login Succesful',
        type: 'success',
        message: '',
      });
      errorOrResponse.headers.append(
        'Set-Cookie',
        await notificationSession.commitSession(notifySession)
      );

      if (next) errorOrResponse.headers.set('Location', next);

      return errorOrResponse;
    }

    notifySession.flash('__notification__', {
      title: 'Login Failed',
      type: 'error',
      message: 'Invalid email or password',
    });

    return json(
      {
        formError: {
          message: 'Invalid email or password',
        },
      },
      {
        headers: {
          'Set-Cookie': await notificationSession.commitSession(notifySession),
        },
      }
    );
  }
};

export let loader: LoaderFunction = async ({ request }) => {
  const next = new URL(request.url).searchParams.get('next');
  await authenticator.isAuthenticated(request, {
    successRedirect: '/admin/dashboard',
  });

  return { next };
};

// form validation resolver:
const schema = z.object({
  email: z
    .string()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Please provide proper email' }),
  password: z.string().nonempty({ message: 'Password is required' }),
});

export default function LoginRoute() {
  const submit = useSubmit();
  const transition = useTransition();
  const { next } = useLoaderData();
  const { errors: actionErrors } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<{ email: string; password: string }>({
    resolver: zodResolver(schema),
  });

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  const actionWithNext = next ? `/auth/login?next=${next}` : '/auth/login';

  return (
    <Form
      action={actionWithNext}
      method='post'
      onSubmit={handleSubmit((values: { email: string; password: string }) => {
        submit(toFormData(values), {
          method: 'post',
          action: actionWithNext,
        });
      })}
    >
      <Group direction='column' grow spacing='xl'>
        <TextInput
          required
          icon={<EnvelopeClosedIcon />}
          label='Email Address'
          type='email'
          placeholder='user@contract.com'
          description='Please enter your valid email address'
          error={errors?.email}
          {...register('email')}
        />
        <PasswordInput
          required
          icon={<LockClosedIcon />}
          label='Password'
          description='Enter a password'
          placeholder='Please enter password'
          error={errors?.password}
          {...register('password')}
        />

        <Button loading={isBusy} type='submit'>
          Log In
        </Button>
      </Group>
    </Form>
  );
}
