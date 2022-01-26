// (note): Used to clean up seed data for the long run
import fs from 'fs/promises';
import fetch from 'node-fetch';

async function cleanupAddress() {
  const data = await fs.readFile('./dirty/address.json', 'utf8');

  let cleanedUp = {};
  for (let [key, entities] of Object.entries(JSON.parse(data))) {
    cleanedUp[key] = entities.map((entity) => {
      switch (key) {
        case 'municipalities':
          return {
            code: String(entity.code),
            name: entity.name,
            nameNepali: entity.name_nepali,
            district: String(entity.district),
          };

        case 'districts':
          return {
            code: String(entity.code),
            name: entity.name,
            nameNepali: entity.name_nepali,
            province: String(entity.province),
          };
      }

      return { ...entity, nameNepali: entity.name_nepali };
    });
  }

  await fs.writeFile(
    './clean/address.json',
    JSON.stringify(cleanedUp, null, 2)
  );
}

async function cleanupBank() {
  const data = await fs.readFile('./dirty/banks.json', 'utf8');

  let cleanedUp = JSON.parse(data).map((bank) => {
    return {
      code: String(bank.code),
      name: bank.name,
    };
  });

  await fs.writeFile('./clean/banks.json', JSON.stringify(cleanedUp, null, 2));
}

async function fetchBranches() {
  const data = await fs.readFile('./clean/banks.json', 'utf8');
  const banks = JSON.parse(data);

  let cleanedUp = {};

  await Promise.all(
    banks.map(async ({ code }) => {
      const response = await fetch(
        `https://staging.ehrpnepal.info/api/v1/enrollment/bank/${code}/branches/`,
        {
          headers: {
            accept: 'application/json',
            'accept-language': 'en-US,en;q=0.9',
            'sec-ch-ua':
              '" Not A;Brand";v="99", "Chromium";v="96", "Google Chrome";v="96"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"Linux"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-origin',
            'x-csrftoken':
              'Tzyt2Ca6oTh7WGrFntkTORXbcroz3yPTGgdMmwrtnA1iuAGBqCsQEDzBK8NQD9ly',
            cookie:
              'sessionid=qb43w7fk4lxtxovami2s5fa9l241twvh; csrftoken=XqAJ39JLRVpFWB6Jx02nqzdFJSOTDntpK7f2n308QC9QuvlFA9akglP5hzdadYZ4',
            Referer: 'https://staging.ehrpnepal.info/swagger/',
            'Referrer-Policy': 'same-origin',
          },
          body: null,
          method: 'GET',
        }
      );
      const data = await response.json();

      cleanedUp[code] = data.map((branch) => {
        return {
          name: branch.name,
          bank: branch.bankCode,
          code: branch.branchCode,
        };
      });
    })
  );

  await fs.writeFile(
    './clean/branches.json',
    JSON.stringify(cleanedUp, null, 2)
  );
}

(async function main() {
  // await cleanupAddress();
  // await cleanupBank();
  // await fetchBranches();
})();
