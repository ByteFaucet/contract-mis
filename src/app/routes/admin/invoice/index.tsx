// react
// design-system
import { Button, Pagination, Select, Text, TextInput } from '@mantine/core';
import { SearchIcon } from '@primer/octicons-react';
import clsx from 'clsx';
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
import { Form } from '~/client/components/common/remix';
import {
  countInvoice,
  findManyInvoice,
} from '~/server/services/invoice/invoice';
import { generateEtag } from '~/shared/utils/etag.server';
import { requireUser } from '~/shared/utils/requireUser.server';

type Invoice = {
  id: string;
  fiscalYear: string;
  trackableId: number;
};

type LoaderData = {
  invoices: Invoice[];
  count: number;
  totalCount: number;
};

type TableCell = { row: { original: Invoice } };

type SearchParamsProps = {
  total?: string;
  page?: string;
  search?: string;
  flow?: Exclude<TFlow, 'eot'>;
  global?: TContractStatus;
  status?: TFlowStatus;
};

export const loader: LoaderFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let { total, page, search, flow, global, status } = Object.fromEntries(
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

  console.log({ invoices, totalCount });

  const submit = useSubmit();

  const [searchParams] = useSearchParams({
    total: '10',
    page: '1',
  });

  const { total, page } = Object.fromEntries(searchParams.entries()) as {
    total: string;
    page: string;
  };

  const columns = useMemo(() => {
    let cols = [
      {
        Header: 'चलानी नम्बेर',
        accessor: 'trackableId',
      },
      {
        Header: 'Fiscal Year',
        accessor: 'fiscalYear',
      },
    ];

    return cols;
  }, []);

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
                      className='px-4 py-4 text-left text-xs font-bold text-gray-800 capitalize m-0'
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
              {invoices.length ? (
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
                disabled={!invoices.length}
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
              key={`${+page} ${+total} ${totalCount} ${invoices.length}`}
              page={invoices.length ? +page ?? 1 : 0}
              onChange={(page) => {
                searchParams.set('page', String(page));
                submit(null, {
                  action: `/admin/invoice?${searchParams.toString()}`,
                  method: 'get',
                });
              }}
              total={totalForPage(+total, totalCount, invoices.length)}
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
