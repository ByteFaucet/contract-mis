import {
  RadarChart as ReRadarChart,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  PolarAngleAxis,
  Legend,
  Tooltip,
} from 'recharts';
import { ChartProps } from '../../types';

export function RadarChart(props: ChartProps) {
  const { data, dataKey, valueKey } = props;

  const max = Math.max(...data.map(({ value }) => value));
  const min = Math.min(...data.map(({ value }) => value));

  return (
    <ReRadarChart outerRadius={90} width={730} height={250} data={data}>
      <PolarGrid />
      <PolarAngleAxis dataKey={dataKey} />
      <PolarRadiusAxis angle={30} domain={[min, max]} />
      <Radar
        name='No. of projects'
        dataKey={valueKey}
        stroke='#8884d8'
        fill='#8884d8'
        fillOpacity={0.6}
      />

      <Legend />
      <Tooltip />
    </ReRadarChart>
  );
}
