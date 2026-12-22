import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/Home/HomePage';
import { NotFoundPage } from './pages/NotFound/NotFoundPage';
import { ServicePage } from './pages/Service/ServicePage';
import { PrivacyPage } from './pages/Privacy/PrivacyPage';
import { servicePages } from './config/services';
import { PRIVACY_PATH } from './config/seo';

/**
 * Rotas do site. As páginas são importadas direto (sem lazy) para que o HTML pré-renderizado
 * e a primeira renderização no navegador sejam idênticos (hidratação sem recarregar a tela).
 * Toda rota nova precisa entrar também em publicPaths (src/config/seo.ts) para ir ao sitemap.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      ...servicePages.map((s) => ({ path: s.slug, element: <ServicePage key={s.slug} slug={s.slug} /> })),
      { path: PRIVACY_PATH.slice(1), element: <PrivacyPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

// VITE_PREVIEW=1 gera um build de pré-visualização que roda em qualquer caminho (sem servidor de rotas)
export const createRouter = () => (import.meta.env.VITE_PREVIEW ? createMemoryRouter(routes) : createBrowserRouter(routes));
