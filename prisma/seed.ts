import { Contract } from '@prisma/client';
import { hashPassword } from '~/server/services/index.server';
import { db } from '~/server/db/index.server';

import faker from 'faker';

console.log('[Seeding]');

faker.seed(252306);

function generateContract() {
  return {
    intendedCompletionDate: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    amount: parseFloat(faker.commerce.price(5_00_000, 100_000_000)),
    contractorName: faker.name.findName(),
    projectName: faker.name.findName(),
    projectLocation: faker.address.streetAddress(),
    contractorAddress: faker.address.streetAddress(),
    contractorPhone: faker.phone.phoneNumber('98########'),
    contractorEmail: faker.internet.email(),

    contractInsuranceNo: faker.phone.phoneNumber('98########'),
    contractInsuranceCompanyName: faker.name.findName(),
    contractInsuranceCompanyEmail: faker.internet.email(),
    contractInsuranceAmount: parseFloat(
      faker.commerce.price(5_00_000, 100_000_000)
    ),
    contractInsuranceIssuedDate: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    contractInsuranceCompletionDate: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    contractInsuranceDescription: faker.lorem.words(20),
    laborInsuranceNo: faker.phone.phoneNumber('98########'),
    laborInsuranceCompanyName: faker.name.findName(),
    laborInsuranceCompanyEmail: faker.internet.email(),
    laborInsuranceAmount: parseFloat(
      faker.commerce.price(5_00_000, 100_000_000)
    ),
    laborInsuranceIssuedDate: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    laborInsuranceCompletionDate: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    laborInsuranceDescription: faker.lorem.words(20),

    pbgNo: faker.phone.phoneNumber('98########'),
    pbgDescription: faker.lorem.words(20),
    pbgAmount: parseFloat(faker.commerce.price(5_00_000, 100_000_000)),
    pbgCompletionDate: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    pbgIssuedDate: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    contractNo: faker.internet.mac(),
    pbgBankEmail: faker.internet.email(),
    pbgBankName: faker.name.findName(),
    workScheduleBankEmail: faker.internet.email(),
    workScheduleBankName: faker.name.findName(),
    workFineAmount: parseFloat(faker.commerce.price(50_000, 1_00_000)),
    workScheduleEnd: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
    workScheduleStart: faker.date.between(
      new Date('2022-01-01'),
      new Date('2024-01-01')
    ),
  };
}

// #region (Auth Test)
(async () => {
  await db.user.create({
    data: {
      id: 'demo-account',
      email: 'gaurav@bytefaucet.com',
      password: hashPassword('password'),
      isFirstPasswordSet: true,
      name: 'Gaurav Raj Sharma',
      office: {
        create: {
          id: 'demo-office',
          officeEmail: 'demo@office.gov.np',
          name: 'Office',
          district: 'District',
          municipality: 'Municipality',
          ward: 'Ward 1',
          province: 'Province',
          officeHead: 'Gaurav Raj Sharma',
          officePaSha: '(123-34)',
          phoneNumber: '9812121223',
          bankAccountNumber: '378475346834939403',
          postOfficeHead: 'something\nsomething\nsomthing',
          keyPersonEmails: 'me@bytefaucet.com\nok@bytefaucet.com',
          officeHeadSign:
            'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1643819792/contract-mis/Screen_Shot_2022-02-02_at_10.21.24_PM_chkuui.png',
          officeStamp:
            'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1644064737/contract-mis/StampLalitpur_vd2cku.png',

          settings: {
            create: {
              sendApg: 'ALL',
              sendPbg: 'ALL',
              sendEot: 'ALL',
              sendInsurance: 'ALL',
              sendWorkSchedule: 'ALL',

              transportApg: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportEot: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportInsurance: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportPbg: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
              transportWorkSchedule: [
                'EMAIL_REMINDER',
                'EMAIL_FINAL',
                'SMS_REMINDER',
                'SMS_FINAL',
              ],
            },
          },
          contracts: {
            createMany: {
              data: Array.from({ length: 18 }).map(() => generateContract()),
            },
          },
        },
      },
    },
  });

  console.log(
    'Dummy User Created gaurav@bytefaucet.com with password "password"'
  );
})();

//#endregion

// just to satisfy the tsconfig, not used
export {};
