import { Cell, Legend, RadialBar, RadialBarChart, Tooltip } from 'recharts';
import { ChartProps } from '../../types';
import { COLORS } from './constants';

export function RadialChart(props: ChartProps) {
  const { data, valueKey } = props;
  return (
    <RadialBarChart
      width={730}
      height={250}
      innerRadius='10%'
      outerRadius='80%'
      data={data}
      startAngle={180}
      endAngle={0}
    >
      <RadialBar
        label={{ fill: '#666', position: 'insideStart' }}
        background
        dataKey={valueKey}
      >
        {data.map((props, index) => {
          const fillColor = COLORS[props.name as keyof typeof COLORS];
          return <Cell key={`cell-${index}`} fill={fillColor} />;
        })}
      </RadialBar>
      <Tooltip />
    </RadialBarChart>
  );
}
