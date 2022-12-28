import { ChartProps } from '../../types';
import {
  Bar,
  BarChart as ReBarChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export function BarChart(props: ChartProps) {
  const { data, dataKey, valueKey } = props;
  return (
    <ResponsiveContainer>
      <ReBarChart data={data}>
        <CartesianGrid strokeDasharray='3 3' />
        <Bar dataKey={valueKey} label='No of projects' fill='#8884d8' />
        <XAxis dataKey={dataKey} />
        <YAxis />
        <Tooltip />
        <Legend values='Linear Graph' />
      </ReBarChart>
    </ResponsiveContainer>
  );
}
