import { Group, Badge } from '@mantine/core';
import { Contract } from '@prisma/client';
import { useUser } from '~/hooks';
import { mapDateToStatus } from '~/utils/status';
import { ContentSection } from '../sections/ContentSection';

function PBGDetails(
  pbg: Pick<
    Contract,
    | 'pbgAmount'
    | 'pbgBankEmail'
    | 'pbgBankName'
    | 'pbgCompletionDate'
    | 'pbgIssuedDate'
    | 'pbgNo'
  > & { pbgDescription?: string | null }
) {
  let {
    pbgAmount,
    pbgBankEmail,
    pbgBankName,
    pbgCompletionDate,
    pbgDescription,
    pbgIssuedDate,
    pbgNo,
  } = pbg;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = mapDateToStatus(
    pbgCompletionDate,
    settings.contractorThreshold
  );

  return (
    <section className='w-full border rounded p-4'>
      <Group position='apart' style={{ marginBottom: 5 }}>
        <p className='font-bold text-lg'>PBG Information</p>
        <Badge size='lg' color={completionStatus.color} variant='filled'>
          {completionStatus.label}
        </Badge>
      </Group>
      <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-items-stretch'>
        {/* pbgNo. */}

        <ContentSection title='PBG Number' content={pbgNo} type='text' />
        <ContentSection title='PBG Amount' content={pbgAmount} type='amount' />

        {/* pbgDescription */}
        <section className='col-span-2'>
          <ContentSection
            title='PBG Description'
            content={pbgDescription ?? ''}
            type='text'
          />
        </section>

        <ContentSection
          title='PBG Bank Name'
          content={pbgBankName}
          type='text'
        />
        <ContentSection
          title='PBG Bank Email'
          content={pbgBankEmail}
          type='text'
        />

        {/* Issued and Completion Times */}
        <ContentSection
          title='PBG Issued Date'
          content={pbgIssuedDate}
          type='date'
          showRemaining={false}
        />
        <ContentSection
          title='PBG Completion Date'
          content={pbgCompletionDate}
          type='date'
        />
      </section>
    </section>
  );
}

export { PBGDetails };
