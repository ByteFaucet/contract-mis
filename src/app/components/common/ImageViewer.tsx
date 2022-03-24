import { Image, Modal, Avatar } from '@mantine/core';
import { EyeIcon } from '@primer/octicons-react';
import clsx from 'clsx';
import { useState } from 'react';

type ImageViewerProps = {
  src: string;
  alt?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  clickToView?: boolean;
};

export function ImageViewer(props: ImageViewerProps) {
  let [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <section className='relative text-gray-200 isolate'>
        {props.clickToView && (
          <>
            <div className='absolute w-full  h-full bg-gray-50 z-10 opacity-70 grid place-content-center cursor-pointer'></div>
            <div
              className='absolute z-20  w-full h-full grid place-content-center cursor-pointer rounded'
              onClick={() => setIsExpanded(true)}
            >
              <div className='text-gray-700  font-bold text-xs flex items-center '>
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
