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

  const { officeId, type, ...rest } = Object.fromEntries(
    Object.entries(data).map(([key, value]) => {
      if (key.includes('Amount') || key.includes('amount'))
        return [key, Number(value)];

      if (key.includes('Date') || key.includes('date'))
        return [key, new Date(value as string | Date)];

      return [key, value];
    })
  ) as Contract & {
    type: 'create' | 'edit';
  };

  console.log({ rest });

  try {
    switch (type) {
      case 'create':
        await db.contract.create({
          data: {
            ...rest,
            bankName: '',
            bankAccountName: '',
            bankAccountNumber: '',
            bankBranch: '',
            officeId: user.officeId,
            bankEmail: '',
          },
        });

        notifySession.flash('__notification__', {
          title: 'Contract Successfully created',
          type: 'success',
          message: 'Contract created',
        });
        break;
      case 'edit':
        await db.contract.update({
          where: {
            id_officeId: {
              id: data.id,
              officeId: user.officeId,
            },
          },
          data: {
            ...rest,
            bankName: '',
            bankAccountName: '',
            bankAccountNumber: '',
            bankBranch: '',
            officeId: user.officeId,
            bankEmail: '',
          },
        });

        notifySession.flash('__notification__', {
          title: 'Contract Successfully updated',
          type: 'success',
          message: 'Contract updated',
        });
        break;
      default:
        console.log(`Unknown type: ${type}`);
        notifySession.flash('__notification__', {
          title: `Contract creating/updating failed`,
          type: 'error',
          message: `Error while creating/updating contract`,
        });
    }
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
