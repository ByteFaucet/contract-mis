import { Group, Badge } from '@mantine/core';
import { Contract } from '@prisma/client';
import { PrintTemplateWithDataButton } from '~/client/components/common';
import { useUser } from '~/client/helpers/hooks';
import { mapDateToStatus } from '~/shared/utils/status';
import { ContentSection } from '../sections/ContentSection';

import NepaliDate from 'nepali-date-converter';
import { RelatedDocumentTable } from '../relatedDocuments';

function PBGDetails(
  pbg: Pick<
    Contract,
    | 'pbgAmount'
    | 'pbgBankEmail'
    | 'pbgBankName'
    | 'pbgCompletionDate'
    | 'pbgIssuedDate'
    | 'pbgNo'
  > & {
    pbgDescription?: string | null;
    contractorPbgTemplate?: string;
    bankPbgTemplate?: string;
    pbgDocs: TRelatedDocument[];
    contractId: string;
  }
) {
  let {
    pbgAmount,
    pbgBankEmail,
    pbgBankName,
    pbgCompletionDate,
    pbgDescription,
    pbgIssuedDate,
    pbgNo,
    contractorPbgTemplate,
    bankPbgTemplate,
    pbgDocs,
    contractId,
  } = pbg;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = mapDateToStatus(
    pbgCompletionDate,
    settings.reminderPbgThreshold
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
      <section>
        <h2 className='text-gray-800 text-lg font-semibold'>
          Related Documents
        </h2>
        <RelatedDocumentTable
          contractId={contractId}
          type='PBG_DOC'
          documents={pbgDocs}
        />
      </section>
      <section className='my-4'>
        <h2 className='text-gray-800 text-lg font-semibold'>Actions</h2>
        <section className='grid grid-cols-2 gap-2 py-2'>
          {contractorPbgTemplate && (
            <PrintTemplateWithDataButton
              template={contractorPbgTemplate}
              label='PBG को म्याद थपबारे बैंकलाई चिठी'
              pdfTitle={`Contractor PBG: [${pbgNo}]-[${new NepaliDate(
                new Date()
              ).format('ddd DD, MMMM YYYY', 'np')}]`}
            />
          )}
          {bankPbgTemplate && (
            <PrintTemplateWithDataButton
              template={bankPbgTemplate}
              label='PBG को मोबिलाईजेसन पेश्की पठाईदिन बैंकलाई चिठी'
              pdfTitle={`Bank PBG: [${pbgNo}]-[${new NepaliDate(
                new Date()
              ).format('ddd DD, MMMM YYYY', 'np')}]`}
            />
          )}
        </section>
      </section>
    </section>
  );
}

export { PBGDetails };
