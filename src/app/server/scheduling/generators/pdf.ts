import hbs from 'handlebars';
import puppet, { Browser } from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';
import NepaliDate from 'nepali-date-converter';

// default context for template
import { CONFIG } from '~/shared/config';

import { RendererContenxt } from './types';
import { Office, Settings } from '@prisma/client';

let browser: Browser;
async function generatedHtmlToPdf({ html }: { html: string }): Promise<Buffer> {
  if (!browser) {
    browser = await puppet.launch({
      args: ['--no-sandbox'],
      headless: true,
    });
  }

  let page = await browser.newPage();
  await page.setContent(html, {
    waitUntil: ['domcontentloaded', 'networkidle0', 'load'],
    timeout: 0,
  });
  await page.emulateMediaType('screen');

  return await page.pdf({
    displayHeaderFooter: false,
    margin: {
      top: '0.4in',
      bottom: '0.4in',
      right: '0.4in',
      left: '0.4in',
    },
    format: 'a4',
    printBackground: true,
  });
}

async function createRenderable<
  T extends TTemplateType,
  F extends TFlow,
  O extends TOutput
>(renderableProps: { type: T; flow: F; output: O }) {
  let { type, flow, output } = renderableProps;

  const template = await fs.readFile(
    path.join(
      process.cwd(),
      'src',
      'app',
      'templates',
      'generated',
      output,
      type,
      `${flow}${output === 'email' ? '.hbs' : '.txt'}`
    ),
    'utf-8'
  );

  let complier = hbs.compile(template);

  return (
    props: Record<string, any>,
    office?: Office & { settings: Settings }
  ) =>
    complier({
      emblem: CONFIG.EMBLEM_URL,
      officeEmail: office?.officeEmail,
      officeStamp: type === 'contractor' ? office?.officeStamp : undefined,
      province: office?.province ?? '.....................',
      district: office?.district ?? '.....................',
      officePaSha: office?.officePaSha ?? '.....................',
      todayInNepali: new NepaliDate(new Date()).format('DD/MM/YYYY', 'np'),
      officeSign: type === 'contractor' ? office?.officeHeadSign : undefined,
      officeHeadPost: office?.postOfficeHead.split('\n'),
      ...props, // (note): We inject default context like, today's date and emblem by default.
    });
}

async function renderTemplate<
  T extends TTemplateType,
  F extends TFlow,
  O extends TOutput
>(props: {
  type: T;
  flow: F;
  output: O;
  context: RendererContenxt<`${O}-${T}-${F}`>;
}): Promise<string | never> {
  let { type, flow, output } = props;

  let renderer = await createRenderable({
    type,
    flow,
    output,
  });

  return renderer({
    // (note): These are all the dynamic values
    ...props.context,
  });
}

export { renderTemplate, generatedHtmlToPdf, createRenderable };
