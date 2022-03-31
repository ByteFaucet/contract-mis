import { Prisma } from '@prisma/client';
import NepaliDate from 'nepali-date-converter';
import { db } from '~/server/db/index.server';
import { withPagination } from '../contracts/utils';
import { createInvoiceMutex } from './mutex';

interface CreateInvoiceProps {
  contractId: string;
  officeId: string;
}

interface FindInvoiceProps {
  total: number;
  page: number;
  search: string;
}

function getCurrentFiscalYear(date = new Date()) {
  let baseNepaliDate = new NepaliDate(date);
  let [thisYear, nextYear] = [
    baseNepaliDate.getYear(),
    baseNepaliDate.getYear() + 1,
  ];

  return {
    start: new NepaliDate(`${thisYear} 04 01`).toJsDate(),
    end: new NepaliDate(`${nextYear} 03 31`).toJsDate(),
    fiscalYear: `${thisYear % 100}/${nextYear % 100}`,
  };
}

/**
 *
 * Mutex is absolutely necessary because this function is called during automtically sending emails
 * All emails are sent in async fashion so we need to protect the generation of trackableId (cha na no.) using mutex
 *
 */

async function createInvoice(props: CreateInvoiceProps) {
  let release = await createInvoiceMutex.acquire();
  try {
    let { start, end } = getCurrentFiscalYear();
    let latestTrackableId = await db.invoice.findFirst({
      where: {
        officeId: props.officeId,
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        trackableId: true,
      },
    });

    return await db.invoice.create({
      select: {
        id: true,
        trackableId: true,
      },
      data: {
        trackableId: latestTrackableId ? latestTrackableId.trackableId + 1 : 1,
        contract: {
          connect: {
            id: props.contractId,
          },
        },
        office: {
          connect: {
            id: props.officeId,
          },
        },
      },
    });
  } finally {
    release();
  }
}

async function withFilter(officeId: string, props?: Partial<FindInvoiceProps>) {
  let searchParty: Prisma.InvoiceWhereInput = props?.search
    ? {
        OR: [
          {
            trackableId: { equals: props.search ? parseInt(props.search) : 0 },
          },
        ],
      }
    : {};

  return {
    ...searchParty,
  };
}

async function countInvoice(
  officeId: string,
  props?: Partial<FindInvoiceProps>
) {
  try {
    return await db.invoice.count({
      where: {
        officeId,
        ...(await withFilter(officeId, props)),
      },
    });
  } catch (error) {
    return 0;
  }
}

async function findManyInvoice(
  officeId: string,
  props: Partial<FindInvoiceProps>
) {
  try {
    return (
      await db.invoice.findMany({
        ...withPagination({ total: props?.total, page: props?.page }),
        where: {
          officeId,
          ...(await withFilter(officeId, props)),
        },
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          fiscalYear: true,
          trackableId: true,
        },
      })
    ).map((invoice) => {
      let { fiscalYear } = getCurrentFiscalYear(invoice.fiscalYear);
      return {
        ...invoice,
        fiscalYear,
      };
    });
  } catch (error) {
    console.log('[Error Fetching Invoice Numbers]', error);
  }
}

export { createInvoice, findManyInvoice, countInvoice };
