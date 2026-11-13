import { build } from 'vite';
import { readFile, writeFile, rm, cp } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { site } from '../src/site.js';
import { renderPolicy } from './policy.mjs';
import { renderTerms } from './terms.mjs';

await rm('dist', { recursive: true, force: true });
try {
  await build({ build: { outDir: '.prerender/client' } });
  await build({
    publicDir: false,
    build: {
      ssr: 'src/entry-server.js',
      outDir: '.prerender/server',
      rollupOptions: { input: 'src/entry-server.js', output: { entryFileNames: 'server.mjs' } },
    },
  });
  const { render } = await import(pathToFileURL(resolve('.prerender/server/server.mjs')).href);
  const root = resolve('dist');
  await cp('.prerender/client', root, { recursive: true });
  await writeFile(resolve(root, 'termsOfService.html'), await renderTerms(site));
  for (const [file, page] of [['index.html', 'home'], ['privacy/index.html', 'privacy'], ['404.html', 'not-found']]) {
    const path = resolve(root, file);
    if (page === 'privacy') {
      await writeFile(path, await renderPolicy(site));
      continue;
    }
    let template = await readFile(path, 'utf8');
    if (!template.includes('<!--app-html-->')) throw new Error(`Missing prerender marker in ${file}`);
    const title = page === 'home' ? `${site.name} Official Website` : `Page not found · ${site.name}`;
    const description = page === 'home' ? site.description : `This address is not a ${site.name} page. Return to the homepage.`;
    const canonicalPath = page === 'not-found' ? '404.html' : '';
    template = template
      .replace(/<html lang="en"(?: data-page="[^"]*")?(?: data-site="[^"]*")?/, `<html lang="en" data-page="${page === 'home' ? 'home' : 'not-found'}" data-site="${site.id}"`)
      .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${description}">`)
      .replace(/<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="${site.background}">`)
      .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="https://${site.domain}/${canonicalPath}">`)
      .replace('<!--app-html-->', await render(page));
    await writeFile(path, template);
  }
} finally {
  await rm('.prerender', { recursive: true, force: true });
}
