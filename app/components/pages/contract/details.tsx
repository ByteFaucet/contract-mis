// design syste
import { Badge, Button, Anchor, Accordion, AccordionItem } from '@mantine/core';

// components
import {
  APGDetails,
  PBGDetails,
  BasicDetails,
  InsuranceAndWork,
} from './detailSections';
import { Link } from '~/components/common/remix';
import { TelescopeIcon, PlusIcon } from '@primer/octicons-react';

// hooks
import { useUser } from '~/hooks';

// utils
import { mapDateToStatus } from '~/utils/status';
import { groupContractForUi } from '~/utils/form';
import { APGForm } from './sections/APGEditForm';

type ContractDetailsProps = {
  contract: TContractDetails;
};

export function ContractDetails({ contract }: ContractDetailsProps) {
  let settings = useUser().office.settings;

  let { pbg, basic, advancedPaymentGuarantees, insuranceAndWorkSchedule } =
    groupContractForUi({ contract });

  return (
    <>
      <section className='grid grid-cols-1  lg:grid-cols-2 gap-6 justify-between'>
        <BasicDetails {...basic} />
        <PBGDetails {...pbg} />
      </section>
      <section className='my-4'>
        <InsuranceAndWork {...insuranceAndWorkSchedule} />
      </section>
      <section className='my-4'>
        <h2 className='mb-4 text-lg font-bold'>Advanced Payment Guarantees</h2>
        {advancedPaymentGuarantees?.length !== 0 ? (
          <section className='border rounded'>
            <Accordion offsetIcon={false} iconPosition='right' initialItem={0}>
              {advancedPaymentGuarantees.map((apg) => {
                let status = mapDateToStatus(
                  apg.completionDate,
                  settings.contractorThreshold
                );
                return (
                  <AccordionItem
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
                    <APGDetails key={apg.id} {...apg} />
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
                apg={{
                  amount: undefined,
                  bankEmail: '',
                  bankName: '',
                  completionDate: undefined,
                  contractId: '',
                  createdAt: undefined,
                  description: '',
                  id: '',
                  issuedDate: undefined,
                  no: '',
                  officeId: '',
                  updatedAt: undefined,
                }}
              />
            )}
          </section>
        )}
      </section>
    </>
  );
}
