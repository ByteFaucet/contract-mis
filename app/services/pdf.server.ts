import hbs, { compile } from 'handlebars';
import puppet from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';
import { output, string } from 'zod';
import NepaliDate from 'nepali-date-converter';

import emblem from '../../public/assets/Emblem-Nepal.png';

let browser: any;

// flow -> templates -> data -> data + template -> pdf -> email
// flow -> template -> data -> data + template (sms) -> sms

async function generatedHtmlToPdf({ html }: { html: string }): Promise<Buffer> {
  let options = {
    format: 'A4',
    displayHeaderFooter: false,
    printBackground: true,
    margin: {
      top: '0.4in',
      bottom: '0.4in',
      right: '0.4in',
      left: '0.4in',
    },
  };

  if (!browser) {
    browser = await puppet.launch({
      args: ['--no-sandbox'],
      headless: true,
    });
  }

  let page = await browser.newPage();

  await page.goto(`data:text/html,${html}`, {
    waitUntil: 'networkidle0',
    timeout: 0,
  });

  return await page.pdf(options);
}

type OutputType = 'email' | 'sms';
type FlowType = 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule';
type TemplateType = 'bank' | 'contractor' | 'insurance';

type KeyOfContext = `${OutputType}-${FlowType}-${TemplateType}`;

interface EmailAbgBankContext
  extends Record<KeyOfContext, Record<string, string>> {
  'email-apg-insurance': {
    name: string;
    policyNumber: string;
  };
  'email-apg-contractor': {
    contractorName: string;
    contractNo: string;
  };
}

type GlobalConstants = {
  officeStamp: string;
  emblem: string;
  officeSign: string;
};

type RendererContenxt<T extends KeyOfContext> = EmailAbgBankContext[T] & {
  officeStamp: string;
  emblem: string;
  officeSign: string;
  todayInNepali: string;
};

async function renderTemplate<
  T extends TemplateType,
  F extends FlowType,
  O extends OutputType
>(props: {
  type: T;
  flow: F;
  output: O;
  context: RendererContenxt<`${O}-${F}-${T}`>;
}) {
  let { type, flow, output } = props;

  const template = await fs.readFile(
    path.join(
      process.cwd(),
      'app',
      'templates',
      output,
      type,
      `${flow}${output === 'email' ? '.hbs' : '.txt'}`
    ),

    'utf-8'
  );
  console.log({ template });

  let complier = hbs.compile(template) as HandlebarsTemplateDelegate<
    RendererContenxt<`${O}-${F}-${T}`>
  >;

  return complier(props.context);
}

async function createPdf() {
  return await renderTemplate({
    output: 'email',
    flow: 'apg',
    type: 'contractor',
    context: {
      contractorName: '..................',
      contractNo: 'NVO-(1234) IDO',
      todayInNepali: new NepaliDate(new Date()).format('DD/MM/YYYY', 'np'),
      emblem,
      officeSign:
        'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1643819792/contract-mis/Screen_Shot_2022-02-02_at_10.21.24_PM_chkuui.png',
      officeStamp:
        'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1644064737/contract-mis/StampLalitpur_vd2cku.png',
    },
  });

  // const complied = hbs.compile(template);

  // let compliedx = await createTemplateRenderer({
  //   type: 'bank',
  //   flow: 'insurance',
  // });

  // return complied({ name });

  // browser = await puppet.launch({
  //   args: ['--no-sandbox'],
  //   headless: true,
  // });

  // return await generatedHtmlToPdf({
  //   html: complied({ name }),
  // });
}

export { createPdf };
