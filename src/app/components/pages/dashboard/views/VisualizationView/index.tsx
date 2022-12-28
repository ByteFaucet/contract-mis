import { DashboardViewsData } from '../types';

import { PieChart, BarChart, RadarChart, RadialChart } from './charts';

function transformDataPoints(
  data: DashboardViewsData['reports']['pbgReports'] & {
    openProjects?: number;
    closedProjects?: number;
  }
) {
  return Object.entries(data).map(([name, value]) => {
    return { name, value };
  });
}

const REPORT_LABELS = {
  contractReports: 'Project Status',
  pbgReports: 'PBG Reports',
  insuranceReports: 'Insurance Reports',
  workScheduleReports: 'Work Schedule Reports',
  apgReports: 'APG Reports',
} as const;

export default function VisualizationView(data: DashboardViewsData) {
  const reports = Object.entries(data.reports).map(([report, data]) => {
    const reportLabel =
      REPORT_LABELS?.[report as keyof typeof REPORT_LABELS] ?? 'unknown';
    return { label: reportLabel, data: transformDataPoints(data) };
  });

  return (
    <>
      {reports.map(({ data, label }) => {
        return (
          <section className='p-4 border rounded my-4'>
            <h2 className='text-xl font-bold text-gray-600 mb-4'>{label}</h2>
            <section
              style={{ width: '100%', height: '800px' }}
              className='grid grid-cols-2 divide-x-2 divide-y-2'
            >
              <BarChart data={data} dataKey='name' valueKey='value' />
              <PieChart data={data} dataKey='name' valueKey='value' />
              <RadarChart data={data} dataKey='name' valueKey='value' />
              <RadialChart data={data} dataKey='name' valueKey='value' />
            </section>
          </section>
        );
      })}
    </>
  );
}
