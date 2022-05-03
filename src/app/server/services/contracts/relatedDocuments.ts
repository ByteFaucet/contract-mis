import type { RelatedDocumentType } from '@prisma/client';
import { db } from '~/server/db/index.server';

const RelatedDocumentService = {
  async create(args: {
    officeId: string;
    apgId?: string;
    contractId?: string;
    name: string;
    url: string;
    type: RelatedDocumentType;
  }) {
    return await db.relatedDocument.create({
      data: {
        name: args.name,
        url: args.url,
        type: args.type,
        office: {
          connect: {
            id: args.officeId,
          },
        },
        ...(args.apgId
          ? {
              apg: {
                connect: {
                  id: args.apgId,
                },
              },
            }
          : {}),
        ...(args.contractId
          ? {
              contract: {
                connect: {
                  id: args.contractId,
                },
              },
            }
          : {}),
      },
    });
  },

  async delete(args: { id: string; officeId: string }) {
    return await db.relatedDocument.delete({
      where: {
        id_officeId: {
          id: args.id,
          officeId: args.officeId,
        },
      },
    });
  },
};

export { RelatedDocumentService };
