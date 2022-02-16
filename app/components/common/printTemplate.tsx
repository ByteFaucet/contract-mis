import { Button } from '@mantine/core';
import { DuplicateIcon } from '@primer/octicons-react';
import { useRef, useState } from 'react';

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
  let iframeRef = useRef<HTMLIFrameElement | null>(null);
  let documentTitle = withDynamicTitle(
    'Contract Management Information System'
  );

  let printTemplate = () => {
    if (!iframeRef.current || !isLoaded) return;

    documentTitle.setTitle(pdfTitle ?? `Contract Email`);
    iframeRef.current.contentWindow?.print();
    documentTitle.reset();
  };

  return (
    <>
      <Button
        color='indigo'
        fullWidth
        disabled={!isLoaded}
        leftIcon={<DuplicateIcon />}
        onClick={printTemplate}
      >
        {isLoaded ? label ?? 'Print Template' : 'Loading Template...'}
      </Button>
      <iframe
        ref={iframeRef}
        hidden
        onLoad={() => setIsLoaded(true)}
        className='hidden'
        srcDoc={template}
      ></iframe>
    </>
  );
}

export { PrintTemplateWithDataButton };
