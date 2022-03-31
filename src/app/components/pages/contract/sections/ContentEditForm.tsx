// design system
import { NumberInput, TextInput, Textarea, Select } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { ProjectLife } from '@prisma/client';

// third party
import { Controller } from 'react-hook-form';
import ImageInput from '~/client/components/common/ImageInput';

type ContentEditSectionProps = {
  // cannot type this so just keeping this
  control: any;
  type:
    | 'text'
    | 'description'
    | 'amount'
    | 'date'
    | 'file'
    | 'image'
    | 'select';

  name: string;
  label: string;
  description: string;
  errorMessage?: string | null;
  required?: boolean;
  selectOptions?: { label: string; value: string }[];
};

function parseDate(date?: Date | string | null): Date | null {
  if (
    date === null ||
    date === undefined ||
    new Date(date).toString() === 'Invalid Date'
  )
    return null;
  return new Date(date);
}

function ContentEditSection(props: ContentEditSectionProps) {
  let {
    type,
    control,
    name,
    label,
    description,
    errorMessage,
    required,
    selectOptions,
  } = props;

  switch (type) {
    case 'select':
      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => {
            return (
              <Select
                value={field.value}
                onChange={(value: ProjectLife) => {
                  field.onChange(value);
                }}
                data={selectOptions ?? []}
                label={label}
                required={required}
                error={errorMessage}
                description={description}
              />
            );
          }}
        />
      );
    case 'date':
      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => {
            return (
              <DatePicker
                maxDate={new Date(2033, 4, 13)}
                value={parseDate(field.value)}
                onChange={(date) => field.onChange(parseDate(date))}
                clearable={true}
                label={label}
                required={required}
                error={errorMessage}
                description={description}
              />
            );
          }}
        />
      );
    case 'amount':
      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <NumberInput
              {...field}
              precision={2}
              hideControls
              label={label}
              required={required}
              description={description}
              error={errorMessage}
            />
          )}
        />
      );

    case 'description':
      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <Textarea
              {...field}
              minRows={4}
              label={label}
              required={required}
              error={errorMessage}
              description={description}
              style={{
                fontFamily: "'Noto Sans', 'sans-serif'",
              }}
            />
          )}
        />
      );
    case 'image':
      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => {
            return (
              <ImageInput
                {...field}
                required={required}
                label={label}
                error={errorMessage}
                description={description}
              />
            );
          }}
        />
      );
    case 'text':
    default:
      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <TextInput
              {...field}
              label={label}
              required={required}
              error={errorMessage}
              description={description}
            />
          )}
        />
      );
  }
}

export { ContentEditSection };
