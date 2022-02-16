import { Button, Modal, TextInput } from '@mantine/core';
import { DuplicateIcon } from '@primer/octicons-react';
import { useMemo, useRef, useState } from 'react';
import hbs from 'handlebars';
import { Form } from 'remix';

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
  let [chana, setChana] = useState<string | null>(null);

  let iframeRef = useRef<HTMLIFrameElement | null>(null);

  let documentTitle = withDynamicTitle(
    'Contract Management Information System'
  );

  let printTemplate = () => {
    if (!iframeRef.current || !isLoaded) return;

    documentTitle.setTitle(pdfTitle ?? `Contract Email`);
    iframeRef.current.contentWindow?.print();
    documentTitle.reset();
    setChana(null);
    setModalOpen(false);
  };

  let parsedTemplate = useMemo(() => {
    if (!chana && chana?.length === 0) return;

    return hbs.compile(template)({
      chanaNo: chana,
    });
  }, [chana, template]);

  return (
    <>
      <Button
        color='indigo'
        fullWidth
        leftIcon={<DuplicateIcon />}
        onClick={() => setModalOpen(true)}
      >
        {label ?? 'Print Template'}
      </Button>
      <Modal
        title='Please add च. नं '
        opened={isModalOpen}
        onClose={() => setModalOpen(false)}
      >
        <Form
          onSubmit={(event) => {
            let form = new FormData(event.currentTarget);
            event.preventDefault();
            setChana(form.get('chana') as string);
          }}
        >
          <TextInput
            label={'च. नं '}
            required
            name='chana'
            description={'Please add च. नं '}
          />
          <div className='sm:flex sm:flex-row-reverse mt-4'>
            <Button
              fullWidth
              color='indigo'
              leftIcon={<DuplicateIcon />}
              onClick={printTemplate}
              type='submit'
            >
              Print
            </Button>

            <Button
              fullWidth
              variant='outline'
              data-autofocus
              className='mr-2'
              onClick={() => setModalOpen((state) => false)}
            >
              Cancel
            </Button>
          </div>
        </Form>
      </Modal>
      {parsedTemplate && (
        <iframe
          ref={iframeRef}
          key={parsedTemplate}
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
