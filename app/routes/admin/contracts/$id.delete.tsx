import { Anchor } from '@mantine/core';

import { Link, Form } from '~/components/common/remix';
import { LoaderFunction, redirect, ActionFunction, useLoaderData } from 'remix';
import { authenticator } from '~/services/auth/index.server';
import { db } from '~/utils/db.server';
import { notificationSession } from '~/services/session.server';

export const action: ActionFunction = async ({ request }) => {
  const searchParams = new URL(request.url).searchParams.toString();

  const notifySession = await notificationSession.getSession(
    request.headers.get('Cookie')
  );

  const redirectTo = `/admin/contracts?${searchParams}`;

  if (request.method.toLowerCase() !== 'delete') return redirect(redirectTo);

  const form = await request.formData();

  const { id, officeId } = Object.fromEntries(form.entries()) as {
    id: string;
    officeId: string;
  };

  try {
    await db.contract.delete({
      where: {
        id_officeId: {
          id,
          officeId,
        },
      },
    });
    notifySession.flash('__notification__', {
      title: 'Successfully Deleted',
      type: 'success',
      message: 'Contract has been deleted',
    });
  } catch (error) {
    console.log('Deleting contract error: ', error);
    notifySession.flash('__notification__', {
      title: 'Error Deleting Contract',
      type: 'error',
      message: 'Contract could not be deleted',
    });
  } finally {
    return redirect(redirectTo, {
      headers: {
        'Clear-Site-Data': '"cache"',
        'Set-Cookie': await notificationSession.commitSession(notifySession),
      },
    });
  }
};

export const loader: LoaderFunction = async ({ params, request }) => {
  const id = params?.id;

  const searchParams = new URL(request.url).searchParams.toString();

  if (!id) return redirect(`/admin/contracts?${searchParams}`);

  const user = (await authenticator.isAuthenticated(request, {
    failureRedirect: '/auth/logout',
  })) as { officeId: string };

  return { id, officeId: user.officeId };
};

export default function DeleteContractConfirm() {
  const { id, officeId } = useLoaderData<{ id: string; officeId: string }>();

  return (
    <section>
      <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
        <h3
          className='text-lg leading-6 font-medium text-gray-900'
          id='modal-title'
        >
          Delete Contract
        </h3>
        <div className='mt-2'>
          <p className='text-sm text-gray-500'>
            Are you sure you want to delete this contract? All of your data will
            be permanently removed. This action cannot be undone.
          </p>
        </div>
      </div>
      <div className='px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse'>
        <Form method='delete' preserveParams>
          <input hidden name='officeId' value={officeId} />
          <input hidden name='id' value={id} />
          <button
            type='submit'
            className='w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm'
          >
            Delete Contract
          </button>
        </Form>

        <Anchor preserveParams to='/admin/contracts' component={Link}>
          <button
            data-autofocus
            type='button'
            className='mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm'
          >
            Cancel
          </button>
        </Anchor>
      </div>
    </section>
  );
}
