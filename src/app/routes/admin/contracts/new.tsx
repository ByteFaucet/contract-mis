// utils
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Group } from '@mantine/core';
import { FileDiffIcon } from '@primer/octicons-react';
import { useForm } from 'react-hook-form';
import { ActionFunction } from "@remix-run/node";
import { Form, useActionData, useSubmit, useTransition } from "@remix-run/react";
import { z } from 'zod';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { ContractCreateForm } from '~/client/components/pages/contract/create';
import { useMediaUploaderDetector, useUser } from '~/client/helpers/hooks';
import { handleApplicationAction } from '~/server/services/index.server';
import { newContractSchema } from '~/shared/schema/contract';
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';

export const handle = {
  title: 'Create a new contract',
  showBack: true,
  showRefresh: false,
};

// (todo): Add action for creation within this ui
// no need to transfer into upsert
type CreateContractSchema = z.infer<typeof newContractSchema>;

export default function ContractNew() {
  let {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<CreateContractSchema>({
    defaultValues: {
      _action: 'createContract',
    },

    resolver: zodResolver(newContractSchema),
  });
  let { errors: actionErrors } = useActionData() ?? {};
  let isMediaUploading = useMediaUploaderDetector();

  let user = useUser();

  let submit = useSubmit();

  let transition = useTransition();

  let dispatchingEdit =
    transition.submission?.formData.get('_action') === 'createContract' &&
    (transition.state === 'submitting' || transition.state === 'loading');

  let errors = { ...actionErrors, ...mapErrorToMessage(formErrors) };

  console.log({ errors });

  return (
    <section>
      <Group position='apart' className='mb-4 mt-2 items-center mx-2'>
        <Button
          variant='filled'
          color='indigo'
          type='submit'
          name='_action'
          value='createContract'
          loading={dispatchingEdit || isMediaUploading}
          form='contract-create-form'
          leftIcon={<FileDiffIcon size={12} />}
        >
          <span>
            {isMediaUploading ? 'Waiting for media...' : 'Create Contract'}
          </span>
        </Button>
      </Group>
      <Form
        id='contract-create-form'
        method='post'
        onSubmit={handleSubmit((values) => {
          submit(
            toFormData({
              ...values,
              officeId: user.office.id,
              userId: user.id,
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

export let action: ActionFunction = handleApplicationAction;

export let ErrorBoundary = DefaultErrorBoundary;
