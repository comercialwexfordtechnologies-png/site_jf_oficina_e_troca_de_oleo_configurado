/**
 * Pré-renderização estática (SSG) — roda no fim do `npm run build`.
 *
 * 1. usa o build de servidor (dist-ssr/entry-server.js) para gerar o HTML de cada página;
 * 2. grava dist/index.html, dist/<pagina>.html e dist/404.html com o <head> próprio de cada uma;
 * 3. gera dist/sitemap.xml e dist/robots.txt com o domínio oficial.
 *
 * Variáveis opcionais (Vercel › Settings › Environment Variables):
 *   GOOGLE_SITE_VERIFICATION  código da meta tag do Google Search Console (só o valor de content)
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');

process.env.NODE_ENV = 'production';
const { render, publicPaths, pageMeta, SITE_URL, CONTENT_UPDATED } = await import(pathToFileURL(ssrEntry).href);
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const HEAD_RE = /<!--seo-head-->[\s\S]*?<!--\/seo-head-->/;
if (!HEAD_RE.test(template) || !template.includes('<div id="root"></div>')) {
  throw new Error('index.html sem os marcadores <!--seo-head--> ou <div id="root"></div>');
}

const verification = (process.env.GOOGLE_SITE_VERIFICATION || '').trim().replace(/[^A-Za-z0-9_\-]/g, '');
// preload só da foto da Home (as outras páginas não usam essa imagem)
const heroPreload =
  '<link rel="preload" as="image" type="image/webp" href="/brand/jf-hero-live.webp" imagesrcset="/brand/jf-hero-live-960.webp 960w, /brand/jf-hero-live-1280.webp 1280w, /brand/jf-hero-live.webp 1672w" imagesizes="100vw" fetchpriority="high" />';

function page(head, html, extraHead = '') {
  return template
    .replace(HEAD_RE, `${head}${extraHead ? '\n    ' + extraHead : ''}`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
}

const written = [];
for (const p of publicPaths) {
  const { html, head } = await render(p);
  if (!html.includes('<h1')) throw new Error(`Página ${p} sem <h1> no HTML pré-renderizado`);
  const extra = p === '/' ? [heroPreload, verification ? `<meta name="google-site-verification" content="${verification}" />` : ''].filter(Boolean).join('\n    ') : '';
  const file = p === '/' ? 'index.html' : `${p.slice(1)}.html`;
  await writeFile(path.join(dist, file), page(head, html, extra));
  written.push(`${file} (${(html.length / 1024).toFixed(1)} KB de conteúdo)`);
}

// 404: a Vercel serve dist/404.html com status 404 para qualquer endereço inexistente
{
  const { html, head } = await render('/__404', { notFound: true });
  await writeFile(path.join(dist, '404.html'), page(head, html));
  written.push('404.html');
}

const urls = publicPaths
  .filter((p) => pageMeta(p).inSitemap)
  .map((p) => `  <url>\n    <loc>${SITE_URL}${p === '/' ? '/' : p}</loc>\n    <lastmod>${CONTENT_UPDATED}</lastmod>\n  </url>`)
  .join('\n');
await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile(
  path.join(dist, 'robots.txt'),
  `# JF Oficina e Troca de Óleo\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);

await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`pré-renderização: ${written.length} páginas\n  ${written.join('\n  ')}\n  sitemap.xml (${publicPaths.length} URLs), robots.txt`);
