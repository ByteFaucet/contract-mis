// remix
import { ActionFunction, json, LoaderFunction, redirect } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useSubmit, useTransition } from "@remix-run/react";

// design-system
import { Group, Button, TextInput, PasswordInput } from '@mantine/core';

// third-party
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockClosedIcon, EnvelopeClosedIcon } from '@radix-ui/react-icons';

// services
import {
  authenticator,
  getSession,
  commitSession,
} from '~/server/services/index.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import { getNotifySession } from '~/shared/utils/notification.server';

// schema
import { loginSchema } from '~/shared/schema/auth';

export let action: ActionFunction = async ({ request }) => {
  let notification = await getNotifySession(request);

  const next = new URL(request.url).searchParams.get('next');

  try {
    let user = await authenticator.authenticate('form-based', request, {
      throwOnError: true,
    });
    let session = await getSession(request.headers.get('cookie'));
    session.set(authenticator.sessionKey, user);

    notification.notify({
      title: 'Login Succesful',
      type: 'success',
    });

    let headers = new Headers({ 'Set-Cookie': await commitSession(session) });
    // headers.append('Set-Cookie', await notification.commit());

    let response = redirect(next ?? '/admin/dashboard', {
      headers,
    });
    console.log({ headers: response.headers.get('Set-Cookie') });
    return response;
  } catch (error) {
    notification.notify({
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
          'Set-Cookie': await notification.commit(),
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
    resolver: zodResolver(loginSchema),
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
