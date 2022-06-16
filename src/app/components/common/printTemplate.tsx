import { Alert, Button, Modal, TextInput } from '@mantine/core';
import { AlertFillIcon, DuplicateIcon } from '@primer/octicons-react';
import { useRef, useState } from 'react';
import hbs from 'handlebars';
import { Form } from '@remix-run/react';
import { useForm } from 'react-hook-form';
import { mapErrorToMessage, toNepaliNumberString } from '~/shared/utils/form';

type PrintTemplateWithDataButtonProps = {
  template: string;
  label?: string;
  pdfTitle?: string;
};

function withDynamicTitle(defaultTitle: string = '') {
  return {
    reset: () => {
      document.title = defaultTitle;
    },
    setTitle: (title: string) => {
      document.title = title;
    },
  };
}

function PrintTemplateWithDataButton({
  template,
  label,
  pdfTitle,
}: PrintTemplateWithDataButtonProps) {
  let [isLoaded, setIsLoaded] = useState(false);
  let [isModalOpen, setModalOpen] = useState(false);

  let {
    register,
    watch,
    handleSubmit,
    reset,
    formState: { errors: formErrors },
  } = useForm({
    defaultValues: {
      chana: '',
      newAmount: undefined,
      newDate: undefined,
    },
  });

  let iframeRef = useRef<HTMLIFrameElement | null>(null);

  let documentTitle = withDynamicTitle(
    'Contract Management Information System'
  );

  let close = () => {
    documentTitle.reset();
    reset();
    setModalOpen(false);
  };
  let printTemplate = () => {
    if (!iframeRef.current || !isLoaded) return;

    documentTitle.setTitle(pdfTitle ?? `Contract Email`);
    iframeRef.current.contentWindow?.print();
    close();
  };

  let [chana, newDate, newAmount] = watch(['chana', 'newDate', 'newAmount']);

  let parsedTemplate = hbs.compile(template)({
    chanaNo: toNepaliNumberString(chana),
    newDate,
    newAmount,
    downloadTitle: pdfTitle ?? `Contract Management Information System`,
  });

  let errors = mapErrorToMessage(formErrors);

  return (
    <>
      <Button
        color='indigo'
        fullWidth
        leftIcon={<DuplicateIcon />}
        onClick={() => setModalOpen(true)}
      >
        <span className='font-noto text-xs font-thin max-w-sm'>
          {label ?? 'Print Template'}
        </span>
      </Button>
      <Modal title='Please add च. नं ' opened={isModalOpen} onClose={close}>
        <Form
          onSubmit={handleSubmit(() => {
            printTemplate();
          })}
        >
          <Alert
            color='yellow'
            className='my-4'
            title='Warning!'
            variant='light'
          >
            <div className='font-bold text-yellow-600'>
              Manual <span className='font-noto'>चलानी नम्बर</span> will not be
              tracked by the system. Only use with office administration{' '}
              <span className='font-noto'>चलानी नम्बर</span>
            </div>
          </Alert>
          <TextInput
            label={'च. नं'}
            data-autofocus
            description={'Please add च. नं'}
            {...register('chana', {
              required: 'च. नं  Required',
            })}
            error={errors?.chana}
          />
          <section className='flex gap-2'>
            <TextInput
              label={'New Date'}
              data-autofocus
              description={'Please add New Date'}
              {...register('newDate')}
              error={errors?.newDate}
            />
            <TextInput
              label={'New Amount'}
              data-autofocus
              description={'Please add New Amount'}
              {...register('newAmount')}
              error={errors?.newAmount}
            />
          </section>
          <div className='mt-4 sm:flex sm:flex-row-reverse'>
            <Button
              fullWidth
              disabled={
                !isLoaded || !chana || !chana.length || !iframeRef.current
              }
              color='indigo'
              leftIcon={<DuplicateIcon />}
              type='submit'
            >
              {!chana || !chana.length
                ? 'Waiting for च. नं'
                : !iframeRef.current || !isLoaded
                ? 'Loading...'
                : 'Print'}
            </Button>

            <Button
              fullWidth
              variant='outline'
              className='mr-2'
              onClick={close}
            >
              Cancel
            </Button>
          </div>
        </Form>
      </Modal>
      {isModalOpen && (
        <iframe
          ref={iframeRef}
          hidden
          onLoad={() => setIsLoaded(true)}
          className='hidden'
          srcDoc={parsedTemplate}
        ></iframe>
      )}
    </>
  );
}

export { PrintTemplateWithDataButton };
