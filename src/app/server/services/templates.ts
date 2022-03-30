import type { Contract, Office, Settings } from '@prisma/client';
import NepaliDate from 'nepali-date-converter';

import fs from 'fs/promises';
import path from 'path';
import hbs from 'handlebars';

import emblem from '~/assets/Emblem-Nepal.png';
import { add } from 'date-fns';
import { toNepaliNumberString } from '~/shared/utils/form';

async function* walk(dir: string): any {
  for await (const d of await fs.opendir(dir)) {
    const entry = path.join(dir, d.name);
    if (d.isDirectory()) yield* walk(entry);
    else if (d.isFile()) yield entry;
  }
}

type Templates = {
  output: 'email';
  flow: 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule' | 'laborInsurance';
  to: 'bank' | 'contractor' | 'insurance';
  template: string;
}[];

function handleEmptyStates(value: any) {
  if (!value) return '...........................';
  return value;
}

function formatDate(date?: Date | null) {
  if (!date) return '...........................';
  return new NepaliDate(date).format('YYYY/MM/DD', 'np');
}

async function getEmailTemplatesForContract(
  office: Office & { settings: Settings },
  contract: Contract
) {
  let templates: {
    output: string;
    to: string;
    flow: string;
    template: string;
  }[] = [];

  let templatePath: string;
  for await (templatePath of walk(
    path.join(process.cwd(), 'src', 'app', 'templates', 'generated')
  )) {
    // we only require .hbs (email templates) and .txt (sms templates)
    if (!templatePath.endsWith('.hbs')) continue;

    // read the content  and complie the template
    let contents = await fs.readFile(templatePath, 'utf-8');

    // parse into { output, to, flow }
    let [output, to, flow] = templatePath
      .replace(
        path.join(
          process.cwd(),
          'src',
          'app',
          'templates',
          'generated',
          path.sep
        ),
        ''
      )
      .replace('.hbs', '')
      .replace('.txt', '')
      .split(path.sep);

    if (output === 'email') {
      contents = hbs.compile(contents)({
        todayInNepali: new NepaliDate(new Date()).format('YYYY/MM/DD', 'np'),
        emblem:
          'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1644686916/contract-mis/Emblem-Nepal_mhwuk3.png',
        province: office.province,
        district: office.district,
        officePaSha: toNepaliNumberString(office.officePaSha),
        officeEmail: office.officeEmail,
        officeSign: office.officeHeadSign
          ?.split('')
          .map((char) => {
            if (char === '"') return '&quot;';
            return char;
          })
          .join(''),
        officeStamp: office.officeStamp
          ?.split('')
          .map((char) => {
            if (char === '"') return '&quot;';
            return char;
          })
          .join(''),
        pbgBankName: handleEmptyStates(contract.pbgBankName),
        officeHeadPost: office.postOfficeHead.split('\n'),
        contractorName: handleEmptyStates(contract.contractorName),
        projectName: handleEmptyStates(contract.projectName),
        remainingDays: handleEmptyStates(contract.contractorName),
        pbgNo: handleEmptyStates(contract.pbgNo),
        insuranceNo: handleEmptyStates(contract.contractInsuranceNo),
        contractNo: handleEmptyStates(contract.contractNo),
        no: '{{ no }}',
        bankName: '{{ bankName }}',
        chanaNo: '{{ chanaNo }}',
        downloadTitle: '{{ downloadTitle }}',
        insuranceCompanyName: handleEmptyStates(
          contract.contractInsuranceCompanyName
        ),
        workScheduleBankName: handleEmptyStates(contract.workScheduleBankName),
        bankAccountNumber: office.bankAccountNumber,
        contractorAddress: handleEmptyStates(contract.contractorAddress),
        officePhoneNumber: toNepaliNumberString(office.phoneNumber),
        laborInsuranceNo: handleEmptyStates(contract.laborInsuranceNo),
        laborInsuranceCompanyName: handleEmptyStates(
          contract.laborInsuranceCompanyName
        ),
        // dates,
        apgEndDate: '{{ apgEndDate }}',
        pbgEndDate: formatDate(contract?.pbgCompletionDate),
        eotEndDate: formatDate(contract.intendedCompletionDate),
        insuranceEndDate: formatDate(contract?.contractInsuranceCompletionDate),
        laborInsuranceEndDate: formatDate(
          contract?.laborInsuranceCompletionDate
        ),

        workScheduleEndDate: formatDate(contract?.workScheduleEnd),

        // archive
        apgSubmissionDate: new NepaliDate(
          add(new Date(), { days: office.settings.contractorThreshold })
        ).format('YYYY/MM/DD', 'np'),
        insuranceSubmissionDate: new NepaliDate(
          add(new Date(), { days: office.settings.insuranceThreshold })
        ).format('YYYY/MM/DD', 'np'),
        contractEOTSubmissionDate: new NepaliDate(
          new Date(contract.intendedCompletionDate)
        ).format('YYYY/MM/DD', 'np'),
        bankSubmissionDate: new NepaliDate(
          add(new Date(), { days: office.settings.bankThreshold })
        ).format('YYYY/MM/DD', 'np'),
      });
    }

    templates.push({
      output,
      to,
      flow,
      template: contents,
    });
  }

  return templates as unknown as Templates;
}

