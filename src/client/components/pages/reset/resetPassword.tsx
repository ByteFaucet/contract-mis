import { zodResolver } from '@hookform/resolvers/zod';
import { Group, Button, PasswordInput } from '@mantine/core';
import { LockClosedIcon } from '@radix-ui/react-icons';
import { useForm } from 'react-hook-form';
import { useActionData, useSubmit, useTransition } from 'remix';
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import * as z from 'zod';
import { Form } from '~/client/components/common/remix';

// form validation resolver:
export const schema = z.object({
  password: z.string().nonempty({ message: 'Password is required' }).min(8),
  confirmPassword: z
    .string()
    .nonempty({ message: 'Confirm Password is required' })
    .min(8),
  __type: z.string(),
  token: z.string(),
});

export default function InitiateResetForm({ token }: { token: string }) {
  const submit = useSubmit();
  const transition = useTransition();
  const { errors: actionErrors } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  return (
    <Form
      preserveParams
      method='post'
      onSubmit={handleSubmit((values: { email: string; password: string }) => {
        submit(toFormData(values), { method: 'post' });
      })}
    >
      {/* Just for knowing what type of reset request is this */}
      <input
        className='hidden'
        type='hidden'
        value='RESET'
        {...register('__type')}
      />
      <input
        className='hidden'
        type='hidden'
        value={token}
        {...register('token')}
      />

      <Group direction='column' grow spacing='xl'>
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

        <Button loading={isBusy} type='submit'>
          Change Password
        </Button>
      </Group>
    </Form>
  );
}
