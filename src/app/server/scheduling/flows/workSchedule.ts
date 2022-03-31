import { Contract, Office, Settings } from '@prisma/client';
import { differenceInDays } from 'date-fns';
import { createInvoice } from '~/server/services/invoice';
import { createFlowExceutor } from '../core';
import { createEmailSender, createSMSSender } from '../sender';
import { getEmailTemplateProps } from '../utils';

// (renderers)
const reminderSMSRenderer = createFlowExceutor({
  flow: 'workSchedule',
  output: 'sms',
  to: 'contractor',
});
const reminderEmailRenderer = createFlowExceutor({
  flow: 'workSchedule',
  output: 'email',
  to: 'contractor',
});
const finalDeliverySMSRenderer = reminderSMSRenderer;
const finalDeliveryEmailRenderer = createFlowExceutor({
  flow: 'workSchedule',
  output: 'email',
  to: 'bank',
});

// (transports)
const smsTransport = createSMSSender({
  errorMessage: '(failure): error sending contractor sms workSchedule',
  flow: 'WORK_SCHEDULE',
});
const emailTransport = createEmailSender({
  errorMessage: '(failure): error sending email to contractor workSchedule',
  flow: 'WORK_SCHEDULE',
});

async function reminderWorkScheduleFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  const invoice = await createInvoice({
    contractId: contract.id,
    officeId: office.id,
  });

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    reminderSMSRenderer({
      projectName: contract.projectName,
      remainingDays: differenceInDays(
        new Date(contract.workScheduleEnd!),
        new Date()
      ),
    }),
    reminderEmailRenderer(
      getEmailTemplateProps({
        invoiceNo: String(invoice.trackableId),
        office,
        contract,
      })
    ),
  ]);

  // 3. transport the notifications through sms and email
}
async function finalDeliveryWorkScheduleFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  const invoice = await createInvoice({
    contractId: contract.id,
    officeId: office.id,
  });

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    finalDeliverySMSRenderer({
      projectName: contract.projectName,
      remainingDays: differenceInDays(
        new Date(contract.workScheduleEnd!),
        new Date()
      ),
    }),
    finalDeliveryEmailRenderer(
      getEmailTemplateProps({
        invoiceNo: String(invoice.trackableId),
        office,
        contract,
      })
    ),
  ]);

  // 3. transport the notifications through sms and email
}

export { reminderWorkScheduleFlow, finalDeliveryWorkScheduleFlow };
