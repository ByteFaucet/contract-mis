// utils
import { getNotifySession } from '~/shared/utils/notification.server';

// types
import {
  ActionFunction,
  Form,
  json,
  redirect,
  useActionData,
  useSubmit,
  useTransition,
} from 'remix';
import { useForm } from 'react-hook-form';
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import { ContractCreateForm } from '~/client/components/pages/contract/create';
import { Group, Button } from '@mantine/core';
import { FileDiffIcon } from '@primer/octicons-react';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { zodResolver } from '@hookform/resolvers/zod';
import { newContractSchema } from '~/shared/schema/contract';
import { z, ZodError } from 'zod';
import invariant from 'tiny-invariant';
import { useMediaUploaderDetector, useUser } from '~/client/helpers/hooks';
import {
  checkForUniqueContract,
  createContract,
} from '~/server/services/contracts/index.server';
import { requireUser } from '~/shared/utils/requireUser.server';

export const handle = {
  title: 'Create a new contract',
  showBack: true,
  showRefresh: false,
};

// (todo): Add action for creation within this ui
// no need to transfer into upsert
export let action: ActionFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let notification = await getNotifySession(request);

    // handle form data with multipart form input
    let form = await request.formData();

    try {
      let { _action, ...createData } = newContractSchema.parse(form);

      invariant(_action === 'createContract', 'Invalid Action for this route.');

      let alreadyExist = await checkForUniqueContract({
        where: {
          contractNo: createData.contractNo,
        },
      });

      if (alreadyExist) {
        notification.notify({
          type: 'error',
          title: 'Duplicate Contract No',
          message: 'Please use different contract no',
        });

        return json(
          {
            errors: {
              contractNo: 'ContractNo already in use.',
            },
          },
          {
            headers: {
              'Set-Cookie': await notification.commit(),
            },
          }
        );
      }

      // @ts-ignore: Because of date being undefined.
      // check and make it work
      let { id } = await createContract(createData);

      notification.notify({
        type: 'success',
        title: 'Contract Created',
        message: 'Contract Successfuly Created',
      });

      return redirect(`/admin/contracts/${id}`, {
        headers: {
          'Set-Cookie': await notification.commit(),
        },
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return {
          errors: Object.entries(error.flatten().fieldErrors).map(
            ([key, errors]) => ({ [key]: errors?.[0] })
          ),
        };
      }

      return {};
    }
  });
};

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

export let ErrorBoundary = DefaultErrorBoundary;
