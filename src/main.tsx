import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { createRouter } from './router';
import './styles/fonts.css';
import './styles/global.css';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <RouterProvider router={createRouter()} />
  </StrictMode>
);

// Páginas pré-renderizadas (build de produção) já chegam com o HTML pronto: o React apenas
// "hidrata" o que está na tela. Em desenvolvimento o #root vem vazio e é renderizado do zero.
if (container.firstElementChild) hydrateRoot(container, app);
else createRoot(container).render(app);
