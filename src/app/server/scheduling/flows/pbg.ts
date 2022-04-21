import { Contract, Office, Settings } from '@prisma/client';
import { differenceInDays } from 'date-fns';
import { createInvoice } from '~/server/services/invoice';
import { createFlowExceutor } from '../core';
import { generatedHtmlToPdf } from '../generators/pdf';
import { createEmailSender, createSMSSender } from '../sender';
import { generateEmailRegards, getEmailTemplateProps } from '../utils';
import { MAIL_TO_SUBJECTS } from './common/subjects';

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
  let invoice;
  let { transportPbg } = office.settings;
  if (transportPbg === 'EMAIL' || transportPbg === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportPbg === 'ALL' || transportPbg === 'SMS',
    transportPbg === 'ALL' || transportPbg === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    reminderSMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      pbgNo: contract.pbgNo,
      remainingDays: differenceInDays(
        new Date(contract.pbgCompletionDate!),
        new Date()
      ),
    }),
    reminderEmailRenderer(
      getEmailTemplateProps({
        invoiceNo: String(invoice?.trackableId),
        office,
        contract,
      })
    ),
  ]);
  // 3. transport the notifications through sms and email

  if (canSendSMS && contract.contractorPhone) {
    await smsTransport({
      officeId: office.id,
      raw: smsTemplate,
      template: Buffer.from(smsTemplate),
      to: contract.contractorPhone,
      cc: office.keyPersonPhoneNumbers,
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
    });
  }

  if (canSendEmail && contract.contractorEmail) {
    await emailTransport({
      text: generateEmailRegards(office),
      subject: MAIL_TO_SUBJECTS['email/contractor/pbg'],
      officeId: office.id,
      raw: emailTemplate,
      template: await generatedHtmlToPdf({ html: emailTemplate }),
      to: contract.contractorEmail,
      cc: office.keyPersonEmails,
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
    });
  }
}
async function finalDeliveryPbgFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportPbg } = office.settings;
  if (transportPbg === 'EMAIL' || transportPbg === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportPbg === 'ALL' || transportPbg === 'SMS',
    transportPbg === 'ALL' || transportPbg === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    finalDeliverySMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      pbgNo: contract.pbgNo,
      remainingDays: differenceInDays(
        new Date(contract.pbgCompletionDate!),
        new Date()
      ),
    }),
    finalDeliveryEmailRenderer(
      getEmailTemplateProps({
        invoiceNo: String(invoice?.trackableId),
        office,
        contract,
      })
    ),
  ]);

  // 3. transport the notifications through sms and email

  if (canSendSMS && contract.contractorPhone) {
    await smsTransport({
      officeId: office.id,
      raw: smsTemplate,
      template: Buffer.from(smsTemplate),
      to: contract.contractorPhone,
      cc: office.keyPersonPhoneNumbers,
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
    });
  }

  if (canSendEmail && contract.pbgBankEmail) {
    await emailTransport({
      text: generateEmailRegards(office),
      subject: MAIL_TO_SUBJECTS['email/bank/pbg'],
      officeId: office.id,
      raw: emailTemplate,
      template: await generatedHtmlToPdf({ html: emailTemplate }),
      to: contract.pbgBankEmail,
      cc: contract.contractorEmail
        ? `${contract.contractorEmail}\n${office.keyPersonEmails}`
        : '',
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
    });
  }
}

export { reminderPbgFlow, finalDeliveryPbgFlow };
