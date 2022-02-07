import { Badge, Button, Modal, Select } from '@mantine/core';
import { forwardRef, useCallback, useState } from 'react';
import {
  LoaderFunction,
  useSearchParams,
  useSubmit,
  useTransition,
} from 'remix';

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
  value:
    | 'on time'
    | 'about to expire'
    | 'expired'
    | 'project closed'
    | 'project opened';
};

const Item = forwardRef<HTMLDivElement, ItemProps>((props, ref) => {
  let { label, value, ...others } = props;

  let { color, label: badgeLabel } = STATUS_COLOR_MAP[value];
  return (
    <div ref={ref} {...others}>
      <Badge color={color} variant='filled'>
        {badgeLabel}
      </Badge>
    </div>
  );
});

type FlowStatus = 'on time' | 'about to expire' | 'expired';
type GlobalStatus = 'project opened' | 'project closed';
type Flow = 'contracts' | 'apg' | 'pbg' | 'insurance' | 'workSchedule';
type Order = 'asc' | 'desc';

type FilterStateProps = {
  global: GlobalStatus;
  flow?: Flow;
  status?: FlowStatus;
  order?: Order;
};

export let loader: LoaderFunction = async ({ request }) => {
  let url = new URL(request.url);
  return { params: Object.fromEntries(url.searchParams) };
};

function parseParamsIntoDefaults(params: URLSearchParams): FilterStateProps {
  let { global, order, flow, status } = Object.fromEntries(
    params
  ) as FilterStateProps;

  const isValid = (param?: string, valid: string[] = []) =>
    param && valid.includes(param);

  // clean up and parse into defaults
  if (!isValid(global, ['project opened', 'project closed']))
    global = 'project opened';

  if (!isValid(order, ['asc', 'desc'])) order = 'asc';

  if (!isValid(flow, ['contracts', 'apg', 'pbg', 'insurance', 'workSchedule']))
    flow = undefined;

  if (!isValid(status, ['on time', 'about to expire', 'expired']))
    status = undefined;

  return {
    global,
    order,
    flow,
    status,
  } as FilterStateProps;
}

function cleanForParams(filterState: FilterStateProps) {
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
    setFilterState({
      global: 'project opened',
      order: 'asc',
    });
    params = new URLSearchParams(
      cleanForParams({
        global: 'project opened',
        order: 'asc',
      })
    );
    submit(null, { method: 'get', action: `/admin/contracts?${params}` });
  }, []);

  let submitFilter = useCallback(() => {
    params = new URLSearchParams(cleanForParams(filterState));
    submit(null, { method: 'get', action: `/admin/contracts?${params}` });
    setIsModalOpen(false);
  }, [filterState]);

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
            onChange={(value: GlobalStatus) => {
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
          {filterState.global === 'project opened' ? (
            <section className='grid grid-cols-3 items-end gap-2'>
              <Select
                value={filterState.flow}
                onChange={(value) => {
                  setFilterState({
                    ...filterState,
                    flow: value as Flow,
                  });
                }}
                placeholder='Choose Flow to filter'
                data={[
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
                onChange={(value) => {
                  setFilterState({
                    ...filterState,
                    status: value as FlowStatus,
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
              <Select
                value={filterState.order}
                onChange={(value) => {
                  setFilterState({
                    ...filterState,
                    order: value as Order,
                  });
                }}
                data={[
                  {
                    value: 'asc',
                    label: 'Ascending Order',
                  },
                  {
                    value: 'desc',
                    label: 'Descending Order',
                  },
                ]}
                label='Sort By'
                description='Sort by completion date'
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
