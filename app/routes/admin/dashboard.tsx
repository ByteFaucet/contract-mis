// components
import { Group, Paper, SimpleGrid, Text } from '@mantine/core';
import { Link } from 'remix';
import { UnderContruction } from '~/components/common';

type StatisticCardProps = {
  title: string;
  value: number;
  status: 'on going' | 'about to expire' | 'expired';
};

function StatisticCard(props: StatisticCardProps) {
  const params = new URLSearchParams({
    status: props.status,
  });
  return (
    <Paper shadow='xl' className='p-4'>
      <Link to={`/admin/contracts?${params.toString()}`} prefetch='intent'>
        <Group direction='row' align='center'>
          <Text size='lg'>{props.title}</Text>
          <Text size='lg'>{props.value}</Text>
        </Group>
      </Link>
    </Paper>
  );
}

export default function DashboardLayout() {
  return (
    <section className='grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'>
      <StatisticCard
        title={`Contracts About to expire`}
        value={500}
        status='about to expire'
      />
      <StatisticCard
        title={`Ongoing Contracts`}
        value={500}
        status='on going'
      />
      <StatisticCard title={`Expired Contracts`} value={500} status='expired' />
    </section>
  );
}
