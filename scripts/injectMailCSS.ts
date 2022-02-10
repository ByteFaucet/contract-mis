import path from 'path';
import fs from 'fs/promises';
import { parse } from 'node-html-parser';
import { fileSync } from 'tmp';
import { execSync } from 'child_process';

async function* walk(dir: string): any {
  for await (const d of await fs.opendir(dir)) {
    const entry = path.join(dir, d.name);
    if (d.isDirectory()) yield* walk(entry);
    else if (d.isFile()) yield entry;
  }
}

const TAILWIND_CONFIG = `
module.exports = {
  content: ['*.hbs'],
  theme: {
    extend: {
      fontFamily: {
        noto: ['"Noto Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
`;

const DEFAULT_TAILWIND_CSS = `
@tailwind base;
@tailwind components;
@tailwind utilities;
`;

(async function () {
  // create a temp directory to store all the generated styles
  // 1. create a temp dir

  // pass in the config file, within the temporary config file.
  let configFile = fileSync({
    prefix: 'tailwind-config',
    postfix: '.js',
  });
  await fs.writeFile(configFile.name, TAILWIND_CONFIG, 'utf-8');

  let templatePath: string;
  for await (templatePath of walk(
    path.join(process.cwd(), 'app', 'templates')
  )) {
    // we only require .hbs (email templates)
    if (!templatePath.endsWith('.hbs')) continue;

    let [output, to, flow] = templatePath
      .replace(path.join(process.cwd(), 'app', 'templates', path.sep), '')
      .replace('.hbs', '')
      .replace('.txt', '')
      .split(path.sep);

    // let template =

    let contents = await fs.readFile(templatePath, 'utf-8');

    let dom = parse(contents);

    let tailwindcssCDN = dom.querySelector(
      "script[src='https://cdn.tailwindcss.com']"
    );

    // pass it to the tailwind and get the styles

    // inject the sytles and rewrite the file

    // add markets <!-- INJECTED TAILWIND STYLED --->
  }
})();
