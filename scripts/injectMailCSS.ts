import path from 'path';
import fs from 'fs/promises';
import { parse } from 'node-html-parser';

async function* walk(dir: string): any {
  for await (const d of await fs.opendir(dir)) {
    const entry = path.join(dir, d.name);
    if (d.isDirectory()) yield* walk(entry);
    else if (d.isFile()) yield entry;
  }
}

(async function () {
  // (note): Make sure the generate scripts runs ahead
  // so that we can dynamically inject it within the head
  let generatedMailCSS = await fs.readFile(
    path.join(process.cwd(), 'src', 'styles', 'generated', 'mail.css'),
    'utf-8'
  );

  let templatePath: string;
  for await (templatePath of walk(
    path.join(process.cwd(), 'src', 'templates', 'core')
  )) {
    // we only require .hbs (email templates)
    if (!templatePath.endsWith('.hbs') && !templatePath.endsWith('.txt'))
      continue;

    let [output, to, flow] = templatePath
      .replace(
        path.join(process.cwd(), 'src', 'templates', 'core', path.sep),
        ''
      )
      .replace('.hbs', '')
      .replace('.txt', '')
      .split(path.sep);

    let contents = await fs.readFile(templatePath, 'utf-8');

    let dom;
    // only mail should be complied with css
    if (output === 'email') {
      dom = parse(contents);

      // check if exists then remove it
      try {
        let alreadyExisting = dom.querySelector('data-style="mailcss"');
        if (alreadyExisting) alreadyExisting.remove();
      } catch (error) {}

      try {
        let cdnScript = dom.querySelector(
          'script[src="https://cdn.tailwindcss.com"]'
        );
        if (cdnScript) cdnScript.remove();
      } catch (error) {}

      let head = dom.querySelector('head');

      if (head?.innerHTML)
        head.innerHTML = `${head.innerHTML}
          <style data-style="mailcss">
            ${generatedMailCSS}
          </style>
    `;
    }

    try {
      // create directory first
      await fs.mkdir(
        path.join(
          process.cwd(),
          'src',
          'app',
          'templates',
          'generated',
          output,
          to
        ),
        { recursive: true }
      );

      await fs.writeFile(
        path.join(
          process.cwd(),
          'src',
          'app',
          'templates',
          'generated',
          output,
          to,
          `${flow}.${output === 'email' ? 'hbs' : 'txt'}`
        ),
        output === 'email' ? dom?.toString() ?? contents : contents
      );
    } catch (error) {
      console.log({ error });
    }
  }
})();
