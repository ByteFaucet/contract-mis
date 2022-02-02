import { Group, Accordion, AccordionItem, Button } from '@mantine/core';

import { TelescopeIcon, PlusIcon } from '@primer/octicons-react';
import { APGDetails } from './detailSections';
import { APGForm } from './sections/APGEditForm';

import { ContentEditSection } from './sections/ContentEditForm';

type ContractDetailsProps = {
  contract: TContractDetails;
  control: any;
  formErrors: Record<string, string>;
};

export function ContractEditForm({
  contract: { advancedPaymentGuarantees },
  control,
  formErrors,
}: ContractDetailsProps) {
  return (
    <>
      <section className='grid grid-cols-1 lg:grid-cols-2 gap-6 justify-between'>
        {/* Basic Information */}
        <section className='w-full border rounded p-4'>
          <Group position='apart' style={{ marginBottom: 5 }}>
            <p className='font-bold text-lg'>Basic Information</p>
          </Group>

          <section className='grid grid-cols-1 gap-4 lg:grid-cols-2 w-full justify-items-stretch'>
            {/* contractNo. */}

            <ContentEditSection
              name='contractNo'
              description='Contract Number for the specific contract'
              errorMessage={formErrors?.contractNo}
              control={control}
              required
              label='Contract Number'
              type='text'
            />
            <ContentEditSection
              name='amount'
              description='The total amount of the contract'
              errorMessage={formErrors?.amount}
              control={control}
              required
              label='Contract Amount'
              type='amount'
            />
            <ContentEditSection
              name='projectName'
              description='Project Name for the contract'
              errorMessage={formErrors?.projectName}
              control={control}
              required
              label='Project Name'
              type='text'
            />
            <ContentEditSection
              name='projectLocation'
              description='Project Location for the contract'
              errorMessage={formErrors?.projectLocation}
              control={control}
              required
              label='Project Location'
              type='text'
            />

            {/* Completion Times */}
            <section className='col-span-2'>
              <ContentEditSection
                name='intendedCompletionDate'
                description='The date the contract is intended to be completed'
                errorMessage={formErrors?.intendedCompletionDate}
                control={control}
                required
                label='Contract Completion Date'
                type='date'
              />
            </section>

            {/* Contractor Details */}
            <section className='col-span-2'>
              <h2 className='mb-4 text-sm font-bold'>Contractor Information</h2>
              <section className='grid grid-cols-1 gap-2 lg:grid-cols-2 w-full justify-between border rounded p-4'>
                <ContentEditSection
                  name='contractorName'
                  description='The name of the contractor'
                  errorMessage={formErrors?.contractorName}
                  control={control}
                  required
                  label='Contractor Name'
                  type='text'
                />
                <ContentEditSection
                  name='contractorEmail'
                  description='The address of the contractor'
                  errorMessage={formErrors?.contractorEmail}
                  control={control}
                  required
                  label='Contractor Email'
                  type='text'
                />
                <ContentEditSection
                  name='contractorPhone'
                  description='The phone number of the contractor'
                  errorMessage={formErrors?.contractorPhone}
                  control={control}
                  required
                  label='Contractor Phone number'
                  type='text'
                />
                <ContentEditSection
                  name='contractorAddress'
                  description='The email address of the contractor'
                  errorMessage={formErrors?.contractorAddress}
                  control={control}
                  required
                  label='Contractor Address'
                  type='text'
                />
              </section>
            </section>
          </section>
        </section>
        {/* PBG Information */}
        <section className='w-full border rounded p-4'>
          <Group position='apart' style={{ marginBottom: 5 }}>
            <p className='font-bold text-lg'>PBG Information</p>
          </Group>
          <section className='grid grid-cols-1 gap-2 lg:grid-cols-2 w-full justify-items-stretch'>
            {/* pbgNo. */}
            <ContentEditSection
              name='pbgNo'
              description='The PBG number of the contract'
              errorMessage={formErrors?.pbgNo}
              control={control}
              required
              label='PBG Number'
              type='text'
            />

            <ContentEditSection
              name='pbgAmount'
              description='The amount of the PBG'
              errorMessage={formErrors?.pbgAmount}
              control={control}
              required
              label='PBG Amount'
              type='amount'
            />

            {/* pbgDescription */}
            <section className='col-span-2'>
              <ContentEditSection
                name='pbgDescription'
                description='The description of the PBG'
                errorMessage={formErrors?.pbgDescription}
                control={control}
                label='PBG Description'
                type='description'
              />
            </section>

            <ContentEditSection
              name='pbgBankName'
              description='PBG issuing bank name'
              errorMessage={formErrors?.pbgBankName}
              control={control}
              required
              label='PBG Bank Name'
              type='text'
            />
            <ContentEditSection
              name='pbgBankEmail'
              description='PBG issuing bank email'
              errorMessage={formErrors?.pbgBankEmail}
              control={control}
              required
              label='PBG Bank Email'
              type='text'
            />

            {/* Issued and Completion Times */}
            <ContentEditSection
              name='pbgIssuedDate'
              description='The date the PBG was issued'
              errorMessage={formErrors?.pbgIssuedDate}
              control={control}
              required
              label='PBG Issued Date'
              type='date'
            />
            <ContentEditSection
              name='pbgCompletionDate'
              description='The date the PBG is expected to be completed'
              errorMessage={formErrors?.pbgCompletionDate}
              control={control}
              required
              label='PBG Completion Date'
              type='date'
            />
          </section>
        </section>
      </section>
      <section className='my-4'>
        <section className='w-full border rounded p-4'>
          <Group position='apart' style={{ marginBottom: 5 }}>
            <p className='font-bold text-lg'>
              Insurance and Work Schedule Information
            </p>
          </Group>
          <section className='grid grid-cols-1 gap-2 lg:grid-cols-2 gap-x-6'>
            {/* Insurance Information */}
            <section>
              <Group position='apart' style={{ marginBottom: 5 }}>
                <h2 className='my-4 text-sm font-bold'>
                  Insurance Information
                </h2>
              </Group>
              <section className='grid grid-cols-1 gap-2 lg:grid-cols-2 w-full justify-between border rounded p-4'>
                <ContentEditSection
                  name='insuranceCompanyName'
                  description='Insurance Issuing Company Name'
                  errorMessage={formErrors?.insuranceCompanyName}
                  control={control}
                  required
                  label='Insurance Company Name'
                  type='text'
                />
                <ContentEditSection
                  name='insuranceAmount'
                  description='Contract Insurance Amount'
                  errorMessage={formErrors?.insuranceAmount}
                  control={control}
                  required
                  label='Insurance Amount'
                  type='amount'
                />
                <section className='col-span-2'>
                  <ContentEditSection
                    name='insuranceCompanyEmail'
                    description='Contract Insurance Company Email'
                    errorMessage={formErrors?.insuranceCompanyEmail}
                    control={control}
                    label='Insurance Company Email'
                    type='text'
                    required
                  />
                </section>
                <section className='col-span-2'>
                  <ContentEditSection
                    name='insuranceDescription'
                    description='Contract Insurance Description'
                    errorMessage={formErrors?.insuranceDescription}
                    control={control}
                    label='Insurance Description'
                    type='description'
                  />
                </section>

                <ContentEditSection
                  name='insuranceIssuedDate'
                  description='Contract Insurance Issued Date'
                  errorMessage={formErrors?.insuranceIssuedDate}
                  control={control}
                  label='Insurance Issued Date'
                  type='date'
                  required
                />
                <ContentEditSection
                  name='insuranceCompletionDate'
                  description='Contract Insurance Completion Date'
                  errorMessage={formErrors?.insuranceCompletionDate}
                  control={control}
                  label='Insurance Completion Date'
                  type='date'
                  required
                />
              </section>
            </section>

            {/* Work Schedule Information */}
            <section>
              <Group position='apart' style={{ marginBottom: 5 }}>
                <h2 className='my-4 text-sm font-bold'>
                  Work Schedule Information
                </h2>
              </Group>
              <section className='grid grid-cols-1 gap-2 lg:grid-cols-2 w-full justify-between border rounded p-4'>
                <ContentEditSection
                  name='workScheduleStart'
                  description='Contract Work Schedule Start Date'
                  errorMessage={formErrors?.workScheduleStart}
                  control={control}
                  required
                  label='Schedule Start'
                  type='date'
                />
                <ContentEditSection
                  name='workScheduleEnd'
                  description='Contract Work Schedule End Date'
                  errorMessage={formErrors?.workScheduleEnd}
                  control={control}
                  required
                  label='Schedule End'
                  type='date'
                />

                <ContentEditSection
                  name='workScheduleBankName'
                  description='Work Schedule Fine Processing Bank Name'
                  errorMessage={formErrors?.workScheduleBankName}
                  control={control}
                  required
                  label='Bank Name'
                  type='text'
                />

                <ContentEditSection
                  name='workScheduleBankEmail'
                  description='Work Schedule Fine Processing Bank Email'
                  errorMessage={formErrors?.workScheduleBankEmail}
                  control={control}
                  required
                  label='Bank Email'
                  type='text'
                />
                <section className='col-span-2'>
                  <ContentEditSection
                    name='workFineAmount'
                    description='Work Schedule Fine Amount'
                    errorMessage={formErrors?.workFineAmount}
                    control={control}
                    required
                    label='Fine Amount'
                    type='amount'
                  />
                </section>
              </section>
            </section>
          </section>
        </section>
      </section>
      <section className='my-4' id='apg-section'>
        <section className='flex justify-between items-baseline my-2 mr-2'>
          <h2 className='mb-4 text-lg font-bold'>
            Advanced Payment Guarantees
          </h2>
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
        </section>
        {advancedPaymentGuarantees?.length !== 0 ? (
          <section className='border rounded'>
            <Accordion offsetIcon={false} iconPosition='right' initialItem={0}>
              {advancedPaymentGuarantees.map((apg) => {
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
                      </section>
                    }
                  >
                    <section className='grid gap-2'>
                      <Group position='right'>
                        <APGForm type='edit' apg={apg} />
                      </Group>
                      <APGDetails key={apg.id} {...apg} />
                    </section>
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
          </section>
        )}
      </section>
    </>
  );
}
