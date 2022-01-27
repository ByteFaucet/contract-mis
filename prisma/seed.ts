import { Contract } from '@prisma/client';
import { hashPassword } from '~/services/crypto.server';
import { db } from '~/utils/db.server';

import faker from 'faker';

console.log('[Seeding]');

faker.seed(252306);

function generateContract() {
  return {
    intendedCompletionDate: faker.date.between(
      new Date(2022, 1, 1),
      new Date(2024, 1, 1)
    ),
    amount: parseFloat(faker.commerce.price(5_00_000, 100_000_000)),
    contractorName: faker.name.findName(),
    contractorAddress: faker.address.streetAddress(),
    contractorPhone: faker.phone.phoneNumber('(###) ###-####'),
    contractorEmail: faker.internet.email(),

    insuranceAmount: parseFloat(faker.commerce.price(5_00_000, 10_00_000)),
    insuranceCompanyName: faker.name.findName(),
    insuranceCompletionDate: faker.date.between(
      new Date(2022, 1, 1),
      new Date(2024, 1, 1)
    ),
    insuranceDescription: '',
    insuranceIssuedDate: faker.date.between(
      new Date(2022, 1, 1),
      new Date(2024, 1, 1)
    ),

    pbgNo: faker.phone.phoneNumber('(###) ###-####'),
    pbgDescription: faker.lorem.words(20),
    pbgAmount: parseFloat(faker.commerce.price(5_00_000, 100_000_000)),
    pbgCompletionDate: faker.date.between(
      new Date(2022, 1, 1),
      new Date(2024, 1, 1)
    ),
    pbgIssuedDate: faker.date.between(
      new Date(2022, 1, 1),
      new Date(2024, 1, 1)
    ),
    contractNo: faker.internet.mac(),
    pbgBankEmail: faker.internet.email(),
    pbgBankName: faker.name.findName(),
    workScheduleBankEmail: faker.internet.email(),
    workScheduleBankName: faker.name.findName(),
    workScheduleEnd: faker.date.between(
      new Date(2022, 1, 1),
      new Date(2024, 1, 1)
    ),
    workScheduleStart: faker.date.between(
      new Date(2022, 1, 1),
      new Date(2024, 1, 1)
    ),
  };
}

// #region (Auth Test)
(async () => {
  await db.user.upsert({
    where: { email: 'gaurav@bytefaucet.com' },
    create: {
      id: 'demo-account',
      email: 'gaurav@bytefaucet.com',
      password: hashPassword('password'),
      isFirstPasswordSet: true,
      name: 'Gaurav Raj Sharma',
      office: {
        create: {
          id: 'demo-office',
          name: 'Office 1',
          district: 'District 1',
          municipality: 'Municipality 1',
          ward: 'Ward 1',
          settings: {
            create: {},
          },
          contracts: {
            createMany: {
              data: Array.from({ length: 2000 }).map(() => generateContract()),
              skipDuplicates: true,
            },
          },
        },
      },
    },
    update: {},
  });

  console.log(
    'Dummy User Created gaurav@bytefaucet.com with password "password"'
  );
})();

//#endregion

// just to satisfy the tsconfig, not used
export {};
