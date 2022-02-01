import { Group, Badge } from '@mantine/core';
import { AdvancedPaymentGuarantee } from '@prisma/client';
import { useUser } from '~/hooks';
import { mapDateToStatus } from '~/utils/status';
import { ContentSection } from '../sections/ContentSection';

function APGDetails(apg: AdvancedPaymentGuarantee) {
  let {
    no,
    bankEmail,
    bankName,
    completionDate,
    description,
    issuedDate,
    amount,
  } = apg;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = mapDateToStatus(
    completionDate,
    settings.contractorThreshold
  );

  return (
    <section className='w-full border rounded p-4'>
      <Group position='apart' style={{ marginBottom: 5 }}>
        <p className='font-bold text-lg'>APG Information</p>
        <Badge size='lg' color={completionStatus.color} variant='filled'>
          {completionStatus.label}
        </Badge>
      </Group>
      <section className='grid grid-cols-2 w-full justify-items-stretch'>
        {/* abgNo. */}
        <ContentSection title='APG Number' content={no} type='text' />
        <ContentSection title='APG Amount' content={amount} type='amount' />

        {/* apgDescription */}
        <section className='col-span-2'>
          <ContentSection
            title='APG Description'
            content={description}
            type='text'
          />
        </section>

        <ContentSection title='APG Bank Name' content={bankName} type='text' />
        <ContentSection
          title='APG Bank Email'
          content={bankEmail}
          type='text'
        />

        {/* Issued and Completion Times */}
        <ContentSection
          title='APG Issued Date'
          content={issuedDate}
          type='date'
          showRemaining={false}
        />

        <ContentSection
          title='APG Completion Date'
          content={completionDate}
          type='date'
        />
      </section>
    </section>
  );
}

export { APGDetails };
