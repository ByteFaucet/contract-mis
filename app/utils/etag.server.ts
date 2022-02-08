import { Office, Settings } from '@prisma/client';
import { createHash } from 'crypto';
import fs from 'fs/promises';
import hbs from 'handlebars';
import NepaliDate from 'nepali-date-converter';
import path from 'path';
import emblem from '../../public/assets/Emblem-Nepal.png';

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
  let templates: {
    output: string;
    to: string;
    flow: string;
    template: string;
  }[] = [];

  let templatePath: string;
  for await (templatePath of walk(
    path.join(process.cwd(), 'app', 'templates')
  )) {
    // we only require .hbs (email templates) and .txt (sms templates)
    if (!templatePath.endsWith('.hbs') && !templatePath.endsWith('.txt'))
      continue;

    // read the content  and complie the template
    let contents = await fs.readFile(templatePath, 'utf-8');

    // parse into { output, to, flow }
    let [output, to, flow] = templatePath
      .replace(path.join(process.cwd(), 'app', 'templates', path.sep), '')
      .replace('.hbs', '')
      .replace('.txt', '')
      .split(path.sep);

    if (output === 'email') {
      contents = hbs.compile(contents)({
        todayInNepali: new NepaliDate(new Date()).format('YYYY/MM/DD', 'np'),
        emblem,
        province: office.province,
        district: office.district,
        officePaSha: office.officePaSha,
        officeSign: office.officeHeadSign,
        officeStamp: office.officeStamp,
        officeHeadPost: office.postOfficeHead.split('\n'),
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
        bankAccountNumber: office.bankAccountNumber,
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

export { generateEtag, notModified, getEmailTemplates };
