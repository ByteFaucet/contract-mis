import hbs from 'handlebars';
import puppet from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';
import NepaliDate from 'nepali-date-converter';

// default context for template
import EmblemImageUrl from '../../../../public/assets/Emblem-Nepal.png';

import { RendererContenxt } from './types';

let browser: any;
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

  let complier = hbs.compile(template) as HandlebarsTemplateDelegate<
    RendererContenxt<`${O}-${T}-${F}`> & {
      emblem: string;
      todayInNepali: string;
    }
  >;

  return complier({
    // (note): These are all the dynamic values
    ...props.context,
    // (note): We inject default context like, today's date and emblem by default.
    emblem: EmblemImageUrl,
    todayInNepali: new NepaliDate(new Date()).format('DD/MM/YYYY', 'np'),
  });
}

export { renderTemplate, generatedHtmlToPdf };
