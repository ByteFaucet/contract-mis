import { hashPassword } from '~/services/crypto.server';
import { db } from '~/utils/db.server';

console.log('[Seeding]');

// #region (Auth Test)
(async () => {
  await db.user.upsert({
    where: { email: 'gaurav@bytefaucet.com' },
    create: {
      email: 'gaurav@bytefaucet.com',
      password: hashPassword('password'),
      isFirstPasswordSet: true,
      name: 'Gaurav Raj Sharma',
      office: {
        create: {
          name: 'Office 1',
          district: 'District 1',
          municipality: 'Municipality 1',
          ward: 'Ward 1',
          settings: {
            create: {},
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
