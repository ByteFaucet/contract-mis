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
  flow: 'eot',
  output: 'sms',
  to: 'contractor',
});
const reminderEmailRenderer = createFlowExceutor({
  flow: 'eot',
  output: 'email',
  to: 'contractor',
});
const finalDeliverySMSRenderer = reminderSMSRenderer;
const finalDeliveryEmailRenderer = reminderEmailRenderer;

// (transports)
const smsTransport = createSMSSender({
  errorMessage: '(failure): error sending contractor sms eot',
  flow: 'END_OF_TIME',
});
const emailTransport = createEmailSender({
  errorMessage: '(failure): error sending email to contractor eot',
  flow: 'END_OF_TIME',
});

async function reminderEotFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportEot } = office.settings;
  if (transportEot === 'EMAIL' || transportEot === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportEot === 'ALL' || transportEot === 'SMS',
    transportEot === 'ALL' || transportEot === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    reminderSMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      remainingDays: differenceInDays(
        new Date(contract.intendedCompletionDate),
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
      subject: MAIL_TO_SUBJECTS['email/contractor/eot'],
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
async function finalDeliveryEotFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportEot } = office.settings;
  if (transportEot === 'EMAIL' || transportEot === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportEot === 'ALL' || transportEot === 'SMS',
    transportEot === 'ALL' || transportEot === 'EMAIL',
  ];
  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    finalDeliverySMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      remainingDays: differenceInDays(
        new Date(contract.intendedCompletionDate),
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

  if (canSendEmail && contract.contractorEmail) {
    await emailTransport({
      text: generateEmailRegards(office),
      subject: MAIL_TO_SUBJECTS['email/contractor/eot'],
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

export { reminderEotFlow, finalDeliveryEotFlow };
