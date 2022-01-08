import {
  Divider,
  Input,
  NumberInput,
  PasswordInput,
  TextInput,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { LoaderFunction, redirect } from 'remix';

export const loader: LoaderFunction = () => {
  if (process.env.NODE_ENV !== 'production') {
    return {};
  }

  throw redirect('/admin/contracts');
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

export default function FormPlayground() {
  return (
    <form>
      <fieldset>
        <section>
          <FormGroup title='Contract Details'>
            <TextInput
              name='contractNo'
              label='Contract No.'
              description='Contract Number for the specific contract'
            />
            <NumberInput
              inputMode='numeric'
              hideControls
              name='amount'
              label='Amount'
              precision={2}
              description='The amount of the contract'
            />
            <DatePicker
              name='intendedCompletionDate'
              label='Intended Completion Date'
              description='The date the contract is intended to be completed'
            />
          </FormGroup>
          <FormGroup title='Contractor Details'>
            <TextInput
              name='contractorName'
              label='Contractor Name'
              description='The name of the contractor'
            />
            <TextInput
              name='contractorAddress'
              label='Contractor Address'
              description='The address of the contractor'
            />
            <TextInput
              name='contractorPhone'
              label='Contractor Phone'
              description='The phone number of the contractor'
            />
            <TextInput
              type='email'
              name='contractorEmail'
              label='Contractor Email'
              description='The email address of the contractor'
            />
          </FormGroup>
          <FormGroup title='PBG Details'>
            <TextInput
              name='pbgName'
              label='PBG Name'
              description='The name of the PBG'
            />
            <TextInput
              name='pbgDescription'
              label='PBG Description'
              description='The description of the PBG'
            />
            <NumberInput
              inputMode='numeric'
              hideControls
              name='pbgAmount'
              label='PBG Amount'
              precision={2}
              description='The amount of the PBG'
            />
            <DatePicker
              name='pgbIssuedDate'
              label='PBG Issued Date'
              description='The date the PBG was issued'
            />
            <DatePicker
              name='pgbCompletionDate'
              label='PBG Completion Date'
              description='The date the PBG is expected to be completed'
            />
          </FormGroup>
          <FormGroup title='ABG Details'>
            <TextInput
              name='abgName'
              label='ABG Name'
              description='The name of the ABG'
            />
            <TextInput
              name='abgDescription'
              label='ABG Description'
              description='The description of the ABG'
            />
            <NumberInput
              inputMode='numeric'
              hideControls
              name='abgAmount'
              label='ABG Amount'
              precision={2}
              description='The amount of the ABG'
            />
            <DatePicker
              name='abgIssuedDate'
              label='ABG Issued Date'
              description='The date the ABG was issued'
            />
            <DatePicker
              name='abgCompletionDate'
              label='ABG Completion Date'
              description='The date the ABG is expected to be completed'
            />
          </FormGroup>
        </section>
      </fieldset>
    </form>
  );
}
