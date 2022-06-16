import { Group, Badge } from '@mantine/core';
import type { Contract } from '@prisma/client';
import { ContentSection } from '../sections/ContentSection';
import { mapDateToStatus } from '~/shared/utils/status';
import { useUser } from '~/client/helpers/hooks';
import { PrintTemplateWithDataButton } from '~/client/components/common';
import NepaliDate from 'nepali-date-converter';
import { RelatedDocumentTable } from '../relatedDocuments';

function InsuranceAndWork(
  insuranceAndWorkProps: Pick<
    Contract,
    | 'workScheduleBankEmail'
    | 'workScheduleBankName'
    | 'workScheduleEnd'
    | 'workScheduleStart'
    | 'workFineAmount'
    | 'contractInsuranceNo'
    | 'contractInsuranceCompanyName'
    | 'contractInsuranceCompanyEmail'
    | 'contractInsuranceAmount'
    | 'contractInsuranceIssuedDate'
    | 'contractInsuranceCompletionDate'
    | 'laborInsuranceNo'
    | 'laborInsuranceCompanyName'
    | 'laborInsuranceCompanyEmail'
    | 'laborInsuranceAmount'
    | 'laborInsuranceIssuedDate'
    | 'laborInsuranceCompletionDate'
  > & {
    contractInsuranceDescription?: string;
    laborInsuranceDescription?: string;
    workScheduleImage?: string;
  } & {
    insuranceTemplate?: string;
    contractorInsuranceTemplate?: string;
    laborInsuranceTemplate?: string;
    laborInsuranceContractorTempalte?: string;
    contractorWorkScheduleTemplate?: string;
    bankWorkScheduleTemplate?: string;
    contractId: string;
    workScheduleDocs: TRelatedDocument[];
    insuranceDocs: TRelatedDocument[];
  }
) {
  let user = useUser();
  let settings = user.office.settings;

  let {
    contractInsuranceNo,
    contractInsuranceCompanyName,
    contractInsuranceCompanyEmail,
    contractInsuranceAmount,
    contractInsuranceIssuedDate,
    contractInsuranceCompletionDate,
    contractInsuranceDescription,
    laborInsuranceNo,
    laborInsuranceCompanyName,
    laborInsuranceCompanyEmail,
    laborInsuranceAmount,
    laborInsuranceIssuedDate,
    laborInsuranceCompletionDate,
    laborInsuranceDescription,
    workScheduleBankEmail,
    workScheduleBankName,
    workScheduleEnd,
    workScheduleStart,
    workFineAmount,
    bankWorkScheduleTemplate,
    contractorWorkScheduleTemplate,
    insuranceTemplate,
    workScheduleImage,

    contractorInsuranceTemplate,
    laborInsuranceTemplate,
    laborInsuranceContractorTempalte,
    contractId,
    workScheduleDocs,
    insuranceDocs,
  } = insuranceAndWorkProps;

  let insuranceCompletion = mapDateToStatus(
    contractInsuranceCompletionDate,
    settings.reminderInsuraceThreshold
  );

  let laborInsuranceCompletion = mapDateToStatus(
    laborInsuranceCompletionDate,
    settings.reminderInsuraceThreshold
  );

  let workScheduleCompletion = mapDateToStatus(
    workScheduleEnd,
    settings.reminderWorkScheduleThreshold
  );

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
            <h2 className='my-4 text-sm font-bold'>
              Equipment and Work Insurance Information
            </h2>
            <Badge size='lg' color={insuranceCompletion.color} variant='filled'>
              {insuranceCompletion.label}
            </Badge>
          </Group>
          <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-between border rounded px-4'>
            <ContentSection
              title='Insurance Company Name'
              content={contractInsuranceCompanyName}
              type='text'
            />
            <ContentSection
              title='Insurance Premium'
              content={contractInsuranceAmount}
              type='amount'
            />
            <ContentSection
              title='Insurance Number'
              content={contractInsuranceNo}
              type='text'
            />
            <ContentSection
              title='Insurance Company Email'
              content={contractInsuranceCompanyEmail}
              type='text'
            />
            <section className='col-span-2'>
              <ContentSection
                title='Insurance Description'
                content={contractInsuranceDescription ?? ''}
                type='text'
              />
            </section>
            <ContentSection
              title='Insurance Issued Date'
              content={contractInsuranceIssuedDate}
              type='date'
              showRemaining={false}
            />
            <ContentSection
              title='Insurance Completion Date'
              content={contractInsuranceCompletionDate}
              type='date'
            />
          </section>
          <section className='my-4'>
            <h2 className='text-gray-800 text-lg font-semibold'>Actions</h2>
            <section className='grid grid-cols-2 gap-2 py-2'>
              {contractorInsuranceTemplate && (
                <PrintTemplateWithDataButton
                  template={contractorInsuranceTemplate}
                  label='Insurance को म्याद थप चिठी Contractor लाई'
                  pdfTitle={`Contractor Insurance [${contractInsuranceNo}]-[${new NepaliDate(
                    new Date()
                  ).format('ddd DD, MMMM YYYY', 'np')}]`}
                />
              )}
              {insuranceTemplate && (
                <PrintTemplateWithDataButton
                  template={insuranceTemplate}
                  label='Insurance को म्याद थप चिठी Insurance लाई'
                  pdfTitle={`Insurance [${contractInsuranceNo}]-[${new NepaliDate(
                    new Date()
                  ).format('ddd DD, MMMM YYYY', 'np')}]`}
                />
              )}
            </section>
          </section>
        </section>
        <section>
          <Group position='apart' style={{ marginBottom: 5 }}>
            <h2 className='my-4 text-sm font-bold'>
              Manpower Insurance Information
            </h2>
            <Badge
              size='lg'
              color={laborInsuranceCompletion.color}
              variant='filled'
            >
              {laborInsuranceCompletion.label}
            </Badge>
          </Group>
          <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-between border rounded px-4'>
            <ContentSection
              title='Insurance Company Name'
              content={laborInsuranceCompanyName}
              type='text'
            />
            <ContentSection
              title='Insurance Premium'
              content={laborInsuranceAmount}
              type='amount'
            />
            <ContentSection
              title='Insurance Number'
              content={laborInsuranceNo}
              type='text'
            />
            <ContentSection
              title='Insurance Company Email'
              content={laborInsuranceCompanyEmail}
              type='text'
            />
            <section className='col-span-2'>
              <ContentSection
                title='Insurance Description'
                content={laborInsuranceDescription ?? ''}
                type='text'
              />
            </section>
            <ContentSection
              title='Insurance Issued Date'
              content={laborInsuranceIssuedDate}
              type='date'
              showRemaining={false}
            />
            <ContentSection
              title='Insurance Completion Date'
              content={laborInsuranceCompletionDate}
              type='date'
            />
          </section>
          <section className='my-4'>
            <h2 className='text-gray-800 text-lg font-semibold'>Actions</h2>
            <section className='grid grid-cols-2 gap-2 py-2'>
              {laborInsuranceContractorTempalte && (
                <PrintTemplateWithDataButton
                  template={laborInsuranceContractorTempalte}
                  label='Insurance को म्याद थप चिठी Contractor लाई'
                  pdfTitle={`Contractor Insurance [${contractInsuranceNo}]-[${new NepaliDate(
                    new Date()
                  ).format('ddd DD, MMMM YYYY', 'np')}]`}
                />
              )}
              {laborInsuranceTemplate && (
                <PrintTemplateWithDataButton
                  template={laborInsuranceTemplate}
                  label='Insurance को म्याद थप चिठी Insurance लाई'
                  pdfTitle={`Insurance [${contractInsuranceNo}]-[${new NepaliDate(
                    new Date()
                  ).format('ddd DD, MMMM YYYY', 'np')}]`}
                />
              )}
            </section>
          </section>
        </section>
        <section>
          <h2 className='text-gray-800 text-lg font-semibold'>
            Insurance Related Documents
          </h2>
          <RelatedDocumentTable
            contractId={contractId}
            type='INSURANCE_DOC'
            documents={insuranceDocs}
          />
        </section>
      </section>
      {/* Work Schedule Information */}
      <section>
        <Group position='apart' style={{ marginBottom: 5 }}>
          <h2 className='my-4 text-sm font-bold'>Work Schedule Information</h2>
          <Badge
            size='lg'
            color={workScheduleCompletion.color}
            variant='filled'
          >
            {workScheduleCompletion.label}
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
          {workScheduleImage && (
            <section className='col-span-2'>
              <ContentSection
                type='image'
                title='Gnatt Chart For Contract'
                content={workScheduleImage}
              />
            </section>
          )}
        </section>
        <section>
          <h2 className='text-gray-800 text-lg font-semibold'>
            WorkSchedule Related Documents
          </h2>
          <RelatedDocumentTable
            contractId={contractId}
            type='WORK_SCHEDULE_DOC'
            documents={workScheduleDocs}
          />
        </section>
        <section className='my-4'>
          <h2 className='text-gray-800 text-lg font-semibold'>Actions</h2>
          <section className='grid grid-cols-2 gap-2 py-2'>
            {contractorWorkScheduleTemplate && (
              <PrintTemplateWithDataButton
                template={contractorWorkScheduleTemplate}
                label='WorkSchedule पेश गर्न चिठी Contractor लाई'
                pdfTitle={`Contractor WorkSchedule [Rs. ${workFineAmount}]-[${new NepaliDate(
                  new Date()
                ).format('ddd DD, MMMM YYYY', 'np')}]`}
              />
            )}
            {bankWorkScheduleTemplate && (
              <PrintTemplateWithDataButton
                template={bankWorkScheduleTemplate}
                label='WorkSchedule पेश गर्न चिठी Contractor लाई'
                pdfTitle={`Contractor Bank WorkSchedule [Rs. ${workFineAmount}]-[${new NepaliDate(
                  new Date()
                ).format('ddd DD, MMMM YYYY', 'np')}]`}
              />
            )}
          </section>
        </section>
      </section>
    </section>
  );
}

export { InsuranceAndWork };
