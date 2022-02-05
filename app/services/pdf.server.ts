import hbs, { compile } from 'handlebars';
import puppet from 'puppeteer';
import fs from 'fs/promises';
import { output, string } from 'zod';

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

interface EmailAbgBankContext extends Record<KeyOfContext, {}> {
  'email-apg-insurance': {
    name: string;
    policyNumber: number;
  };
  'email-apg-contractor': {
    name: string;
    apgNo: string;
    contractNo: string;
    contractorAddress: string;
  };
}

type RendererContenxt<T extends KeyOfContext> = EmailAbgBankContext[T];

async function createTemplateRenderer<
  T extends TemplateType,
  F extends FlowType,
  O extends OutputType
>(props: { type: T; flow: F; output: O }) {
  let { type, flow, output } = props;

  const template = await fs.readFile(
    `${process.cwd()}/app/templates/${output}/${type}/${flow}${
      output === 'email' ? '.hbs' : '.txt'
    }`
  );

  return hbs.compile(template) as HandlebarsTemplateDelegate<
    RendererContenxt<`${O}-${F}-${T}`>
  >;
}

async function createPdf({ name }: { name: string }) {
  const template = await fs.readFile(
    `${process.cwd()}/app/templates/demo.html`,
    'utf-8'
  );

  let complier = await createTemplateRenderer({
    output: 'email',
    flow: 'apg',
    type: 'contractor',
  });

  complier({
    name: '',
    apgNo: '',
    contractNo: '',
    contractorAddress: '',
  });

  const complied = hbs.compile(template);

  // let compliedx = await createTemplateRenderer({
  //   type: 'bank',
  //   flow: 'insurance',
  // });

  return complied({ name });

  // browser = await puppet.launch({
  //   args: ['--no-sandbox'],
  //   headless: true,
  // });

  // return await generatedHtmlToPdf({
  //   html: complied({ name }),
  // });
}

export { createPdf };
