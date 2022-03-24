import { Group, Badge } from '@mantine/core';
import { AdvancedPaymentGuarantee } from '@prisma/client';
import { useUser } from '~/client/helpers/hooks';
import { mapDateToStatus } from '~/shared/utils/status';
import { ContentSection } from '../sections/ContentSection';

import hbs from 'handlebars';
import { PrintTemplateWithDataButton } from '~/client/components/common';
import NepaliDate from 'nepali-date-converter';

function APGDetails(
  apg: AdvancedPaymentGuarantee & {
    contractorApgEmailTemplate?: string;
    bankApgEmailTemplate?: string;
  }
) {
  let {
    no,
    bankEmail,
    bankName,
    completionDate,
    description,
    issuedDate,
    amount,
    bankApgEmailTemplate,
    contractorApgEmailTemplate,
  } = apg;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = mapDateToStatus(
    completionDate,
    settings.contractorThreshold
  );
  // templates need to compile with apg data
  let contractorAPGEmailTemplate = contractorApgEmailTemplate
    ? hbs.compile(contractorApgEmailTemplate)({
        no,
        bankName,
        apgEndDate: new NepaliDate(new Date(apg.completionDate)).format(
          'YYYY/MM/DD',
          'np'
        ),
        chanaNo: '{{ chanaNo }}',
        downloadTitle: '{{ downloadTitle }}',
      })
    : undefined;

  let bankAPGEmailTemplate = bankApgEmailTemplate
    ? hbs.compile(bankApgEmailTemplate)({
        no,
        bankName,
        apgEndDate: new NepaliDate(new Date(apg.completionDate)).format(
          'YYYY/MM/DD',
          'np'
        ),
        chanaNo: '{{ chanaNo }}',
        downloadTitle: '{{ downloadTitle }}',
      })
    : undefined;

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
      <section className='my-4'>
        <h2 className='text-gray-800 text-lg font-semibold'>Actions</h2>
        <section className='grid grid-cols-2 gap-2 py-2'>
          {contractorAPGEmailTemplate && (
            <PrintTemplateWithDataButton
              template={contractorAPGEmailTemplate}
              label='Print Contractor APG Email'
              pdfTitle={`Contractor APG [${no}]-[${new NepaliDate(
                new Date()
              ).format('ddd DD, MMMM YYYY', 'np')}]`}
            />
          )}
          {bankAPGEmailTemplate && (
            <PrintTemplateWithDataButton
              template={bankAPGEmailTemplate}
              label='Print Bank APG Email'
              pdfTitle={`Contract Bank APG [${no}]-[${new NepaliDate(
                new Date()
              ).format('ddd DD, MMMM YYYY', 'np')}]`}
            />
          )}
        </section>
      </section>
    </section>
  );
}

export { APGDetails };
