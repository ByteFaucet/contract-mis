import { Badge, Button, Modal, Select } from '@mantine/core';
import { ProjectLife } from '@prisma/client';
import { forwardRef, useCallback, useEffect, useState } from 'react';
import { LoaderFunction } from "@remix-run/node";
import { useSearchParams, useSubmit } from "@remix-run/react";
import { filterSchema } from '~/shared/schema/contract';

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

type ItemProps = {
  label: string;
  value: TFlowStatus | TContractStatus;
};

const Item = forwardRef<HTMLDivElement, ItemProps>((props, ref) => {
  let { label, value, ...others } = props;

  if (!STATUS_COLOR_MAP?.[value]) {
    return (
      <div ref={ref} {...others}>
        {label}
      </div>
    );
  }

  let { color, label: badgeLabel } = STATUS_COLOR_MAP[value];
  return (
    <div ref={ref} {...others}>
      <Badge color={color} variant='filled'>
        {badgeLabel}
      </Badge>
    </div>
  );
});

type FilterStateProps = {
  global?: TContractStatus;
  flow?: TFlow;
  status?: TFlowStatus;
  order?: TOrder;
  projectLife?: ProjectLife;
};

export let loader: LoaderFunction = async ({ request }) => {
  let url = new URL(request.url);
  return { params: Object.fromEntries(url.searchParams) };
};

function parseParamsIntoDefaults(params: URLSearchParams): FilterStateProps {
  let { global, order, flow, status, projectLife } = Object.fromEntries(
    params
  ) as FilterStateProps;

  const isValid = (param?: string, valid: string[] = []) =>
    param && valid.includes(param);

  // clean up and parse into defaults
  if (!isValid(global, ['project opened', 'project closed']))
    global = 'project opened';

  if (!isValid(order, ['asc', 'desc'])) order = 'asc';

  if (!isValid(flow, ['eot', 'apg', 'pbg', 'insurance', 'workSchedule']))
    flow = undefined;

  if (!isValid(status, ['on time', 'about to expire', 'expired']))
    status = undefined;

  if (!isValid(projectLife, ['MULTI_YEAR', 'UNDETERMINED', 'SINGLE_YEAR']))
    projectLife = undefined;

  return {
    global,
    order,
    flow,
    status,
    projectLife,
  } as FilterStateProps;
}

function cleanForParams(
  filterState: FilterStateProps & {
    total?: string;
    page?: string;
    search?: string;
  }
) {
  return Object.fromEntries(
    Object.entries(filterState).filter(([key, value]) => Boolean(value))
  );
}

export default function ContractFilterButton() {
  let [isModalOpen, setIsModalOpen] = useState(false);
  let [params] = useSearchParams();

  let [filterState, setFilterState] = useState<FilterStateProps>(() =>
    parseParamsIntoDefaults(params)
  );

  let submit = useSubmit();

  let resetFilter = useCallback(() => {
    // for pagination and search
    let { total, search, page } = Object.fromEntries(params);

    setFilterState({
      global: 'project opened',
    });
    params = new URLSearchParams(
      cleanForParams({
        total,
        search,
        page,
      })
    );
    submit(null, { method: 'get', action: `/admin/contracts?${params}` });
  }, []);

  let submitFilter = useCallback(() => {
    let { total, search, page } = Object.fromEntries(params);
    params = new URLSearchParams(
      cleanForParams({ ...filterState, total, search, page })
    );
    submit(null, { method: 'get', action: `/admin/contracts?${params}` });
    setIsModalOpen(false);
  }, [filterState]);

  // handling jpt filters that user might have added to the
  // query string
  useEffect(() => {
    let { global, flow, status } = Object.fromEntries(params);
    let parsed = filterSchema.safeParse({ global, flow, status });
    if (!parsed.success) resetFilter();
  }, [params]);

  return (
    <section className='flex flex-row-reverse justify-start gap-4'>
      <Button onClick={() => setIsModalOpen(true)} color='indigo'>
        Open Filter Window
      </Button>
      <Button variant='outline' onClick={resetFilter}>
        Reset Filter
      </Button>

      <Modal
        title='Filter Contracts'
        size='lg'
        opened={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <section className='my-4 grid gap-4'>
          <Select
            value={filterState.global}
            itemComponent={Item}
            onChange={(value: TContractStatus) => {
              setFilterState({
                global: value,
                order: value === 'project opened' ? 'asc' : undefined,
              });
            }}
            data={[
              {
                label: STATUS_COLOR_MAP['project opened'].label,
                value: 'project opened',
              },
              {
                label: STATUS_COLOR_MAP['project closed'].label,
                value: 'project closed',
              },
            ]}
            label='Project Status'
            description='Select a status to filter by'
          />
          <Select
            value={filterState.projectLife}
            itemComponent={Item}
            onChange={(value: ProjectLife) => {
              setFilterState({
                ...filterState,
                projectLife: value,
              });
            }}
            data={[
              {
                label: 'All',
                value: '',
              },
              {
                label: 'Undetermined Projects',
                value: 'UNDETERMINED',
              },
              {
                label: 'Single Year Projects',
                value: 'SINGLE_YEAR',
              },
              {
                label: 'Multi Year Projects',
                value: 'MULTI_YEAR',
              },
            ]}
            label='Project Life'
            description='Select a project life to filter by'
          />
          {filterState.global === 'project opened' ||
          filterState.global === undefined ? (
            <section className='grid grid-cols-2 items-end gap-2'>
              <Select
                value={filterState.flow ?? 'project opened'}
                onChange={(value) => {
                  setFilterState({
                    ...filterState,
                    flow: value as TFlow,
                    global: 'project opened',
                    status: filterState?.status ?? 'on time',
                  });
                }}
                placeholder='Choose Flow to filter'
                data={[
                  {
                    value: 'eot',
                    label: 'Contract Completion',
                  },
                  {
                    value: 'apg',
                    label: 'Advanced Payment Guarantee',
                  },
                  {
                    value: 'pbg',
                    label: 'Performance Bank Guarantee',
                  },
                  {
                    value: 'insurance',
                    label: 'Contract Insurance',
                  },
                  {
                    value: 'workSchedule',
                    label: 'Contract Work Schedule',
                  },
                ]}
                label='Contract Flow'
                description='Select a contract flow to filter by'
              />
              <Select
                value={filterState.status}
                itemComponent={Item}
                placeholder='Choose Status to filter'
                disabled={!filterState.flow}
                onChange={(value) => {
                  setFilterState({
                    ...filterState,
                    status: value as TFlowStatus,
                    global: 'project opened',
                  });
                }}
                data={[
                  {
                    value: 'on time',
                    label: STATUS_COLOR_MAP['on time'].label,
                  },
                  {
                    value: 'about to expire',
                    label: STATUS_COLOR_MAP['about to expire'].label,
                  },
                  {
                    value: 'expired',
                    label: STATUS_COLOR_MAP['expired'].label,
                  },
                ]}
                label='Status'
                description='Select a status to filter by'
              />
            </section>
          ) : (
            <section className='h-16 grid place-content-center text-gray-800 bg-gray-50 rounded border font-bold text-sm'>
              Only Open Projects can be filtered by (APG, PBG, Insurance,
              WorkSchedule)
            </section>
          )}

          <section className='flex  gap-4'>
            <Button
              fullWidth
              variant='outline'
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button fullWidth onClick={submitFilter}>
              Filter
            </Button>
          </section>
        </section>
      </Modal>
    </section>
  );
}
