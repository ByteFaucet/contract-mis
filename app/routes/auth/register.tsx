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
  useNavigate,
  json,
} from 'remix';

// design-system
import {
  Group,
  Button,
  TextInput,
  PasswordInput,
  Divider,
  ScrollArea,
} from '@mantine/core';
import { useNotifications } from '@mantine/notifications';

// third-party
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockClosedIcon, EnvelopeClosedIcon } from '@radix-ui/react-icons';

// sessions
import { notificationSession } from '~/services/session.server';

// services
import { authenticator, register } from '~/services/auth/index.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/utils/form';

// form validation resolver:
const schema = z
  .object({
    email: z
      .string()
      .nonempty({ message: 'Email is required' })
      .email({ message: 'Please provide proper email' }),
    province: z.string().optional(),
    municipality: z.string().optional(),
    ward: z.string().nonempty({ message: 'Ward is required' }),
    district: z.string().nonempty({ message: 'District is required' }),
    lastName: z.string().nonempty({ message: 'Last name is required' }),
    firstName: z.string().nonempty({ message: 'First name is required' }),
    officeName: z.string().nonempty({ message: 'Office name is required' }),
    password: z.string().nonempty({ message: 'Password is required' }).min(8),
    confirmPassword: z
      .string()
      .nonempty({ message: 'Confirm Password is required' })
      .min(8),
  })
  .refine((data) => data.confirmPassword === data.password, {
    message: 'Password and confirm password do not match',
    path: ['confirmPassword'],
  });

export let action: ActionFunction = async ({ request }) => {
  // (todo): handle ?next query for redirect
  // (todo): handle stupid auth api from remix-auth
  const notifySession = await notificationSession.getSession(
    request.headers.get('Cookie')
  );

  try {
    const formData = await request.formData();

    const { firstName, lastName, ...rest } = schema.parse(
      Object.fromEntries(formData.entries())
    );

    await register({ ...rest, name: `${firstName} ${lastName}` });

    notifySession.flash('__notification__', {
      title: 'Registration Succesful',
      type: 'success',
      message: 'You can login into your account',
    });

    return redirect('/auth/login', {
      headers: {
        'Set-Cookie': await notificationSession.commitSession(notifySession),
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      notifySession.flash('__notification__', {
        title: 'Registration Error',
        type: 'error',
        message: 'Registration Failed',
      });

      return json(
        {
          errors: Object.fromEntries(
            error.errors.map((e) => [e.path, e.message])
          ),
        },
        {
          headers: {
            'Set-Cookie': await notificationSession.commitSession(
              notifySession
            ),
          },
        }
      );
    }

    notifySession.flash('__notification__', {
      title: 'Registration Error',
      type: 'error',
      message: 'Registration Failed',
    });

    return json(
      {
        errors: {},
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
  return await authenticator.isAuthenticated(request, {
    successRedirect: '/admin/dashboard',
  });
};

type RegistrationFormProps = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  officeName: string;
  confirmPassword: string;
  province?: string;
  district: string;
  ward: string;
  municipality?: string;
};

export default function RegisterRoute() {
  const submit = useSubmit();
  const navigate = useNavigate();
  const transition = useTransition();
  const notification = useNotifications();
  const { errors: actionErrors } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<RegistrationFormProps>({
    resolver: zodResolver(schema),
  });

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  return (
    <Form
      method='post'
      onSubmit={handleSubmit((values: RegistrationFormProps) => {
        submit(toFormData(values), { method: 'post' });
      })}
    >
      <ScrollArea style={{ height: '70%' }}>
        <Group direction='column' grow>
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
          <Group grow align='baseline'>
            <TextInput
              required
              label='First name'
              type='text'
              placeholder='Your first name'
              error={errors?.firstName}
              {...register('firstName')}
            />
            <TextInput
              required
              label='Last name'
              type='text'
              placeholder='Your last name'
              error={errors?.lastName}
              {...register('lastName')}
            />
          </Group>

          <Group grow align='baseline'>
            <PasswordInput
              required
              icon={<LockClosedIcon />}
              label='Password'
              description='Enter a password'
              placeholder='Please enter password'
              error={errors?.password}
              {...register('password')}
            />
            <PasswordInput
              required
              icon={<LockClosedIcon />}
              label='Confirm Password'
              description='Re-enter a password'
              placeholder='Please re-enter password'
              error={errors?.confirmPassword}
              {...register('confirmPassword')}
            />
          </Group>

          <TextInput
            required
            label='Office Name'
            placeholder='IDO Office Lalitpur'
            description='Please enter your office name'
            error={errors?.officeName}
            {...register('officeName')}
          />

          <Group grow align='baseline'>
            <TextInput
              label='Office Province'
              placeholder='Bagmati'
              description='Please enter your office province'
              error={errors?.province}
              {...register('province')}
            />

            <TextInput
              required
              label='Office District'
              placeholder='Latitpur'
              description='Please enter your office district'
              error={errors?.district}
              {...register('district')}
            />
          </Group>
          <Group grow align='baseline'>
            <TextInput
              label='Office Municipality'
              placeholder='Your office municipality'
              description='Please enter your office name'
              error={errors?.municipality}
              {...register('municipality')}
            />

            <TextInput
              required
              label='Office Ward'
              placeholder='1'
              description='Please enter your office ame'
              error={errors?.ward}
              {...register('ward')}
            />
          </Group>

          <Button loading={isBusy} type='submit'>
            Register
          </Button>
        </Group>
      </ScrollArea>
    </Form>
  );
}
