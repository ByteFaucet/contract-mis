import { Image, Modal, Avatar } from '@mantine/core';
import clsx from 'clsx';
import { useState } from 'react';

type ImageViewerProps = {
  src: string;
  alt?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
};

export function ImageViewer(props: ImageViewerProps) {
  let [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <section className='relative isolate'>
        <img
          src={props.src}
          alt={props.alt}
          width={props.width ?? 64}
          height={props.height ?? 64}
          onClick={() => setIsExpanded(true)}
          className={clsx('cursor-pointer', props.className)}
        ></img>
      </section>

      <Modal
        opened={isExpanded}
        onClose={() => setIsExpanded(false)}
        hideCloseButton
        centered
      >
        <section className='grid place-content-center'>
          <Image src={props.src} alt={props.alt} />
        </section>
      </Modal>
    </>
  );
}
