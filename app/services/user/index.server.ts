// prisma
import { db } from '~/utils/db.server';

export function getUser(userId: string) {
  return db.user.findFirst({
    where: {
      id: userId,
    },
    select: {
      id: true,
      email: true,
      lastLoginDate: true,
      isFirstPasswordSet: true,
      name: true,
      phoneNumber: true,
      office: true,
      updatedAt: true,
    },
  });
}
