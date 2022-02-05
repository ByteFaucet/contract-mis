import hbs from 'handlebars';
import puppet from 'puppeteer';
import fs from 'fs/promises';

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

type FlowType = 'abg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule';

type CreateTemplateRendererProps = {
  type: 'bank' | 'contractor' | 'insurance';
  flow: FlowType;
};

type CompliedFlowContent = {
  type: FlowType;
};

async function createTemplateRenderer<T>(props: CreateTemplateRendererProps) {
  let { type, flow } = props;

  const template = await fs.readFile(
    `${process.cwd()}/app/templates/${type}/${flow}.html`
  );

  return hbs.compile(template) as HandlebarsTemplateDelegate<{ name: string }>;
}

async function createPdf({ name }: { name: string }) {
  const template = await fs.readFile(
    `${process.cwd()}/app/templates/demo.html`,
    'utf-8'
  );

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
