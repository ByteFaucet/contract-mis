import {
  Group,
  Badge,
  Accordion,
  AccordionItem,
  Button,
  Anchor,
} from '@mantine/core';

import { TelescopeIcon, PlusIcon } from '@primer/octicons-react';

import NepaliDate from 'nepali-date-converter';
import { differenceInDays, format, sub, isPast } from 'date-fns';
import { AdvancedPaymentGuarantee, Contract } from '@prisma/client';
import { Link } from '~/components/common/remix';
import { useUser } from '~/hooks';

import { mapDateToStatus } from '~/utils/status';

type ContractDetailsProps = {
  contract: TContractDetails;
};

type DateSection = {
  title: string;
  content: Date | null;
  type: 'date';
};
type AmountSection = {
  title: string;
  content: number | null;
  type: 'amount';
};

type TextSection = {
  title: string;
  content: string | null;
  type: 'text';
};
type ContentSectionProps = DateSection | AmountSection | TextSection;

function ContentSection({
  title,
  content,
  type,
  showRemaining = true,
}: ContentSectionProps & {
  showRemaining?: boolean;
}) {
  if (!content) return null;

  let transformedContent = <span>{content}</span>;

  switch (type) {
    case 'amount':
      transformedContent = (
        <span>Rs. {new Intl.NumberFormat('hi').format(content as number)}</span>
      );
      break;
    case 'date':
      transformedContent = (
        <section className='text-gray-800 grid py-2'>
          <p className='text-sm'>
            {format(new Date(content as Date), 'cccc dd, LLLL yyyy')}
          </p>
          <p className='text-lg font-bold font-noto'>
            {new NepaliDate(new Date(content as Date)).format(
              'ddd DD, MMMM YYYY',
              'np'
            )}
          </p>
          {showRemaining && (
            <p className='text-gray-600'>
              Remaining days:
              <span className='text-gray-900 ml-2'>
                {differenceInDays(new Date(content as Date), new Date())}
              </span>
            </p>
          )}
        </section>
      );
      break;
    case 'text':
    default:
      break;
  }

  return (
    <section className='my-4'>
      <p className='text-sm text-gray-500 font-semibold'>{title}</p>
      <section className='text-md text-gray-800'>{transformedContent}</section>
    </section>
  );
}

function PBGDetails(
  pbg: Pick<
    Contract,
    | 'pbgAmount'
    | 'pbgBankEmail'
    | 'pbgBankName'
    | 'pbgCompletionDate'
    | 'pbgDescription'
    | 'pbgIssuedDate'
    | 'pbgNo'
  >
) {
  let {
    pbgAmount,
    pbgBankEmail,
    pbgBankName,
    pbgCompletionDate,
    pbgDescription,
    pbgIssuedDate,
    pbgNo,
  } = pbg;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = mapDateToStatus(
    pbgCompletionDate,
    settings.contractorThreshold
  );

  return (
    <section className='w-full border rounded p-4'>
      <Group position='apart' style={{ marginBottom: 5 }}>
        <p className='font-bold text-lg'>PBG Information</p>
        <Badge size='lg' color={completionStatus.color} variant='light'>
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
            content={pbgDescription}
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
    </section>
  );
}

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
        <Badge size='lg' color={completionStatus.color} variant='light'>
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

