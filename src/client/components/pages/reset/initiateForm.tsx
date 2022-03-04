import { zodResolver } from '@hookform/resolvers/zod';
import { Group, TextInput, Button } from '@mantine/core';
import { EnvelopeClosedIcon } from '@radix-ui/react-icons';
import { useForm } from 'react-hook-form';
import { Form, useActionData, useSubmit, useTransition } from 'remix';
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import * as z from 'zod';

// form validation resolver:
export const schema = z.object({
  email: z
    .string()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Please provide proper email' }),
  __type: z.string(),
});

export default function InitiateResetForm() {
  const submit = useSubmit();
  const transition = useTransition();
  const { errors: actionErrors } = useActionData() ?? {};

  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<{ email: string; __type: string }>({
    resolver: zodResolver(schema),
  });

  const isBusy = transition.state === 'submitting';

  const errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  return (
    <Form
      method='post'
      onSubmit={handleSubmit((values: { email: string; password: string }) => {
        submit(toFormData(values), { method: 'post' });
      })}
    >
      {/* Just for knowing what type of reset request is this */}
      <input type='hidden' value='INITIATE' {...register('__type')} />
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
