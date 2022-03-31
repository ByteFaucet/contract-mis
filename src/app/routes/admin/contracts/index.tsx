// react
import { useMemo } from 'react';

// remix
import {
  json,
  useSubmit,
  useLoaderData,
  LoaderFunction,
  useSearchParams,
  ActionFunction,
  useTransition,
} from 'remix';

// design-system
import {
  Text,
  Anchor,
  Button,
  Select,
  Pagination,
  ActionIcon,
  Badge,
  TextInput,
} from '@mantine/core';

// components
import { Form, Link } from '~/client/components/common/remix';

// prisma

// services
import {
  findManyContracts,
  countContracts,
  toggleProjectCloseStatus,
  deleteContract,
} from '~/server/services/index.server';

// third-party
import { useTable } from 'react-table';
import { PlusIcon, PencilIcon, SearchIcon } from '@primer/octicons-react';
import clsx from 'clsx';
import { ConfirmContractDelete } from '~/client/components/pages/contract';

import { mapDateToStatus } from '~/shared/utils/status';
import { useUser } from '~/client/helpers/hooks';
import { ToggleProjectActionButton } from '~/client/components/pages/contract/toggleClosed';
import { generateEtag } from '~/shared/utils/etag.server';
import ContractFilterButton from '~/client/components/pages/contract/filter';
import { requireUser } from '~/shared/utils/requireUser.server';
import { DefaultErrorBoundary } from '~/client/components/common/DefaultErrorBoundary';
import invariant from 'tiny-invariant';
import { filterSchema } from '~/shared/schema/contract';
import { ProjectLife } from '@prisma/client';

type Contract = {
  id: string;
  contractNo: string;
  amount: number;
  intendedCompletionDate: Date;
  humanizedCompletion: string;
  isContractClosed: boolean;
  projectName: string;
  projectLocation: string;
};

type LoaderData = {
  contracts: Contract[];
  count: number;
  totalCount: number;
};

type TableCell = { row: { original: Contract } };

type SearchParamsProps = {
  total?: string;
  page?: string;
  search?: string;
  flow?: Exclude<TFlow, 'eot'>;
  global?: TContractStatus;
  status?: TFlowStatus;
  projectLife?: ProjectLife;
};

const STATUS_COLOR_MAP = {
  expired: {
    label: 'Expired',
    color: 'red',
  },
  'about to expire': {
    label: 'About to Expire',
    color: 'yellow',
  },
  'on time': {
    label: 'On Time',
    color: 'green',
  },
  'project closed': {
    label: 'Closed Projects',
    color: 'red',
  },
  'project opened': {
    label: 'Open Projects',
    color: 'green',
  },
};

