import { db } from '~/server/db/index.server';

import type { Prisma } from '@prisma/client';
import { generateThresholdFromSettings, createFilterQueries } from './utils';

type APGReportGeneratorProps = {
  type: 'APG';
  query: {
    'about to expire': Prisma.AdvancedPaymentGuaranteeWhereInput;
    'on time': Prisma.AdvancedPaymentGuaranteeWhereInput;
    expired: Prisma.AdvancedPaymentGuaranteeWhereInput;
  };
};

type ContractReportGeneratorProps = {
  type: 'CONTRACTS';
  query: {
    'about to expire': Prisma.ContractWhereInput;
    'on time': Prisma.ContractWhereInput;
    expired: Prisma.ContractWhereInput;
  };
};

type ReportGeneratorProps =
  | APGReportGeneratorProps
  | ContractReportGeneratorProps;

async function countContracts(
  officeId: string,
  filters: Prisma.ContractWhereInput
) {
  return await db.contract.count({
    where: {
      ...filters,
      officeId,
    },
  });
}
async function countAPG(
  officeId: string,
  filters: Prisma.AdvancedPaymentGuaranteeWhereInput
) {
  return await db.advancedPaymentGuarantee.count({
    where: {
      ...filters,
      isClosed: false,
      officeId,
    },
  });
}

async function generateReport(officeId: string, props: ReportGeneratorProps) {
  let { type } = props;

  switch (type) {
    case 'APG':
      const { query: apgQueries } = props as APGReportGeneratorProps;

      let [expiredAPG, aboutToExpireAPG, onTimeAPG] = await Promise.all([
        countAPG(officeId, apgQueries['expired']),
        countAPG(officeId, apgQueries['about to expire']),
        countAPG(officeId, apgQueries['on time']),
      ]);

      return {
        'about to expire': aboutToExpireAPG,
        'on time': onTimeAPG,
        expired: expiredAPG,
      };
    case 'CONTRACTS':
      const { query: contractQueries } = props as ContractReportGeneratorProps;
      let [expired, aboutToExpire, onTime] = await Promise.all([
        countContracts(officeId, contractQueries['expired']),
        countContracts(officeId, contractQueries['about to expire']),
        countContracts(officeId, contractQueries['on time']),
      ]);
      return {
        'about to expire': aboutToExpire,
        'on time': onTime,
        expired,
      };
  }
}

async function generateDashboardReports(officeId: string) {
  let threshold = await generateThresholdFromSettings(officeId);
  let queries = await createFilterQueries(threshold);

  let [
    contractReports,
    pbgReports,
    insuranceReports,
    workScheduleReports,
    apgReports,
    closedProjects,
    openProjects,
  ] = await Promise.all([
    generateReport(officeId, {
      type: 'CONTRACTS',
      query: queries.contractsReportsQuery,
    }),
    generateReport(officeId, {
      type: 'CONTRACTS',
      query: queries.pbgReportsQuery,
    }),
    generateReport(officeId, {
      type: 'CONTRACTS',
      query: queries.insuranceQuery,
    }),
    generateReport(officeId, {
      type: 'CONTRACTS',
      query: queries.workScheduleQuery,
    }),
    generateReport(officeId, {
      type: 'APG',
      query: queries.apgQuery,
    }),
    countContracts(officeId, {
      isContractClosed: true,
    }),
    countContracts(officeId, {
      isContractClosed: false,
    }),
  ]);

  return {
    contractReports: {
      ...contractReports,
      closedProjects,
      openProjects,
    },
    pbgReports,
    insuranceReports,
    workScheduleReports,
    apgReports,
  };
}

export { generateDashboardReports };
