import { Form } from '~/components/common/remix';

import {
  Divider,
  Input,
  NumberInput,
  PasswordInput,
  TextInput,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';

import { useForm } from 'react-hook-form';

import type { Contract } from '@prisma/client';
import { useSubmit } from 'remix';
import { toFormData } from '~/utils/form';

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

export default function ContractForm(props: ContractFormProps) {
  const { disabled, contract, ...formProps } = props;
  const submit = useSubmit();

  const { register, setValue, handleSubmit, getValues } = useForm<Contract>({
    defaultValues: contract
      ? Object.fromEntries(
          Object.entries(contract).map(([key, value]) => {
            if (key.includes('Date')) return [key, new Date(value as Date)];
            return [key, value];
          })
        )
      : {},
  });

  return (
    <Form
      {...formProps}
      method='post'
      preserveParams
      onChange={handleSubmit((values) => {
        console.log({ values });
        submit(toFormData(values), {
          method: 'post',
        });
      })}
    >
      <fieldset disabled={disabled}>
        <section>
          <FormGroup title='Contract Details'>
            <TextInput
              {...register('contractNo')}
              label='Contract No.'
              description='Contract Number for the specific contract'
            />
            <TextInput
              inputMode='numeric'
              label='Amount'
              description='The amount of the contract'
              {...register('amount')}
            />
            <DatePicker
              clearable={false}
              label='Intended Completion Date'
              description='The date the contract is intended to be completed'
              {...register('intendedCompletionDate')}
              defaultValue={getValues('intendedCompletionDate')}
              onChange={(value) => {
                if (!value) return;
                setValue('intendedCompletionDate', new Date(value));
              }}
            />
          </FormGroup>
          <FormGroup title='Contractor Details'>
            <TextInput
              {...register('contractorName')}
              label='Contractor Name'
              description='The name of the contractor'
            />
            <TextInput
              {...register('contractorAddress')}
              label='Contractor Address'
              description='The address of the contractor'
            />
            <TextInput
              {...register('contractorPhone')}
              label='Contractor Phone'
              description='The phone number of the contractor'
            />
            <TextInput
              type='email'
              {...register('contractorEmail')}
              label='Contractor Email'
              description='The email address of the contractor'
            />
          </FormGroup>
          <FormGroup title='PBG Details'>
            <TextInput
              label='PBG No'
              description='The PBG number of the contract'
              {...register('pbgNo')}
            />
            <TextInput
              {...register('pbgDescription')}
              label='PBG Description'
              description='The description of the PBG'
            />
            <TextInput
              inputMode='numeric'
              {...register('pbgAmount')}
              label='PBG Amount'
              description='The amount of the PBG'
            />
            <DatePicker
              clearable={false}
              label='PBG Issued Date'
              description='The date the PBG was issued'
              {...register('pbgIssuedDate')}
              defaultValue={getValues('pbgIssuedDate')}
              onChange={(value) => {
                if (!value) return;
                setValue('pbgIssuedDate', new Date(value));
              }}
            />
            <DatePicker
              clearable={false}
              label='PBG Completion Date'
              description='The date the PBG is expected to be completed'
              {...register('pbgCompletionDate')}
              defaultValue={getValues('pbgCompletionDate')}
              onChange={(value) => {
                if (!value) return;
                setValue('pbgCompletionDate', new Date(value));
              }}
            />
          </FormGroup>
          <FormGroup title='ABG Details'>
            <TextInput
              label='ABG No'
              description='The ABG number of the contract'
              {...register('apgNo')}
            />
            <TextInput
              label='ABG Description'
              description='The description of the ABG'
              {...register('apgDescription')}
            />
            <TextInput
              inputMode='numeric'
              label='ABG Amount'
              description='The amount of the ABG'
              {...register('apgAmount')}
            />
            <DatePicker
              clearable={false}
              label='ABG Issued Date'
              description='The date the ABG was issued'
              {...register('apgIssuedDate')}
              defaultValue={getValues('apgIssuedDate')}
              onChange={(value) => {
                if (!value) return;
                setValue('pbgCompletionDate', new Date(value));
              }}
            />
            <DatePicker
              clearable={false}
              label='ABG Completion Date'
              description='The date the ABG is expected to be completed'
              {...register('apgCompletionDate')}
              defaultValue={getValues('apgCompletionDate')}
              onChange={(value) => {
                if (!value) return;
                setValue('pbgCompletionDate', new Date(value));
              }}
            />
          </FormGroup>
        </section>
        <button type='submit' className='disabled:hidden'>
          Submit
        </button>
      </fieldset>
    </Form>
  );
}