export const loader: LoaderFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let { total, page, search, flow, global, status, projectLife } =
      Object.fromEntries(
        new URL(request.url).searchParams
      ) as SearchParamsProps;

    let contracts = await findManyContracts(user.office.id, {
      total: parseInt(total ?? '10'),
      page: parseInt(page ?? '1'),
      search,
      flow,
      global,
      status,
      projectLife,
    });
    let count = await countContracts(user.office.id, {
      search,
      flow,
      global,
      status,
      projectLife,
    });

    let etag = generateEtag(
      `%contracts%-${JSON.stringify(contracts)}-%count%=${count}`
    );
    // let notModifiedResponse = notModified(request, etag);

    let notModifiedResponse;

    return (
      notModifiedResponse ??
      json(
        {
          contracts,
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

export let action: ActionFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let form = await request.formData();
    let action = form.get('_action') as Extract<
      TActions,
      'deleteContract' | 'toggleProjectClosing'
    >;

    invariant(
      ['deleteContract', 'toggleProjectClosing'].includes(action),
      `Invalid Dispatch for action: ${action}`
    );

    switch (action) {
      case 'deleteContract':
        let deletContract = Object.fromEntries(form.entries()) as {
          id: string;
          officeId: string;
        };
        return await deleteContract(request, {
          id: deletContract.id,
          officeId: user.office.id,
        });

      case 'toggleProjectClosing':
        let toggleProjectClosing = Object.fromEntries(
          form.entries()
        ) as unknown as {
          id: string;
          officeId: string;
          isClosed: 'true' | 'false';
        };
        return await toggleProjectCloseStatus(request, {
          id: toggleProjectClosing.id,
          officeId: user.office.id,
          currentStatus: toggleProjectClosing.isClosed === 'true',
        });
    }
  });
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
      className={clsx('px-6 py-4 text-sm ', {
        'opacity-20 bg-red-200': isDeleting,
      })}
    >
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

function ActiveFilters() {
  const [searchParams] = useSearchParams();

  let { global, flow, status, search, projectLife } = Object.fromEntries(
    searchParams
  ) as SearchParamsProps;

  let filters = [global, flow, status, search, projectLife].filter(Boolean);

  if (filters.length === 0) return null;

  let parsed = filterSchema.safeParse({
    global,
    flow,
    status,
    projectLife,
  });

  if (!parsed.success) return null;

  return (
    <section className='bg-gray-100 text-gray-500 p-2 rounded my-4'>
      <h2 className='text-lg font-semibold text-gray-800'>Active Filters</h2>
      {search && (
        <p>
          Search:{' '}
          <strong className='text-gray-800 font-semibold uppercase'>
            {search}
          </strong>
        </p>
      )}
      {global && (
        <p>
          Project Status:{' '}
          <span
            className={clsx(
              'uppercase text-xs px-4   rounded-full font-bold text-white',
              {
                'bg-green-500': STATUS_COLOR_MAP[global].color === 'green',
                'bg-yellow-500': STATUS_COLOR_MAP[global].color === 'yellow',
                'bg-red-500': STATUS_COLOR_MAP[global].color === 'red',
              }
            )}
          >
            {STATUS_COLOR_MAP[global].label}
          </span>
        </p>
      )}
      {projectLife && (
        <p>
          Project Life
          <span
            className={clsx(
              'uppercase text-xs px-4 rounded-full font-bold text-white bg-gray-700'
            )}
          >
            {projectLife === 'MULTI_YEAR' && 'Multi Year Projects'}
            {projectLife === 'SINGLE_YEAR' && 'Single Year Projects'}
            {projectLife === 'UNDETERMINED' && 'Undetermined Projects'}
          </span>
        </p>
      )}

      {flow && (
        <p>
          Contract Flow:{' '}
          <strong className='text-gray-800 uppercase'>{flow}</strong>
        </p>
      )}

      {flow && status && (
        <p>
          Status:{' '}
          <span
            className={clsx(
              'uppercase text-xs px-4   rounded-full font-bold text-white',
              {
                'bg-green-500': STATUS_COLOR_MAP[status].color === 'green',
                'bg-yellow-500': STATUS_COLOR_MAP[status].color === 'yellow',
                'bg-red-500': STATUS_COLOR_MAP[status].color === 'red',
              }
            )}
          >
            {STATUS_COLOR_MAP[status].label}
          </span>
        </p>
      )}
    </section>
  );
}

export default function ContractsLayout() {
  const { contracts, totalCount } = useLoaderData<LoaderData>();

  const submit = useSubmit();

  let settings = useUser().office.settings;

  const [searchParams] = useSearchParams({
    total: '10',
    page: '1',
  });

  let { global, flow, status, search } = Object.fromEntries(searchParams);

  let hasFilters = [global, flow, status, search].filter(Boolean).length !== 0;

  const { total, page } = Object.fromEntries(searchParams.entries()) as {
    total: string;
    page: string;
  };

  const columns = useMemo(() => {
    let parsed = filterSchema.safeParse({
      global,
      flow,
      status,
    });

    let shouldShowStatus = !parsed.success || Boolean(search);

    if (parsed.success) {
      let { data } = parsed;

      shouldShowStatus =
        data?.global === 'project closed' ||
        data?.flow === 'eot' ||
        !hasFilters;

      if (data?.global === 'project opened' && !data?.flow)
        shouldShowStatus = true;
    }

    let cols = [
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
        Header: 'Project Name',
        accessor: 'projectName',
      },
      {
        Header: 'Project Location',
        accessor: 'projectLocation',
      },
      {
        Header: 'Project Completion Date',
        accessor: 'humanizedCompletion',
      },
    ];

    if (shouldShowStatus)
      cols = [
        ...cols,
        {
          Header: 'Project Status',
          id: 'status',
          Cell: ({ row }: TableCell) => {
            const { original } = row;

            let status = original.isContractClosed
              ? { label: 'project closed', color: 'red' }
              : mapDateToStatus(
                  original.intendedCompletionDate,
                  settings.reminderEotThreshold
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
      ];

    return [
      ...cols,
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
  }, [settings, hasFilters, search]);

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
            defaultValue={(searchParams.get('search') as string) ?? ''}
            description='Search by Contract No. or Project Name'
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
          Showing: <strong>{contracts?.length ?? 0}</strong> of{' '}
          <strong>{totalCount}</strong>
        </Text>
        <ActiveFilters />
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
          <ContractFilterButton />
        </section>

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
              key={`${+page} ${+total} ${totalCount} ${contracts.length}`}
              page={contracts.length ? +page ?? 1 : 0}
              onChange={(page) => {
                searchParams.set('page', String(page));
                submit(null, {
                  action: `/admin/contracts?${searchParams.toString()}`,
                  method: 'get',
                });
              }}
              total={totalForPage(+total, totalCount, contracts.length)}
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
