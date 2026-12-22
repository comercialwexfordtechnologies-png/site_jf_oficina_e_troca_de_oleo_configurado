import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // build de servidor (pré-renderização): empacota as bibliotecas de animação junto
  ssr: { noExternal: ['gsap', 'framer-motion'] },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Separa as bibliotecas de animação do restante para a página abrir rápido
        manualChunks: {
          motion: ['gsap', 'framer-motion'],
        },
      },
    },
  },
});
