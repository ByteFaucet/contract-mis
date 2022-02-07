// components
import {
  Anchor,
  Badge,
  Button,
  Group,
  Loader,
  Paper,
  Text,
} from '@mantine/core';
import {
  IssueReopenedIcon,
  LinkIcon,
  DownloadIcon,
} from '@primer/octicons-react';
import clsx from 'clsx';
import {
  Form,
  json,
  Link,
  LoaderFunction,
  useLoaderData,
  useNavigate,
  useTransition,
} from 'remix';
import { AppHeader } from '~/components/common';
import { RefreshButton } from '~/components/common/RefershButton';
import { authenticator } from '~/services/auth/index.server';
import { generateDashboardReports } from '~/services/contracts/index.server';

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
};

export let loader: LoaderFunction = async ({ request }) => {
  let user = (await authenticator.isAuthenticated(request, {
    failureRedirect: '/auth/logout',
  })) as TAuthenticationUser;

  let reports = await generateDashboardReports(user.office.id);
  return json({
    reports,
  } as LoaderData);
};

export default function DashboardLayout() {
  let { reports } = useLoaderData<LoaderData>();

  let transition = useTransition();

  console.log({ transition });

  return (
    <>
      <AppHeader title='Dashboard' />

      <section className='grid w-full place-content-end'>
        <Form reloadDocument method='get' action='/admin/reports.xlsx'>
          <Button
            type='submit'
            leftIcon={<DownloadIcon />}
            className='my-2 mr-2'
            variant='filled'
            color='indigo'
          >
            Download Contract Report
          </Button>
        </Form>
      </section>

      <section className='mb-8'>
        <h2 className='font-bold text-gray-700 text-2xl mb-2'>Quick Links</h2>
        <section>
          <QuickLink to='/admin/contracts' label='All Contracts' />
          <QuickLink to='/admin/settings' label='Office Settings' />
          <QuickLink to='/admin/contracts/new' label='Create New Contract' />
        </section>
      </section>
      <section className='grid grid-cols-2 gap-4 mb-4'>
        <Link
          to={`/admin/contracts?${new URLSearchParams({
            global: 'project opened',
          })}`}
        >
          <Stat
            color='text-green-700'
            label='opened project'
            value={reports.contractReports['openProjects']}
          />
        </Link>
        <Link
          to={`/admin/contracts?${new URLSearchParams({
            global: 'project closed',
          })}`}
        >
          <Stat
            color='text-red-700'
            label='closed project'
            value={reports.contractReports['closedProjects']}
          />
        </Link>
      </section>

      <section className='grid gap-4'>
        {/* Stats Grid */}
        <section className='grid grid-cols-1 lg:grid-cols-2 gap-2 '>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              Contract Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'contracts',
                    status: 'on time',
                  })}`}
                >
                  <Stat
                    color='text-green-700'
                    label='on time'
                    value={reports.contractReports['on time']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'contracts',
                    status: 'about to expire',
                  })}`}
                >
                  <Stat
                    color='text-yellow-700'
                    label='about to expire'
                    value={reports.contractReports['about to expire']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'contracts',
                    status: 'expired',
                  })}`}
                >
                  <Stat
                    color='text-red-700'
                    label='expired'
                    value={reports.contractReports['expired']}
                  />
                </Link>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              PBG Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'pbg',
                    status: 'on time',
                  })}`}
                >
                  <Stat
                    color='text-green-700'
                    label='on time'
                    value={reports.pbgReports['on time']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'pbg',
                    status: 'about to expire',
                  })}`}
                >
                  <Stat
                    color='text-yellow-700'
                    label='about to expire'
                    value={reports.pbgReports['about to expire']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'pbg',
                    status: 'expired',
                  })}`}
                >
                  <Stat
                    color='text-red-700'
                    label='expired'
                    value={reports.pbgReports['expired']}
                  />
                </Link>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              APG Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'apg',
                    status: 'on time',
                  })}`}
                >
                  <Stat
                    color='text-green-700'
                    label='on time'
                    value={reports.apgReports['on time']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'apg',
                    status: 'about to expire',
                  })}`}
                >
                  <Stat
                    color='text-yellow-700'
                    label='about to expire'
                    value={reports.apgReports['about to expire']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'apg',
                    status: 'expired',
                  })}`}
                >
                  <Stat
                    color='text-red-700'
                    label='expired'
                    value={reports.apgReports['expired']}
                  />
                </Link>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              Insurance Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'insurance',
                    status: 'on time',
                  })}`}
                >
                  <Stat
                    color='text-green-700'
                    label='on time'
                    value={reports.insuranceReports['on time']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'insurance',
                    status: 'about to expire',
                  })}`}
                >
                  <Stat
                    color='text-yellow-700'
                    label='about to expire'
                    value={reports.insuranceReports['about to expire']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'insurance',
                    status: 'expired',
                  })}`}
                >
                  <Stat
                    color='text-red-700'
                    label='expired'
                    value={reports.insuranceReports['expired']}
                  />
                </Link>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              Work Schedule Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'workSchedule',
                    status: 'on time',
                  })}`}
                >
                  <Stat
                    color='text-green-700'
                    label='on time'
                    value={reports.workScheduleReports['on time']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'workSchedule',
                    status: 'about to expire',
                  })}`}
                >
                  <Stat
                    color='text-yellow-700'
                    label='about to expire'
                    value={reports.workScheduleReports['about to expire']}
                  />
                </Link>

                <Link
                  to={`/admin/contracts?${new URLSearchParams({
                    global: 'project opened',
                    flow: 'workSchedule',
                    status: 'expired',
                  })}`}
                >
                  <Stat
                    color='text-red-700'
                    label='expired'
                    value={reports.workScheduleReports['expired']}
                  />
                </Link>
              </section>
            </section>
          </section>
        </section>
      </section>
    </>
  );
}
