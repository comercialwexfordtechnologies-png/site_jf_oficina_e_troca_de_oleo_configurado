import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/Home/HomePage';
import { NotFoundPage } from './pages/NotFound/NotFoundPage';

/**
 * Fase 1: apenas a HOME.
 * Para adicionar páginas futuras (ex.: /servicos, /sobre, /agendamento):
 *   1. crie src/pages/<Nome>/<Nome>Page.tsx
 *   2. registre aqui como filho de MainLayout (use `lazy` para dividir o bundle)
 *   3. ajuste navLinks em src/config/site.ts
 */
const routes: RouteObject[] = [
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      // { path: 'servicos', lazy: async () => ({ Component: (await import('./pages/Services/ServicesPage')).ServicesPage }) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

// VITE_PREVIEW=1 gera um build de pré-visualização que roda em qualquer caminho (sem servidor de rotas)
export const router = import.meta.env.VITE_PREVIEW ? createMemoryRouter(routes) : createBrowserRouter(routes);
