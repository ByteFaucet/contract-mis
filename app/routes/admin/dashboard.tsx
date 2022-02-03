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
import { IssueReopenedIcon, LinkIcon } from '@primer/octicons-react';
import clsx from 'clsx';
import {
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

type LoaderData = {
  reports: Awaited<ReturnType<typeof generateDashboardReports>>;
};

export let loader: LoaderFunction = async ({ request }) => {
  let user = (await authenticator.isAuthenticated(request, {
    failureRedirect: '/auth/logout',
  })) as TAuthenticationUser;

  return json({
    reports: await generateDashboardReports(user.office.id),
  } as LoaderData);
};

export default function DashboardLayout() {
  let { reports } = useLoaderData<LoaderData>();

  return (
    <>
      <AppHeader title='Dashboard' />
      <section className='flex w-full justify-center gap-12 mb-4'>
        <section className='grid gap-2'>
          <Badge size='xl' color='green' variant='filled'>
            opened project
          </Badge>
          <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
            {reports.contractReports['openProjects']}
          </p>
        </section>
        <section className='grid gap-2'>
          <Badge size='xl' color='red' variant='filled'>
            closed project
          </Badge>
          <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
            {reports.contractReports['closedProjects']}
          </p>
        </section>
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
                <section className='grid gap-2'>
                  <Badge size='xl' color='green' variant='filled'>
                    on time
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.contractReports['on time']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='yellow' variant='filled'>
                    about to expire
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.contractReports['about to expire']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='red' variant='filled'>
                    expired
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.contractReports['expired']}
                  </p>
                </section>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              PBG Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <section className='grid gap-2'>
                  <Badge size='xl' color='green' variant='filled'>
                    on time
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.pbgReports['on time']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='yellow' variant='filled'>
                    about to expire
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.pbgReports['about to expire']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='red' variant='filled'>
                    expired
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.pbgReports['expired']}
                  </p>
                </section>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              APG Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <section className='grid gap-2'>
                  <Badge size='xl' color='green' variant='filled'>
                    on time
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.apgReports['on time']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='yellow' variant='filled'>
                    about to expire
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.apgReports['about to expire']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='red' variant='filled'>
                    expired
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.apgReports['expired']}
                  </p>
                </section>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              Insurance Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <section className='grid gap-2'>
                  <Badge size='xl' color='green' variant='filled'>
                    on time
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.insuranceReports['on time']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='yellow' variant='filled'>
                    about to expire
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.insuranceReports['about to expire']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='red' variant='filled'>
                    expired
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.insuranceReports['expired']}
                  </p>
                </section>
              </section>
            </section>
          </section>
          <section className='p-4 border rounded'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>
              Work Schedule Reports
            </h2>
            <section>
              <section className='grid grid-cols-2 gap-4 max-w-lg'>
                <section className='grid gap-2'>
                  <Badge size='xl' color='green' variant='filled'>
                    on time
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.workScheduleReports['on time']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='yellow' variant='filled'>
                    about to expire
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.workScheduleReports['about to expire']}
                  </p>
                </section>
                <section className='grid gap-2'>
                  <Badge size='xl' color='red' variant='filled'>
                    expired
                  </Badge>
                  <p className='text-lg text-gray-800 font-noto font-semibold text-center'>
                    {reports.workScheduleReports['expired']}
                  </p>
                </section>
              </section>
            </section>
          </section>
        </section>

        <section>
          <h2 className='font-bold text-gray-700 text-2xl mb-2'>Quick Links</h2>
          <QuickLink to='/admin/contracts?page=2' label='Go to page 2' />
          <QuickLink to='/admin/contracts?page=3' label='Go to page 3' />
          <QuickLink to='/admin/contracts?page=4' label='Go to page 4' />
          <QuickLink to='/admin/contracts?page=5' label='Go to page 5' />
        </section>
      </section>
    </>
  );
}
