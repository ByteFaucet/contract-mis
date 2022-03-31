import { Prisma } from '@prisma/client';
import { db } from '../db/index.server';

async function withServerEvent() {
  let { id } = await db.serverEvents.create({
    data: {},
  });

  async function serverEventsUpdater(data: Prisma.ServerEventsUpdateInput) {
    return await db.serverEvents.update({
      where: {
        id,
      },
      data,
    });
  }

  return {
    setOfficeEvents: async (total: number) => {
      serverEventsUpdater({
        totalOfficeEvents: total,
      });
    },
    setContractEvents: async (total: number) => {
      serverEventsUpdater({
        totalContractEvents: total,
      });
    },
    setSuccessEvents: async (total: number) => {
      serverEventsUpdater({
        totalSuccessEvents: total,
      });
    },
    setFailedEvents: async (total: number) => {
      serverEventsUpdater({
        totalFailedEvents: total,
      });
    },
    setPendingEvents: async (total: number) => {
      serverEventsUpdater({
        totalPendingEvents: total,
      });
    },
    setSMSEvents: async (total: number) => {
      serverEventsUpdater({
        totalSMSEvents: total,
      });
    },
    setEmailEvents: async (total: number) => {
      serverEventsUpdater({
        totalEmailEvents: total,
      });
    },

    fetch: async () => {
      return await db.serverEvents.findUnique({
        where: { id },
      });
    },

    clean: async () => {
      return await db.serverEvents.delete({
        where: { id },
      });
    },
  };
}

async function withTransportEvent(invoiceId?: string) {}

export { withServerEvent };
