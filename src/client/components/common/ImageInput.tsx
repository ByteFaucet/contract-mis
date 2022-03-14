import React from 'react';
import { Button, InputWrapper, Progress } from '@mantine/core';
import { useId } from '@mantine/hooks';
import clsx from 'clsx';
import { useState, useRef, useEffect } from 'react';
import { useFetcher } from 'remix';
import { UPLOADER_FLOW_CONFIG } from '~/client/helpers/constants';
import { ImageViewer } from './ImageViewer';
import { TrashIcon } from '@primer/octicons-react';

type ImageInputProps = {
  name?: string;
  value?: string;
  onChange?: (props: any) => void;
  onBlur?: () => void;
  label?: string;
  description?: string;
  error?: string | null;
  required?: boolean;
};

export const ImageInput: React.FC<ImageInputProps> = React.forwardRef(
  (props, ref) => {
    let fetcher = useFetcher();
    let [file, setFile] = useState<FileList | null>();
    let inputRef = useRef<any>();
    let id = useId();
    let hiddenId = useId();

    useEffect(() => {
      if (!file || !file?.[0]) return;
      // (todo): run validations

      let form = new FormData();
      form.append(UPLOADER_FLOW_CONFIG.field, UPLOADER_FLOW_CONFIG.value);
      form.append('image', file[0]);

      fetcher.submit(form, {
        action: '/admin/media/uploader',
        method: 'post',
        encType: 'multipart/form-data',
      });
    }, [file]);

    let isFetcherBusy =
      fetcher.state === 'loading' || fetcher.state === 'submitting';

    useEffect(() => {
      if (fetcher.data?.url) {
        props?.onChange?.(fetcher.data?.url);
      }
    }, [fetcher.data?.url, hiddenId]);

    let url = props?.value;
    console.log({ props });
    return (
      <>
        <section className='w-full h-full'>
          <InputWrapper
            id={id}
            required={props.required}
            label={props.label}
            description={props.description}
            error={props.error}
          >
            <input
              ref={inputRef}
              className='block text-sm'
              id={id}
              type='file'
              disabled={isFetcherBusy}
              name='image'
              hidden={Boolean(url)}
              accept='image/png, image/jpeg'
              onChange={(e) => {
                if (e.target.files?.[0]) setFile(e.target.files);
              }}
            />
          </InputWrapper>

          <>
            {isFetcherBusy ? (
              <section className='mt-4'>
                <p>Processing File....</p>
                <Progress
                  color='gray'
                  radius='xl'
                  size='lg'
                  value={100}
                  striped
                  animate
                />
              </section>
            ) : (
              <div
                className={clsx(
                  'max-w-[16rem] max-h-[24rem] mt-2 rounded-md overflow-hidden',
                  {
                    'border-2 border-gray-700  border-dashed': !Boolean(url),
                  }
                )}
              >
                {url ? (
                  <section>
                    <ImageViewer
                      clickToView
                      src={url}
                      alt='Uploaded Image'
                      className='max-w-[16rem] max-h-[24rem]'
                    />

                    <Button
                      variant='filled'
                      color='red'
                      leftIcon={<TrashIcon size={12} />}
                      className='mt-2'
                      onClick={() => {
                        props?.onChange?.('');
                        setFile(null);
                      }}
                    >
                      Remove Chart
                    </Button>
                  </section>
                ) : (
                  <div
                    onClick={() => {
                      inputRef.current?.click();
                    }}
                    className='w-full h-full text-sm p-4 text-gray-500 cursor-pointer grid place-content-center'
                  >
                    <p>Please Upload An Image</p>
                  </div>
                )}
              </div>
            )}
          </>
        </section>
      </>
    );
  }
);

export default ImageInput;
