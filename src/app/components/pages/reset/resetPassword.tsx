import { zodResolver } from '@hookform/resolvers/zod';
import { Group, Button, PasswordInput } from '@mantine/core';
import { LockClosedIcon } from '@radix-ui/react-icons';
import { useForm } from 'react-hook-form';
import { useActionData, useSubmit, useTransition } from "@remix-run/react";
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import { Form } from '~/client/components/common/remix';
import { HiddenInputFieldset } from '../../common';
import {
  resetPaswordSchema,
  ResetPasswordSchema,
} from '~/client/shared/schema/auth';

export default function InitiateResetForm({ token }: { token: string }) {
  const submit = useSubmit();
  const transition = useTransition();
  const { errors: actionErrors } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<ResetPasswordSchema>({
    defaultValues: {
      _action: 'resetPassword',
      token,
    },

    resolver: zodResolver(resetPaswordSchema),
  });

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  return (
    <Form
      preserveParams
      method='post'
      onSubmit={handleSubmit((values: { email: string; password: string }) => {
        submit(toFormData({ ...values, _action: 'resetPassword', token }), {
          method: 'post',
        });
      })}
    >
      {/* Just for knowing what type of reset request is this */}
      <HiddenInputFieldset
        values={{
          _action: 'resetPassword',
          token,
        }}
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
