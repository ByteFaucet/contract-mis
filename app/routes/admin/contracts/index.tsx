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
  ActionFunction,
  useTransition,
  redirect,
  LinksFunction,
  PrefetchPageLinks,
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
  Badge,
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
  toggleProjectCloseStatus,
} from '~/services/contracts/index.server';

// third-party
import { useTable } from 'react-table';
import { PlusIcon, PencilIcon, SearchIcon } from '@primer/octicons-react';
import clsx from 'clsx';
import { ConfirmContractDelete } from '~/components/pages/contract';
import { getNotifySession } from '~/utils/notification.server';
import { mapDateToStatus } from '~/utils/status';
import { useUser } from '~/hooks';
import { ToggleProjectActionButton } from '~/components/pages/contract/toggleClosed';

type Contract = {
  id: string;
  contractNo: string;
  amount: number;
  contractorEmail: string;
  contractorPhone: string;
  intendedCompletionDate: Date;
  humanizedCompletion: string;
  isContractClosed: boolean;
};

type LoaderData = {
  contracts: Contract[];
  count: number;
};

type TableCell = { row: { original: Contract } };

export const loader: LoaderFunction = async ({ request }) => {
  const user = await getAuthUser(request);

  let { total, page, search } = Object.fromEntries(
    new URL(request.url).searchParams
  );

  return json({
    contracts: await findManyContracts(user.office.id, {
      total: parseInt(total ?? '10'),
      page: parseInt(page ?? '1'),
      search,
    }),
    count: await countContracts(user.office.id, {
      search: search ?? undefined,
    }),
  });
};

export let action: ActionFunction = async ({ request }) => {
  let form = await request.formData();
  let action = form.get('_action');

  let notification = await getNotifySession(request);

  switch (action) {
    case 'deleteContract':
      let deletContract = Object.fromEntries(form.entries()) as {
        id: string;
        officeId: string;
      };

      try {
        await db.contract.delete({
          where: {
            id_officeId: {
              id: deletContract.id,
              officeId: deletContract.officeId,
            },
          },
        });
        notification.notify({
          title: 'Successfully Deleted',
          type: 'success',
          message: 'Contract has been deleted',
        });
      } catch (error) {
        console.log('Deleting contract error: ', error);
        notification.notify({
          title: 'Error Deleting Contract',
          type: 'error',
          message: 'Contract could not be deleted',
        });
      } finally {
        return redirect('/admin/contracts', {
          headers: {
            'Set-Cookie': await notification.commit(),
          },
        });
      }
    case 'toggleProjectClosing':
      let toggleProjectClosing = Object.fromEntries(
        form.entries()
      ) as unknown as {
        id: string;
        officeId: string;
        isClosed: 'true' | 'false';
      };

      try {
        await toggleProjectCloseStatus(
          toggleProjectClosing.id,
          toggleProjectClosing.officeId,
          toggleProjectClosing.isClosed === 'true'
        );
        notification.notify({
          title: `Contract is ${
            toggleProjectClosing.isClosed === 'true' ? 'opened' : 'closed'
          }`,
          type: 'success',
          message: 'Contract Status has been changed!',
        });
      } catch (error) {
        console.log('Error handling project status: ', error);
        notification.notify({
          title: "Contract Status couldn't be changed",
          type: 'error',
          message: "Contract Status couldn't be changed",
        });
      } finally {
        return json(
          { ok: true },
          {
            headers: {
              'Set-Cookie': await notification.commit(),
            },
          }
        );
      }
  }

  return {};
};

function ContractRow({ row }: any) {
  let transition = useTransition();

  let isDeleting =
    transition.submission?.formData?.get('_action') === 'deleteContract' &&
    transition.state === 'submitting' &&
    transition.submission.formData.get('id') === row.original.id;

  return (
    <tr
      {...row.getRowProps()}
      className={clsx('px-6 py-4 whitespace-nowrap text-sm', {
        'opacity-20 bg-red-200': isDeleting,
      })}
    >
      {row.cells.map((cell: any) => {
        return (
          <td {...cell.getCellProps()} className='px-3 py-4'>
            <span>{cell.render('Cell')}</span>
          </td>
        );
      })}
    </tr>
  );
}

export default function ContractsLayout() {
  const { contracts, count } = useLoaderData<LoaderData>();

  const submit = useSubmit();

  let settings = useUser().office.settings;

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
              weight={'bold'}
              prefetch='intent'
              preserveParams
            >
              <span className='text-sm text-ellipsis hover:underline underline-offset-2'>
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
        accessor: 'humanizedCompletion',
      },
      {
        Header: 'Status',
        id: 'status',
        Cell: ({ row }: TableCell) => {
          const { original } = row;

          let status = original.isContractClosed
            ? { label: 'project closed', color: 'red' }
            : mapDateToStatus(
                original.intendedCompletionDate,
                settings.contractorThreshold
              );

          return (
            <div className='grid place-content-center'>
              <Badge color={status.color} variant='filled'>
                {status.label}
              </Badge>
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
            <div className='flex justify-center w-24'>
              {original.isContractClosed ? (
                <ActionIcon
                  aria-label='Project closed cannot edit'
                  disabled
                  color='indigo'
                  variant='filled'
                  className='ml-2'
                >
                  <PencilIcon />
                </ActionIcon>
              ) : (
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
                  <p className='hidden'>Open Edit Page</p>
                </Anchor>
              )}
              <ToggleProjectActionButton
                size='small'
                id={original.id}
                isClosed={original.isContractClosed}
              />
              <ConfirmContractDelete id={original.id} />
            </div>
          );
        },
      },
    ];
  }, [settings]);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    // @ts-ignore
    useTable({ columns, data: contracts });

  return (
    <>
      <section>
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
                  return <ContractRow key={row.original.id} row={row} />;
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
      </section>
    </>
  );
}

export const ErrorBoundary = (...props: any[]) => {
  console.log({ props });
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
