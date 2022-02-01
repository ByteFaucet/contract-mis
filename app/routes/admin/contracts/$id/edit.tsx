// remix
import {
  useLoaderData,
  LoaderFunction,
  json,
  Form,
  ActionFunction,
  useLocation,
  redirect,
  useTransition,
  useSubmit,
} from 'remix';

import { mapErrorToMessage, toFormData } from '~/utils/form';
import {
  ConfirmContractDelete,
  ContractEditForm,
} from '~/components/pages/contract';
import { notFound } from 'remix-utils';
import { getAuthUser } from '~/services/auth/index.server';
import { getContractForId } from '~/services/contracts/index.server';
import { Button, Group } from '@mantine/core';
import { ToggleProjectActionButton } from '~/components/pages/contract/toggleClosed';
import { generateEtag, notModified } from '~/utils/etag.server';
import { PencilIcon, FileDiffIcon } from '@primer/octicons-react';
import { useForm } from 'react-hook-form';
import { groupContractForUi } from '~/utils/form';
import { getNotifySession } from '~/utils/notification.server';

type LoaderData = {
  contract: TContractDetails;
};

export const handle = {
  title: 'Edit Contract',
  showBack: true,
};

export let action: ActionFunction = async ({ request, params }) => {
  let form = await request.formData();

  let notification = await getNotifySession(request);

  console.log({ data: Object.fromEntries(form) });

  notification.notify({
    title: 'Contract Updated',
    type: 'success',
    message: `Contract updated successfully`,
  });

  return redirect(`/admin/contracts/${params?.id}`, {
    headers: {
      'Set-Cookie': await notification.commit(),
    },
  });
};

export const loader: LoaderFunction = async ({ request, params }) => {
  const user = await getAuthUser(request);

  let contract = await getContractForId(params.id as string, user.office.id);
  if (!contract) throw notFound({ id: params.id });

  let etag = generateEtag(JSON.stringify(contract));
  let notModifiedResponse = notModified(request, etag);

  if (contract.isContractClosed) {
    return redirect(`/admin/contracts/${params?.id}`);
  }

  return (
    notModifiedResponse ??
    json({ contract } as LoaderData, {
      headers: {
        ETag: etag,
        Vary: 'cookie',
      },
    })
  );
};

// (todo): Add validation and action for update

export default function ContractDetails() {
  const { contract } = useLoaderData<LoaderData>();

  let transition = useTransition();
  let submit = useSubmit();

  let dispatchingEdit =
    transition.submission?.formData.get('_action') === 'editContract' &&
    (transition.state === 'submitting' || transition.state === 'loading');

  let { pbg, basic, insuranceAndWorkSchedule } = groupContractForUi({
    contract,
  });
  let {
    control,
    handleSubmit,
    formState: { errors: formErrors, isDirty },
  } = useForm({
    defaultValues: {
      ...pbg,
      ...basic,
      ...insuranceAndWorkSchedule,
    },
  });

  let errors = mapErrorToMessage(formErrors);

  return (
    <section>
      <Group position='apart' className='mb-4 mt-2 items-center mx-2'>
        <Button
          variant='filled'
          color='indigo'
          type='submit'
          name='_action'
          value='editContract'
          disabled={!isDirty}
          loading={dispatchingEdit}
          form='contract-edit-form'
          leftIcon={<FileDiffIcon size={12} />}
        >
          <span>
            {!isDirty ? 'Please make changes to update' : 'Update Contract'}
          </span>
        </Button>
        <section>
          <ToggleProjectActionButton
            id={contract.id}
            isClosed={contract.isContractClosed}
          />
        </section>
      </Group>
      <Form
        id='contract-edit-form'
        method='post'
        onSubmit={handleSubmit((values) => {
          submit(
            toFormData({
              ...values,
              _action: 'editContract',
            }),
            { method: 'post' }
          );
        })}
      >
        <ContractEditForm
          contract={contract}
          control={control}
          formErrors={errors}
        />
      </Form>
    </section>
  );
}
