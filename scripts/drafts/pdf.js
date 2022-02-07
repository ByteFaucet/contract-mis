import hbs from 'handlebars';
import puppet from 'puppeteer';
import path from 'path';

let browser;

async function generatedHtmlToPdf({ html, path }) {
  let options = {
    format: 'A4',
    displayHeaderFooter: false,
    printBackground: true,
    path,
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

  await page.pdf(options);
}

async function generatePdf({ complied, name, contractNo, contractorName }) {
  console.time(contractNo);

  await generatedHtmlToPdf({
    path: `./generated/${contractNo}.pdf`,
    html: complied({ name, contractNo, contractorName }),
  });

  console.timeEnd(contractNo);
}

(async function main() {
  console.time('total');
  const template = await fs.readFile(
    path.join(process.cwd(), 'templates', 'abg.html'),
    'utf-8'
  );
  const complied = hbs.compile(template);

  browser = await puppet.launch({
    args: ['--no-sandbox'],
    headless: true,
  });

  await Promise.all(
    Array.from({ length: 5 }).map(
      async (_, index) =>
        await generatePdf({
          complied,
          name: 'Contractor Name',
          contractNo: `(NVO-2072-${120 + index + 1})`,
          contractorName: 'Contractor Name',
        })
    )
  );
  console.timeEnd('total');

  if (browser) {
    await browser?.close();
  }
})();
