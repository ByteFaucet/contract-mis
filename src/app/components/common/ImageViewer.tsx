import { Image, Modal, Avatar, Button } from '@mantine/core';
import { EyeIcon } from '@primer/octicons-react';
import clsx from 'clsx';
import { useState } from 'react';

type ImageViewType = 'CLICK_TO_VIEW' | 'BUTTON_VIEW';

type ImageViewerProps = {
  src: string;
  alt?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  label?: string;

  viewType?: ImageViewType;
};

export function ImageViewer(props: ImageViewerProps) {
  let [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {props.viewType === 'BUTTON_VIEW' ? (
        <Button  onClick={() => setIsExpanded(true)} color='indigo'>{props.label ?? 'View'}</Button>
      ) : (
        <section className='relative text-gray-200 isolate'>
          {props.viewType === 'CLICK_TO_VIEW' && (
            <>
              <div className='absolute z-10 grid w-full h-full cursor-pointer bg-gray-50 opacity-70 place-content-center'></div>
              <div
                className='absolute z-20 grid w-full h-full rounded cursor-pointer place-content-center'
                onClick={() => setIsExpanded(true)}
              >
                <div className='flex items-center text-xs font-bold text-gray-700 '>
                  <EyeIcon size={18} />
                  <span className='ml-2'>Click to enlarge</span>
                </div>
              </div>
            </>
          )}

          <img
            src={props.src}
            alt={props.alt}
            onClick={() => setIsExpanded(true)}
            className={clsx('cursor-pointer object-contain', props.className)}
          ></img>
        </section>
      )}

      <Modal
        opened={isExpanded}
        onClose={() => setIsExpanded(false)}
        withCloseButton={false}
        size='xl'
      >
        <section className='grid place-content-center'>
          <Image src={props.src} alt={props.alt} width='100%' height='100%' />
        </section>
      </Modal>
    </>
  );
}
