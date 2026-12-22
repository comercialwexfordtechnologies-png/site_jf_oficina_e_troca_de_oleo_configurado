/**
 * Entrada usada só no build (scripts/prerender.mjs): renderiza cada página em HTML para que o
 * conteúdo chegue pronto ao Google e aos visitantes, sem depender do JavaScript para aparecer.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';
import { routes } from './router';
import { CONTENT_UPDATED, headHtml, pageMeta, publicPaths, SITE_URL } from './config/seo';

const handler = createStaticHandler(routes);

export async function render(path: string, opts: { notFound?: boolean } = {}) {
  const context = await handler.query(new Request(`${SITE_URL}${path}`));
  if (context instanceof Response) throw new Error(`Rota ${path} redirecionou`);
  const router = createStaticRouter(handler.dataRoutes, context);
  const html = renderToString(
    <StrictMode>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </StrictMode>,
  );
  const meta = pageMeta(opts.notFound ? '/__404' : path);
  return { html, head: headHtml(meta, opts), meta };
}

export { publicPaths, pageMeta, SITE_URL, CONTENT_UPDATED };
