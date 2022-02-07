import { useUser } from '~/hooks';

import NepaliDate from 'nepali-date-converter';

import { format } from 'date-fns';
import XLSX from 'xlsx';

import startCase from 'lodash/startCase';

import { Form, LoaderFunction, json } from 'remix';
import { db } from '~/utils/db.server';
import { getUser, getUserFromRequest } from '~/services/user/index.server';
import { Contract } from '@prisma/client';
import { toNepaliNumberString } from '~/utils/form';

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

export let loader: LoaderFunction = async ({ request }) => {
  let { id } = await getUserFromRequest(request);

  let user = await getUser(id);

  let contracts = await db.contract.findMany({
    where: {
      officeId: user?.office.id,
    },

    select: {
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
      insuranceNo: true,
      insuranceCompanyName: true,
      insuranceAmount: true,
      insuranceIssuedDate: true,
      insuranceCompletionDate: true,
      workScheduleStart: true,
      workScheduleEnd: true,
      workFineAmount: true,
      workScheduleBankName: true,
      isContractClosed: true,
    },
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
};
