import { Contract } from '@prisma/client';
import { ActionFunction, LoaderFunction, redirect } from 'remix';
import { authenticator } from '~/services/auth/index.server';
import { notificationSession } from '~/services/session.server';
import { db } from '~/utils/db.server';

export const action: ActionFunction = async ({ request }) => {
  const form = await request.formData();
  const data = Object.fromEntries(form.entries()) as unknown as Contract;

  const user = (await authenticator.isAuthenticated(request, {
    failureRedirect: '/auth/logout',
  })) as { officeId: string; id: string };

  const notifySession = await notificationSession.getSession(
    request.headers.get('Cookie')
  );

  const { officeId, ...rest } = Object.fromEntries(
    Object.entries(data).map(([key, value]) => {
      if (key.includes('Amount') || key.includes('amount'))
        return [key, Number(value)];
      return [key, value];
    })
  ) as Contract;

  try {
    await db.contract.upsert({
      create: {
        ...rest,
        abgDescription: '',
        pbgDescription: '',
        bankName: '',
        bankAccountName: '',
        bankAccountNumber: '',
        bankBranch: '',
        bankEmail: '',
      },
      update: {
        ...rest,
      },
      where: {
        id_officeId: {
          id: data.id,
          officeId: user.officeId,
        },
      },
    });

    notifySession.flash('__notification__', {
      title: 'Contract Successfully updated',
      type: 'success',
      message: 'Contract updated',
    });
  } catch (error) {
    console.error('Unable to Create/Edit contract:', error);
    notifySession.flash('__notification__', {
      title: 'Contract update failed',
      type: 'error',
      message: 'Update Error',
    });
  }

  return redirect('/admin/contracts', {
    headers: {
      'Set-Cookie': await notificationSession.commitSession(notifySession),
    },
  });
};

export const loader: LoaderFunction = ({ request }) =>
  redirect('/admin/contracts');
