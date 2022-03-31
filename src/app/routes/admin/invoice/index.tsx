// react
// design-system
import {
  Anchor,
  Button,
  Pagination,
  Select,
  Text,
  TextInput,
} from '@mantine/core';
import { LinkExternalIcon, SearchIcon } from '@primer/octicons-react';
import { BusinessFlow } from '@prisma/client';
import clsx from 'clsx';
import NepaliDate from 'nepali-date-converter';
import { useMemo } from 'react';
// third-party
import { useTable } from 'react-table';
// remix
import {
  json,
  LoaderFunction,
  useLoaderData,
  useSearchParams,
  useSubmit,
  useTransition,
} from 'remix';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
// components
import { Form, Link } from '~/client/components/common/remix';
import { countInvoice, findManyInvoice } from '~/server/services/index.server';
import { generateEtag } from '~/shared/utils/etag.server';
import { requireUser } from '~/shared/utils/requireUser.server';

type Invoice = Awaited<ReturnType<typeof findManyInvoice>>;

type LoaderData = {
  invoices: Invoice;
  count: number;
  totalCount: number;
};

type TableCell = {
  row: {
    original: {
      fiscalYear: string;
      flow: BusinessFlow;
      id: string;
      createdAt: Date;
      trackableId: number;
      contract: {
        id: string;
        contractNo: string;
      };
    };
  };
};

type SearchParamsProps = {
  total?: string;
  page?: string;
  search?: string;
};

export const loader: LoaderFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let { total, page, search } = Object.fromEntries(
      new URL(request.url).searchParams
    ) as SearchParamsProps;

    let invoices = await findManyInvoice(user.office.id, {
      total: parseInt(total ?? '10'),
      page: parseInt(page ?? '1'),
      search,
    });
    let count = await countInvoice(user.office.id, {
      search,
    });

    let etag = generateEtag(
      `%contracts%-${JSON.stringify(invoices)}-%count%=${count}`
    );
    // let notModifiedResponse = notModified(request, etag);

    let notModifiedResponse;

    return (
      notModifiedResponse ??
      json(
        {
          invoices,
          totalCount: count,
        },
        {
          headers: {
            ETag: etag,
            Vary: 'Cookie',
          },
        }
      )
    );
  });
};

function InvoiceNoRow({ row }: any) {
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

export default function ContractsLayout() {
  const { invoices, totalCount } = useLoaderData<LoaderData>();

  const submit = useSubmit();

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
        Header: 'चलानी नम्बेर',
        id: 'trackableId',
        Cell: ({ row }: TableCell) => {
          const { original } = row;
          return (
            <Anchor
              component={Link}
              to={original.id}
              weight={'bold'}
              prefetch='intent'
              preserveParams
            >
              <section className='text-sm text-ellipsis hover:underline underline-offset-2'>
                <p className='font-noto'>
                  चलानी नम्बेर: {original.trackableId}
                </p>
                <p>Fiscal Year {original.fiscalYear}</p>
              </section>
            </Anchor>
          );
        },
      },
      {
        Header: 'Flow',
        accessor: 'flow',
      },
      {
        Header: 'Related Contract',
        id: 'related-contract',
        Cell: ({ row }: TableCell) => {
          const { original } = row;

          return (
            <Anchor
              component={Link}
              to={`/admin/contracts/${original.contract.id}`}
              weight={'bold'}
              prefetch='intent'
            >
              <section className='text-sm text-ellipsis hover:underline underline-offset-2'>
                <p className='font-noto'>{original.contract.contractNo}</p>
                <p className='text-xs text-gray-600 italic'>
                  Click to view contract
                </p>
              </section>
            </Anchor>
          );
        },
      },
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
    ];

    return cols;
  }, [search]);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: invoices });

  return (
    <>
      <section>
        <Form method='get' className='mb-4 flex items-end'>
          <TextInput
            name='search'
            className='w-full'
            icon={<SearchIcon />}
            label={<span className='text-lg'>Search</span>}
            defaultValue={(searchParams.get('search') as string) ?? ''}
            description='Search by चलानी नम्बेर'
          />

          <Button
            color='indigo'
            type='submit'
            variant='outline'
            className='ml-4'
            leftIcon={<SearchIcon />}
          >
            Search
          </Button>
        </Form>
        <Text size='xl' className='my-2 text-gray-800'>
          Showing: <strong>{invoices?.length ?? 0}</strong> of{' '}
          <strong>{totalCount}</strong>
        </Text>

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
              {invoices?.length ? (
                rows.map((row, i) => {
                  prepareRow(row);
                  return <InvoiceNoRow key={row.original.id} row={row} />;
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
          <section className='flex w-full justify-between'>
            <div className='w-32'>
              <Select
                disabled={!invoices?.length}
                placeholder='Select'
                defaultValue={total ?? '10'}
                onChange={(total) => {
                  searchParams.set('total', String(total));
                  submit(null, {
                    action: `/admin/invoice?${searchParams.toString()}`,
                    method: 'get',
                  });
                }}
                data={[
                  {
                    value: '10',
                    label: '10/per page',
                  },
                  {
                    value: '20',
                    label: '20/per page',
                  },
                  {
                    value: '50',
                    label: '50/per page',
                  },
                  {
                    value: '100',
                    label: '100/per page',
                  },
                ]}
              />
            </div>
            <Pagination
              key={`${+page} ${+total} ${totalCount} ${invoices?.length}`}
              page={invoices?.length ? +page ?? 1 : 0}
              onChange={(page) => {
                searchParams.set('page', String(page));
                submit(null, {
                  action: `/admin/invoice?${searchParams.toString()}`,
                  method: 'get',
                });
              }}
              total={totalForPage(+total, totalCount, invoices?.length)}
            />
          </section>
        </section>
        {/* Table */}
      </section>
    </>
  );
}

function totalForPage(perPage: number, total: number, showing?: number) {
  return showing ? Math.ceil(total / perPage) : 0;
}

export const ErrorBoundary = DefaultErrorBoundary;
