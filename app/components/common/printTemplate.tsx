import { Button } from '@mantine/core';
import { DuplicateIcon } from '@primer/octicons-react';
import { useRef, useState } from 'react';

type PrintTemplateWithDataButtonProps = {
  template: string;
  label?: string;
};

function PrintTemplateWithDataButton({
  template,
  label,
}: PrintTemplateWithDataButtonProps) {
  let [isLoaded, setIsLoaded] = useState(false);
  let iframeRef = useRef<HTMLIFrameElement | null>(null);

  let printTemplate = () => {
    if (!iframeRef.current || !isLoaded) return;
    iframeRef.current.contentWindow?.print();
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
