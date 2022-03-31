import { useNotifications } from '@mantine/notifications';
import { TelescopeIcon, ArrowLeftIcon } from '@primer/octicons-react';
import { CatchBoundaryComponent } from '@remix-run/react/routeModules';
import { useEffect } from 'react';
import {
  json,
  LoaderFunction,
  useCatch,
  useLoaderData,
  useNavigate,
} from 'remix';
import { notFound } from 'remix-utils';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { Link } from '~/client/components/common/remix';
import { generateEtag, notModified } from '~/client/shared/utils/etag.server';
import { requireUser } from '~/client/shared/utils/requireUser.server';
import { getInvoiceForId } from '~/server/services/invoice';

export let handle = {
  title: 'चलानी नम्बेर details',
  showBack: true,
};
export const loader: LoaderFunction = async ({ request, params }) => {
  return requireUser(request, async ({ user }) => {
    let invoice = await getInvoiceForId(params.id as string, user.office.id);
    if (!invoice) throw notFound({ id: params.id });

    let etag = generateEtag(JSON.stringify({ invoice }));
    let notModifiedResponse = notModified(request, etag);

    return (
      notModifiedResponse ??
      json(
        { invoice },
        {
          headers: {
            ETag: etag,
            Vary: 'cookie',
          },
        }
      )
    );
  });
};

export default function InvoiceDetails() {
  let loaderData = useLoaderData();

  return <pre>{JSON.stringify(loaderData, null, 2)}</pre>;
}

// catch-boundary
export const CatchBoundary: CatchBoundaryComponent = () => {
  const caught = useCatch();
  const navigate = useNavigate();
  const notifications = useNotifications();

  useEffect(() => {
    if (caught.status === 404) {
      const {
        data: { id },
      } = caught;
      notifications.showNotification({
        id: 'invoice-not-found',
        color: 'red',
        title: 'Invoice Not Found',
        message: `Invoice with id ${id} not found`,
      });
    }
  }, [caught.status]);

  switch (caught.status) {
    case 404:
      return (
        <section className='w-full grid place-content-center h-64 bg-gray-50 rounded border'>
          <section className='text-center text-gray-500'>
            <TelescopeIcon size={32} />
          </section>
          <p className='font-bold text-gray-500'>
            Invoice with id {caught.data?.id} not found
          </p>

          <section className='grid place-content-center my-4 w-full'>
            <Link
              to='/admin/contracts'
              className='flex items-center text-blue-600 mr-2 flex-shrink-0 mb-2'
              preserveParams
            >
              <ArrowLeftIcon />
              <span className='ml-2 text-sm flex-shrink-0'>Go back</span>
            </Link>
          </section>
        </section>
      );
    default:
      return (
        <section className='w-full grid place-content-center h-64 bg-gray-50 rounded border'>
          <section className='text-center text-gray-500'>
            <TelescopeIcon size={32} />
          </section>
          <p className='font-bold text-gray-500'>
            Error retriving invoice. Please try again
          </p>

          <section className='grid place-content-center my-4 w-full'>
            <Link
              to='/admin/contracts'
              className='flex items-center text-blue-600 mr-2 flex-shrink-0 mb-2'
              preserveParams
            >
              <ArrowLeftIcon />
              <span className='ml-2 text-sm flex-shrink-0'>Go back</span>
            </Link>
          </section>
        </section>
      );
  }
};

export let ErrorBoundary = DefaultErrorBoundary;
