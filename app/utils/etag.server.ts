import { createHash } from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import emblem from '../../public/assets/Emblem-Nepal.png';
import hbs from 'handlebars';
import NepaliDate from 'nepali-date-converter';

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

async function getEmailTemplates() {
  let everything: string[] = [];
  for await (const p of walk(`${process.cwd()}/app/templates`))
    everything.push(p);

  return await Promise.all(
    everything
      .map((p) => p.replace(process.cwd(), ''))
      .filter((p) => p.endsWith('.hbs') || p.endsWith('.txt'))
      .map((p) => p.replace('/app/templates/', ''))
      .map((p) => p.replace('.hbs', ''))
      .map((p) => p.replace('.txt', ''))
      .map(async (p) => {
        let [output, to, flow] = p.split('/');
        let template = await fs.readFile(
          `${process.cwd()}/app/templates/${output}/${to}/${flow}${
            output === 'email' ? '.hbs' : '.txt'
          }`,
          'utf-8'
        );

        if (output === 'email')
          template = hbs.compile(template)({
            todayInNepali: new NepaliDate(new Date()).format(
              'DD/MM/YYYY',
              'np'
            ),
            emblem,
            officeSign:
              'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1643819792/contract-mis/Screen_Shot_2022-02-02_at_10.21.24_PM_chkuui.png',
            officeStamp:
              'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1644064737/contract-mis/StampLalitpur_vd2cku.png',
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
