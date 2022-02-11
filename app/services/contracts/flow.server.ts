import { BusinessFlow, EventType, TemplateType } from '@prisma/client';
import { db } from '../../utils/db.server';
import { sendSMS } from '../sms.service';

type TransportFlowProps = {
  template: Buffer;
  raw: string;
  to: string;
  cc?: string;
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
      await sendSMS({
        text: props.template.toString(),
        to: `${props.to},${props.cc}`,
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
    return async (props: TransportFlowProps) => {
      let event = await withEvent({
        ...props,
        flow: emailSenderProps.flow,
        templateType: 'EMAIL',
      });

      try {
        // (todo): Add different flow with attachment sending email
        // also need cc functionality
        await event.delivered();
      } catch (error) {
        console.log(emailSenderProps.errorMessage, error);
        await event.failed();
      }
    };
  };
}

const eotContractorSMSFlow = createSMSSender({
  flow: 'END_OF_TIME',
  errorMessage: '(failure): error sending contractor sms eot',
});

const pbgContractorSMSFlow = createSMSSender({
  flow: 'PERFORMANCE_BANK_GUARANTEE',
  errorMessage: '(failure): error sending contractor sms pbg',
});

const apgContractorSMSFlow = createSMSSender({
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
  errorMessage: '(failure): error sending contractor sms apg',
});

const insuranceContractorSMSFlow = createSMSSender({
  flow: 'INSURANCE',
  errorMessage: '(failure): error sending contractor sms insurance',
});

const workScheduleContractorSMSFlow = createSMSSender({
  flow: 'WORK_SCHEDULE',
  errorMessage: '(failure): error sending contractor sms insurance',
});

const eotContractorEmailFlow = createEmailSender({
  errorMessage: '(failure): error sending email to contractor eot',
  flow: 'END_OF_TIME',
});
const pbgContractorEmailFlow = createEmailSender({
  errorMessage: '(failure): error sending email to contractor pbg',
  flow: 'PERFORMANCE_BANK_GUARANTEE',
});
const pbgBankEmailFlow = createEmailSender({
  errorMessage: '(failure): error sending email to bank pbg',
  flow: 'PERFORMANCE_BANK_GUARANTEE',
});
const apgContractoEmailFlow = createEmailSender({
  errorMessage: '(failure): error sending email to contractor apg',
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
});
const apgBankEmailFlow = createEmailSender({
  errorMessage: '(failure): error sending email to bank apg',
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
});

export {
  eotContractorSMSFlow,
  pbgContractorSMSFlow,
  apgContractorSMSFlow,
  insuranceContractorSMSFlow,
  workScheduleContractorSMSFlow,
  eotContractorEmailFlow,
  pbgContractorEmailFlow,
  pbgBankEmailFlow,
  apgContractoEmailFlow,
  apgBankEmailFlow,
};
