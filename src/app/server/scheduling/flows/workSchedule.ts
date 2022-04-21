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
  let invoice;
  let { transportWorkSchedule } = office.settings;
  if (transportWorkSchedule === 'EMAIL' || transportWorkSchedule === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportWorkSchedule === 'ALL' || transportWorkSchedule === 'SMS',
    transportWorkSchedule === 'ALL' || transportWorkSchedule === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    reminderSMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      remainingDays: differenceInDays(
        new Date(contract.workScheduleEnd!),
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
      subject: MAIL_TO_SUBJECTS['email/contractor/workSchedule'],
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
async function finalDeliveryWorkScheduleFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportWorkSchedule } = office.settings;
  if (transportWorkSchedule === 'EMAIL' || transportWorkSchedule === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportWorkSchedule === 'ALL' || transportWorkSchedule === 'SMS',
    transportWorkSchedule === 'ALL' || transportWorkSchedule === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    finalDeliverySMSRenderer({
      contractNo: contract.contractNo,
      projectName: contract.projectName,
      remainingDays: differenceInDays(
        new Date(contract.workScheduleEnd!),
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

  if (canSendEmail && contract.workScheduleBankEmail) {
    await emailTransport({
      text: generateEmailRegards(office),
      subject: MAIL_TO_SUBJECTS['email/contractor/workSchedule'],
      officeId: office.id,
      raw: emailTemplate,
      template: await generatedHtmlToPdf({ html: emailTemplate }),
      to: contract.workScheduleBankEmail,
      cc: contract.contractorEmail
        ? `${contract.contractorEmail}\n${office.keyPersonEmails}`
        : '',
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
    });
  }
}

export {
  reminderWorkScheduleFlow,
  // (note): such that both reminder and final delivery for workSchedule is the same flow.
  reminderWorkScheduleFlow as finalDeliveryWorkScheduleFlow,
};
