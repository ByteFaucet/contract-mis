import { ChartProps } from '../../types';
import {
  Bar,
  BarChart as ReBarChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { COLORS } from './constants';

export function BarChart(props: ChartProps) {
  const { data, dataKey, valueKey } = props;
  return (
    <ResponsiveContainer>
      <ReBarChart data={data}>
        <CartesianGrid strokeDasharray='3 3' />
        <Bar dataKey={valueKey} label='No of projects'>
          {data.map((props, index) => {
            const fillColor = COLORS[props.name as keyof typeof COLORS];
            return <Cell key={`cell-${index}`} fill={fillColor} />;
          })}
        </Bar>
        <XAxis dataKey={dataKey} />
        <YAxis />
        <Tooltip />
      </ReBarChart>
    </ResponsiveContainer>
  );
}
