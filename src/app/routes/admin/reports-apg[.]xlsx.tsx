import NepaliDate from 'nepali-date-converter';

import { format } from 'date-fns';
import XLSX from 'xlsx';

import startCase from 'lodash/startCase';

import { LoaderFunction } from "@remix-run/node";
import { db } from '~/server/db/index.server';
import { requireUser } from '~/shared/utils/requireUser.server';

function parseAPGToExcel(apgWithContract: any): Record<string, any> {
  let parsedApg = { ...apgWithContract.contract, ...apgWithContract };
  delete parsedApg['contract'];

  return Object.fromEntries(
    Object.entries(parsedApg).map(([key, value]) => {
      let isDate = key.toLowerCase().includes('date');

      key = startCase(key);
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
  return requireUser(request, async ({ user }) => {
    let apgWithContract = await db.advancedPaymentGuarantee.findMany({
      where: {
        officeId: user?.office.id,
      },
      select: {
        no: true,
        amount: true,
        issuedDate: true,
        completionDate: true,
        bankEmail: true,
        bankName: true,
        contract: {
          select: {
            contractNo: true,
            contractorName: true,
          },
        },
      },
    });

    let book = XLSX.utils.book_new();
    let sheet = XLSX.utils.json_to_sheet(apgWithContract.map(parseAPGToExcel));
    sheet['!cols'] = Array.from({
      length: Object.keys(apgWithContract?.[0] ?? []).length,
    }).map(() => ({
      wch: 24,
    }));

    XLSX.utils.book_append_sheet(book, sheet, `APG Reports`);

    if (!book?.Props) book.Props = {};

    book.Props = {
      Title: `${format(new Date(), 'yyyy/MM/dd-hh:mm:ss')} APG Reports`,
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
        )} APG Reports.xlsx"`,
      },
    });
  });
};
