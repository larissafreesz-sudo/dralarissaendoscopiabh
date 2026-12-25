import { copyFile, cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const previousOrigin = 'https://dralarissaendoscopia.netlify.app';
const workersOrigin = 'https://dralarissaendoscopiabh.larissafreesz.workers.dev';
const publicOrigin = 'https://www.dralarissafreesz.com.br';
const output = 'dist';
const sitemap = await readFile('sitemap.xml', 'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, location]) => {
  const url = new URL(location);
  if (![previousOrigin, publicOrigin].includes(url.origin) || !/^\/(?:[a-z0-9-]+\/)*$/.test(url.pathname)) {
    throw new Error(`Invalid sitemap URL: ${location}`);
  }
  return url.pathname;
});
if (!routes.includes('/') || new Set(routes).size !== routes.length) {
  throw new Error('Sitemap must contain the homepage and unique routes');
}

await rm(output, { recursive: true, force: true });
const files = [...routes.map(route => join(route.slice(1), 'index.html')), 'sitemap.xml', 'robots.txt', '79273eace43be6f5064915a9eb2a667b.txt'];
for (const file of files) {
  const source = await readFile(file, 'utf8');
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  let published = source.replaceAll(previousOrigin, publicOrigin).replaceAll(workersOrigin, publicOrigin);
  if (file === 'index.html') {
    const verification = '<meta name="google-site-verification" content="GY-yMG-AKN-61S6eTdUf94TPKVY7E7bMLil7fqDEnsU">';
    published = published.replace('</head>', `${verification}<meta name="google-site-verification" content="NA1GOZ_vEZSOAy07gRhB2eTmAdq6GKEY92Rk4YcFPjQ"></head>`);
  }
  await writeFile(target, published);
}

await copyFile('compartilhamento.png', join(output, 'compartilhamento.png'));
await copyFile('b8d93e71a6c24f50b1e82d439c75a604.txt', join(output, 'b8d93e71a6c24f50b1e82d439c75a604.txt'));

await cp('fotos', join(output, 'fotos'), { recursive: true });