async function getAllTemplates(office: Office & { settings: Settings }) {
  let templates: {
    output: string;
    to: string;
    flow: string;
    template: string;
  }[] = [];

  let templatePath: string;
  for await (templatePath of walk(
    path.join(process.cwd(), 'src', 'app', 'templates', 'generated')
  )) {
    // we only require .hbs (email templates) and .txt (sms templates)
    if (!templatePath.endsWith('.hbs') && !templatePath.endsWith('.txt'))
      continue;

    // read the content  and complie the template
    let contents = await fs.readFile(templatePath, 'utf-8');

    // parse into { output, to, flow }
    let [output, to, flow] = templatePath
      .replace(
        path.join(
          process.cwd(),
          'src',
          'app',
          'templates',
          'generated',
          path.sep
        ),
        ''
      )
      .replace('.hbs', '')
      .replace('.txt', '')
      .split(path.sep);

    if (output === 'email') {
      contents = hbs.compile(contents)({
        todayInNepali: new NepaliDate(new Date()).format('YYYY/MM/DD', 'np'),
        emblem:
          'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1644686916/contract-mis/Emblem-Nepal_mhwuk3.png',
        province: office.province,
        district: office.district,
        officeEmail: office.officeEmail,
        officePaSha: toNepaliNumberString(office.officePaSha),
        officeSign: office.officeHeadSign
          ?.split('')
          .map((char) => {
            if (char === '"') return '&quot;';
            return char;
          })
          .join(''),
        officeStamp: office.officeStamp
          ?.split('')
          .map((char) => {
            if (char === '"') return '&quot;';
            return char;
          })
          .join(''),
        officeHeadPost: office.postOfficeHead.split('\n'),
        officePhoneNumber: toNepaliNumberString(office.phoneNumber),
        pbgBankName: '...........................',
        contractorName: '...........................',
        projectName: '...........................',
        remainingDays: '...........................',
        pbgNo: '...........................',
        insuranceNo: '...........................',
        contractNo: '...........................',
        no: '...........................',
        bankName: '...........................',
        insuranceCompanyName: '...........................',
        workScheduleBankName: '...........................',
        chanaNo: '.........',
        contractorAddress: '...........................',
        bankAccountNumber: office.bankAccountNumber,
        downloadTitle: `${output}-${flow}-${to} email template`,
        // dates
        apgEndDate: '...........................',
        pbgEndDate: '...........................',
        eotEndDate: '...........................',
        insuranceEndDate: '...........................',
        workScheduleEndDate: '...........................',
        laborInsuranceNo: '...........................',
        laborInsuranceCompanyName: '...........................',

        // dates
        apgSubmissionDate: new NepaliDate(
          add(new Date(), { days: office.settings.contractorThreshold })
        ).format('YYYY/MM/DD', 'np'),
        insuranceSubmissionDate: new NepaliDate(
          add(new Date(), { days: office.settings.insuranceThreshold })
        ).format('YYYY/MM/DD', 'np'),
        contractEOTSubmissionDate: new NepaliDate(
          add(new Date(), { days: office.settings.contractorThreshold })
        ).format('YYYY/MM/DD', 'np'),
        bankSubmissionDate: new NepaliDate(
          add(new Date(), { days: office.settings.bankThreshold })
        ).format('YYYY/MM/DD', 'np'),
        laborInsuranceEndDate: new NepaliDate(
          add(new Date(), { days: office.settings.contractorThreshold })
        ).format('YYYY/MM/DD', 'np'),
      });
    }

    templates.push({
      output,
      to,
      flow,
      template: contents,
    });
  }

  return templates;
}

export { getAllTemplates, getEmailTemplatesForContract };
