import NepaliDate from 'nepali-date-converter';
import { db } from '~/server/db/index.server';
import { refNoMutex } from './mutex';

interface CreateRefNoProps {
  contractId: string;
  officeId: string;
}

function getCurrentFiscalYear() {
  let baseNepaliDate = new NepaliDate(new Date());
  let [thisYear, nextYear] = [
    baseNepaliDate.getYear(),
    baseNepaliDate.getYear() + 1,
  ];

  return {
    start: new NepaliDate(`${thisYear} 04 01`).toJsDate(),
    end: new NepaliDate(`${nextYear} 03 31`).toJsDate(),
  };
}

/**
 *
 * Mutex is absolutely necessary because this function is called during automtically sending emails
 * All emails are sent in async fashion so we need to protect the generation of trackableId (cha na no.) using mutex
 *
 */

async function createRefNo(props: CreateRefNoProps) {
  let release = await refNoMutex.acquire();
  try {
    let { start, end } = getCurrentFiscalYear();
    let latestTrackableId = await db.referenceNumber.findFirst({
      where: {
        officeId: props.officeId,
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      select: {
        trackableId: true,
      },
    });

    return db.referenceNumber.create({
      data: {
        trackableId: latestTrackableId ? latestTrackableId.trackableId + 1 : 1,
        contractId: props.contractId,
        officeId: props.officeId,
      },
    });
  } finally {
    release();
  }
}

export { createRefNo };
