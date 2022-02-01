import { TextInput, NumberInput, Textarea } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { useState } from 'react';

import { useForm, Controller } from 'react-hook-form';
import { DefaultErrorBoundary } from '~/components/common/DefaultErrorBoundary';
import { mapErrorToMessage } from '~/utils/form';

import { zodResolver } from '@hookform/resolvers/zod';

import * as z from 'zod';

type ContentEditSectionProps = {
  // cannot type this so just keeping this
  control: any;
  type: 'text' | 'description' | 'amount' | 'date';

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
              hideControls
              label={label}
              required={required}
              description={description}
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
            />
          )}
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

const validationSchema = z.object({
  name: z.string().nonempty(),
  description: z.string().nonempty(),
  amount: z
    .number({ required_error: 'Please provide a valid number' })
    .positive(),
  endDate: z.date({ required_error: 'Please provide date' }),
});

export default function PlaygroundRoute() {
  let { control, formState, handleSubmit, watch, reset } = useForm<{
    name: string;
    description: string;
    amount: number;
    endDate: Date;
  }>({
    defaultValues: {
      name: '',
      description: '',
    },
    resolver: zodResolver(validationSchema),
  });

  let [state, setState] = useState({});

  let errors = mapErrorToMessage(formState.errors) as {
    name: string;
    description: string;
    amount: string;
    endDate: string;
  };

  return (
    <section>
      <form
        method='post'
        onSubmit={handleSubmit((values) => {
          setState(values);
        })}
      >
        <ContentEditSection
          required
          name='name'
          type='text'
          label='Name'
          control={control}
          errorMessage={errors.name}
          description='Please provide name'
        />
        <ContentEditSection
          required
          control={control}
          name='description'
          type='description'
          label='Description'
          errorMessage={errors.description}
          description='Please provide description'
        />
        <ContentEditSection
          required
          name='amount'
          type='amount'
          label='Amount'
          control={control}
          errorMessage={errors.amount}
          description='Please provide amount'
        />
        <ContentEditSection
          required
          name='endDate'
          type='date'
          label='Date'
          control={control}
          errorMessage={errors.endDate}
          description='Please provide date'
        />

        <button type='submit'>Submit</button>
      </form>
      <pre>{JSON.stringify(state, null, 2)}</pre>
    </section>
  );
}

export let ErrorBoundary = DefaultErrorBoundary;
