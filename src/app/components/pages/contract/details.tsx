// design syste
import { Accordion, AccordionItem, Badge } from '@mantine/core';
import { TelescopeIcon } from '@primer/octicons-react';
// hooks
import { useUser } from '~/client/helpers/hooks';
import { useSessionStorage } from '~/client/shared/utils/sessionStorage';
import { groupContractForUi } from '~/shared/utils/form';
// utils
import { mapDateToStatus } from '~/shared/utils/status';
// components
import {
  APGDetails,
  BasicDetails,
  InsuranceAndWork,
  PBGDetails,
} from './detailSections';
import { APGForm } from './sections/APGEditForm';

type TemplateProps = {
  output: 'email';
  flow: 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule' | 'laborInsurance';
  to: 'bank' | 'contractor' | 'insurance';
  template: string;
};

type ContractDetailsProps = {
  contract: TContractDetails;
  templates: TemplateProps[];
};

export function ContractDetails({ contract, templates }: ContractDetailsProps) {
  let {
    office: { id: officeId, settings },
  } = useUser();

  // for accordian to restore open items when mutation occurs.
  let { position, setPosition } = useSessionStorage('_APG_POSITION_');

  let { pbg, basic, advancedPaymentGuarantees, insuranceAndWorkSchedule } =
    groupContractForUi({ contract });

  // parse them templates and pass it through
  let contractorEotTemplate = templates.find(
    (template) => template.to === 'contractor' && template.flow === 'eot'
  );

  // pbg templates
  let contractorPbgTemplate = templates.find(
    (template) => template.to === 'contractor' && template.flow === 'pbg'
  );
  let bankPbgTemplate = templates.find(
    (template) => template.to === 'bank' && template.flow === 'pbg'
  );

  // insurance
  let insuranceTemplate = templates.find(
    (template) => template.to === 'insurance' && template.flow === 'insurance'
  );
  let insuranceContractorTemplate = templates.find(
    (template) => template.to === 'contractor' && template.flow === 'insurance'
  );

  // labor insurance
  let laborInsuranceTemplate = templates.find(
    (template) =>
      template.to === 'insurance' && template.flow === 'laborInsurance'
  );
  let laborInsuranceContractorTempalte = templates.find(
    (template) =>
      template.to === 'contractor' && template.flow === 'laborInsurance'
  );

  // work schedule
  let contractorWorkScheduleTemplate = templates.find(
    (template) =>
      template.to === 'contractor' && template.flow === 'workSchedule'
  );
  let bankWorkScheduleTemplate = templates.find(
    (template) => template.to === 'bank' && template.flow === 'workSchedule'
  );

  // apg templates
  let apgContractorTemplate = templates.find(
    (template) => template.to === 'contractor' && template.flow === 'apg'
  );
  let apgBankTemplate = templates.find(
    (template) => template.to === 'bank' && template.flow === 'apg'
  );

  return (
    <>
      <section className='grid grid-cols-1  lg:grid-cols-2 gap-6 justify-between'>
        <BasicDetails
          {...basic}
          contractorEotTemplate={contractorEotTemplate?.template}
        />
        <PBGDetails
          {...pbg}
          contractorPbgTemplate={contractorPbgTemplate?.template}
          bankPbgTemplate={bankPbgTemplate?.template}
        />
      </section>
      <section className='my-4'>
        <InsuranceAndWork
          {...insuranceAndWorkSchedule}
          bankWorkScheduleTemplate={bankWorkScheduleTemplate?.template}
          contractorWorkScheduleTemplate={
            contractorWorkScheduleTemplate?.template
          }
          insuranceTemplate={insuranceTemplate?.template}
          contractorInsuranceTemplate={insuranceContractorTemplate?.template}
          laborInsuranceTemplate={laborInsuranceTemplate?.template}
          laborInsuranceContractorTempalte={
            laborInsuranceContractorTempalte?.template
          }
        />
      </section>
      <section className='my-4'>
        <h2 className='mb-4 text-lg font-bold'>Advanced Payment Guarantees</h2>
        {advancedPaymentGuarantees?.length !== 0 &&
        advancedPaymentGuarantees !== undefined ? (
          <section className='border rounded'>
            <Accordion
              offsetIcon={false}
              iconPosition='right'
              initialItem={0}
              onChange={(state) => {
                let activePosition = Object.entries(state)
                  .map(([_, value]) => value)
                  .findIndex((value) => Boolean(value));

                setPosition(activePosition === -1 ? 0 : activePosition);
              }}
            >
              {advancedPaymentGuarantees?.map((apg) => {
                let status = apg.isClosed ? { color: "red", label: "APG Closed"} : mapDateToStatus(
                  apg.completionDate,
                  settings.reminderApgThreshold
                );
                return (
                  <AccordionItem
                    key={apg.id}
                    label={
                      <section className='flex items-center justify-between'>
                        <div className='text-xs text-gray-400'>
                          APG Number:{' '}
                          <span className='text-md text-gray-600'>
                            {apg.no}
                          </span>
                        </div>
                        <Badge size='sm' color={status.color} variant='filled'>
                          {status.label}
                        </Badge>
                      </section>
                    }
                  >
                    <APGDetails
                      key={apg.id}
                      {...apg}
                      bankApgEmailTemplate={apgBankTemplate?.template}
                      contractorApgEmailTemplate={
                        apgContractorTemplate?.template
                      }
                    />
                  </AccordionItem>
                );
              })}
            </Accordion>
          </section>
        ) : (
          <section className='w-full grid place-content-center h-64 bg-gray-50 rounded border'>
            <section className='text-center text-gray-500'>
              <TelescopeIcon size={32} />
            </section>
            <p className='font-bold text-gray-500'>
              No Advanced Payment Guarantees found!
            </p>
            {!contract.isContractClosed && (
              <APGForm
                type='create'
                contractId={contract.id}
                officeId={officeId}
              />
            )}
          </section>
        )}
      </section>
    </>
  );
}
