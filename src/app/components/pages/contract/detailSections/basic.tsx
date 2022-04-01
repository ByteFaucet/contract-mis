import { Badge, Group } from '@mantine/core';
import type { Contract } from '@prisma/client';
import { PrintTemplateWithDataButton } from '~/client/components/common';
import { useUser } from '~/client/helpers/hooks';
import { mapDateToStatus } from '~/shared/utils/status';
import { ContentSection } from '../sections/ContentSection';
import NepaliDate from 'nepali-date-converter';

function BasicDetails(
  basic: Pick<
    Contract,
    | 'contractNo'
    | 'contractorAddress'
    | 'contractorEmail'
    | 'contractorName'
    | 'contractorPhone'
    | 'amount'
    | 'intendedCompletionDate'
    | 'isContractClosed'
    | 'projectName'
    | 'projectLocation'
    | 'projectLife'
  > & { contractorEotTemplate?: string }
) {
  let {
    amount,
    contractNo,
    contractorAddress,
    contractorEmail,
    contractorName,
    contractorPhone,
    intendedCompletionDate,
    isContractClosed,
    projectLocation,
    projectName,
    contractorEotTemplate,
    projectLife,
  } = basic;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = isContractClosed
    ? { label: 'project closed', color: 'red' }
    : mapDateToStatus(intendedCompletionDate, settings.reminderEotThreshold);

  let humanizeProjectLife = {
    MULTI_YEAR: 'Multi Year Project',
    SINGLE_YEAR: 'Single Year Project',
    UNDETERMINED: 'Undetermined Project',
  }[projectLife];

  return (
    <section className='w-full border rounded p-4 relative'>
      <Group position='apart' style={{ marginBottom: 5 }}>
        <p className='font-bold text-lg'>Basic Information</p>
        <Badge size='lg' color={completionStatus.color} variant='filled'>
          {completionStatus.label}
        </Badge>
      </Group>

      <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-items-stretch'>
        {/* contractNo. */}
        <ContentSection
          title='Contract Number'
          content={contractNo}
          type='text'
        />
        <ContentSection
          title='Contract Amount'
          content={amount}
          type='amount'
        />
        <ContentSection
          title='Project Name'
          content={projectName}
          type='text'
        />
        <ContentSection
          title='Project Location'
          content={projectLocation}
          type='text'
        />
        <ContentSection
          title='Project Life'
          content={humanizeProjectLife}
          type='text'
        />

        {/* Completion Time*/}
        <section className='col-span-2'>
          <ContentSection
            title='Contract Completion Date'
            content={intendedCompletionDate}
            type='date'
          />
        </section>

        {/* Contractor Details */}
        <section className='col-span-2'>
          <h2 className='mb-4 text-sm font-bold'>Contractor Information</h2>
          <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-between border rounded px-4'>
            <ContentSection
              title='Contractor Name'
              content={contractorName}
              type='text'
            />
            <ContentSection
              title='Contractor Email'
              content={contractorEmail}
              type='description'
            />
            <ContentSection
              title='Contractor Phone number'
              content={contractorPhone}
              type='description'
            />
            <ContentSection
              title='Contract Address'
              content={contractorAddress}
              type='text'
            />
          </section>
        </section>
      </section>

      <section className='my-4'>
        <h2 className='text-gray-800 text-lg font-semibold'>Actions</h2>
        {contractorEotTemplate && (
          <section className='grid grid-cols-2 gap-2 py-2'>
            <PrintTemplateWithDataButton
              template={contractorEotTemplate}
              label='Print Contractor Eot Email'
              pdfTitle={`Intendend Completion [${contractNo}]-[${new NepaliDate(
                new Date()
              ).format('ddd DD, MMMM YYYY', 'np')}]`}
            />
          </section>
        )}
      </section>
    </section>
  );
}

export { BasicDetails };
