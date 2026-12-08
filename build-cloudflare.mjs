import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const previousOrigin = 'https://dralarissaendoscopia.netlify.app';
const publicOrigin = 'https://dralarissaendoscopiabh.larissafreesz.workers.dev';
const output = 'dist';
const sitemap = await readFile('sitemap.xml', 'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, location]) => {
  const url = new URL(location);
  if (url.origin !== previousOrigin || !/^\/(?:[a-z0-9-]+\/)*$/.test(url.pathname)) {
    throw new Error(`Invalid sitemap URL: ${location}`);
  }
  return url.pathname;
});
if (!routes.includes('/') || new Set(routes).size !== routes.length) {
  throw new Error('Sitemap must contain the homepage and unique routes');
}

await rm(output, { recursive: true, force: true });
const files = [...routes.map(route => join(route.slice(1), 'index.html')), 'sitemap.xml', 'robots.txt'];
for (const file of files) {
  const source = await readFile(file, 'utf8');
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, source.replaceAll(previousOrigin, publicOrigin));
}

// Keep the public preview out of search while the medical content is reviewed.
await writeFile(join(output, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
