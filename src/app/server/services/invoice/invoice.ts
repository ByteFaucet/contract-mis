import { Prisma } from '@prisma/client';
import { getCurrentFiscalYear } from '~/client/shared/utils/date';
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

/**
 *
 * Mutex is absolutely necessary because this function is called during automtically sending emails
 * All emails are sent in async fashion so we need to protect the generation of trackableId (cha na no.) using mutex
 *
 */

async function createInvoice(props: CreateInvoiceProps) {
  if (process.env.MOCK === 'enabled')
    return {
      id: '<mocked-id>',
      trackableId: 1,
    };

  let release = await createInvoiceMutex.acquire();
  try {
    let { start, end, fiscalYear } = getCurrentFiscalYear();
    let latestTrackableId = await db.invoice.findFirst({
      where: {
        officeId: props.officeId,
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      orderBy: {
        trackableId: 'desc',
      },
      select: {
        trackableId: true,
      },
    });

    let newTrackableId = latestTrackableId
      ? latestTrackableId.trackableId + 1
      : 1;

    // (note): Just because to fix the mistake when we were using the production system
    // for testing
    // we generated 25,26,27 cha.no. for lalitpur office for 78/79 fiscal year
    // we can skip them for this particular fiscal year
    // (remove): this should be removed after it lalitpur's 28th cha.no is issued.
    if (
      props.officeId === 'cl0huxmy00531o2zvcn196rjg' &&
      fiscalYear === '78/79' &&
      latestTrackableId?.trackableId === 24
    ) {
      newTrackableId = 28; // just skipping 25,26,27
    }

    return await db.invoice.create({
      select: {
        id: true,
        trackableId: true,
      },
      data: {
        trackableId: newTrackableId,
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
            trackableId: {
              equals:
                String(parseInt(props.search)) !== 'NaN'
                  ? parseInt(props.search)
                  : 0,
            },
          },
          // (note): Breaks react-table
          // {
          //   contract: {
          //     contractNo: {
          //       mode: 'insensitive',
          //       contains: props.search,
          //     },
          //   },
          // },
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
          contract: {
            select: {
              id: true,
              contractNo: true,
            },
          },
          createdAt: true,
          events: {
            select: {
              flow: true,
            },
          },
        },
      })
    ).map((invoice) => {
      let { events, fiscalYear: invoiceFiscalYear, ...rest } = invoice;
      let { fiscalYear } = getCurrentFiscalYear(invoiceFiscalYear);
      return {
        ...rest,
        fiscalYear,
        flow: invoice.events?.[0].flow ?? 'Unknown',
      };
    });
  } catch (error) {
    console.log('[Error Fetching Invoice Numbers]', error);
  }
}

async function getInvoiceForId(id: string, officeId: string) {
  return await db.invoice.findFirst({
    where: {
      id,
      officeId,
    },
    include: {
      contract: true,
      events: {
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
  });
}

export { createInvoice, findManyInvoice, countInvoice, getInvoiceForId };
