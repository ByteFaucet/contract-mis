import { Anchor, Drawer, DrawerProps } from '@mantine/core';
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
};

type TableCell = { row: { original: Contract } };

export const loader: LoaderFunction = async ({ request }) => {
  const user = await getAuthUser(request);

  const total = new URL(request.url).searchParams.get('total');

  return {
    contracts: await findManyContracts(user.office.id, {
      take: parseInt(total ?? '10'),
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
      <Outlet context={{ onClose }} />
    </Drawer>
  );
}

export default function ContractsLayout() {
  const { contracts } = useLoaderData<LoaderData>();

  const submit = useSubmit();

  const columns = useMemo(() => {
    return Object.keys(contracts?.[0])
      .filter((key) => key !== 'id')
      .map((key) => {
        switch (key) {
          case 'contractNo':
            return {
              Header: 'Contract No.',
              id: 'contract-no',
              Cell: ({ row }: TableCell) => {
                const { original } = row;
                return (
                  <Anchor component={Link} to={original.id} weight={'light'}>
                    {original.contractNo}
                  </Anchor>
                );
              },
            };

          default:
            return {
              Header: key,
              accessor: key,
            };
        }
      });
  }, [contracts]);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: contracts });

  return (
    <>
      <section>
        <h1>Contracts</h1>
        <Link to='new'>Create New Entry</Link>
        <select
          name='total'
          onChange={(event) => {
            const params = new URLSearchParams({
              total: event.target.value,
            });
            submit(null, {
              action: `/admin/contracts?${params.toString()}`,
              method: 'get',
            });

            event.preventDefault();
          }}
        >
          <option value='10'>10</option>
          <option value='35'>35</option>
          <option value='50'>50</option>
        </select>
        <h2>Total: {contracts.length}</h2>
        {/* Table */}
        <div className='flex flex-col'>
          <div className='overflow-x-auto'>
            <div className='inline-block py-2 min-w-full sm:px-6 '>
              <div className='overflow-hidden shadow-md sm:rounded-lg'>
                <table {...getTableProps()} className='table-auto min-w-full'>
                  <thead className='bg-gray-100 sm:rounded-lg'>
                    {headerGroups.map((headerGroup) => (
                      <tr {...headerGroup.getHeaderGroupProps()}>
                        {headerGroup.headers.map((column) => (
                          <th
                            {...column.getHeaderProps()}
                            className='py-3 px-6 text-xs font-medium tracking-wider text-left text-gray-700 uppercase dark:text-gray-400'
                          >
                            {column.render('Header')}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody
                    {...getTableBodyProps()}
                    className='bg-white divide-y divide-gray-200 '
                  >
                    {rows.map((row, i) => {
                      prepareRow(row);
                      return (
                        <tr
                          {...row.getRowProps()}
                          className=' odd:bg-white even:bg-gray-50 border-b odd:dark:bg-gray-800 even:dark:bg-gray-700 dark:border-gray-600'
                        >
                          {row.cells.map((cell) => {
                            return (
                              <td {...cell.getCellProps()} className='p-4'>
                                {cell.render('Cell')}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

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
