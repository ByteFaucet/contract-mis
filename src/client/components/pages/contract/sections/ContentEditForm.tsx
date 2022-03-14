// design system
import { NumberInput, TextInput, Textarea } from '@mantine/core';
import { DatePicker } from '@mantine/dates';

// third party
import { Controller } from 'react-hook-form';
import ImageInput from '~/client/components/common/ImageInput';

type ContentEditSectionProps = {
  // cannot type this so just keeping this
  control: any;
  type: 'text' | 'description' | 'amount' | 'date' | 'file' | 'image';

  name: string;
  label: string;
  description: string;
  errorMessage?: string | null;
  required?: boolean;
};

function ContentEditSection(props: ContentEditSectionProps) {
  let { type, control, name, label, description, errorMessage, required } =
    props;

  switch (type) {
    case 'date':
      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <DatePicker
              {...field}
              maxDate={new Date(2033, 4, 13)}
              value={
                new Date(field.value).toString() !== 'Invalid Date' &&
                field.value !== undefined
                  ? new Date(field.value)
                  : undefined
              }
              onChange={(date) => {
                if (date === null) {
                  field.onChange(undefined);
                } else {
                  field.onChange(
                    new Date(date).toString() !== 'Invalid Date'
                      ? new Date(date)
                      : undefined
                  );
                }
              }}
              clearable={true}
              label={label}
              required={required}
              error={errorMessage}
              description={description}
            />
          )}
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
