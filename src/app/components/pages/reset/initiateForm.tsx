import { zodResolver } from '@hookform/resolvers/zod';
import { Group, TextInput, Button } from '@mantine/core';
import { EnvelopeClosedIcon } from '@radix-ui/react-icons';
import { useForm } from 'react-hook-form';
import { Form, useActionData, useSubmit, useTransition } from "@remix-run/react";
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import * as z from 'zod';
import {
  initiateResetPasswordSchema,
  InitiatePasswordSchema,
} from '~/client/shared/schema/auth';
import { HiddenInputFieldset } from '../../common';

export default function InitiateResetForm() {
  const submit = useSubmit();
  const transition = useTransition();
  const { errors: actionErrors } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<InitiatePasswordSchema>({
    defaultValues: {
      _action: 'initiateResetPassword',
    },
    resolver: zodResolver(initiateResetPasswordSchema),
  });

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  return (
    <Form
      method='post'
      onSubmit={handleSubmit((values: { email: string; password: string }) => {
        submit(toFormData({ ...values, _action: 'initiateResetPassword' }), {
          method: 'post',
        });
      })}
    >
      <HiddenInputFieldset
        values={{
          _action: 'initiateResetPassword',
        }}
      />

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

        <Button loading={isBusy} type='submit'>
          Request Reset Password Link
        </Button>
      </Group>
    </Form>
  );
}
