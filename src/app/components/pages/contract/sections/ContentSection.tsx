// third-party
import { ScrollArea } from '@mantine/core';
import { differenceInDays, format } from 'date-fns';
import NepaliDate from 'nepali-date-converter';
import { ImageViewer } from '~/client/components/common/ImageViewer';
import MailTo from '~/client/components/common/Mailto';
import { toNepaliNumberString } from '~/shared/utils/form';

// types
type DateSection = {
  title: string;
  content: Date | null;
  type: 'date';
};
type AmountSection = {
  title: string;
  content: number | null;
  type: 'amount';
};

type TextSection = {
  title: string;
  content: string | null;
  type: 'text';
};

type ImageSection = {
  title: string;
  content: string | null;
  type: 'image';
};
type EmailSection = {
  title: string;
  content: string | null;
  type: 'email';
};

type DescriptionSection = {
  title: string;
  content: string | null;
  type: 'description';
};
type ContentSectionProps =
  | DateSection
  | AmountSection
  | TextSection
  | ImageSection
  | EmailSection
  | DescriptionSection;

function ContentSection({
  title,
  content,
  type,
  showRemaining = true,
}: ContentSectionProps & {
  showRemaining?: boolean;
}) {
  if (!content)
    return (
      <section className='my-4'>
        <p className='text-sm text-gray-500 font-semibold'>{title}</p>
        <section className='text-md text-gray-800 italic text-lg font-bold'>
          -
        </section>
      </section>
    );

  let transformedContent = <span>{content}</span>;
  try {
    switch (type) {
      case 'description':
        transformedContent = (
          <ScrollArea style={{ height: 98 }} offsetScrollbars type='always'>
            <>
              {content
                .toString()
                .split('\n')
                .map((line, index) => {
                  return <p key={`${index}-${line}`}>{line}</p>;
                })}
            </>
          </ScrollArea>
        );
        break;
      case 'amount':
        transformedContent = (
          <span className='font-noto flex items-baseline '>
            <p>Rs. {new Intl.NumberFormat('hi').format(content as number)}</p>
            <p className='ml-2'>|</p>
            <p className='ml-2 font-bold'>
              <span className='text-lg'>रु. </span>
              {toNepaliNumberString(
                new Intl.NumberFormat('hi').format(content as number)
              )}
            </p>
          </span>
        );
        break;
      case 'date':
        transformedContent = (
          <section className='text-gray-800 grid py-2'>
            <p className='text-sm'>
              {format(new Date(content as Date), 'cccc dd, LLLL yyyy')}
            </p>
            <p className='text-lg font-bold font-noto'>
              {new NepaliDate(new Date(content as Date)).format(
                'ddd DD, MMMM YYYY',
                'np'
              )}
            </p>
            {showRemaining && (
              <p className='font-semibold text-gray-500'>
                Remaining:
                <span className='ml-2 '>
                  {differenceInDays(new Date(content as Date), new Date())}
                </span>{' '}
                days
              </p>
            )}
          </section>
        );
        break;
      case 'image':
        transformedContent = (
          <section className='max-w-[16rem] max-h-[24rem]'>
            <ImageViewer
              className='rounded max-w-[16rem] max-h-[24rem]'
              clickToView
              src={content}
              alt={title}
            />
          </section>
        );
        break;
      case 'email':
        transformedContent = <MailTo email={content} />;
        break;
      case 'text':
      default:
        transformedContent = (
          <>
            {content
              .toString()
              .split('\n')
              .map((line, index) => {
                return <p key={`${index}-${line}`}>{line}</p>;
              })}
          </>
        );
    }
  } catch (error) {
    transformedContent = <span className='italic'>empty</span>;
  }

  return (
    <section className='my-4'>
      <p className='text-sm text-gray-500 font-semibold'>{title}</p>
      <section className='text-md text-gray-800'>{transformedContent}</section>
    </section>
  );
}

export { ContentSection };
