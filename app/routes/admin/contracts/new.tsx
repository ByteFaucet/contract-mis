// components
import ContractForm from '~/components/pages/contract/contract';

// services
import { getUserFromRequest } from '~/services/user/index.server';

// utils
import { getNotifySession } from '~/utils/notification.server';

// types
import {
  ActionFunction,
  Form,
  redirect,
  useSubmit,
  useTransition,
} from 'remix';
import { useForm } from 'react-hook-form';
import { mapErrorToMessage, toFormData } from '~/utils/form';
import { ContractCreateForm } from '~/components/pages/contract/create';
import { Group, Button } from '@mantine/core';
import { FileDiffIcon } from '@primer/octicons-react';
import { DefaultErrorBoundary } from '~/components/common/DefaultErrorBoundary';
import { useState } from 'react';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

export const handle = {
  title: 'Create a new contract',
  showBack: true,
};

// (todo): Add action for creation within this ui
// no need to transfer into upsert
export let action: ActionFunction = async ({ request }) => {
  let notification = await getNotifySession(request);

  // let {
  //   id,
  //   office: { id: officeId },
  // } = await getUserFromRequest(request);
  let form = await request.formData();

  console.log({ data: Object.fromEntries(form) });

  notification.notify({
    type: 'success',
    title: 'Contract Created',
    message: 'Contract Successfuly Created',
  });

  return redirect(`/admin/contracts/ckz40e0hx19735pqtrw1jbpz1`, {
    headers: {
      'Set-Cookie': await notification.commit(),
    },
  });
};

const validationSchema = z.object({
  amount: z
    .number({ required_error: 'Amount for contract is required' })
    .positive(),
});

export default function ContractNew() {
  let {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm({
    resolver: zodResolver(validationSchema),
  });

  let submit = useSubmit();

  let transition = useTransition();

  console.log({
    transition,
    submitData: transition.submission?.formData
      ? Object.fromEntries(transition.submission.formData)
      : null,
  });

  let dispatchingEdit =
    transition.submission?.formData.get('_action') === 'createContract' &&
    (transition.state === 'submitting' || transition.state === 'loading');

  let errors = mapErrorToMessage(formErrors);

  return (
    <section>
      <Group position='apart' className='mb-4 mt-2 items-center mx-2'>
        <Button
          variant='filled'
          color='indigo'
          type='submit'
          name='_action'
          value='createContract'
          loading={dispatchingEdit}
          form='contract-create-form'
          leftIcon={<FileDiffIcon size={12} />}
        >
          <span>Create Contract</span>
        </Button>
      </Group>
      <Form
        id='contract-create-form'
        method='post'
        onSubmit={handleSubmit((values) => {
          submit(
            toFormData({
              ...values,
              _action: 'createContract',
            }),
            { method: 'post' }
          );
        })}
      >
        <ContractCreateForm control={control} formErrors={errors} />
      </Form>
    </section>
  );
}

export let ErrorBoundary = DefaultErrorBoundary;
