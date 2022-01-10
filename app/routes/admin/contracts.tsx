// react
import { useMemo, useState } from 'react';

// remix
import {
  json,
  Outlet,
  useOutlet,
  useSubmit,
  useNavigate,
  useLoaderData,
  LoaderFunction,
  useSearchParams,
  useMatches,
} from 'remix';

// design-system
import {
  Text,
  Anchor,
  Button,
  Drawer,
  Select,
  Pagination,
  ScrollArea,
  DrawerProps,
  ActionIcon,
  ModalProps,
  Modal,
  Group,
  TextInput,
} from '@mantine/core';

// components
import { AppHeader } from '~/components/common';
import { Form, Link } from '~/components/common/remix';

// prisma
import { db } from '~/utils/db.server';

// services
import { getAuthUser } from '~/services/auth/index.server';
import {
  findManyContracts,
  countContracts,
} from '~/services/contracts/index.server';

// third-party
import { useTable } from 'react-table';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  SearchIcon,
} from '@primer/octicons-react';
import clsx from 'clsx';

type Contract = {
  id: string;
  contractNo: string;
  amount: number;
  contractorEmail: string;
  contractorPhone: string;
  intendedCompletionDate: Date;
  status: 'on-going' | 'about to expire' | 'expired';
};

type LoaderData = {
  contracts: Contract[];
  count: number;
};

type TableCell = { row: { original: Contract } };

export const loader: LoaderFunction = async ({ request }) => {
  const user = await getAuthUser(request);

  const total = new URL(request.url).searchParams.get('total');
  const page = new URL(request.url).searchParams.get('page');
  const search = new URL(request.url).searchParams.get('search') ?? undefined;

  return json(
    {
      contracts: await findManyContracts(user.office.id, {
        total: parseInt(total ?? '10'),
        page: parseInt(page ?? '1'),
        search,
      }),
      count: await countContracts(user.office.id, {
        search,
      }),
    }
    // (todo): First find a way to detect the browser version
    // such that it can accept the 'Clear-Site-Data' header works
    // without it this doesn't make sense
    // {
    //   headers: {
    //     'Cache-Control': 'private, max-age=20, stale-while-revalidate=20 ',
    //   },
    // }
  );
};

function DrawerOutlet(props: Omit<DrawerProps, 'opened' | 'onClose'>) {
  const childRoute = useOutlet();
  const { title } = (useMatches()
    .filter((match) => match.handle?.title)
    .map((match) => ({ title: match.handle.title }))?.[0] as {
    title: string;
  }) ?? { title: '' };
  const isInChildRoute = Boolean(childRoute);
  const [searchParams] = useSearchParams();

  const navigate = useNavigate();
  const onClose = () => navigate(`/admin/contracts?${searchParams.toString()}`);

  return (
    <Drawer opened={isInChildRoute} onClose={onClose} {...props}>
      <section className='px-8 border-b border-gray-200 font-semibold capitalize'>
        <h1 className='text-xl'>{title}</h1>
      </section>
      <ScrollArea className='h-screen mb-12 p-8'>
        <Outlet context={{ onClose }} />
      </ScrollArea>
    </Drawer>
  );
}
function ModalOutlet(props: Omit<ModalProps, 'opened' | 'onClose'>) {
  const childRoute = useOutlet();
  const isInChildRoute = Boolean(childRoute);
  const [searchParams] = useSearchParams();

  const navigate = useNavigate();
  const onClose = () => navigate(`/admin/contracts?${searchParams.toString()}`);

  return (
    <Modal size='lg' opened={isInChildRoute} onClose={onClose}>
      <Outlet context={{ onClose }} />
    </Modal>
  );
}

