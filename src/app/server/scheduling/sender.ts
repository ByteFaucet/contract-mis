import { BusinessFlow, EventType, TemplateType } from '@prisma/client';
import { db } from '~/server/db/index.server';
import * as Transport from './transports';

type TransportFlowProps = {
  officeId: string;
  template: Buffer;
  raw: string;
  to: string;
  cc?: string | null;
  eventType?: EventType;
};
type SenderProps = {
  flow: BusinessFlow;
  errorMessage: string;
};

async function withEvent(
  props: TransportFlowProps & { flow: BusinessFlow; templateType: TemplateType }
) {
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
      to: [props.to, ...(props?.cc?.split(',') ?? [])].join(';'),
      templateType: props.templateType,
      status: 'PENDING',
      type: eventType,
    },
  });

  return {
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

function createSMSSender(smsSenderProps: SenderProps) {
  return async (props: TransportFlowProps) => {
    let event = await withEvent({
      ...props,
      flow: smsSenderProps.flow,
      templateType: 'SMS',
    });

    try {
      let to = props?.cc
        ? `${props.to},${props.cc.split('\n').join(',')}`
        : `${props.to}`;

      await Transport.sendSMS({
        text: props.template.toString(),
        to,
      });
      console.log('[Transporting SMS]', {
        text: props.template.toString(),
        to,
      });
      await event.delivered();
    } catch (error) {
      console.log(smsSenderProps.errorMessage, error);
      await event.failed();
    }
  };
}

function createEmailSender(emailSenderProps: SenderProps) {
  return async (props: TransportFlowProps) => {
    let event = await withEvent({
      ...props,
      flow: emailSenderProps.flow,
      templateType: 'EMAIL',
    });

    try {
      // (todo): Add different flow with attachment sending email
      // also need cc functionality
      await Transport.sendMail({
        from: '',
        subject: '',
        text: '',
        to: '',
        cc: '',
      });
      await event.delivered();
    } catch (error) {
      console.log(emailSenderProps.errorMessage, error);
      await event.failed();
    }
  };
}

const sendSMSContractorEot = createSMSSender({
  flow: 'END_OF_TIME',
  errorMessage: '(failure): error sending contractor sms eot',
});

const sendSMSContractorPbg = createSMSSender({
  flow: 'PERFORMANCE_BANK_GUARANTEE',
  errorMessage: '(failure): error sending contractor sms pbg',
});

const sendSMSContractorApg = createSMSSender({
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
  errorMessage: '(failure): error sending contractor sms apg',
});

const sendSMSContractorInsurance = createSMSSender({
  flow: 'INSURANCE',
  errorMessage: '(failure): error sending contractor sms insurance',
});

const sendSMSContractorworkSchedule = createSMSSender({
  flow: 'WORK_SCHEDULE',
  errorMessage: '(failure): error sending contractor sms insurance',
});

const sendEmailContractorEot = createEmailSender({
  errorMessage: '(failure): error sending email to contractor eot',
  flow: 'END_OF_TIME',
});
const sendEmailContractorPbg = createEmailSender({
  errorMessage: '(failure): error sending email to contractor pbg',
  flow: 'PERFORMANCE_BANK_GUARANTEE',
});
const sendEmailBankPbg = createEmailSender({
  errorMessage: '(failure): error sending email to bank pbg',
  flow: 'PERFORMANCE_BANK_GUARANTEE',
});
const sendEmailContractorApg = createEmailSender({
  errorMessage: '(failure): error sending email to contractor apg',
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
});
const sendEmailBankApg = createEmailSender({
  errorMessage: '(failure): error sending email to bank apg',
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
});

export {
  sendSMSContractorEot,
  sendSMSContractorPbg,
  sendSMSContractorApg,
  sendSMSContractorInsurance,
  sendSMSContractorworkSchedule,
  sendEmailContractorEot,
  sendEmailContractorPbg,
  sendEmailBankPbg,
  sendEmailContractorApg,
  sendEmailBankApg,
};
