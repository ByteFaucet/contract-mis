import { useNotifications } from '@mantine/notifications';
import {
  TelescopeIcon,
  ArrowLeftIcon,
  DuplicateIcon,
  EyeIcon,
} from '@primer/octicons-react';
import { CatchBoundaryComponent } from '@remix-run/react/routeModules';
import clsx from 'clsx';
import NepaliDate from 'nepali-date-converter';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  json,
  LoaderFunction,
  useCatch,
  useLoaderData,
  useLocation,
  useNavigate,
  useSearchParams,
  useSubmit,
} from 'remix';
import { notFound } from 'remix-utils';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import { Link } from '~/client/components/common/remix';
import { generateEtag, notModified } from '~/client/shared/utils/etag.server';
import { requireUser } from '~/client/shared/utils/requireUser.server';
import { getInvoiceForId } from '~/server/services/invoice';
import { useTable } from 'react-table';
import { Button, Modal, Text } from '@mantine/core';

export let handle = {
  title: 'चलानी नम्बेर details',
  showBack: true,
};

type Invoice = NonNullable<Awaited<ReturnType<typeof getInvoiceForId>>>;

type LoaderData = {
  invoice: Invoice;
};

type TableCell = {
  row: {
    original: Invoice['events'][number];
  };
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

function EventsRow({ row }: any) {
  return (
    <tr {...row.getRowProps()} className={clsx('px-6 py-4 text-sm ')}>
      {row.cells.map((cell: any) => {
        return (
          <td {...cell.getCellProps()} className='px-3 py-4 w-48'>
            <section className='line-clamp-2 w-full'>
              {cell.render('Cell')}
            </section>
          </td>
        );
      })}
    </tr>
  );
}

function EmailTemplateViewer({ html }: { html: string }) {
  let iframeRef = useRef<HTMLIFrameElement | null>(null);
  let [isViewerSeen, setViewerSeen] = useState(false);
  let location = useLocation();

  let printTemplate = () => {
    if (!iframeRef.current) return;
    iframeRef.current.contentWindow?.print();
  };

  return (
    <>
      <Button color='indigo' onClick={() => setViewerSeen(true)}>
        View Template
      </Button>

      <Modal
        size='xl'
        centered={false}
        opened={isViewerSeen}
        className='min-h-screen'
        onClose={() => setViewerSeen(false)}
      >
        <section className='grid justify-end w-full'>
          <Button
            leftIcon={<DuplicateIcon size={14} />}
            className='mb-4'
            color='indigo'
            onClick={printTemplate}
          >
            Print Template
          </Button>
        </section>
        <iframe
          ref={iframeRef}
          key={location.key}
          srcDoc={html}
          className='min-h-screen w-full'
        ></iframe>
      </Modal>
    </>
  );
}

function SMSTemplateViewer({ sms }: { sms: string }) {
  let [isViewerSeen, setViewerSeen] = useState(false);

  return (
    <>
      <Button color='indigo' onClick={() => setViewerSeen(true)}>
        View Template
      </Button>

      <Modal
        size='sm'
        centered={false}
        opened={isViewerSeen}
        className='min-h-screen'
        onClose={() => setViewerSeen(false)}
      >
        <section className='text-gray-800 font-semibold'>
          {sms.split('\n').map((content, idex) => (
            <p key={`${idex}-#${idex}`}>{content}</p>
          ))}
        </section>
      </Modal>
    </>
  );
}

export default function InvoiceDetails() {
  const { invoice } = useLoaderData<LoaderData>();

  const [searchParams] = useSearchParams({
    total: '10',
    page: '1',
  });

  const { total, page, search } = Object.fromEntries(searchParams) as {
    total: string;
    page: string;
    search?: string;
  };

  const columns = useMemo(() => {
    let cols = [
      {
        Header: 'Created At',
        id: 'createdAt',
        Cell: ({ row }: TableCell) => {
          const { original } = row;
          return (
            <p className='text-lg font-noto'>
              {new NepaliDate(new Date(original.createdAt)).format(
                'ddd DD, MMMM YYYY',
                'np'
              )}
            </p>
          );
        },
      },
      {
        Header: 'Delivery Method',
        accessor: 'templateType',
      },
      {
        Header: 'Type',
        accessor: 'type',
      },
      {
        Header: 'Status',
        accessor: 'status',
      },
      {
        Headers: 'Template',
        id: 'actions',
        Cell: ({ row }: TableCell) => {
          let { original } = row;

          switch (original.templateType) {
            case 'EMAIL':
              return <EmailTemplateViewer html={original.sentTemplate} />;
            case 'SMS':
              return <SMSTemplateViewer sms={original.sentTemplate} />;
          }
        },
      },
    ];

    return cols;
  }, [search]);

  let events = invoice.events;

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: events });

  return (
    <>
      <section></section>
      <section>
        <h2 className='text-lg text-center font-bold my-2'>Events</h2>
        <section>
          <section className='grid gap-y-4 mt-8 min-w-full'>
            <table
              {...getTableProps()}
              className='w-full  divide-y divide-gray-200 border rounded border-gray-200 shadow '
            >
              <thead className='bg-gray-100 '>
                {headerGroups.map((headerGroup) => (
                  <tr {...headerGroup.getHeaderGroupProps()}>
                    {headerGroup.headers.map((column) => (
                      <th
                        {...column.getHeaderProps()}
                        className='px-4 py-4 text-left font-noto font-bold text-gray-800 capitalize m-0'
                      >
                        {column.render('Header')}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody
                {...getTableBodyProps()}
                className=' divide-y divide-gray-800'
              >
                {events.length ? (
                  rows.map((row, i) => {
                    prepareRow(row);
                    return <EventsRow key={row.original.id} row={row} />;
                  })
                ) : (
                  <tr className='w-full text-center h-48'>
                    <td colSpan={columns.length}>
                      <Text size='md'>No entry yet!</Text>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </section>
      </section>
    </>
  );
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