export default function ContractsLayout() {
  const { contracts, count } = useLoaderData<LoaderData>();

  const isDeleteOutlet =
    useMatches().filter((match) => match.pathname.includes('delete')).length >
    0;

  const submit = useSubmit();

  const [searchParams] = useSearchParams({
    total: '10',
    page: '1',
    search: '',
  });

  const { total, page } = Object.fromEntries(searchParams.entries()) as {
    total: string;
    page: string;
  };

  const columns = useMemo(() => {
    return [
      {
        Header: 'Contract No.',
        id: 'contract-no',
        Cell: ({ row }: TableCell) => {
          const { original } = row;
          return (
            <Anchor
              component={Link}
              to={original.id}
              weight={'light'}
              prefetch='intent'
              preserveParams
            >
              <span className='text-sm text-ellipsis'>
                {original.contractNo}
              </span>
            </Anchor>
          );
        },
      },
      {
        Header: 'Amount',
        accessor: 'amount',
      },
      {
        Header: 'Contractor Email',
        accessor: 'contractorEmail',
      },
      {
        Header: 'Contractor Phone',
        accessor: 'contractorPhone',
      },
      {
        Header: 'Intended Completion Date',
        accessor: 'intendedCompletionDate',
      },
      {
        Header: 'Status',
        id: 'status',
        Cell: ({ row }: TableCell) => {
          const { original } = row;
          return (
            <div className='flex justify-center'>
              <span
                className={clsx('px-2 py-1 text-sm rounded-full', {
                  'bg-blue-200 text-blue-800 ': original.status === 'on-going',
                  'bg-yellow-200 text-yellow-800 ':
                    original.status === 'about to expire',
                  'bg-red-200 text-red-800 ': original.status === 'expired',
                })}
              >
                {original.status}
              </span>
            </div>
          );
        },
      },
      {
        Header: '',
        id: 'actions',
        Cell: ({ row }: TableCell) => {
          const { original } = row;

          return (
            <div className='flex justify-center'>
              <Anchor
                className='ml-2'
                component={Link}
                to={`${original.id}/edit`}
                prefetch='intent'
                preserveParams
              >
                <ActionIcon color='indigo' variant='filled'>
                  <PencilIcon />
                </ActionIcon>
              </Anchor>
              <Anchor
                className='ml-2'
                component={Link}
                to={`${original.id}/delete`}
                prefetch='intent'
                preserveParams
              >
                <ActionIcon color='red' variant='filled'>
                  <TrashIcon />
                </ActionIcon>
              </Anchor>
            </div>
          );
        },
      },
    ];
  }, []);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: contracts });

  return (
    <>
      <section>
        <AppHeader title='Contracts' />

        <Form method='get' className='mb-4 flex items-end'>
          <TextInput
            name='search'
            className='w-full'
            icon={<SearchIcon />}
            label={<span className='text-lg'>Search</span>}
            defaultValue={searchParams.get('search') as string}
            description='Search by Contract No. or Contractor Email'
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

        <section className='flex justify-between items-center'>
          <Anchor component={Link} prefetch='render' to='new' preserveParams>
            <Button
              color='indigo'
              variant='filled'
              leftIcon={<PlusIcon size={12} />}
            >
              Create New Entry
            </Button>
          </Anchor>
          <Text size='xl' className='font-bold ml-4 text-gray-500'>
            Total: {count}
          </Text>
        </section>

        <section className='grid gap-y-4 mt-8 min-w-full'>
          <table
            {...getTableProps()}
            className='w-full  divide-y divide-gray-200 border rounded border-gray-200 shadow '
          >
            <thead className='bg-gray-50 '>
              {headerGroups.map((headerGroup) => (
                <tr {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map((column) => (
                    <th
                      {...column.getHeaderProps()}
                      className='px-4 py-2 text-left text-xs font-medium text-gray-500 capitalize m-0'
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
              {contracts.length ? (
                rows.map((row, i) => {
                  prepareRow(row);
                  return (
                    <tr
                      {...row.getRowProps()}
                      className='px-6 py-4 whitespace-nowrap text-sm'
                    >
                      {row.cells.map((cell) => {
                        return (
                          <td {...cell.getCellProps()} className='px-3 py-4'>
                            <span>{cell.render('Cell')}</span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr className='w-full text-center h-48'>
                  <td colSpan={columns.length}>
                    <Text size='md'>No contracts found</Text>
                    <Button variant='white' leftIcon={<PlusIcon size={12} />}>
                      <Anchor
                        component={Link}
                        prefetch='render'
                        to='new'
                        preserveParams
                        variant='gradient'
                      >
                        <span>Create New Entry</span>
                      </Anchor>
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <section className='flex w-full justify-between'>
            <div className='w-32'>
              <Select
                disabled={!contracts.length}
                placeholder='Select'
                defaultValue={total ?? '10'}
                onChange={(total) => {
                  searchParams.set('total', String(total));
                  submit(null, {
                    action: `/admin/contracts?${searchParams.toString()}`,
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
              page={contracts.length ? +page ?? 1 : 0}
              onChange={(page) => {
                searchParams.set('page', String(page));
                submit(null, {
                  action: `/admin/contracts?${searchParams.toString()}`,
                  method: 'get',
                });
              }}
              total={
                contracts.length ? Math.floor(count / contracts.length) : 0
              }
            />
          </section>
        </section>
        {/* Table */}

        {/* Must be a drawer */}
        {isDeleteOutlet ? (
          <ModalOutlet />
        ) : (
          <DrawerOutlet size='50vw' position='right' noCloseOnClickOutside />
        )}
      </section>
    </>
  );
}

export const ErrorBoundary = (...props: any[]) => {
  return (
    <div>
      <a href='/admin/contracts'>
        <Button variant='outline' leftIcon={<PlusIcon size={12} />}>
          <span>Back</span>
        </Button>
      </a>
    </div>
  );
};
