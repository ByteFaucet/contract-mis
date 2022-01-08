import { Form } from '~/components/common/remix';

import {
  Button,
  Divider,
  Input,
  NumberInput,
  PasswordInput,
  TextInput,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import * as z from 'zod';

import { useForm } from 'react-hook-form';

import type { Contract } from '@prisma/client';
import { useSubmit } from 'remix';
import { mapErrorToMessage, toFormData } from '~/utils/form';
import { zodResolver } from '@hookform/resolvers/zod';

type ContractFormProps = React.ComponentProps<typeof Form> & {
  disabled?: boolean;
  contract?: Contract;
};

const FormGroup: React.FC<{ title: string }> = ({ title, children }) => {
  return (
    <section className='even:my-4'>
      <Divider
        label={
          <span className=' text-lg font-bold text-gray-800'>{title}</span>
        }
        labelPosition='center'
      />
      <section className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        {children}
      </section>
    </section>
  );
};

export const contractFormSchema = z.object({
  contractNo: z.string().nonempty({ message: 'field is required' }),
  intendedCompletionDate: z.date(),
  amount: z.number(),
  contractorEmail: z.string().nonempty({ message: 'field is required' }),
  contractorName: z.string().nonempty({ message: 'field is required' }),
  contractorPhone: z.string().nonempty({ message: 'field is required' }),
  contractorAddress: z.string().nonempty({ message: 'field is required' }),
  pbgNo: z.string().nonempty({ message: 'field is required' }),
  pbgIssuedDate: z.date(),
  pbgCompletedDate: z.date(),
  pbgAmount: z.number(),
  abgNo: z.string().nonempty({ message: 'field is required' }),
  abgIssuedDate: z.date(),
  abgCompletedDate: z.date(),
  abgAmount: z.number(),
});

export default function ContractForm(props: ContractFormProps) {
  const { disabled, contract, ...formProps } = props;
  const submit = useSubmit();

  const {
    register,
    setValue,
    handleSubmit,
    getValues,
    formState: { errors: formErrors },
  } = useForm<Contract>({
    defaultValues: contract
      ? Object.fromEntries(
          Object.entries(contract).map(([key, value]) => {
            if (key.includes('Date')) return [key, new Date(value as Date)];
            return [key, value];
          })
        )
      : {},
    resolver: zodResolver(contractFormSchema),
  });

  const errors = mapErrorToMessage(formErrors);

  return (
    <Form
      {...formProps}
      method='post'
      preserveParams
      onSubmit={handleSubmit((values) => {
        submit(toFormData(values), {
          method: 'post',
        });
      })}
    >
      <fieldset>
        <section className='scroll-smooth'>
          <FormGroup title='Contract Details'>
            <TextInput
              required
              readOnly={disabled}
              {...register('contractNo')}
              label='Contract No.'
              description='Contract Number for the specific contract'
              error={errors?.contractNo}
            />
            <TextInput
              required
              readOnly={disabled}
              inputMode='numeric'
              label='Amount'
              description='The amount of the contract'
              {...register('amount')}
              error={errors?.amount}
            />
            <DatePicker
              readOnly={disabled}
              clearable={false}
              label='Intended Completion Date'
              description='The date the contract is intended to be completed'
              {...register('intendedCompletionDate')}
              error={errors?.intendedCompletionDate}
              defaultValue={getValues('intendedCompletionDate')}
              onChange={(value) => {
                if (disabled || !value) return;
                setValue('intendedCompletionDate', new Date(value));
              }}
            />
          </FormGroup>
          <FormGroup title='Contractor Details'>
            <TextInput
              required
              readOnly={disabled}
              {...register('contractorName')}
              label='Contractor Name'
              description='The name of the contractor'
              error={errors?.contractorName}
            />
            <TextInput
              required
              readOnly={disabled}
              {...register('contractorAddress')}
              label='Contractor Address'
              description='The address of the contractor'
              error={errors?.contractorAddress}
            />
            <TextInput
              required
              readOnly={disabled}
              {...register('contractorPhone')}
              label='Contractor Phone'
              description='The phone number of the contractor'
              error={errors?.contractorPhone}
            />
            <TextInput
              required
              readOnly={disabled}
              type='email'
              {...register('contractorEmail')}
              label='Contractor Email'
              description='The email address of the contractor'
              error={errors?.contractorEmail}
            />
          </FormGroup>
          <FormGroup title='PBG Details'>
            <TextInput
              required
              readOnly={disabled}
              label='PBG No'
              description='The PBG number of the contract'
              {...register('pbgNo')}
              error={errors?.pbgNo}
            />
            <TextInput
              required
              readOnly={disabled}
              {...register('pbgDescription')}
              label='PBG Description'
              description='The description of the PBG'
              error={errors?.pbgDescription}
            />
            <TextInput
              required
              readOnly={disabled}
              inputMode='numeric'
              {...register('pbgAmount')}
              label='PBG Amount'
              description='The amount of the PBG'
              error={errors?.pbgAmount}
            />
            <DatePicker
              readOnly={disabled}
              clearable={false}
              label='PBG Issued Date'
              description='The date the PBG was issued'
              {...register('pbgIssuedDate')}
              error={errors?.pbgIssuedDate}
              defaultValue={getValues('pbgIssuedDate')}
              onChange={(value) => {
                if (disabled || !value) return;
                setValue('pbgIssuedDate', new Date(value));
              }}
            />
            <DatePicker
              readOnly={disabled}
              clearable={false}
              label='PBG Completion Date'
              description='The date the PBG is expected to be completed'
              {...register('pbgCompletionDate')}
              error={errors?.pbgCompletionDate}
              defaultValue={getValues('pbgCompletionDate')}
              onChange={(value) => {
                if (!value || disabled) return;
                setValue('pbgCompletionDate', new Date(value));
              }}
            />
          </FormGroup>
          <FormGroup title='ABG Details'>
            <TextInput
              required
              readOnly={disabled}
              label='ABG No'
              description='The ABG number of the contract'
              error={errors?.abgNo}
              {...register('apgNo')}
            />
            <TextInput
              required
              readOnly={disabled}
              label='ABG Description'
              description='The description of the ABG'
              error={errors?.abgDescription}
              {...register('apgDescription')}
            />
            <TextInput
              required
              readOnly={disabled}
              inputMode='numeric'
              label='ABG Amount'
              description='The amount of the ABG'
              error={errors?.abgAmount}
              {...register('apgAmount')}
            />
            <DatePicker
              readOnly={disabled}
              clearable={false}
              label='ABG Issued Date'
              description='The date the ABG was issued'
              {...register('apgIssuedDate')}
              error={errors?.apgIssuedDate}
              defaultValue={getValues('apgIssuedDate')}
              onChange={(value) => {
                if (!value || disabled) return;
                setValue('pbgCompletionDate', new Date(value));
              }}
            />
            <DatePicker
              readOnly={disabled}
              clearable={false}
              label='ABG Completion Date'
              description='The date the ABG is expected to be completed'
              error={errors?.apgCompletionDate}
              {...register('apgCompletionDate')}
              defaultValue={getValues('apgCompletionDate')}
              onChange={(value) => {
                if (disabled || !value) return;
                setValue('pbgCompletionDate', new Date(value));
              }}
            />
          </FormGroup>
        </section>
        <Button
          hidden={disabled}
          color='indigo'
          type='submit'
          className='disabled:hidden w-full'
        >
          Submit
        </Button>
      </fieldset>
    </Form>
  );
}
