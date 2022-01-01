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
  redirect,
} from 'remix';

// design-system
import { Group, Button, TextInput, PasswordInput, Alert } from '@mantine/core';
import { useNotifications } from '@mantine/notifications';

// third-party
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  LockClosedIcon,
  EnvelopeClosedIcon,
  Cross2Icon,
} from '@radix-ui/react-icons';

// services
import { authenticator } from '~/services/auth/index.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/utils/form';

export let action: ActionFunction = async ({ request }) => {
  // (todo): handle ?next query for redirect
  // (todo): handle stupid auth api from remix-auth
  try {
    return await authenticator.authenticate('form-based', request, {
      successRedirect: '/',
      throwOnError: true,
    });
  } catch (error) {
    if (error instanceof Response) return error;

    return {
      formError: {
        message: 'Invalid email or password',
      },
      notify: {
        message: 'Invalid email or password',
      },
    };
  }
};

export let loader: LoaderFunction = async ({ request }) => {
  return await authenticator.isAuthenticated(request, {
    successRedirect: '/admin/dashboard',
  });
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
  const notification = useNotifications();
  const { errors: actionErrors, notify, formError } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<{ email: string; password: string }>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (notify?.message)
      notification.showNotification({
        message: notify.message,
        title: 'Login Error',
        icon: <LockClosedIcon />,
        autoClose: true,
        disallowClose: true,
        color: 'red',
      });
  }, [notify]);

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  return (
    <Form
      method='post'
      onSubmit={handleSubmit((values: { email: string; password: string }) => {
        submit(toFormData(values), { method: 'post' });
      })}
    >
      <Group direction='column' grow spacing='xl' my='lg'>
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
