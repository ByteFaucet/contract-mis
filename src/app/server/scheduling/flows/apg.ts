import {
  AdvancedPaymentGuarantee,
  Contract,
  Office,
  Settings,
} from '@prisma/client';
import { differenceInDays } from 'date-fns';
import { createInvoice } from '~/server/services/invoice';
import { createFlowExceutor } from '../core';
import { generatedHtmlToPdf } from '../generators/pdf';
import { createEmailSender, createSMSSender } from '../sender';
import { generateEmailRegards, getEmailTemplateProps } from '../utils';
import { MAIL_TO_SUBJECTS } from './common/subjects';

// (renderers)
const reminderSMSRenderer = createFlowExceutor({
  flow: 'apg',
  output: 'sms',
  to: 'contractor',
});
const reminderEmailRenderer = createFlowExceutor({
  flow: 'apg',
  output: 'email',
  to: 'contractor',
});
const finalDeliverySMSRenderer = reminderSMSRenderer;
const finalDeliveryEmailRenderer = createFlowExceutor({
  flow: 'apg',
  output: 'email',
  to: 'bank',
});

// (transports)
const smsTransport = createSMSSender({
  errorMessage: '(failure): error sending contractor sms apg',
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
});
const emailTransport = createEmailSender({
  errorMessage: '(failure): error sending email to contractor apg',
  flow: 'ADVANCED_PAYMENT_GUARANTEE',
});

async function reminderApgFlow(
  contract: Contract,
  office: Office & { settings: Settings },
  apg: (AdvancedPaymentGuarantee & { contract: Contract }) | null
) {
  if (!apg) {
    console.log("(error): APG wasn't provided for apg flow");
    return;
  }
  // 1. ask for the invoice
  let invoice;
  let { transportApg } = office.settings;
  if (transportApg === 'EMAIL' || transportApg === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportApg === 'ALL' || transportApg === 'SMS',
    transportApg === 'ALL' || transportApg === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    reminderSMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      no: apg.no,
      remainingDays: differenceInDays(new Date(apg.completionDate), new Date()),
    }),
    reminderEmailRenderer(
      getEmailTemplateProps({
        invoiceNo: String(invoice?.trackableId),
        office,
        contract,
        apg,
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
      officeId: office.id,
      raw: emailTemplate,
      template: await generatedHtmlToPdf({ html: emailTemplate }),
      to: contract.contractorEmail,
      cc: office.keyPersonEmails,
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
      subject: MAIL_TO_SUBJECTS['email/contractor/apg'],
    });
  }
}

async function finalDeliveryApgFlow(
  contract: Contract,
  office: Office & { settings: Settings },
  apg: (AdvancedPaymentGuarantee & { contract: Contract }) | null
) {
  if (!apg) {
    console.log("(error): APG wasn't provided for apg flow");
    return;
  }

  // 1. ask for the invoice
  let invoice;
  let { transportApg } = office.settings;
  if (transportApg === 'EMAIL' || transportApg === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportApg === 'ALL' || transportApg === 'SMS',
    transportApg === 'ALL' || transportApg === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    finalDeliverySMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      no: apg.no,
      remainingDays: differenceInDays(new Date(apg.completionDate), new Date()),
    }),
    finalDeliveryEmailRenderer(
      getEmailTemplateProps({
        invoiceNo: String(invoice?.trackableId),
        office,
        contract,
        apg,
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

  if (canSendEmail && apg.bankEmail) {
    await emailTransport({
      text: generateEmailRegards(office),
      officeId: office.id,
      raw: emailTemplate,
      template: await generatedHtmlToPdf({ html: emailTemplate }),
      to: apg.bankEmail,
      cc: contract.contractorEmail
        ? `${contract.contractorEmail}\n${office.keyPersonEmails}`
        : '',
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
      subject: MAIL_TO_SUBJECTS['email/bank/apg'],
    });
  }
}

export { reminderApgFlow, finalDeliveryApgFlow };
