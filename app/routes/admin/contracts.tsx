import {
  Anchor,
  Button,
  Drawer,
  DrawerProps,
  Pagination,
  ScrollArea,
  Select,
  Table,
  Text,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
// import { Contract } from '@prisma/client';
import {
  Form,
  Link,
  LoaderFunction,
  Outlet,
  useLoaderData,
  useNavigate,
  useOutlet,
  useSubmit,
} from 'remix';
import { getAuthUser } from '~/services/auth/index.server';
import { db } from '~/utils/db.server';

import { useTable } from 'react-table';
import { useMemo } from 'react';
import { findManyContracts } from '~/services/contracts/index.server';

import { PlusIcon } from '@primer/octicons-react';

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

  return {
    contracts: await findManyContracts(user.office.id, {
      take: parseInt(total ?? '10'),
      skip: parseInt(page ?? '1'),
    }),
    count: await db.contract.count({
      where: {
        officeId: user.office.id,
      },
    }),
  } as LoaderData;
};

function DrawerOutlet(props: Omit<DrawerProps, 'opened' | 'onClose'>) {
  const childRoute = useOutlet();
  const isInChildRoute = Boolean(childRoute);

  const navigate = useNavigate();
  const onClose = () => navigate('/admin/contracts');

  return (
    <Drawer opened={isInChildRoute} onClose={onClose} {...props}>
      <ScrollArea className='h-screen scroll-smooth'>
        <Outlet context={{ onClose }} />
      </ScrollArea>
    </Drawer>
  );
}

export default function ContractsLayout() {
  const { contracts, count } = useLoaderData<LoaderData>();

  const submit = useSubmit();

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
              className='text-xs'
            >
              {original.contractNo}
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
    ];
  }, []);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: contracts });

  return (
    <>
      <section>
        <h1>Contracts</h1>

        <Button variant='outline' leftIcon={<PlusIcon />}>
          <Anchor
            component={Link}
            prefetch='render'
            to='new'
            variant='gradient'
          >
            <span>Create New Entry</span>
          </Anchor>
        </Button>
        <div className='w-32'>
          <Select
            label='Contracts per page'
            placeholder='Select'
            defaultValue='10'
            onChange={(total) => {
              const params = new URLSearchParams({
                total: total ?? '10',
              });
              submit(null, {
                action: `/admin/contracts?${params.toString()}`,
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
          onChange={(page) => {
            const params = new URLSearchParams({
              total: String(contracts.length),
              page: String(page),
            });
            submit(null, {
              action: `/admin/contracts?${params.toString()}`,
              method: 'get',
            });
          }}
          total={count / contracts.length}
        />

        <h2>Total: {count}</h2>
        {/* Table */}
        <Table
          striped
          highlightOnHover
          styles={{
            border: '2px solid red',
          }}
        >
          <table {...getTableProps()} className='w-full'>
            <thead className='border border-red-800'>
              {headerGroups.map((headerGroup) => (
                <tr {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map((column) => (
                    <th {...column.getHeaderProps()}>
                      <Text size='md'>{column.render('Header')}</Text>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody {...getTableBodyProps()}>
              {rows.map((row, i) => {
                prepareRow(row);
                return (
                  <tr {...row.getRowProps()}>
                    {row.cells.map((cell) => {
                      return (
                        <td {...cell.getCellProps()}>
                          <span className='border border-black'>
                            {cell.render('Cell')}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Table>

        {/* Must be a drawer */}
        <DrawerOutlet size='xl' position='right' noCloseOnClickOutside />
      </section>
    </>
  );
}

export const ErrorBoundary = (...props: any[]) => {
  console.log({ props });
  return <div>Oops</div>;
};
