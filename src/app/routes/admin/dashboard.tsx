// components
import { Anchor, Button, Loader, SegmentedControl } from '@mantine/core';
import { DownloadIcon, LinkIcon } from '@primer/octicons-react';
import clsx from 'clsx';
import { json, LoaderFunction } from '@remix-run/node';
import {
  Link,
  useLoaderData,
  useLocation,
  useTransition,
} from '@remix-run/react';
import { AppHeader } from '~/client/components/common';
import { DownloadReportsButton } from '~/client/components/pages/dashboard/downloadReport';
import { generateDashboardReports } from '~/server/services/index.server';
import { getAllFiscalYears } from '~/shared/utils/reports.server';
import { requireUser } from '~/shared/utils/requireUser.server';
import {
  ReportsView,
  VisualizationView,
} from '~/client/components/pages/dashboard/views';
import { useState } from 'react';

function QuickLink({ to, label }: { to: string; label: string }) {
  let transition = useTransition();

  let isLoading =
    transition.state === 'loading' &&
    `${transition.location?.pathname}${transition.location?.search}` === to;

  return (
    <Anchor
      component={Link}
      to={to}
      prefetch='intent'
      className={clsx({
        '!opacity-25': isLoading,
      })}
    >
      <section className='flex items-center'>
        {isLoading ? (
          <Loader size='xs' className='mr-2' />
        ) : (
          <LinkIcon size={18} className='mr-2' />
        )}
        <p>{label}</p>
      </section>
    </Anchor>
  );
}

function Stat({
  label,
  color,
  value,
}: {
  label: string;
  color: string;
  value: number;
}) {
  return (
    <section
      className={clsx('grid gap-1 mb-2 p-2 rounded', {
        'bg-yellow-50': label === 'about to expire',
        'bg-green-50': label === 'on time' || label === 'opened project',
        'bg-red-50': label === 'expired' || label === 'closed project',
      })}
    >
      <h2 className={clsx('text-xlrounded capitalize font-bold', color)}>
        {label}
      </h2>
      <p className='text-2xl text-gray-700 font-noto font-semibold'>
        {value}{' '}
        <span className={clsx('ml-2 text-xs', color)}>
          contract{value === 1 ? '' : 's'}
        </span>
      </p>
    </section>
  );
}

type LoaderData = {
  reports: Awaited<ReturnType<typeof generateDashboardReports>>;
  fiscalYears: string[];
};

export let loader: LoaderFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let reports = await generateDashboardReports(user.office.id);
    let fiscalYears = getAllFiscalYears();
    return json({
      reports,
      fiscalYears: Object.keys(fiscalYears),
    } as LoaderData);
  });
};

const VIEW_MODES = {
  REPORT_VIEW: 'Report View',
  VIZ_VIEW: 'Visualization View',
} as const;

type TViewModes = keyof typeof VIEW_MODES;

export default function DashboardLayout() {
  // TODO: Quality of life, can sync the viewMode with the query params if need be
  let data = useLoaderData<LoaderData>();
  let location = useLocation();

  let [viewMode, setViewMode] = useState<TViewModes>('REPORT_VIEW');

  return (
    <>
      <h2 className='font-bold text-lg md:text-3xl bg-blue-800 text-blue-50 p-4 rounded mb-4 text-center'>
        Contract Information Management And Deadline Tracking System
      </h2>
      <AppHeader title='Dashboard' />
      <section className='grid place-content-end'>
        <DownloadReportsButton
          fiscalYears={data.fiscalYears}
          key={location.key}
        />
        <a href={`/admin/reports-apg.xlsx?`} download>
          <Button
            fullWidth
            leftIcon={<DownloadIcon />}
            className='my-2'
            variant='filled'
            color='indigo'
          >
            Download APG Report
          </Button>
        </a>
      </section>
      <section className='mb-8'>
        <h2 className='font-bold text-gray-700 text-2xl mb-2'>Quick Links</h2>
        <section className='max-w-xs'>
          <QuickLink to='/admin/contracts' label='All Contracts' />
          <QuickLink to='/admin/settings' label='Office Settings' />
          <QuickLink to='/admin/contracts/new' label='Create New Contract' />
        </section>
      </section>
      <section className='flex justify-end mb-4'>
        <SegmentedControl
          color='indigo'
          onChange={(value: TViewModes) => setViewMode(value)}
          value={viewMode}
          size='lg'
          data={Object.keys(VIEW_MODES).map((value) => ({
            label: VIEW_MODES[value as unknown as TViewModes],
            value,
          }))}
        />
      </section>

      {viewMode === 'REPORT_VIEW' && <ReportsView {...data} />}
      {viewMode === 'VIZ_VIEW' && <VisualizationView {...data} />}
    </>
  );
}
