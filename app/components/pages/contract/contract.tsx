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
  type: 'edit' | 'create' | 'readonly';
};

const FormGroup: React.FC<{ title: string }> = ({ title, children }) => {
  return (
    <section className='even:my-4'>
      <Divider
        label={<span className='text-lg font-bold text-gray-800'>{title}</span>}
        labelPosition='center'
      />
      <section className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        {children}
      </section>
    </section>
  );
};

export const contractFormSchema = z.object({
  id: z.string().optional(),
  type: z.string(),
  contractNo: z.string().nonempty({ message: 'Required Field' }),
  intendedCompletionDate: z.string(),
  amount: z.string().regex(/^\d+$/).transform(Number),
  contractorEmail: z.string().email().nonempty({ message: 'Required Field' }),
  contractorName: z.string().nonempty({ message: 'Required Field' }),
  contractorPhone: z
    .string()
    .regex(/^98\d{8}$/gm, 'Must be valid nepali mobile number')
    .nonempty({ message: 'Required Field' }),
  contractorAddress: z.string().nonempty({ message: 'Required Field' }),
  pbgNo: z.string().nonempty({ message: 'Required Field' }),
  pbgIssuedDate: z.string().nonempty({ message: 'Required field' }),
  pbgCompletionDate: z.string().nonempty({ message: 'Required field' }),
  pbgDescription: z.string().nonempty({ message: 'Required field' }),
  pbgAmount: z.string().regex(/^\d+$/).transform(Number),
  abgNo: z.string().nonempty({ message: 'Required Field' }),
  abgIssuedDate: z.string().nonempty({ message: 'Required field' }),
  abgDescription: z.string().nonempty({ message: 'Required field' }),
  abgCompletionDate: z.string().nonempty({ message: 'Required field' }),
  abgAmount: z.string().regex(/^\d+$/).transform(Number),
});

function validateDateFormat(value: string | null) {
  if (!value) return null;
  return new Date(value);
}

export default function ContractForm(props: ContractFormProps) {
  const { disabled, contract, type, ...formProps } = props;
  const submit = useSubmit();

  console.log({ contract });

  const {
    register,
    setValue,
    handleSubmit,
    getValues,
    formState: { errors: formErrors },
  } = useForm<
    Omit<
      Contract,
      | 'intendedCompletionDate'
      | 'abgCompletionDate'
      | 'abgIssuedDate'
      | 'pbgIssuedDate'
      | 'pbgCompletionDate'
    > & {
      intendedCompletionDate: string;
      abgCompletionDate: string;
      abgIssuedDate: string;
      pbgIssuedDate: string;
      pbgCompletionDate: string;
      type: string;
    }
  >({
    defaultValues: contract
      ? Object.fromEntries(
          Object.entries(contract).map(([key, value]) => {
            if (key.includes('Amount') || key.includes('amount'))
              return [key, String(value)];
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
      action='/admin/contracts/upsert'
      method='post'
      onSubmit={handleSubmit((values) => {
        submit(toFormData(values), {
          method: 'post',
          action: '/admin/contracts/upsert',
        });
      })}
      className='overflow-hidden'
    >
      {contract && <input hidden value={contract.id} {...register('id')} />}
      <input hidden value={type} {...register('type')} />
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
            defaultValue={validateDateFormat(
              getValues('intendedCompletionDate')
            )}
            onChange={(value) => {
              if (disabled || !value) return;
              setValue('intendedCompletionDate', new Date(value).toISOString());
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
            defaultValue={validateDateFormat(getValues('pbgIssuedDate'))}
            onChange={(value) => {
              if (disabled || !value) return;
              setValue('pbgIssuedDate', new Date(value).toISOString());
            }}
          />
          <DatePicker
            readOnly={disabled}
            clearable={false}
            label='PBG Completion Date'
            description='The date the PBG is expected to be completed'
            {...register('pbgCompletionDate')}
            error={errors?.pbgCompletionDate}
            defaultValue={validateDateFormat(getValues('pbgCompletionDate'))}
            onChange={(value) => {
              if (!value || disabled) return;
              setValue('pbgCompletionDate', new Date(value).toISOString());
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
            {...register('abgNo')}
          />
          <TextInput
            required
            readOnly={disabled}
            label='ABG Description'
            description='The description of the ABG'
            error={errors?.abgDescription}
            {...register('abgDescription')}
          />
          <TextInput
            required
            readOnly={disabled}
            inputMode='numeric'
            label='ABG Amount'
            description='The amount of the ABG'
            error={errors?.abgAmount}
            {...register('abgAmount')}
          />
          <DatePicker
            readOnly={disabled}
            clearable={false}
            label='ABG Issued Date'
            description='The date the ABG was issued'
            {...register('abgIssuedDate')}
            error={errors?.apgIssuedDate}
            defaultValue={validateDateFormat(getValues('abgIssuedDate'))}
            onChange={(value) => {
              if (!value || disabled) return;
              setValue('abgIssuedDate', new Date(value).toISOString());
            }}
          />
          <DatePicker
            readOnly={disabled}
            clearable={false}
            label='ABG Completion Date'
            description='The date the ABG is expected to be completed'
            error={errors?.apgCompletionDate}
            {...register('abgCompletionDate')}
            defaultValue={validateDateFormat(getValues('abgCompletionDate'))}
            onChange={(value) => {
              if (disabled || !value) return;
              setValue('abgCompletionDate', new Date(value).toISOString());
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
    </Form>
  );
}
