# SEO e publicação — JF Oficina e Troca de Óleo

Domínio oficial: **https://www.jfoficina.com.br** (HTTPS + www).

## Como o build funciona

`npm run build` faz três etapas:

1. `vite build`: gera o site normal em `dist/`;
2. `vite build --ssr src/entry-server.tsx`: gera uma versão para o servidor (só durante o build);
3. `node scripts/prerender.mjs`: grava o HTML pronto de cada página (`index.html`, `troca-de-oleo.html`…),
   o `404.html`, o `sitemap.xml` e o `robots.txt`.

No navegador, o React "hidrata" o HTML pronto. Com isso, as animações, o velocímetro, o som e o carrossel
funcionam como antes, e o conteúdo aparece sem esperar o JavaScript.

`npm run build:spa` gera só a versão antiga, sem pré-renderização. Use apenas para diagnóstico.

## Arquivos principais

| Arquivo | Para que serve |
| --- | --- |
| `src/config/seo.ts` | título, descrição, canonical, Open Graph e JSON-LD de cada página; `CONTENT_UPDATED` = data do sitemap |
| `src/config/services.ts` | textos das 5 páginas de serviço (FAQ, mensagens de WhatsApp, serviços relacionados) |
| `src/config/site.ts` | nome, endereço, telefone, horários, Instagram (NAP: mude só aqui) |
| `scripts/prerender.mjs` | pré-renderização, sitemap e robots |
| `vercel.json` | URLs limpas, redirecionamentos, cabeçalhos de segurança e cache, `noindex` no endereço *.vercel.app |
| `src/lib/analytics.ts` | Google Analytics 4 (desligado até existir o ID) |

## Variáveis de ambiente (Vercel › Settings › Environment Variables)

| Variável | Exemplo | Efeito |
| --- | --- | --- |
| `GOOGLE_SITE_VERIFICATION` | `abc123…` (só o valor de `content`) | coloca a meta tag de verificação do Search Console na Home |
| `VITE_GA4_ID` | `G-XXXXXXXXXX` | ativa o GA4 e a opção "Análise de visitas" no aviso de cookies |

Depois de criar ou mudar uma variável, faça um novo deploy.

## Google Search Console

1. Em https://search.google.com/search-console, adicione a propriedade **Domínio** `jfoficina.com.br`. Ela
   é verificada por um registro TXT no DNS e é o método recomendado, porque cobre www, sem www, http e
   https. Se preferir a propriedade **Prefixo de URL** `https://www.jfoficina.com.br/`, use a meta tag
   pela variável `GOOGLE_SITE_VERIFICATION`.
2. Em *Sitemaps*, envie `https://www.jfoficina.com.br/sitemap.xml`.
3. Em *Inspeção de URL*, teste a Home e as páginas de serviço e clique em *Solicitar indexação*.
4. Acompanhe *Páginas* (indexação) e *Desempenho* (consultas e cliques).

## Perfil da Empresa no Google (Google Meu Negócio)

- Nome, endereço e telefone devem ser **idênticos** aos do site (`src/config/site.ts`).
- Categoria principal sugerida: "Oficina mecânica"; adicione "Troca de óleo" se existir na lista.
- Site do perfil: `https://www.jfoficina.com.br/`.
- Quando o perfil estiver verificado, inclua o link público dele em `sameAs` (`businessJsonLd` em
  `src/config/seo.ts`) e as coordenadas exatas do pino (`geo`). Não use coordenadas aproximadas.
- Avaliações: peça avaliações reais aos clientes pelo link do perfil. Não publique avaliações no site
  como dados estruturados.

## Adicionar uma página de serviço

1. Acrescente o serviço em `src/config/services.ts` (e o slide correspondente em `content.ts`, se houver).
2. A rota, o sitemap, o canonical e o JSON-LD são criados automaticamente.
3. Atualize `CONTENT_UPDATED` em `src/config/seo.ts`.

## Rotina mensal sugerida

- Search Console: erros de indexação, queda de cliques, consultas novas que merecem conteúdo.
- Perfil da Empresa: fotos novas e reais, horários (feriados) e respostas às avaliações.
- Conferir telefone, horários e endereço no site e no perfil.
- PageSpeed Insights (https://pagespeed.web.dev/) na Home e em uma página de serviço; os dados de
  usuários reais (CrUX) só aparecem quando o site tem tráfego suficiente.
- `npm audit` e atualização de dependências com teste antes de publicar.