function BasicDetails(
  basic: Pick<
    Contract,
    | 'contractNo'
    | 'contractorAddress'
    | 'contractorEmail'
    | 'contractorName'
    | 'contractorPhone'
    | 'amount'
    | 'intendedCompletionDate'
    | 'isContractClosed'
  >
) {
  let {
    amount,
    contractNo,
    contractorAddress,
    contractorEmail,
    contractorName,
    contractorPhone,
    intendedCompletionDate,
    isContractClosed,
  } = basic;

  let user = useUser();
  let settings = user.office.settings;

  let completionStatus = isContractClosed
    ? { label: 'project closed', color: 'red' }
    : mapDateToStatus(intendedCompletionDate, settings.contractorThreshold);

  return (
    <section className='w-full border rounded p-4'>
      <Group position='apart' style={{ marginBottom: 5 }}>
        <p className='font-bold text-lg'>Basic Information</p>
        <Badge size='lg' color={completionStatus.color} variant='light'>
          {completionStatus.label}
        </Badge>
      </Group>

      <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-items-stretch'>
        {/* contractNo. */}

        <ContentSection
          title='Contract Number'
          content={contractNo}
          type='text'
        />
        <ContentSection
          title='Contract Amount'
          content={amount}
          type='amount'
        />

        {/* Completion Times */}

        <ContentSection
          title='Contract Completion Date'
          content={intendedCompletionDate}
          type='date'
        />

        {/* Contractor Details */}
        <section className='col-span-2'>
          <h2 className='mb-4 text-sm font-bold'>Contractor Information</h2>
          <section className='grid grid-cols-1 lg:grid-cols-2 w-full justify-between border rounded px-4'>
            <ContentSection
              title='Contractor Name'
              content={contractorName}
              type='text'
            />
            <ContentSection
              title='Contractor Email'
              content={contractorEmail}
              type='text'
            />
            <ContentSection
              title='Contractor Phone number'
              content={contractorPhone}
              type='text'
            />
            <ContentSection
              title='Contract Address'
              content={contractorAddress}
              type='text'
            />
          </section>
        </section>
      </section>
    </section>
  );
}

function InsuranceAndWork(
  insuranceAndWorkProps: Pick<
    Contract,
    | 'insuranceAmount'
    | 'insuranceCompanyName'
    | 'insuranceCompletionDate'
    | 'insuranceDescription'
    | 'insuranceIssuedDate'
    | 'workScheduleBankEmail'
    | 'workScheduleBankName'
    | 'workScheduleEnd'
    | 'workScheduleStart'
  >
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
            <Badge size='lg' color='green' variant='light'>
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
            <section className='col-span-2'>
              <ContentSection
                title='Insurance Description'
                content={insuranceDescription}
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
            <Badge size='lg' color='green' variant='light'>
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
          </section>
        </section>
      </section>
    </section>
  );
}

export function ContractDetails({ contract }: ContractDetailsProps) {
  let {
    pbgAmount,
    pbgBankEmail,
    pbgBankName,
    pbgCompletionDate,
    pbgDescription,
    pbgIssuedDate,
    pbgNo,
    advancedPaymentGuarantees,
    amount,
    contractNo,
    contractorAddress,
    contractorEmail,
    contractorName,
    contractorPhone,
    intendedCompletionDate,
    isContractClosed,
    insuranceAmount,
    insuranceCompanyName,
    insuranceCompletionDate,
    insuranceDescription,
    insuranceIssuedDate,
    workScheduleBankEmail,
    workScheduleBankName,
    workScheduleEnd,
    workScheduleStart,
  } = contract;

  let pbg = {
    pbgAmount,
    pbgBankEmail,
    pbgBankName,
    pbgCompletionDate,
    pbgDescription,
    pbgIssuedDate,
    pbgNo,
  };

  let basic = {
    amount,
    contractNo,
    contractorAddress,
    contractorEmail,
    contractorName,
    contractorPhone,
    intendedCompletionDate,
    isContractClosed,
  };

  let insuranceAndWorkSchedule = {
    insuranceAmount,
    insuranceCompanyName,
    insuranceCompletionDate,
    insuranceDescription,
    insuranceIssuedDate,
    workScheduleBankEmail,
    workScheduleBankName,
    workScheduleEnd,
    workScheduleStart,
  };

  let settings = useUser().office.settings;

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
                        <Badge size='sm' color={status.color} variant='light'>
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
            <Anchor
              component={Link}
              prefetch='render'
              to='edit'
              preserveParams
              variant='link'
              className='text-center'
            >
              <Button
                variant='light'
                className='mt-4'
                leftIcon={<PlusIcon size={12} />}
              >
                <span>Edit Contract to add APG</span>
              </Button>
            </Anchor>
          </section>
        )}
      </section>
    </>
  );
}
