import type { generateDashboardReports } from '~/server/services/index.server';

export type DashboardViewsData = {
  reports: Awaited<ReturnType<typeof generateDashboardReports>>;
  fiscalYears: string[];
};
