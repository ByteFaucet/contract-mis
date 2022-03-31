import { Contract, Office, Settings } from '@prisma/client';
import { differenceInDays } from 'date-fns';
import { createInvoice } from '~/server/services/invoice';
import { createFlowExceutor } from '../core';
import { createEmailSender, createSMSSender } from '../sender';
import { getEmailTemplateProps } from '../utils';

// (renderers)
const reminderSMSRenderer = createFlowExceutor({
  flow: 'pbg',
  output: 'sms',
  to: 'contractor',
});
const reminderEmailRenderer = createFlowExceutor({
  flow: 'pbg',
  output: 'email',
  to: 'contractor',
});
const finalDeliverySMSRenderer = reminderSMSRenderer;
const finalDeliveryEmailRenderer = createFlowExceutor({
  flow: 'pbg',
  output: 'email',
  to: 'bank',
});

// (transports)
const smsTransport = createSMSSender({
  errorMessage: '(failure): error sending contractor sms pbg',
  flow: 'PERFORMANCE_BANK_GUARANTEE',
});
const emailTransport = createEmailSender({
  errorMessage: '(failure): error sending email to contractor pbg',
  flow: 'PERFORMANCE_BANK_GUARANTEE',
});

async function reminderPbgFlow(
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
      pbgNo: contract.pbgNo,
      remainingDays: differenceInDays(
        new Date(contract.pbgCompletionDate!),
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
async function finalDeliveryPbgFlow(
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
      pbgNo: contract.pbgNo,
      remainingDays: differenceInDays(
        new Date(contract.pbgCompletionDate!),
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

export { reminderPbgFlow, finalDeliveryPbgFlow };
