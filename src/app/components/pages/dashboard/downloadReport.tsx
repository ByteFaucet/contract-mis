import { Button, Modal, MultiSelect } from '@mantine/core';
import { DownloadIcon, GitPullRequestDraftIcon } from '@primer/octicons-react';
import { useCallback, useEffect, useState } from 'react';
import { Form, Link, useFetcher, useLocation, useSearchParams } from 'remix';
import startCase from 'lodash/startCase';
import { useDidUpdate } from '@mantine/hooks';
import { toNepaliNumberString } from '~/shared/utils/form';

function getGroupInformation(column: string): string {
  if (
    [
      'contractNo',
      'intendedCompletionDate',
      'amount',
      'projectName',
      'projectLocation',
      'contractorName',
      'contractorAddress',
      'contractorPhone',
      'contractorEmail',
    ].includes(column)
  ) {
    return 'Contract Information';
  }

  if (
    [
      'pbgNo',
      'pbgAmount',
      'pbgCompletionDate',
      'pbgIssuedDate',
      'pbgBankName',
    ].includes(column)
  ) {
    return 'PBG Information';
  }

  if (
    [
      'contractInsuranceNo',
      'contractInsuranceCompanyName',
      'contractInsuranceAmount',
      'contractInsuranceIssuedDate',
      'contractInsuranceCompletionDate',
    ].includes(column)
  ) {
    return 'Insurance Information';
  }
  if (
    [
      'workScheduleStart',
      'workScheduleEnd',
      'workFineAmount',
      'workScheduleBankName',
    ].includes(column)
  ) {
    return 'Work Schedule Information';
  }

  return 'Misc Information';
}

const CONTRACT_CONTENTS = [
  'contractNo',
  'intendedCompletionDate',
  'amount',
  'projectName',
  'projectLocation',
  'contractorName',
  'contractorAddress',
  'contractorPhone',
  'contractorEmail',
  'pbgNo',
  'pbgAmount',
  'pbgCompletionDate',
  'pbgIssuedDate',
  'pbgBankName',
  'insuranceNo',
  'insuranceCompanyName',
  'insuranceAmount',
  'insuranceIssuedDate',
  'contractInsuranceCompletionDate',
  'workScheduleStart',
  'workScheduleEnd',
  'workFineAmount',
  'workScheduleBankName',
  'isContractClosed',
].map((column: string) => {
  return {
    group: getGroupInformation(column),
    label: startCase(column),
    value: column,
  };
});

type DownloadReportsButtonProps = { fiscalYears: string[] };

export function DownloadReportsButton(props: DownloadReportsButtonProps) {
  let [isModalOpen, setModalOpen] = useState(false);
  let [selections, setSelections] = useState<string[]>([]);
  let [fiscalYear, setFiscalYear] = useState<string[]>([]);
  let location = useLocation();

  let [isDownloadStart, setIsDownloadStart] = useState(false);

  useEffect(() => {
    if (!isModalOpen) {
      setSelections([]);
      setFiscalYear([]);
      setIsDownloadStart(false);
    }
  }, [isModalOpen]);

  useEffect(() => {
    setModalOpen(false);
  }, [location.key]);

  let params = new URLSearchParams({
    selections: selections.join('::'),
    fiscalYears: fiscalYear.join('::'),
  });

  return (
    <>
      <Button
        onClick={() => setModalOpen(true)}
        leftIcon={<DownloadIcon />}
        className='my-2 mr-2'
        variant='filled'
        color='indigo'
      >
        Download Contract Report
      </Button>
      <Modal
        title='Select Content for the modal'
        opened={isModalOpen}
        closeOnClickOutside={false}
        onClose={() => setModalOpen(false)}
      >
        <section className='flex flex-col'>
          <a
            href={`/admin/reports.xlsx?${params}`}
            download
            onClick={() => {
              setIsDownloadStart(true);

              setTimeout(() => {
                setModalOpen(false);
              }, 1250);
            }}
          >
            <Button
              fullWidth
              loading={isDownloadStart}
              leftIcon={<DownloadIcon />}
              className='my-2'
              variant='filled'
              color='indigo'
            >
              Download Report{' '}
              {selections.length === 0 ? '(All Columns)' : '(Selected Columns)'}
            </Button>
          </a>
        </section>
        <MultiSelect
          disabled={isDownloadStart}
          data={CONTRACT_CONTENTS}
          onChange={(values) => {
            setSelections(values);
          }}
          variant={selections.length === 0 ? 'filled' : 'default'}
          value={selections}
          label='Content Included in the report'
          placeholder='Please select content to included in the report.'
          description='Select content to be included in the report. By default all fields are generated with the report'
        />
        <MultiSelect
          className='mt-4'
          disabled={isDownloadStart}
          data={props.fiscalYears.map((fiscalYear) => {
            return {
              label: fiscalYear,
              value: fiscalYear,
            };
          })}
          onChange={(values) => {
            setFiscalYear(values);
          }}
          variant={fiscalYear.length === 0 ? 'filled' : 'default'}
          value={fiscalYear}
          label='Report for Fiscal Year/(s)'
          placeholder='Please select fiscal year to filter the report.'
          description='Select content to be included in the report. By default all fiscal year data are generated with the report'
        />
        <Button
          data-autofocus
          onClick={() => setModalOpen(false)}
          fullWidth
          className='my-4'
          variant='outline'
          color='indigo'
        >
          Cancel
        </Button>
      </Modal>
    </>
  );
}
