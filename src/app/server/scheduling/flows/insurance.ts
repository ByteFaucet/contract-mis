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
  flow: 'insurance',
  output: 'sms',
  to: 'contractor',
});
const reminderEmailRenderer = createFlowExceutor({
  flow: 'insurance',
  output: 'email',
  to: 'contractor',
});
const finalDeliverySMSRenderer = reminderSMSRenderer;
const finalDeliveryEmailRenderer = createFlowExceutor({
  flow: 'insurance',
  output: 'email',
  to: 'insurance',
});

// labor insurance renderers
const reminderLaborEmailRenderer = createFlowExceutor({
  flow: 'laborInsurance',
  output: 'email',
  to: 'contractor',
});
const finalDeliveryLaborEmailRenderer = createFlowExceutor({
  flow: 'laborInsurance',
  output: 'email',
  to: 'insurance',
});

// (transports)
const smsTransport = createSMSSender({
  errorMessage: '(failure): error sending contractor sms insurance',
  flow: 'INSURANCE',
});
const emailTransport = createEmailSender({
  errorMessage: '(failure): error sending email to contractor insurance',
  flow: 'INSURANCE',
});

async function reminderInsuranceFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportInsurance } = office.settings;
  if (transportInsurance === 'EMAIL' || transportInsurance === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportInsurance === 'ALL' || transportInsurance === 'SMS',
    transportInsurance === 'ALL' || transportInsurance === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    reminderSMSRenderer({
      contractNo: contract.contractNo,
      for: 'Equipment',
      projectName: contract.projectName,
      insuranceNo: contract.contractInsuranceNo,
      remainingDays: differenceInDays(
        new Date(contract.contractInsuranceCompletionDate!),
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
      subject: MAIL_TO_SUBJECTS['email/contractor/insurance'],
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
async function finalDeliveryInsuranceFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportInsurance } = office.settings;
  if (transportInsurance === 'EMAIL' || transportInsurance === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportInsurance === 'ALL' || transportInsurance === 'SMS',
    transportInsurance === 'ALL' || transportInsurance === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    finalDeliverySMSRenderer({
      contractNo: contract.contractNo,
      for: 'Equipment',
      projectName: contract.projectName,
      insuranceNo: contract.contractInsuranceNo,
      remainingDays: differenceInDays(
        new Date(contract.contractInsuranceCompletionDate!),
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

  if (canSendEmail && contract.contractInsuranceCompanyEmail) {
    await emailTransport({
      text: generateEmailRegards(office),
      subject: MAIL_TO_SUBJECTS['email/insurance/insurance'],
      officeId: office.id,
      raw: emailTemplate,
      template: await generatedHtmlToPdf({ html: emailTemplate }),
      to: contract.contractInsuranceCompanyEmail,
      cc: contract.contractorEmail
        ? `${contract.contractorEmail}\n${office.keyPersonEmails}`
        : '',
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
    });
  }
}

// (labor: insurance)
async function reminderLaborInsuranceFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportInsurance } = office.settings;
  if (transportInsurance === 'EMAIL' || transportInsurance === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportInsurance === 'ALL' || transportInsurance === 'SMS',
    transportInsurance === 'ALL' || transportInsurance === 'EMAIL',
  ];

  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    reminderSMSRenderer({
      contractNo: contract.contractNo,
      for: 'Labor',
      projectName: contract.projectName,
      insuranceNo: contract.laborInsuranceNo,
      remainingDays: differenceInDays(
        new Date(contract.laborInsuranceCompletionDate!),
        new Date()
      ),
    }),
    reminderLaborEmailRenderer(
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
      subject: MAIL_TO_SUBJECTS['email/contractor/laborInsurance'],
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
async function finalDeliveryLaborInsuranceFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. ask for the invoice
  let invoice;
  let { transportInsurance } = office.settings;
  if (transportInsurance === 'EMAIL' || transportInsurance === 'ALL') {
    invoice = await createInvoice({
      contractId: contract.id,
      officeId: office.id,
    });
  }

  // (intermediate) condition checks
  const [canSendSMS, canSendEmail] = [
    transportInsurance === 'ALL' || transportInsurance === 'SMS',
    transportInsurance === 'ALL' || transportInsurance === 'EMAIL',
  ];
  // 2. create renderers for sms and email
  const [smsTemplate, emailTemplate] = await Promise.all([
    finalDeliverySMSRenderer({
      contractNo: contract.contractNo,
      for: 'Labor',
      projectName: contract.projectName,
      insuranceNo: contract.laborInsuranceNo,
      remainingDays: differenceInDays(
        new Date(contract.laborInsuranceCompletionDate!),
        new Date()
      ),
    }),
    finalDeliveryLaborEmailRenderer(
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

  if (canSendEmail && contract.laborInsuranceCompanyEmail) {
    await emailTransport({
      text: generateEmailRegards(office),
      subject: MAIL_TO_SUBJECTS['email/insurance/laborInsurance'],
      officeId: office.id,
      raw: emailTemplate,
      template: await generatedHtmlToPdf({ html: emailTemplate }),
      to: contract.laborInsuranceCompanyEmail,
      cc: contract.contractorEmail
        ? `${contract.contractorEmail}\n${office.keyPersonEmails}`
        : '',
      eventType: 'AUTOMATIC',
      invoiceId: invoice?.id,
    });
  }
}

export {
  reminderInsuranceFlow,
  finalDeliveryInsuranceFlow,
  reminderLaborInsuranceFlow,
  finalDeliveryLaborInsuranceFlow,
};
