// remix
import {
  ActionFunction,
  json,
  LoaderFunction,
  redirect,
} from '@remix-run/node';
import {
  Form,
  useActionData,
  useSubmit,
  useTransition,
} from '@remix-run/react';

// design-system
import {
  Group,
  Button,
  TextInput,
  ScrollArea,
  PasswordInput,
  Textarea,
} from '@mantine/core';

// third-party
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockClosedIcon, EnvelopeClosedIcon } from '@radix-ui/react-icons';

// services
import { authenticator, register } from '~/server/services/index.server';

// helpers
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import { getNotifySession } from '~/shared/utils/notification.server';
import { registerSchema, RegisterSchema } from '~/shared/schema/auth';

function trimMultiline(str: string) {
  return str
    .trim()
    .split('\n')
    .map((s) => s.trim())
    .join('\n');
}

export let action: ActionFunction = async ({ request }) => {
  let notification = await getNotifySession(request);

  try {
    const form = await request.formData();

    const registerData = registerSchema.parse(form);

    await register(registerData);

    notification.notify({
      title: 'Registration Succesful',
      type: 'success',
      message: 'You can login into your account',
    });

    return redirect('/auth/login', {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      notification.notify({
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
            'Set-Cookie': await notification.commit(),
          },
        }
      );
    }

    notification.notify({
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
          'Set-Cookie': await notification.commit(),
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

export default function RegisterRoute() {
  const submit = useSubmit();
  const transition = useTransition();
  const { errors: actionErrors } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<RegisterSchema>({
    defaultValues: {
      letterHeadSubtitle: `पूर्वाधार विकास कार्यालय`,
      letterHeadTitle: trimMultiline(`
        भौतिक पूर्वाधार विकास मन्त्रालय
        यातायात पूर्वाधार निर्देशनालय
      `),
    },
    resolver: zodResolver(registerSchema),
  });

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  return (
    <Form
      method='post'
      onSubmit={handleSubmit((values: RegisterSchema) => {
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
              label='Name'
              type='text'
              placeholder='Your name'
              error={errors?.name}
              {...register('name')}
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

          <Group grow align='baseline'>
            <TextInput
              required
              label='Office Name'
              placeholder='IDO Office Lalitpur'
              description='Please enter your office name'
              error={errors?.officeName}
              {...register('officeName')}
            />

            <TextInput
              required
              label='Office Phone Number'
              placeholder='9801234567'
              description='Office Phone Number'
              error={errors?.phoneNumber}
              {...register('phoneNumber')}
            />
          </Group>

          <Group grow align='baseline'>
            <TextInput
              required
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
              required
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
          <Group grow align='baseline'>
            <TextInput
              required
              label='Office Head Name'
              placeholder='Office Head Name'
              description='Please enter your office head name'
              error={errors?.officeHead}
              {...register('officeHead')}
            />

            <TextInput
              required
              label='Office Pa Sha. number'
              placeholder='Office Pa Sha. number'
              description='Please enter your office Pa Sha. number'
              error={errors?.officePaSha}
              {...register('officePaSha')}
            />
          </Group>
          <TextInput
            required
            label='Offical Bank Account Number'
            description='Please add office bank account number'
            error={errors?.bankAccountNumber}
            {...register('bankAccountNumber')}
          />
          <Textarea
            minRows={4}
            label='Post of Office Head'
            required
            error={errors?.postOfficeHead}
            description='Post of Office Head'
            {...register('postOfficeHead')}
          />

          <TextInput
            required
            label='Office Head Sign'
            placeholder='https://res.cloudinary.com/'
            description='Please add the cloudinary link for sign'
            error={errors?.officeHeadSign}
            {...register('officeHeadSign')}
          />
          <TextInput
            required
            label='Office Stamp'
            placeholder='https://res.cloudinary.com/'
            description='Please add the cloudinary link for stamp'
            error={errors?.officeStamp}
            {...register('officeStamp')}
          />

          <Textarea
            minRows={4}
            label='Office Letter Head Title'
            required
            error={errors?.letterHeadTitle}
            description='Office Letter Head Title'
            {...register('letterHeadTitle')}
          />
          <Textarea
            minRows={4}
            label='Office Letter Head Subtitle'
            required
            error={errors?.letterHeadSubtitle}
            description='Office Letter Head Subtitle'
            {...register('letterHeadSubtitle')}
          />

          <Button loading={isBusy} type='submit'>
            Register
          </Button>
        </Group>
      </ScrollArea>
    </Form>
  );
}
