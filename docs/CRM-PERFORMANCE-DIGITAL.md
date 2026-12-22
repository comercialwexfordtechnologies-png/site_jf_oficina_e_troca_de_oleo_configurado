# Módulo "Performance Digital" do CRM Wexford — especificação reutilizável

Documento técnico para conectar os indicadores digitais de cada cliente da Wexford (site, Google e WhatsApp) ao CRM.
O primeiro cliente é a JF Oficina; o desenho vale para qualquer empresa nova. **Nada aqui altera o CRM atual.**

## 1. Fontes de dados (APIs oficiais do Google)

| Fonte | API | O que traz | Identificador da JF |
|---|---|---|---|
| Google Analytics 4 | Analytics Data API v1 (`runReport`, `runRealtimeReport`) | usuários, sessões, origem, dispositivos, páginas, eventos e conversões | `properties/571333860` |
| Google Analytics 4 (config.) | Analytics Admin API | contas, propriedades, fluxos, eventos principais, acessos | conta `421812850` |
| Search Console | Search Console API (`searchanalytics.query`, `sitemaps`, `urlInspection`) | consultas, cliques, impressões, CTR, posição, páginas | `sc-domain:jfoficina.com.br` |
| Perfil da Empresa | Business Profile Performance API + My Business Account Management/Business Information APIs | visualizações do perfil, pedidos de rota, cliques em ligar e site; avaliações (My Business v4 reviews) | Place ID `ChIJp9LCX8xtzpQR2sBvuAUG3oI` — **acesso depende de a JF adicionar a Wexford como gerente e de o projeto Google Cloud ser aprovado para essas APIs** |
| Conversões do CRM → GA4 | GA4 Measurement Protocol (`/mp/collect`) | orçamento aprovado, serviço realizado, valor | `measurement_id=G-GH6TBQ0KMG` + `api_secret` |

## 2. Autenticação segura

- Um projeto Google Cloud da Wexford com as APIs acima ativadas.
- **Conta de serviço** para GA4 e Search Console: adicionar o e-mail dela como *Leitor* na propriedade GA4 e como usuário *Restrito* no Search Console de cada cliente. Para o Perfil da Empresa usar **OAuth 2.0** da conta Wexford (gerente do perfil), escopo `business.manage`.
- Escopos mínimos: `analytics.readonly`, `webmasters.readonly`, `business.manage` (só se aprovado).
- Segredos (chave da conta de serviço, refresh token OAuth, `api_secret` do Measurement Protocol) **somente no servidor** (secrets das Edge Functions do Supabase). Nunca no front-end, no Git ou em planilhas.
- Rotação de chaves a cada 90 dias e registro de quem acessou cada cliente.

## 3. Modelo de dados (multiempresa)

```
empresas(id, nome, slug, ativo)
integracoes(id, empresa_id, tipo['ga4'|'gsc'|'gbp'|'mp'], identificador, status, ultima_sincronizacao)
metricas_diarias(empresa_id, data, fonte, metrica, dimensao, valor)        -- ex.: ('ga4','sessions','organic',42)
consultas_busca(empresa_id, data, consulta, pagina, cliques, impressoes, ctr, posicao)
leads(id, empresa_id, criado_em, origem, midia, campanha, servico, canal['whatsapp'|'telefone'|'formulario'], status)
orcamentos(id, lead_id, valor, status['enviado'|'aprovado'|'recusado'], aprovado_em)
servicos_realizados(id, orcamento_id, valor_final, realizado_em)
fechamento_mensal(empresa_id, mes, visitas, leads, orcamentos_aprovados, servicos, faturamento_atribuido)
```

- **Separação por empresa:** toda tabela tem `empresa_id`, com Row Level Security no Supabase; usuário do cliente só enxerga a própria empresa, a equipe Wexford enxerga as que administra.
- **Histórico mensal:** `fechamento_mensal` congelado no dia 1º (não muda quando o Google reprocessa dados).

## 4. Atualização automática

- Rotina diária (cron/Edge Function, 06:00): GA4 e Search Console do dia anterior (o Search Console publica com 2–3 dias de atraso: reprocessar os últimos 5 dias).
- Perfil da Empresa: diário, quando liberado.
- Fechamento mensal no dia 1º, com envio do relatório ao cliente.
- Respeitar cotas: GA4 Data API trabalha com tokens por propriedade/hora; agrupar consultas e guardar em cache.

## 5. Origem dos leads e faturamento atribuído

1. O site já mede a **intenção** (`whatsapp_click`, `phone_click`, `directions_click`) e a **solicitação** (`quote_request`, `generate_lead`) com o serviço.
2. Ao registrar o lead no CRM, a equipe marca a origem (Google orgânico, Google Maps, Instagram, indicação…) — os links com UTM ajudam: `utm_source=google&utm_medium=organic&utm_campaign=gbp_site` no Perfil da Empresa; `utm_source=instagram&utm_medium=social&utm_campaign=bio` na bio.
3. Orçamento aprovado → evento `qualify_lead`; serviço realizado → `close_convert_lead` com `value` e `currency=BRL`, enviados pelo Measurement Protocol **sem dados pessoais** (só um `client_id` aleatório do CRM).
4. Faturamento atribuído = soma de `servicos_realizados.valor_final` por origem do lead, no mês.

## 6. Relatório por cliente (mensal)

Visitas e sessões · origem · dispositivos · páginas e serviços mais vistos · impressões, cliques, CTR e posição no Google · principais consultas · cliques no WhatsApp, ligações e rotas · solicitações de orçamento · orçamentos aprovados · serviços realizados · faturamento atribuído · comparação com o mês anterior e com o mesmo mês do ano anterior. Sem dados suficientes → "em coleta".

## 7. Permissões

| Papel | Acesso |
|---|---|
| Administrador Wexford | todas as empresas, integrações e segredos |
| Analista Wexford | leitura de todas as empresas que atende, sem segredos |
| Cliente (dono) | leitura da própria empresa |
| Atendente do cliente | registrar leads, orçamentos e serviços da própria empresa |

## 8. Novo cliente (escala)

1. Cadastrar a empresa. 2. Cliente adiciona a Wexford no GA4 (Leitor/Administrador), Search Console e Perfil da Empresa (Gerente). 3. Registrar os identificadores em `integracoes`. 4. Primeira sincronização com 16 meses do Search Console. 5. Ativar o fechamento mensal.
