import { Group, Badge } from '@mantine/core';
import type { Contract } from '@prisma/client';
import { ContentSection } from '../sections/ContentSection';

function InsuranceAndWork(
  insuranceAndWorkProps: Pick<
    Contract,
    | 'insuranceAmount'
    | 'insuranceCompanyName'
    | 'insuranceCompletionDate'
    | 'insuranceIssuedDate'
    | 'workScheduleBankEmail'
    | 'workScheduleBankName'
    | 'workScheduleEnd'
    | 'workScheduleStart'
    | 'insuranceCompanyEmail'
    | 'workFineAmount'
    | 'insuranceNo'
  > & {
    insuranceDescription?: string | null;
  }
) {
  let {
    insuranceAmount,
    insuranceCompanyName,
    insuranceCompletionDate,
    insuranceDescription,
    insuranceIssuedDate,
    workScheduleBankEmail,
    workScheduleBankName,
    workScheduleEnd,
    workScheduleStart,
    workFineAmount,
    insuranceCompanyEmail,
    insuranceNo,
  } = insuranceAndWorkProps;

  return (
    <section className='w-full border rounded p-4'>
      <Group position='apart' style={{ marginBottom: 5 }}>
        <p className='font-bold text-lg'>
          Insurance and Work Schedule Information
        </p>
      </Group>
      <section className='grid grid-cols-1 lg:grid-cols-2 gap-x-6'>
        {/* Insurance Information */}
        <section>
          <Group position='apart' style={{ marginBottom: 5 }}>
            <h2 className='my-4 text-sm font-bold'>Insurance Information</h2>
            <Badge size='lg' color='green' variant='filled'>
              on time
            </Badge>
          </Group>
          <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-between border rounded px-4'>
            <ContentSection
              title='Insurance Company Name'
              content={insuranceCompanyName}
              type='text'
            />
            <ContentSection
              title='Insurance Amount'
              content={insuranceAmount}
              type='amount'
            />

            <ContentSection
              title='Insurance Company Email'
              content={insuranceCompanyEmail}
              type='text'
            />
            <ContentSection
              title='Insurance Number'
              content={insuranceNo}
              type='text'
            />

            <section className='col-span-2'>
              <ContentSection
                title='Insurance Description'
                content={insuranceDescription ?? ''}
                type='text'
              />
            </section>

            <ContentSection
              title='Insurance Issued Date'
              content={insuranceIssuedDate}
              type='date'
              showRemaining={false}
            />
            <ContentSection
              title='Insurance Completion Date'
              content={insuranceCompletionDate}
              type='date'
            />
          </section>
        </section>

        {/* Work Schedule Information */}
        <section>
          <Group position='apart' style={{ marginBottom: 5 }}>
            <h2 className='my-4 text-sm font-bold'>
              Work Schedule Information
            </h2>
            <Badge size='lg' color='green' variant='filled'>
              on time
            </Badge>
          </Group>
          <section className='grid  grid-cols-1 lg:grid-cols-2 w-full justify-between border rounded px-4'>
            <ContentSection
              title='Schedule Start'
              content={workScheduleStart}
              type='date'
              showRemaining={false}
            />
            <ContentSection
              title='Schedule End'
              content={workScheduleEnd}
              type='date'
            />

            <ContentSection
              title='Bank Name'
              content={workScheduleBankName}
              type='text'
            />

            <ContentSection
              title='Bank Email'
              content={workScheduleBankEmail}
              type='text'
            />
            <ContentSection
              title='Fine Amount'
              content={workFineAmount}
              type='amount'
            />
          </section>
        </section>
      </section>
    </section>
  );
}

export { InsuranceAndWork };
