import { Contract } from '@prisma/client';
import {
  sendSMSContractorEot,
  sendSMSContractorPbg,
  sendSMSContractorApg,
  sendSMSContractorInsurance,
  sendSMSContractorworkSchedule,
} from './sender';
import fs from 'fs/promises';
import path from 'path';

async function eotContractorFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons

  // 2. send sms to contractor
  let smsTemplate = await fs.readFile(
    path.join(process.cwd(), 'src', 'templates', 'generated', 'sms', 'eot.txt'),
    'utf-8'
  );
  //   await sendSMSContractorEot({
  //     officeId: '',
  //     raw: smsTemplate,

  //   });
}

async function pbgContractorFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
  let smsTemplate = '';
}
async function pbgBankFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
}

async function insuranceContractorFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
}
async function insuranceBankFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
}

async function laborInsuranceContractorFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
}
async function laborInsuranceBankFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
}

async function workScheduleContractorFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
}
async function workScheduleBankFlow(contract: Contract) {
  // 1. send email to contractor and cc to keypersons
  // 2. send sms to contractor
}

// export from flows of server
export {};
