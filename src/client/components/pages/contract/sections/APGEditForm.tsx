import { Button, Modal } from '@mantine/core';

import { useEffect, useRef, useState } from 'react';
import { PlusIcon } from '@primer/octicons-react';
import { ContentEditSection } from './ContentEditForm';
import { useForm } from 'react-hook-form';
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  newAPGSchema,
  editAPGSchema,
  EditAPGValidationSchema,
  CreateAPGValidationSchema,
} from '~/shared/schema/contract';
import { Form, useSubmit, useTransition } from 'remix';
import { useDidUpdate } from '@mantine/hooks';

type APGEditProps = {
  apg: {
    no: string;
    description?: string | null;
    amount: number;
    completionDate: Date;
    issuedDate: Date;
    bankName: string;
    bankEmail: string;
  };
  type: 'edit';
  id: string;
};

type APGCreateProps = {
  type: 'create';
};

type APGFormProps = (APGEditProps | APGCreateProps) & {
  officeId: string;
  contractId: string;
};

function APGForm(props: APGFormProps) {
  let [isEditFormOpen, setEditFormOpen] = useState(false);
  let {
    control,
    handleSubmit,
    clearErrors,
    reset,
    formState: { errors: formErrors },
  } = useForm<CreateAPGValidationSchema | EditAPGValidationSchema>({
    defaultValues:
      props.type === 'edit'
        ? {
            ...props.apg,
            description: props.apg.description ?? '',
            id: props.id,
            officeId: props.officeId,
            contractId: props.contractId,
            _action: 'editAPG',
          }
        : {
            officeId: props.officeId,
            contractId: props.contractId,
            _action: 'createAPG',
          },
    resolver: zodResolver(props.type === 'edit' ? editAPGSchema : newAPGSchema),
  });
  let submit = useSubmit();
  let formRef = useRef<HTMLFormElement | null>(null);

  let errors = mapErrorToMessage(formErrors);

  let transition = useTransition();

  let apgDispatching =
    (transition.state === 'submitting' || transition.state === 'loading') &&
    ['createAPG', 'editAPG'].includes(
      (transition.submission?.formData.get('_action') as string) ?? 'not-found'
    );

  // Clear errors on unmount
  useEffect(() => {
    if (isEditFormOpen) {
      clearErrors();
      reset();
    }
  }, [isEditFormOpen]);

  // close the modal
  useDidUpdate(() => {
    if (!apgDispatching) setEditFormOpen(false);
  }, [apgDispatching]);
  return (
    <>
      <Button
        variant='filled'
        color='indigo'
        onClick={() => setEditFormOpen(true)}
        leftIcon={<PlusIcon size={12} />}
      >
        {props.type === 'edit' ? 'Edit' : 'Create Advanced Payment Guarantees'}
      </Button>
      <Modal
        closeOnClickOutside={false}
        title={
          props.type === 'edit'
            ? 'Edit Advanced Payment Guarantees'
            : 'Create Advanced Payment Guarantees'
        }
        opened={isEditFormOpen}
        size='lg'
        onClose={() => setEditFormOpen(false)}
      >
        <section>
          <Form
            ref={formRef}
            method='post'
            action={`/admin/contracts/${props.contractId}`}
            onSubmit={handleSubmit((values) => {
              submit(
                toFormData({
                  ...values,
                  id: props.type === 'edit' ? props.id : undefined,
                  officeId: props.officeId,
                  contractId: props.contractId,
                  _action: props.type === 'edit' ? 'editAPG' : 'createAPG',
                }),
                {
                  method: 'post',
                  action: `/admin/contracts/${props.contractId}`,
                }
              );
            })}
            id='apg-form'
            className='grid grid-cols-1 lg:grid-cols-2 gap-4 mb-2'
          >
            <ContentEditSection
              name='no'
              label='APG Number'
              description='Advanced Payment Guarantee Number'
              type='text'
              errorMessage={errors?.no}
              required
              control={control}
            />
            <ContentEditSection
              name='amount'
              label='APG Amount'
              description='Advanced Payment Guarantee Amount'
              type='amount'
              required
              control={control}
              errorMessage={errors?.amount}
            />
            <ContentEditSection
              name='bankName'
              label='Bank Name'
              description='APG issuing bank name and branch name'
              type='text'
              required
              control={control}
              errorMessage={errors?.bankName}
            />
            <ContentEditSection
              name='bankEmail'
              label='Bank Email'
              description='APG issuing bank email'
              type='text'
              required
              control={control}
              errorMessage={errors?.bankEmail}
            />
            <ContentEditSection
              name='issuedDate'
              label='APG Issued Date'
              description='Advanced Payment Guarantee Issued Date'
              type='date'
              required
              control={control}
              errorMessage={errors?.issuedDate}
            />
            <ContentEditSection
              name='completionDate'
              label='APG Completion Date'
              description='Advanced Payment Guarantee Completion Date'
              type='date'
              required
              control={control}
              errorMessage={errors?.completionDate}
            />
            <section className='col-span-2'>
              <ContentEditSection
                name='description'
                label='APG Description'
                description='APG Description'
                type='description'
                control={control}
                errorMessage={errors?.description}
              />
            </section>

            <div className='py-3 flex-col flex sm:flex-row-reverse w-full col-span-2'>
              <Button
                type='submit'
                form='apg-form'
                name='_action'
                value={`${props.type}APG`}
                fullWidth
                variant='filled'
                color='indigo'
                className='mb-2 sm:mb-0'
                loading={apgDispatching}
                leftIcon={<PlusIcon size={12} />}
              >
                {props.type === 'edit' ? 'Update' : 'Create'}
              </Button>
              <Button
                fullWidth
                variant='outline'
                data-autofocus
                className='mr-0 sm:mr-2'
                onClick={() => setEditFormOpen((state) => false)}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </section>
      </Modal>
    </>
  );
}

export { APGForm };
