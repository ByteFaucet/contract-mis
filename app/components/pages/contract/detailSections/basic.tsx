import { ContentSection } from '../sections/ContentSection';

import type { Contract } from '@prisma/client';
import { Group, Badge } from '@mantine/core';
import { useUser } from '~/hooks';
import { mapDateToStatus } from '~/utils/status';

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
  >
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
  } = basic;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = isContractClosed
    ? { label: 'project closed', color: 'red' }
    : mapDateToStatus(intendedCompletionDate, settings.contractorThreshold);

  return (
    <section className='w-full border rounded p-4'>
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
              type='text'
            />
            <ContentSection
              title='Contractor Phone number'
              content={contractorPhone}
              type='text'
            />
            <ContentSection
              title='Contract Address'
              content={contractorAddress}
              type='text'
            />
          </section>
        </section>
      </section>
    </section>
  );
}

export { BasicDetails };
