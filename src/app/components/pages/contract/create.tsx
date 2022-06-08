import { Button, Group } from '@mantine/core';
import { FileDiffIcon } from '@primer/octicons-react';
import { useTransition } from "@remix-run/react";
import { useMediaUploaderDetector } from '~/client/helpers/hooks';
import { ContentEditSection } from './sections/ContentEditForm';

type ContractDetailsProps = {
  control: any;
  formErrors: Record<string, string>;
};

export function ContractCreateForm({
  control,
  formErrors,
}: ContractDetailsProps) {
  let transition = useTransition();
  let isMediaUploading = useMediaUploaderDetector();

  let dispatchingEdit =
    transition.submission?.formData.get('_action') === 'createContract' &&
    (transition.state === 'submitting' || transition.state === 'loading');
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
              name='projectLife'
              description='Project Life'
              errorMessage={formErrors?.projectLife}
              control={control}
              required
              label='Project Life'
              type='select'
              selectOptions={[
                {
                  label: 'Undetermined',
                  value: 'UNDETERMINED',
                },
                {
                  label: 'Single Year Project',
                  value: 'SINGLE_YEAR',
                },
                {
                  label: 'Multi Year Project',
                  value: 'MULTI_YEAR',
                },
              ]}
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
                  description='The email address of the contractor. Multiple emails must be separated by pressing Enter'
                  errorMessage={formErrors?.contractorEmail}
                  control={control}
                  label='Contractor Email'
                  type='description'
                />
                <ContentEditSection
                  name='contractorPhone'
                  description='The phone number of the contractor. Multiple phone number must be separated by pressing Enter'
                  errorMessage={formErrors?.contractorPhone}
                  control={control}
                  required
                  label='Contractor Phone number'
                  type='description'
                />
                <ContentEditSection
                  name='contractorAddress'
                  description='The office address of the contractor'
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
              label='PBG Number'
              type='text'
            />

            <ContentEditSection
              name='pbgAmount'
              description='The amount of the PBG'
              errorMessage={formErrors?.pbgAmount}
              control={control}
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
              description='PBG issuing bank name and branch name'
              errorMessage={formErrors?.pbgBankName}
              control={control}
              label='PBG Bank Name'
              type='text'
            />
            <ContentEditSection
              name='pbgBankEmail'
              description='PBG issuing bank email'
              errorMessage={formErrors?.pbgBankEmail}
              control={control}
              label='PBG Bank Email'
              type='text'
            />

            {/* Issued and Completion Times */}
            <ContentEditSection
              name='pbgIssuedDate'
              description='The date the PBG was issued'
              errorMessage={formErrors?.pbgIssuedDate}
              control={control}
              label='PBG Issued Date'
              type='date'
            />
            <ContentEditSection
              name='pbgCompletionDate'
              description='The date the PBG is expected to be completed'
              errorMessage={formErrors?.pbgCompletionDate}
              control={control}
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
                  Equipment and Work Insurance Information
                </h2>
              </Group>
              <section className='grid grid-cols-1 gap-2 lg:grid-cols-2 w-full justify-between border rounded p-4'>
                <ContentEditSection
                  name='contractInsuranceCompanyName'
                  description='Insurance Issuing Company Name'
                  errorMessage={formErrors?.contractInsuranceCompanyName}
                  control={control}
                  label='Insurance Company Name'
                  type='text'
                />
                <ContentEditSection
                  name='contractInsuranceAmount'
                  description='Contract Insurance Premium'
                  errorMessage={formErrors?.contractInsuranceAmount}
                  control={control}
                  label='Insurance Premium'
                  type='amount'
                />

                <ContentEditSection
                  name='contractInsuranceNo'
                  description='Contract Insurance Number'
                  errorMessage={formErrors?.contractInsuranceNo}
                  control={control}
                  label='Insurance Number'
                  type='text'
                />
                <ContentEditSection
                  name='contractInsuranceCompanyEmail'
                  description='Contract Insurance Company Email'
                  errorMessage={formErrors?.contractInsuranceCompanyEmail}
                  control={control}
                  label='Insurance Company Email'
                  type='text'
                />

                <section className='col-span-2'>
                  <ContentEditSection
                    name='contractInsuranceDescroption'
                    description='Contract Insurance Description'
                    errorMessage={formErrors?.contractInsuranceDescroption}
                    control={control}
                    label='Insurance Description'
                    type='description'
                  />
                </section>

                <ContentEditSection
                  name='contractInsuranceIssuedDate'
                  description='Contract Insurance Issued Date'
                  errorMessage={formErrors?.contractInsuranceIssuedDate}
                  control={control}
                  label='Insurance Issued Date'
                  type='date'
                />
                <ContentEditSection
                  name='contractInsuranceCompletionDate'
                  description='Contract Insurance Completion Date'
                  errorMessage={formErrors?.contractInsuranceCompletionDate}
                  control={control}
                  label='Insurance Completion Date'
                  type='date'
                />
              </section>
            </section>
            <section>
              <Group position='apart' style={{ marginBottom: 5 }}>
                <h2 className='my-4 text-sm font-bold'>
                  Manpower Insurance Information
                </h2>
              </Group>
              <section className='grid grid-cols-1 gap-2 lg:grid-cols-2 w-full justify-between border rounded p-4'>
                <ContentEditSection
                  name='laborInsuranceCompanyName'
                  description='Insurance Issuing Company Name'
                  errorMessage={formErrors?.laborInsuranceCompanyName}
                  control={control}
                  label='Insurance Company Name'
                  type='text'
                />
                <ContentEditSection
                  name='laborInsuranceAmount'
                  description='Contract Insurance Premium'
                  errorMessage={formErrors?.laborInsuranceAmount}
                  control={control}
                  label='Insurance Premium'
                  type='amount'
                />

                <ContentEditSection
                  name='laborInsuranceNo'
                  description='Contract Insurance Number'
                  errorMessage={formErrors?.laborInsuranceNo}
                  control={control}
                  label='Insurance Number'
                  type='text'
                />
                <ContentEditSection
                  name='laborInsuranceCompanyEmail'
                  description='Contract Insurance Company Email'
                  errorMessage={formErrors?.laborInsuranceCompanyEmail}
                  control={control}
                  label='Insurance Company Email'
                  type='text'
                />

                <section className='col-span-2'>
                  <ContentEditSection
                    name='laborInsuranceDescroption'
                    description='Contract Insurance Description'
                    errorMessage={formErrors?.laborInsuranceDescroption}
                    control={control}
                    label='Insurance Description'
                    type='description'
                  />
                </section>

                <ContentEditSection
                  name='laborInsuranceIssuedDate'
                  description='Contract Insurance Issued Date'
                  errorMessage={formErrors?.laborInsuranceIssuedDate}
                  control={control}
                  label='Insurance Issued Date'
                  type='date'
                />
                <ContentEditSection
                  name='laborInsuranceCompletionDate'
                  description='Contract Insurance Completion Date'
                  errorMessage={formErrors?.laborInsuranceCompletionDate}
                  control={control}
                  label='Insurance Completion Date'
                  type='date'
                />
              </section>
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
                label='Schedule Start'
                type='date'
              />
              <ContentEditSection
                name='workScheduleEnd'
                description='Contract Work Schedule End Date'
                errorMessage={formErrors?.workScheduleEnd}
                control={control}
                label='Schedule End'
                type='date'
              />

              <ContentEditSection
                name='workScheduleBankName'
                description='Work Schedule Fine Processing Bank Name and Branch Name'
                errorMessage={formErrors?.workScheduleBankName}
                control={control}
                label='Bank Name'
                type='text'
              />

              <ContentEditSection
                name='workScheduleBankEmail'
                description='Work Schedule Fine Processing Bank Email'
                errorMessage={formErrors?.workScheduleBankEmail}
                control={control}
                label='Bank Email'
                type='text'
              />
              <section className='col-span-2'>
                <ContentEditSection
                  name='workFineAmount'
                  description='Work Schedule Fine Amount'
                  errorMessage={formErrors?.workFineAmount}
                  control={control}
                  label='Fine Amount'
                  type='amount'
                />
              </section>
              <section className='col-span-2'>
                <ContentEditSection
                  name='workScheduleImage'
                  description='Work Schedule Gnatt Chart'
                  errorMessage={formErrors?.workScheduleImage}
                  control={control}
                  label='Gnatt Chart'
                  type='image'
                />
              </section>
            </section>
          </section>
        </section>
      </section>
      <Group position='right'>
        <Button
          variant='filled'
          color='indigo'
          type='submit'
          name='_action'
          loading={dispatchingEdit || isMediaUploading}
          value='createContract'
          form='contract-create-form'
          leftIcon={<FileDiffIcon size={12} />}
        >
          <span>
            {isMediaUploading ? 'Waiting for media...' : 'Create Contract'}
          </span>
        </Button>
      </Group>
    </>
  );
}
