import type { AssociatedPaymentsType } from '@prisma/client';
import { db } from '~/server/db/index.server';

const PaymentService = {
  async create(
    args: { amount: number; apgId: string; officeId: string },
    type: AssociatedPaymentsType = 'ADVANCED_PAYMENT_GUARANTEE'
  ) {
    return await db.associatedPayments.create({
      data: {
        amount: args.amount,
        type,
        apg: {
          connect: {
            id: args.apgId,
          },
        },
        office: {
          connect: {
            id: args.officeId,
          },
        },
      },
    });
  },

  async update(args: {
    id: string;
    amount: number;
    apgId: string;
    officeId: string;
  }) {
    return await db.associatedPayments.update({
      where: {
        id_officeId: {
          id: args.id,
          officeId: args.officeId,
        },
      },
      data: {
        amount: args.amount,
      },
    });
  },

  async delete(args: { id: string; apgId: string; officeId: string }) {
    return await db.associatedPayments.delete({
      where: {
        id_officeId: {
          id: args.id,
          officeId: args.officeId,
        },
      },
    });
  },
};

export { PaymentService };
