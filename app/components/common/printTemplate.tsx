import { Button } from '@mantine/core';
import { DuplicateIcon } from '@primer/octicons-react';
import { useRef } from 'react';

type PrintTemplateWithDataButtonProps = {
  template: string;
  label?: string;
};

function PrintTemplateWithDataButton({
  template,
  label,
}: PrintTemplateWithDataButtonProps) {
  let iframeRef = useRef<HTMLIFrameElement | null>(null);

  let printTemplate = () => {
    if (!iframeRef.current) return;
    iframeRef.current.contentWindow?.print();
  };

  return (
    <>
      <Button
        color='indigo'
        fullWidth
        leftIcon={<DuplicateIcon />}
        onClick={printTemplate}
      >
        {label ?? 'Print Template'}
      </Button>
      <iframe
        ref={iframeRef}
        hidden
        className='hidden'
        srcDoc={template}
      ></iframe>
    </>
  );
}

export { PrintTemplateWithDataButton };
