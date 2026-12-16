import { readFile, mkdir, cp, writeFile, rm } from 'node:fs/promises';
import { FEATURE_GROUPS } from '../site/assets/taxonomy.js';
import { publishedCatalog } from './catalog.mjs';
const root = new URL('../', import.meta.url);
const catalog = publishedCatalog(JSON.parse(await readFile(new URL('data/catalog.json', root), 'utf8')));
await rm(new URL('dist/', root), { recursive: true, force: true });
await mkdir(new URL('dist/data/', root), { recursive: true });
await cp(new URL('site/', root), new URL('dist/', root), { recursive: true });
await cp(new URL('LICENSE', root), new URL('dist/LICENSE', root));
const template = await readFile(new URL('site/index.html', root), 'utf8');
await writeFile(
  new URL('dist/index.html', root),
  template.replace('<!-- CATALOG_DATA -->', () => JSON.stringify(catalog).replaceAll('<', '\\u003c'))
);
await writeFile(new URL('dist/data/catalog.json', root), JSON.stringify(catalog, null, 2) + '\n');
await writeFile(
  new URL('dist/data/features.json', root),
  JSON.stringify({ version: 1, groups: FEATURE_GROUPS }, null, 2) + '\n'
);
await writeFile(new URL('dist/.nojekyll', root), '');
console.log(`Built dist/ with ${catalog.tools.length} source-inspected tools.`);
