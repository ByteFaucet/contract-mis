import NepaliDate from 'nepali-date-converter';

import { format } from 'date-fns';
import XLSX from 'xlsx';

import startCase from 'lodash/startCase';

import { LoaderFunction } from "@remix-run/node";
import { findContractsForReport } from '~/server/services/index.server';
import { Contract } from '@prisma/client';
import { toNepaliNumberString } from '~/shared/utils/form';
import { requireUser } from '~/shared/utils/requireUser.server';
import { getAllFiscalYears } from '~/shared/utils/reports.server';
import { withFilter } from '~/server/services/contracts/utils';

const DEFAULT_SELECTIONS = {
  contractNo: true,
  intendedCompletionDate: true,
  amount: true,
  projectName: true,
  projectLocation: true,
  contractorName: true,
  contractorAddress: true,
  contractorPhone: true,
  contractorEmail: true,
  pbgNo: true,
  pbgAmount: true,
  pbgCompletionDate: true,
  pbgIssuedDate: true,
  pbgBankName: true,
  contractInsuranceNo: true,
  contractInsuranceCompanyName: true,
  contractInsuranceAmount: true,
  contractInsuranceIssuedDate: true,
  contractInsuranceCompletionDate: true,
  workScheduleStart: true,
  workScheduleEnd: true,
  workFineAmount: true,
  workScheduleBankName: true,
  isContractClosed: true,
};

function parseContractToExcel(
  contract: Partial<Contract>,
  index: number
): Record<string, any> {
  return Object.fromEntries(
    Object.entries(contract).map(([key, value]) => {
      let isAmount = key.toLowerCase().includes('amount');
      let isDate =
        key.toLowerCase().includes('date') ||
        key.toLowerCase().includes('workscheduleend') ||
        key.toLowerCase().includes('workschedulestart');

      if (key === 'isContractClosed') {
        return [startCase(key), value ? 'Contract Closed' : 'Contract Open'];
      }
      // better keys
      key = startCase(key);

      if (isAmount) {
        return [
          key,
          `Rs. ${toNepaliNumberString(
            new Intl.NumberFormat('hi').format(value as number)
          )}`,
        ];
      }

      if (isDate) {
        return [
          key,
          new NepaliDate(new Date(value as Date)).format(
            'ddd DD, MMMM YYYY',
            'np'
          ),
        ];
      }

      return [key, value];
    })
  );
}

function parseSelections(selections?: string) {
  if (!selections) return DEFAULT_SELECTIONS;

  // clean up
  let selectedFilters = selections.split('::');

  let parsedSelections = selectedFilters
    .filter((select) => {
      return Object.keys(DEFAULT_SELECTIONS).includes(select);
    })
    .map((select) => [select, true]);

  return parsedSelections.length === 0
    ? DEFAULT_SELECTIONS
    : Object.fromEntries(parsedSelections);
}

function parseFiscal(fiscal?: string) {
  if (!fiscal) return {};

  let fiscalYears = getAllFiscalYears();
  let validFiscalYears = Object.keys(fiscalYears);

  let selectedFiscalYears = fiscal.split('::');

  let parsedFiscals = selectedFiscalYears
    .filter((select) => {
      return validFiscalYears.includes(select);
    })
    .map((select) => {
      let [start, end] = fiscalYears[select];

      return {
        // (todo): Later on add the fiscal year field
        pbgIssuedDate: {
          gte: new Date(start),
          lte: new Date(end),
        },
      };
    });

  return parsedFiscals.length === 0 ? {} : { OR: parsedFiscals };
}

export let loader: LoaderFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let url = new URL(request.url);
    let { total, page, ...filterProps } = Object.fromEntries(
      new URL(request.url).searchParams
    ) as Exclude<TSearchParamsProps, 'total' | 'page'>;

    let contracts = await findContractsForReport(user.office.id, {
      where: {
        ...parseFiscal(url.searchParams.get('fiscalYears') ?? undefined),
        ...(await withFilter(user.office.id, {
          ...filterProps,
        })),
      },
      select: parseSelections(url.searchParams.get('selections') ?? undefined),
    });

    let book = XLSX.utils.book_new();
    let sheet = XLSX.utils.json_to_sheet(contracts.map(parseContractToExcel));
    sheet['!cols'] = Array.from({
      length: Object.keys(contracts?.[0] ?? []).length,
    }).map(() => ({
      wch: 24,
    }));

    XLSX.utils.book_append_sheet(book, sheet, `Contract Reports`);

    if (!book?.Props) book.Props = {};

    book.Props = {
      Title: `${format(new Date(), 'yyyy/MM/dd-hh:mm:ss')} Contract Reports`,
    };

    let buffer: Buffer = XLSX.write(book, {
      type: 'buffer',
    });

    return new Response(buffer, {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Length': `${buffer.length}`,
        'Content-Disposition': `attachment; filename="${format(
          new Date(),
          'yyyy/MM/dd-hh:mm:ss'
        )} Contract Reports.xlsx"`,
      },
    });
  });
};
