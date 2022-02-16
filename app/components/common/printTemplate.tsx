import { Button, Modal, TextInput } from '@mantine/core';
import { DuplicateIcon } from '@primer/octicons-react';
import { useMemo, useRef, useState } from 'react';
import hbs from 'handlebars';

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

  template = useMemo(() => {
    return hbs.compile(template)({
      chanaNo: chana,
    });
  }, [chana]);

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
        <TextInput
          label={'च. नं '}
          required
          onChange={(event) => setChana(event.target.value)}
          description={'Please add च. नं '}
        />

        <div className='px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse mt-4'>
          <Button
            color='indigo'
            fullWidth
            leftIcon={<DuplicateIcon />}
            onClick={printTemplate}
            disabled={!Boolean(chana) && !isLoaded}
          >
            Print
          </Button>

          <Button
            variant='outline'
            data-autofocus
            className='mr-2'
            onClick={() => setModalOpen((state) => false)}
          >
            Cancel
          </Button>
        </div>
      </Modal>
      {chana && (
        <iframe
          ref={iframeRef}
          hidden
          onLoad={() => setIsLoaded(true)}
          className='hidden'
          srcDoc={template}
        ></iframe>
      )}
    </>
  );
}

export { PrintTemplateWithDataButton };
