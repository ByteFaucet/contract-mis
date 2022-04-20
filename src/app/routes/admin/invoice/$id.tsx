import { useNotifications } from '@mantine/notifications';
import {
  TelescopeIcon,
  ArrowLeftIcon,
  DuplicateIcon,
  EyeIcon,
  FileSymlinkFileIcon,
} from '@primer/octicons-react';
import { CatchBoundaryComponent } from '@remix-run/react/routeModules';
import clsx from 'clsx';
import NepaliDate from 'nepali-date-converter';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionFunction,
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
import {
  getInvoiceForId,
  handleRetryFailedEvent,
} from '~/server/services/index.server';
import { useTable } from 'react-table';
import { Anchor, Button, Modal, ScrollArea, Text } from '@mantine/core';
import { getCurrentFiscalYear } from '~/client/shared/utils/date';
import { ConfirmRetryEvent } from '~/client/components/pages/retry/confirmRetry';
import invariant from 'tiny-invariant';

export let handle = {
  title: 'चलानी नम्बर details',
  showBack: true,
};

type Invoice = NonNullable<Awaited<ReturnType<typeof getInvoiceForId>>>;

type LoaderData = {
  invoice: Invoice;
  humanizedFiscalYear: string;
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
        {
          invoice,
          humanizedFiscalYear: getCurrentFiscalYear(invoice.fiscalYear)
            .fiscalYear,
        } as LoaderData,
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

export const action: ActionFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let form = await request.formData();
    let action = form.get('_action') as Extract<TActions, 'retryFailedEvent'>;

    invariant(
      ['retryFailedEvent'].includes(action),
      `Invalid Dispatch for action: ${action}`
    );

    switch (action) {
      case 'retryFailedEvent':
        let toggleProjectClosing = Object.fromEntries(
          form.entries()
        ) as unknown as {
          id: string;
          officeId: string;
        };
        return await handleRetryFailedEvent(request, toggleProjectClosing);
    }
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
  const { invoice, humanizedFiscalYear } = useLoaderData<LoaderData>();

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
        Header: 'Flow',
        accessor: 'flow',
      },
      {
        Header: 'Type',
        accessor: 'type',
      },
      {
        Header: 'Receivers',
        id: 'receivers',
        Cell: ({ row }: TableCell) => {
          return (
            <ScrollArea style={{ height: 98 }} offsetScrollbars type='always'>
              <>
                {row.original.to
                  .toString()
                  .split(';')
                  .map((line, index) => {
                    return <p key={`${index}-${line}`}>{line}</p>;
                  })}
              </>
            </ScrollArea>
          );
        },
      },
      {
        Header: 'Status',
        id: 'status',
        Cell: ({ row }: TableCell) => {
          let { original } = row;

          return (
            <section className='grid gap-2'>
              <p
                className={clsx(
                  'py-2 px-4 rounded text-sm uppercase font-semibold text-center',
                  {
                    'bg-green-200 text-green-700':
                      original.status === 'DELIVERED',
                    'bg-red-200 text-red-700': original.status === 'FAILED',
                    'bg-gray-200 text-gray-700': original.status === 'PENDING',
                  }
                )}
              >
                {original.status}
              </p>
              <ConfirmRetryEvent
                isRetryable={original.status === 'FAILED'}
                invoiceId={original.invoiceId}
                id={original.id}
              />
            </section>
          );
        },
      },
      {
        Headers: 'Template',
        id: 'templates',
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
  }, [invoice]);

  let events = invoice.events;

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: events });

  return (
    <>
      <section className='flex justify-between mb-4'>
        <section className='text-lg font-noto grid gap-2'>
          <p>चलानी नम्बर: {invoice.trackableId}</p>
          <p>Fiscal Year: {humanizedFiscalYear}</p>
          <p>
            Created At:{' '}
            <span>
              {new NepaliDate(new Date(invoice.createdAt)).format(
                'ddd DD, MMMM YYYY',
                'np'
              )}
            </span>
          </p>
        </section>
        <section>
          <section className='font-noto grid gap-2'>
            <Anchor
              component={Link}
              to={`/admin/contracts/${invoice.contract.id}`}
              weight={'bold'}
              prefetch='intent'
            >
              <section className='text-lg text-ellipsis hover:underline underline-offset-2'>
                <p className='font-noto'>{invoice.contract.contractNo}</p>
                <p className='text-xs text-gray-600 italic'>
                  Click to view contract
                </p>
              </section>
            </Anchor>
            <p>
              Last Updated:{' '}
              <span>
                {new NepaliDate(new Date(invoice.contract.updatedAt)).format(
                  'ddd DD, MMMM YYYY',
                  'np'
                )}
              </span>
            </p>
          </section>
        </section>
      </section>
      <section>
        <h2 className='text-lg pb-2 border-b-2 border-gray-700 font-bold my-2'>
          Events
        </h2>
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
