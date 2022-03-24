import {
  Contract,
  Settings,
  Office,
  AdvancedPaymentGuarantee,
} from '@prisma/client';
import {
  sendSMSContractorEot,
  sendSMSContractorPbg,
  sendSMSContractorApg,
  sendSMSContractorInsurance,
  sendSMSContractorworkSchedule,
} from './sender';
import fs from 'fs/promises';
import path from 'path';
import { createFlowExceutor } from './core';
import { differenceInDays } from 'date-fns';

export async function eotContractorFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
  let smsRenderer = createFlowExceutor({
    flow: 'eot',
    output: 'sms',
    to: 'contractor',
  });
  let sms = await smsRenderer({
    projectName: contract.projectName,
    contractNo: contract.contractNo,
    remainingDays: differenceInDays(
      new Date(contract.intendedCompletionDate),
      new Date()
    ),
  });
  await sendSMSContractorEot({
    officeId: office.id,
    raw: sms,
    template: Buffer.from(sms),
    to: contract.contractorPhone,
    cc: office.keyPersonPhoneNumbers,
  });
}

export async function pbgContractorFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
  let smsRenderer = createFlowExceutor({
    flow: 'pbg',
    output: 'sms',
    to: 'contractor',
  });
  let sms = await smsRenderer({
    projectName: contract.projectName,
    pbgNo: contract.pbgNo,
    remainingDays: differenceInDays(
      new Date(contract.pbgCompletionDate),
      new Date()
    ),
  });
  await sendSMSContractorPbg({
    officeId: office.id,
    raw: sms,
    template: Buffer.from(sms),
    to: contract.contractorPhone,
    cc: office.keyPersonPhoneNumbers,
  });
}
export async function pbgBankFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  return await pbgContractorFlow(contract, office);
}

export async function insuranceContractorFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
  let smsRenderer = createFlowExceutor({
    flow: 'insurance',
    output: 'sms',
    to: 'contractor',
  });
  let sms = await smsRenderer({
    for: 'Equipment',
    projectName: contract.projectName,
    insuranceNo: contract.contractInsuranceNo,
    remainingDays: differenceInDays(
      new Date(contract.contractInsuranceCompletionDate),
      new Date()
    ),
  });
  await sendSMSContractorInsurance({
    officeId: office.id,
    raw: sms,
    template: Buffer.from(sms),
    to: contract.contractorPhone,
    cc: office.keyPersonPhoneNumbers,
  });
}
export async function insuranceFinalFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  return await insuranceContractorFlow(contract, office);
}

export async function laborInsuranceContractorFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
  let smsRenderer = createFlowExceutor({
    flow: 'insurance',
    output: 'sms',
    to: 'contractor',
  });
  let sms = await smsRenderer({
    for: 'Labor',
    projectName: contract.projectName,
    insuranceNo: contract.laborInsuranceNo,
    remainingDays: differenceInDays(
      new Date(contract.laborInsuranceCompletionDate),
      new Date()
    ),
  });
  await sendSMSContractorInsurance({
    officeId: office.id,
    raw: sms,
    template: Buffer.from(sms),
    to: contract.contractorPhone,
    cc: office.keyPersonPhoneNumbers,
  });
}
export async function laborInsuranceFinalFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  return await laborInsuranceContractorFlow(contract, office);
}

export async function workScheduleContractorFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
  let smsRenderer = createFlowExceutor({
    flow: 'workSchedule',
    output: 'sms',
    to: 'contractor',
  });
  let sms = await smsRenderer({
    projectName: contract.projectName,
    remainingDays: differenceInDays(
      new Date(contract.workScheduleEnd),
      new Date()
    ),
  });
  await sendSMSContractorworkSchedule({
    officeId: office.id,
    raw: sms,
    template: Buffer.from(sms),
    to: contract.contractorPhone,
    cc: office.keyPersonPhoneNumbers,
  });
}
export async function workScheduleBankFlow(
  contract: Contract,
  office: Office & { settings: Settings }
) {
  return await workScheduleContractorFlow(contract, office);
}

export async function apgContractorFlow(
  apg: AdvancedPaymentGuarantee & { contract: Contract },
  office: Office & { settings: Settings }
) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
  let smsRenderer = createFlowExceutor({
    flow: 'apg',
    output: 'sms',
    to: 'contractor',
  });
  let sms = await smsRenderer({
    projectName: apg.contract.projectName,
    no: apg.no,
    remainingDays: differenceInDays(new Date(apg.completionDate), new Date()),
  });
  await sendSMSContractorApg({
    officeId: office.id,
    raw: sms,
    template: Buffer.from(sms),
    to: apg.contract.contractorPhone,
    cc: office.keyPersonPhoneNumbers,
  });
}
export async function apgBankFlow(
  apg: AdvancedPaymentGuarantee & { contract: Contract },
  office: Office & { settings: Settings }
) {
  return await apgContractorFlow(apg, office);
}
