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

import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import {
  ConfirmContractDelete,
  ContractEditForm,
} from '~/client/components/pages/contract';
import { notFound } from 'remix-utils';
import { getAuthUser } from '~/server/services/auth/index.server';
import {
  checkForUniqueContract,
  getContractForId,
} from '~/server/services/contracts/index.server';
import { Accordion, AccordionItem, Alert, Button, Group } from '@mantine/core';
import { ToggleProjectActionButton } from '~/client/components/pages/contract/toggleClosed';
import { generateEtag, notModified } from '~/shared/utils/etag.server';
import {
  PencilIcon,
  FileDiffIcon,
  TelescopeIcon,
  AlertFillIcon,
} from '@primer/octicons-react';
import { useForm } from 'react-hook-form';
import { groupContractForUi } from '~/shared/utils/form';
import { getNotifySession } from '~/shared/utils/notification.server';
import { updateContract } from '~/server/services/contracts/index.server';

import invariant from 'tiny-invariant';

import {
  editContractSchema,
  EditContractValidationSchema,
} from '~/shared/schema/contract';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMediaUploaderDetector, useUser } from '~/client/helpers/hooks';
import { ZodError } from 'zod';
import { APGForm } from '~/client/components/pages/contract/sections/APGEditForm';
import { ConfirmAPGDelete } from '~/client/components/pages/contract/advancedPaymentGuarantee/confirmAPGDelete';
import { APGDetails } from '~/client/components/pages/contract/detailSections';
import { requireUser } from '~/shared/utils/requireUser.server';

type LoaderData = {
  contract: TContractDetails;
};

export const handle = {
  title: 'Edit Contract',
  showBack: true,
  showRefresh: false,
};

export let action: ActionFunction = async ({ request }) => {
  return requireUser(request, async () => {
    let form = await request.formData();
    let notification = await getNotifySession(request);

    try {
      let { _action, id, officeId, ...updateContractData } =
        editContractSchema.parse(form);

      invariant(_action === 'editContract', 'Must be an edit action');
      let alreadyExist = await checkForUniqueContract({
        where: {
          contractNo: updateContractData.contractNo,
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

      return await updateContract(request, {
        id: id as string,
        officeId: officeId as string,
        updatedData: updateContractData,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return {
          error: Object.entries(error.flatten().fieldErrors).map(
            ([key, errors]) => ({ [key]: errors?.[0] })
          ),
        };
      }

      return {};
    }
  });
};

export const loader: LoaderFunction = async ({ request, params }) => {
  return requireUser(request, async ({ user }) => {
    let contract = await getContractForId(params.id as string, user.office.id);
    if (!contract) throw notFound({ id: params.id });

    if (contract.isContractClosed) {
      return redirect(`/admin/contracts/${params?.id}`);
    }

    return json({ contract } as LoaderData, {
      headers: {
        Vary: 'cookie',
      },
    });
  });
};

export default function ContractDetails() {
  const { contract } = useLoaderData<LoaderData>();

  let transition = useTransition();
  let submit = useSubmit();
  let user = useUser();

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
  } = useForm<EditContractValidationSchema>({
    // @ts-ignore
    defaultValues: {
      ...pbg,
      ...basic,
      ...insuranceAndWorkSchedule,

      id: contract.id,
      userId: user.id,
      officeId: user.office.id,

      _action: 'editContract',
    },
    resolver: zodResolver(editContractSchema),
  });

  let errors = mapErrorToMessage(formErrors);

  let isMediaUploading = useMediaUploaderDetector();

  return (
    <section>
      <Group position='apart' className='mb-4 mt-2 items-center mx-2'>
        <Button
          variant='filled'
          color='indigo'
          type='submit'
          name='_action'
          value='editContract'
          disabled={!isDirty || isMediaUploading}
          loading={dispatchingEdit}
          form='contract-edit-form'
          leftIcon={<FileDiffIcon size={12} />}
        >
          {isMediaUploading ? (
            <span>Waiting for media...</span>
          ) : (
            <span>
              {!isDirty ? 'Please make changes to update' : 'Update Contract'}
            </span>
          )}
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
              id: contract.id,
              userId: user.id,
              officeId: user.office.id,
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
        <div className='w-full flex justify-end'>
          <Button
            variant='filled'
            color='indigo'
            type='submit'
            name='_action'
            value='editContract'
            disabled={!isDirty || isMediaUploading}
            loading={dispatchingEdit}
            form='contract-edit-form'
            leftIcon={<FileDiffIcon size={12} />}
          >
            {isMediaUploading ? (
              <span>Waiting for media...</span>
            ) : (
              <span>
                {!isDirty ? 'Please make changes to update' : 'Update Contract'}
              </span>
            )}
          </Button>
        </div>
      </Form>
      {isDirty && (
        <Alert
          color='yellow'
          className='my-4'
          icon={<AlertFillIcon size={16} />}
          title='Warning!'
          variant='filled'
        >
          You have changed the contract information. Please click the{' '}
          <strong>Update Contract</strong> before creating/editing Advanced
          Payment Guarantees
        </Alert>
      )}
      <section className='my-8' id='apg-section'>
        <section className='flex justify-between items-baseline my-2 mr-2'>
          <h2 className='mb-4 text-lg font-bold'>
            Advanced Payment Guarantees
          </h2>
          <APGForm
            type='create'
            contractId={contract.id}
            officeId={user.office.id}
          />
        </section>
        {contract.advancedPaymentGuarantees?.length !== 0 ? (
          <section className='border rounded'>
            <Accordion
              offsetIcon={false}
              iconPosition='right'
              initialItem={0}
              key={JSON.stringify(contract.advancedPaymentGuarantees)}
            >
              {contract.advancedPaymentGuarantees.map((apg) => {
                return (
                  <AccordionItem
                    label={
                      <section className='flex items-center justify-between'>
                        <div className='text-xs text-gray-400'>
                          APG Number:{' '}
                          <span className='text-md text-gray-600'>
                            {apg.no}
                          </span>
                        </div>
                      </section>
                    }
                  >
                    <section className='grid gap-2'>
                      <Group position='right'>
                        <APGForm
                          key={JSON.stringify(apg)}
                          id={apg.id}
                          contractId={contract.id}
                          officeId={user.office.id}
                          type='edit'
                          apg={apg}
                        />
                        <ConfirmAPGDelete
                          size='large'
                          action={`/admin/contracts/${contract.id}`}
                          id={apg.id}
                          contractId={contract.id}
                        />
                      </Group>
                      <APGDetails key={apg.id} {...apg} />
                    </section>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </section>
        ) : (
          <section className='w-full grid place-content-center h-64 bg-gray-50 rounded border'>
            <section className='text-center text-gray-500'>
              <TelescopeIcon size={32} />
            </section>
            <p className='font-bold text-gray-500'>
              No Advanced Payment Guarantees found!
            </p>
            <APGForm
              type='create'
              contractId={contract.id}
              officeId={user.office.id}
            />
          </section>
        )}
      </section>
    </section>
  );
}
