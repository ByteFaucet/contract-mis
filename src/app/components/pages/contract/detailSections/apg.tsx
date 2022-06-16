import { Badge, Group } from '@mantine/core';
import { AdvancedPaymentGuarantee } from '@prisma/client';
import hbs from 'handlebars';
import NepaliDate from 'nepali-date-converter';
import { PrintTemplateWithDataButton } from '~/client/components/common';
import { useUser } from '~/client/helpers/hooks';
import { mapDateToStatus } from '~/shared/utils/status';
import { PaymentTable } from '../advancedPaymentGuarantee/payments';
import { RelatedDocumentTable } from '../relatedDocuments';
import { ContentSection } from '../sections/ContentSection';
import { ToggleApgActionButton } from '../toggleApg';

function APGDetails(
  apg: TAdvancedPaymentGuarantee & {
    associatedPayments: TAssociatedPayments[];
    RelatedDocument: TRelatedDocument[];
  } & {
    contractorApgEmailTemplate?: string;
    bankApgEmailTemplate?: string;
  }
) {
  let {
    id,
    no,
    bankEmail,
    bankName,
    completionDate,
    description,
    issuedDate,
    amount,
    bankApgEmailTemplate,
    contractorApgEmailTemplate,
    contractId,
    isClosed,
    RelatedDocument,
  } = apg;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = isClosed
    ? { color: 'red', label: 'APG Closed' }
    : mapDateToStatus(completionDate, settings.reminderApgThreshold);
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
        newDate: '{{ newDate }}',
        newAmount: '{{ newAmount }}',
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
        newDate: '{{ newDate }}',
        newAmount: '{{ newAmount }}',
      })
    : undefined;

  let paidAmount = apg.associatedPayments
    .filter((ap) => !ap.isDraft)
    .reduce((acc, ap) => acc + ap.amount, 0);

  return (
    <section className='w-full border rounded p-4'>
      <Group position='apart' style={{ marginBottom: 5 }}>
        <section className='flex items-center gap-2'>
          <h2 className='font-bold text-lg'>APG Information</h2>
          <ToggleApgActionButton
            id={id}
            contractId={contractId}
            isClosed={isClosed}
            size='large'
          />
        </section>
        <Badge size='lg' color={completionStatus.color} variant='filled'>
          {completionStatus.label}
        </Badge>
      </Group>
      <section className='grid grid-cols-2 w-full justify-items-stretch'>
        {/* abgNo. */}
        <ContentSection title='APG Number' content={no} type='text' />
        <ContentSection title='APG Amount' content={amount} type='amount' />

        <ContentSection
          title='Paid Amount'
          content={paidAmount}
          type='amount'
        />
        <ContentSection
          title='Remaining Amount'
          content={amount - paidAmount}
          type='amount'
        />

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
      <section>
        <h2 className='text-gray-800 text-lg font-semibold'>
          Related Documents
        </h2>
        <RelatedDocumentTable
          apgId={id}
          contractId={contractId}
          type='APG_DOC'
          documents={RelatedDocument}
        />
      </section>
      <section className='my-4 grid grid-cols-1 lg:grid-cols-2 gap-4'>
        <section>
          <h2 className='text-gray-800 text-lg font-semibold'>Payments</h2>
          <PaymentTable
            payments={apg.associatedPayments}
            apgId={id}
            contractId={contractId}
          />
        </section>
        <section>
          <h2 className='text-gray-800 text-lg font-semibold'>Actions</h2>
          <section className='grid grid-cols-2 gap-2 py-2'>
            {contractorAPGEmailTemplate && (
              <PrintTemplateWithDataButton
                template={contractorAPGEmailTemplate}
                label='APG को म्याद थपबारे बैंकलाई चिठी'
                pdfTitle={`Contractor APG [${no}]-[${new NepaliDate(
                  new Date()
                ).format('ddd DD, MMMM YYYY', 'np')}]`}
              />
            )}
            {bankAPGEmailTemplate && (
              <PrintTemplateWithDataButton
                template={bankAPGEmailTemplate}
                label='APG को मोबिलाईजेसन पेश्की पठाईदिन  बैंकलाई चिठी'
                pdfTitle={`Contract Bank APG [${no}]-[${new NepaliDate(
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

export { APGDetails };
