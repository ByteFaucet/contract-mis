// prisma
import { Office, User } from '@prisma/client';
import { db } from '~/server/db/index.server';
import { authenticator } from './auth';

function getUser(userId: string) {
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
      createdAt: true,
      updatedAt: true,
      isBlocked: true,
      isActive: true,
      role: true,
      officeId: true,
      office: {
        include: {
          settings: true,
        },
      },
    },
  });
}

async function getUserFromRequest(request: Request) {
  let url = new URL(request.url);

  let next;
  if (!url.pathname.includes('logout'))
    next = `next=${url.pathname}?${url.searchParams.toString()}`;

  let user = await authenticator.isAuthenticated(request, {
    failureRedirect: next ? `/auth/logout?${next}` : '/auth/logout',
  });

  return user as User & { office: Office };
}

export { getUser, getUserFromRequest };
