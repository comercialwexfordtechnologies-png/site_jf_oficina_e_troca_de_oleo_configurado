/**
 * Gera uma pré-visualização estática (sem npm install) em preview/dist:
 * React embutido, Three.js e GSAP via CDN, cena 3D em Three.js puro.
 * Uso: node preview/build.mjs   (requer esbuild, react e react-dom disponíveis)
 */
import { build } from 'esbuild';
import { cp, mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const out = path.join(here, 'dist');
const nodePaths = (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean);

const alias = {
  name: 'preview-alias',
  setup(b) {
    const map = {
      'framer-motion': 'shims/framer-motion.tsx',
      'react-router-dom': 'shims/router.tsx',
      gsap: 'shims/gsap.ts',
      'gsap/ScrollTrigger': 'shims/scrolltrigger.ts',
      '@/three/GarageScene': 'PreviewScene.tsx',
    };
    b.onResolve({ filter: /.*/ }, (a) => {
      if (map[a.path]) return { path: path.join(here, map[a.path]) };
      if (a.path === 'three' || a.path.startsWith('three/')) return { path: a.path, external: true };
      if (a.path.startsWith('@/')) {
        const base = path.join(root, 'src', a.path.slice(2));
        return b.resolve('./' + path.basename(base), { resolveDir: path.dirname(base), kind: a.kind });
      }
    });
  },
};

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const result = await build({
  entryPoints: { app: path.join(here, 'main.tsx') },
  entryNames: '[name]-[hash]',
  metafile: true,
  bundle: true,
  format: 'esm',
  minify: true,
  splitting: true,
  chunkNames: 'chunks/[name]-[hash]',
  outdir: out,
  jsx: 'automatic',
  nodePaths,
  plugins: [alias],
  define: {
    'import.meta.env.BASE_URL': '"./"',
    'import.meta.env.DEV': 'false',
    'import.meta.env.VITE_PREVIEW': '"1"',
    'process.env.NODE_ENV': '"production"',
  },
  logLevel: 'warning',
});
// nomes com hash: cada publicação gera arquivos novos e o navegador não usa cache antigo
const outputs = Object.keys(result.metafile.outputs).map((f) => path.basename(f));
const appJs = outputs.find((f) => /^app-.*\.js$/.test(f));
const appCss = outputs.find((f) => /^app-.*\.css$/.test(f));
await cp(path.join(root, 'public', 'brand'), path.join(out, 'brand'), { recursive: true });
await cp(path.join(root, 'public', 'favicon.svg'), path.join(out, 'favicon.svg'));
await cp(path.join(root, 'public', 'media'), path.join(out, 'media'), { recursive: true });
const fmCss = `.fm-in{animation:fmIn 1s cubic-bezier(.16,1,.3,1) both}@keyframes fmIn{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.fm-in{animation:none}}`;
await writeFile(
  path.join(out, 'index.html'),
  `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>JF Oficina — HOME 3D (pré-visualização)</title>
<meta name="theme-color" content="#08080a" />
<meta name="description" content="JF Oficina e Troca de Óleo: troca de óleo, revisão preventiva, filtros e lubrificação, diagnóstico e manutenção automotiva. Agende pelo WhatsApp (11) 95858-6176." />
<link rel="icon" type="image/svg+xml" href="favicon.svg" />
<link rel="apple-touch-icon" href="brand/apple-touch-icon.png" />
<link rel="preload" as="image" type="image/webp" href="brand/jf-hero-live.webp" fetchpriority="high" />
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,500;0,700;0,800;1,800&family=Barlow:wght@400;500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${appCss}" />
<style>${fmCss}</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
</head>
<body>
<div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script type="module" src="${appJs}"></script>
</body>
</html>
`,
);
console.log('preview pronto em', out);
