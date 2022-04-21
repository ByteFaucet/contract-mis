import {
  AdvancedPaymentGuarantee,
  BusinessFlow,
  Contract,
  EventType,
  Office,
  Prisma,
  Settings,
  TemplateType,
} from '@prisma/client';
import NepaliDate from 'nepali-date-converter';
import { toNepaliNumberString } from '~/client/shared/utils/form';
import { db } from '../db/index.server';

type EmailTemplateProps = {
  invoiceNo?: string;
  contract?: Contract;
  office: Office;
  apg?: AdvancedPaymentGuarantee;
};

function handleEmptyStates(value: any) {
  if (!value) return '...........................';
  return value;
}

function formatDate(date?: Date | null) {
  if (!date) return '...........................';
  return new NepaliDate(date).format('YYYY/MM/DD', 'np');
}

function emailPdfTitle() {
  return 'Email PDF Title';
}

function getEmailTemplateProps({
  office,
  contract,
  invoiceNo,
  apg,
}: EmailTemplateProps) {
  return {
    todayInNepali: new NepaliDate(new Date()).format('YYYY/MM/DD', 'np'),
    emblem:
      'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1644686916/contract-mis/Emblem-Nepal_mhwuk3.png',
    province: office.province,
    district: office.district,
    officePaSha: toNepaliNumberString(office.officePaSha),
    officeEmail: office.officeEmail,
    officeSign: office.officeHeadSign
      ?.split('')
      .map((char) => {
        if (char === '"') return '&quot;';
        return char;
      })
      .join(''),
    officeStamp: office.officeStamp
      ?.split('')
      .map((char) => {
        if (char === '"') return '&quot;';
        return char;
      })
      .join(''),
    pbgBankName: handleEmptyStates(contract?.pbgBankName),
    officeHeadPost: office.postOfficeHead.split('\n'),
    contractorName: handleEmptyStates(contract?.contractorName),
    projectName: handleEmptyStates(contract?.projectName),
    remainingDays: handleEmptyStates(contract?.contractorName),
    pbgNo: handleEmptyStates(contract?.pbgNo),
    insuranceNo: handleEmptyStates(contract?.contractInsuranceNo),
    contractNo: handleEmptyStates(contract?.contractNo),
    no: handleEmptyStates(apg?.no),
    bankName: handleEmptyStates(apg?.bankName),
    chanaNo: invoiceNo
      ? handleEmptyStates(toNepaliNumberString(invoiceNo))
      : '',
    downloadTitle: emailPdfTitle(),
    insuranceCompanyName: handleEmptyStates(
      contract?.contractInsuranceCompanyName
    ),
    workScheduleBankName: handleEmptyStates(contract?.workScheduleBankName),
    bankAccountNumber: office.bankAccountNumber,
    contractorAddress: handleEmptyStates(contract?.contractorAddress),
    officePhoneNumber: toNepaliNumberString(office.phoneNumber),
    laborInsuranceNo: handleEmptyStates(contract?.laborInsuranceNo),
    laborInsuranceCompanyName: handleEmptyStates(
      contract?.laborInsuranceCompanyName
    ),
    // dates,
    apgEndDate: formatDate(apg?.completionDate),
    pbgEndDate: formatDate(contract?.pbgCompletionDate),
    eotEndDate: formatDate(contract?.intendedCompletionDate),
    insuranceEndDate: formatDate(contract?.contractInsuranceCompletionDate),
    laborInsuranceEndDate: formatDate(contract?.laborInsuranceCompletionDate),

    workScheduleEndDate: formatDate(contract?.workScheduleEnd),
  };
}

async function withServerEvent() {
  let { id } = await db.serverEvents.create({
    data: {},
  });

  async function serverEventsUpdater(data: Prisma.ServerEventsUpdateInput) {
    return await db.serverEvents.update({
      where: {
        id,
      },
      data,
    });
  }

  return {
    setOfficeEvents: async (total: number) => {
      serverEventsUpdater({
        totalOfficeEvents: total,
      });
    },
    setContractEvents: async (total: number) => {
      serverEventsUpdater({
        totalContractEvents: total,
      });
    },
    setSuccessEvents: async (total: number) => {
      serverEventsUpdater({
        totalSuccessEvents: total,
      });
    },
    setFailedEvents: async (total: number) => {
      serverEventsUpdater({
        totalFailedEvents: total,
      });
    },
    setPendingEvents: async (total: number) => {
      serverEventsUpdater({
        totalPendingEvents: total,
      });
    },
    setSMSEvents: async (total: number) => {
      serverEventsUpdater({
        totalSMSEvents: total,
      });
    },
    setEmailEvents: async (total: number) => {
      serverEventsUpdater({
        totalEmailEvents: total,
      });
    },

    fetch: async () => {
      return await db.serverEvents.findUnique({
        where: { id },
      });
    },

    clean: async () => {
      return await db.serverEvents.delete({
        where: { id },
      });
    },
  };
}

type TransportFlowProps = {
  officeId: string;
  template: Buffer;
  raw: string;
  to: string;
  cc?: string | null;
  eventType?: EventType;
  invoiceId?: string;
};

type SenderProps = {
  flow: BusinessFlow;
  errorMessage: string;
};

async function withEvent(
  props: TransportFlowProps & { flow: BusinessFlow; templateType: TemplateType }
) {
  if (process.env.MOCK === 'enabled')
    return {
      id: '0',
      delivered: async () => {},
      failed: async () => {},
    };

  let eventType = props.eventType ?? 'AUTOMATIC';

  let { id } = await db.events.create({
    data: {
      office: {
        connect: {
          id: props.officeId,
        },
      },
      flow: props.flow,
      sentTemplate: props.raw,
      to: [...props.to.split('\n'), ...(props?.cc?.split(',') ?? [])].join(';'),
      templateType: props.templateType,
      status: 'PENDING',
      type: eventType,

      // (note): such that invoice mustn't be connected to an event
      ...(props.invoiceId
        ? {
            invoice: {
              connect: {
                id: props.invoiceId,
              },
            },
          }
        : {
            invoiceId: undefined,
          }),
    },
  });

  return {
    id,
    delivered: async () => {
      await db.events.update({
        where: {
          id,
        },
        data: {
          status: 'DELIVERED',
        },
      });
    },
    failed: async () => {
      await db.events.update({
        where: {
          id,
        },
        data: {
          status: 'FAILED',
        },
      });
    },
  };
}

function generateEmailRegards(office: Office & { settings: Settings }) {
  return `
  Regards,
  ${office.officeHead}
  Office Chief
  Infrastructure Development Office, ${office.district}
  `.trim();
}
export {
  withServerEvent,
  withEvent,
  getEmailTemplateProps,
  generateEmailRegards,
};
