# JF Oficina e Troca de Óleo — HOME 3D

Página inicial institucional com experiência automotiva imersiva: oficina em 3D, Honda HR-V no elevador, Hyundai HB20 em destaque, placas personalizadas JF Oficina, piso com reflexos, iluminação laranja/azul, velocímetro interativo e ronco de motor sintetizado.

**Fase 1:** apenas a HOME. A arquitetura (React Router + layout compartilhado) já está pronta para receber novas páginas.

## Como rodar

Requisitos: Node.js 20+.

```bash
npm install
npm run build:preview  # build que roda em qualquer pasta/caminho
npm run dev       # http://localhost:5173
npm run build     # gera /dist (typecheck + build)
npm run preview   # serve o build
```

## Stack

| Camada | Tecnologia |
|---|---|
| Base | React 19 + TypeScript + Vite |
| Rotas | React Router 7 (`src/router.tsx`) |
| 3D | Three.js + React Three Fiber + Drei + Postprocessing (bloom/vinheta) |
| Animação | GSAP (abertura cinematográfica, ScrollTrigger) + Framer Motion (entrada dos textos) |
| Áudio | Web Audio API (motor 4 cilindros sintetizado, sem arquivos de som) |

## Estrutura

```
public/
  brand/                 logotipo (PNG original + WebP otimizados), imagem de referência, og-image
  favicon.svg
src/
  config/
    site.ts              ⚠️ dados de contato (WhatsApp, endereço, horários) — PREENCHER
    content.ts           serviços, diferenciais e etapas (textos editáveis)
  router.tsx             rotas (adicione novas páginas aqui)
  layouts/MainLayout.tsx header + footer + rolagem por âncora
  components/layout/     Header, Footer
  components/ui/Icon.tsx ícones SVG dos serviços
  pages/Home/            HomePage + seções (Serviços, Diferenciais, Como funciona, Contato)
  pages/NotFound/        404
  features/hero/         HeroSection (cena 3D + textos + HUD)
  features/speedometer/  velocímetro SVG, conta-giros, botão de aceleração, som/volume
  audio/EngineSound.ts   síntese do ronco (osciladores + ruído + filtro + distorção)
  state/driveStore.ts    "física" de aceleração com 6 marchas, compartilhada por HUD, cena e áudio
  three/
    GarageScene.tsx      Canvas, luzes, reflexos, pós-processamento, qualidade adaptativa
    Garage.tsx           piso reflexivo, paredes, LEDs, mezanino, logo na parede, luminárias, ferramentas, pneus, elevador
    cars/CarModel.tsx    carro paramétrico (pintura clearcoat, vidros, faróis, lanternas, rodas girando, placas)
    cars/specs.ts        proporções do HB20 e do HR-V
    CameraRig.tsx        abertura, parallax do mouse, FOV/tremor conforme a velocidade
    SpeedLines.tsx       riscos de luz em alta velocidade
    intro.ts             timeline GSAP da abertura
    textures.ts          placas, painel de pilares, halos e concreto gerados em canvas
```

## Hero (primeira dobra)

A imagem original da JF Oficina é a protagonista (`public/brand/jf-hero-live.webp|jpg`; o arquivo intacto fica em `jf-hero-original.png`). Na versão "live" foram removidos apenas o ponteiro fixo e o número "100" do velocímetro pintado — eles são redesenhados por cima e se movem de verdade.

- Tudo que fica sobre a arte é posicionado em coordenadas da imagem (`src/features/hero/heroGeometry.ts`), então acompanha qualquer tamanho de tela.
- Ponteiro e visor digital: `HeroGauge.tsx`. Botão de som, volume e acelerar: `HeroControls.tsx`, nos mesmos lugares em que a arte os desenha.
- **Acelerar:** segurar o botão "Segure para acelerar", segurar Espaço/↑, ou **rolar a página** (cada rolagem dá um impulso).
- **Som:** o alto-falante liga/desliga o ronco (o navegador exige um clique antes de tocar áudio); a barra regula o volume. Os controles do celular e os da arte ficam sincronizados.
- Telas largas: a imagem ocupa a tela toda e, se faltar largura, corta só a borda direita (ferramentas). Celular/tablet em pé: imagem inteira no topo, texto e controles abaixo.
- A cena 3D (`src/three/`) foi mantida no projeto, mas não é usada na HOME.

## Desempenho e acessibilidade

- A cena 3D é carregada sob demanda (`React.lazy`); enquanto carrega, a imagem de referência aparece como pôster.
- Sem WebGL, o pôster permanece e o velocímetro continua funcionando.
- `PerformanceMonitor` reduz resolução e desliga bloom/reflexo em máquinas mais fracas; celulares já iniciam em qualidade leve.
- A renderização pausa quando o hero sai da tela.
- `prefers-reduced-motion`: sem abertura animada, sem tremor nem riscos de luz.
- Chunks separados para three / r3f / animação.

## Antes de publicar

1. Preencha `src/config/site.ts` (WhatsApp, telefone, endereço, link do Maps, horários). Em desenvolvimento aparece um aviso na seção de contato enquanto estiver vazio.
2. Confirme com a oficina a lista de serviços em `src/config/content.ts`.

## Trocando pelos modelos 3D reais (.glb)

Os carros atuais são modelos paramétricos estilizados, fiéis às proporções do HB20 e do HR-V, sem dependência de arquivos externos. Para um acabamento fotorrealista, adquira modelos licenciados (ex.: Sketchfab, CGTrader, TurboSquid), otimize-os (`npx gltf-transform optimize in.glb out.glb --compress draco --texture-compress webp`) e coloque em `public/models/`. Depois substitua `<CarModel spec={HB20} />` por:

```tsx
import { useGLTF } from '@react-three/drei';

function GlbCar({ url, scale = 1 }: { url: string; scale?: number }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={scale} />;
}
// <GlbCar url="/models/hb20.glb" />
```

As placas personalizadas podem ser aplicadas no GLB com `plateTexture()` (de `src/three/textures.ts`) no material da placa.

## Adicionando novas páginas

1. Crie `src/pages/Servicos/ServicosPage.tsx`.
2. Registre em `src/router.tsx` como filho de `MainLayout` (use `lazy` para carregar sob demanda).
3. Atualize `navLinks` em `src/config/site.ts`.
