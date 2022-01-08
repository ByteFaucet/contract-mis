// react
import { useMemo } from 'react';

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
} from '@mantine/core';

// components
import { AppHeader } from '~/components/common';
import { Link } from '~/components/common/remix';

// prisma
import { db } from '~/utils/db.server';

// services
import { getAuthUser } from '~/services/auth/index.server';
import { findManyContracts } from '~/services/contracts/index.server';

// third-party
import { useTable } from 'react-table';
import { PlusIcon, PencilIcon, TrashIcon } from '@primer/octicons-react';

type Contract = {
  id: string;
  contractNo: string;
  amount: number;
  contractorEmail: string;
  contractorPhone: string;
  intendedCompletionDate: Date;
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

  return json(
    {
      contracts: await findManyContracts(user.office.id, {
        total: parseInt(total ?? '10'),
        page: parseInt(page ?? '1'),
      }),
      count: await db.contract.count({
        where: {
          officeId: user.office.id,
        },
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
            <div className='flex items-center justify-between'>
              <Anchor
                component={Link}
                to={original.id}
                weight={'light'}
                prefetch='intent'
                preserveParams
              >
                <span className='text-sm '>{original.contractNo}</span>
              </Anchor>
            </div>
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
        <Button variant='outline' leftIcon={<PlusIcon size={12} />}>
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
