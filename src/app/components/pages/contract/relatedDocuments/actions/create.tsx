import { zodResolver } from '@hookform/resolvers/zod';
import { ActionIcon, Button, Modal } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { PlusIcon } from '@primer/octicons-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSubmit, useTransition } from '@remix-run/react';
import { HiddenInputFieldset } from '~/client/components/common';
import { Form } from '~/client/components/common/remix';
import {
  CreateDocumentSchema,
  newDocumentSchema,
} from '~/client/shared/schema/relatedDocuments';
import { toFormData } from '~/client/shared/utils/form';
import { ContentEditSection } from '../../sections/ContentEditForm';
import { RelatedDocumentType } from '@prisma/client';
import { useMediaUploaderDetector } from '~/client/helpers/hooks';

type CreateDocumentProps = {
  apgId?: string;
  contractId: string;
  type: RelatedDocumentType;
  action?: string;
  size?: 'small' | 'large';
};

export function CreateDocument({
  apgId,
  contractId,
  type,
  action = '?index',
  size = 'small',
}: CreateDocumentProps) {
  let [isCreateModalOpen, setCreateModalOpen] = useState(false);
  let submit = useSubmit();
  let {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateDocumentSchema>({
    defaultValues: {
      _action: 'createDocument',
      apgId,
      contractId,
      type,
    },
    resolver: zodResolver(newDocumentSchema),
  });

  let transition = useTransition();
  let isMediaUploading = useMediaUploaderDetector()

  let isCreating =
    transition.state === 'submitting' &&
    transition.submission?.formData.get('_action') === 'createDocument' &&
    transition.submission?.formData.get('contractId') === contractId &&
    transition.submission?.formData.get('type') === type

  useDidUpdate(() => {
    if (!isCreating) {
      setCreateModalOpen(false);
    }
  }, [isCreating]);

  useEffect(() => {
    reset();
  }, [isCreateModalOpen]);

  return (
    <section>
      {size === 'small' ? (
        <ActionIcon
          color='indigo'
          variant='filled'
          onClick={() => setCreateModalOpen(true)}
        >
          <PlusIcon />
        </ActionIcon>
      ) : (
        <Button
          variant='filled'
          color='indigo'
          onClick={() => setCreateModalOpen(true)}
          leftIcon={<PlusIcon size={12} />}
        >
          <span>Add Document</span>
        </Button>
      )}

      <Modal
        opened={isCreateModalOpen}
        size='sm'
        title='New Document'
        onClose={() => setCreateModalOpen(false)}
      >
        <section>
          <div className='py-3'>
            <Form
              method='post'
              onSubmit={handleSubmit((values) => {
                submit(
                  toFormData({
                    ...values,
                    apgId,
                    contractId,
                    type,
                    _action: 'createDocument',
                  }),
                  {
                    method: 'post',
                  }
                );
              })}
            >
              <HiddenInputFieldset
                values={{
                  apgId,
                  contractId,
                  type,
                  _action: 'createPayment',
                }}
              />

              <ContentEditSection
                label={'Document Name'}
                description={'Name for related document'}
                errorMessage={errors?.name?.message}
                type='text'
                control={control}
                name='name'
              />

              <ContentEditSection
                label={'Document'}
                description={'Document Image File'}
                errorMessage={errors?.name?.message}
                type='image'
                control={control}
                name='url'
              />

              <section className='mt-4 sm:flex sm:flex-row-reverse '>
                <Button
                  variant='filled'
                  fullWidth
                  className='mr-2'
                  color='indigo'
                  leftIcon={<PlusIcon size={12} />}
                  type='submit'
                  name='_action'
                  loading={isMediaUploading || isCreating}
                  value='createPayment'
                >
                  {isMediaUploading ? 'Processing File' : 'Create Document'}
                </Button>
                <Button
                  variant='outline'
                  data-autofocus
                  fullWidth
                  className='mr-2'
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </Button>
              </section>
            </Form>
          </div>
        </section>
      </Modal>
    </section>
  );
}
