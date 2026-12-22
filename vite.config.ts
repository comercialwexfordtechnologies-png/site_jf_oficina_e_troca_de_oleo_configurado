import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // build de servidor (pré-renderização): empacota as bibliotecas de animação junto
  ssr: { noExternal: ['gsap'] },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    // GSAP vira um pedaço separado, carregado sob demanda (src/lib/loadGsap.ts)
  },
});
