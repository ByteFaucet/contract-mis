import { createHash } from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import emblem from '../../public/assets/Emblem-Nepal.png';
import hbs from 'handlebars';
import NepaliDate from 'nepali-date-converter';
import { Office, Settings } from '@prisma/client';

function generateEtag(tag: string) {
  return createHash('md5').update(tag).digest('hex');
}

function notModified(request: Request, etag: string) {
  let clientEtag = request.headers.get('if-none-match');

  if (clientEtag === etag) {
    return new Response('', {
      status: 304,
      headers: {
        ETag: clientEtag,
      },
    });
  }
}

async function* walk(dir: string): any {
  for await (const d of await fs.opendir(dir)) {
    const entry = path.join(dir, d.name);
    if (d.isDirectory()) yield* walk(entry);
    else if (d.isFile()) yield entry;
  }
}

async function getEmailTemplates(office: Office & { settings: Settings }) {
  let everything: string[] = [];
  for await (const p of walk(`${process.cwd()}/app/templates`))
    everything.push(p);

  return await Promise.all(
    everything
      .map((p) => p.replace(process.cwd(), ''))
      .filter((p) => p.endsWith('.hbs') || p.endsWith('.txt'))
      .map((p) => p.replace('/app/templates/', '')) // for linux and mac users
      .map((p) => p.replace('\\app\\templates\\', '')) // for windows users
      .map((p) => p.replace('.hbs', ''))
      .map((p) => p.replace('.txt', ''))
      .map(async (p) => {
        let [output, to, flow] = p.split('/');

        let template = await fs.readFile(
          path.join(
            process.cwd(),
            'app',
            'templates',
            output,
            to,
            `${flow}${output === 'email' ? '.hbs' : '.txt'}`
          ),
          'utf-8'
        );

        if (output === 'email')
          template = hbs.compile(template)({
            todayInNepali: new NepaliDate(new Date()).format(
              'YYYY/MM/DD',
              'np'
            ),
            emblem,
            province: office.province,
            district: office.district,
            officePaSha: office.officePaSha,
            officeSign: office.officeHeadSign,
            officeStamp: office.officeStamp,
            officeHeadPost: office.postOfficeHead.split('\n'),
            contractorName: '...........................',
            projectName: '...........................',
            remainingDays: '...........................',
            pbgNo: '...........................',
            insuranceNo: '...........................',
            contractNo: '...........................',
            no: '...........................',
            insuranceCompanyName: '...........................',
            workScheduleBankName: '...........................',
            bankAccountNumber: office.bankAccountNumber,
          });

        return {
          output,
          to,
          flow,
          template,
        };
      })
  );
}

export { generateEtag, notModified, getEmailTemplates };
