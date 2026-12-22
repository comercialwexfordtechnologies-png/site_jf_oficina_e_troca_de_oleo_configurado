# GA4 da JF Oficina: eventos e integração futura com o CRM Wexford

## Identificadores

| Item | Valor |
|---|---|
| Conta do Analytics | JF Oficina e Troca de Óleo (ID 421812850) |
| Propriedade GA4 | JF Oficina e Troca de Óleo (ID **571333860**) |
| Fluxo da Web | Site JF Oficina (www.jfoficina.com.br), ID 16607540544 |
| ID de métricas | **G-GH6TBQ0KMG** (variável `VITE_GA4_ID` na Vercel) |
| Search Console | `sc-domain:jfoficina.com.br`, vinculado à propriedade |
| Fuso / moeda | São Paulo (GMT-3) / BRL |

Nenhuma chave, token ou senha fica neste repositório. O ID de métricas é público por natureza (aparece no HTML).

## Regras de coleta

- O script do Google só carrega depois que o visitante aceita **Análise de visitas** no aviso de cookies. Quem recusa não é medido.
- Quem escolheu antes de existir essa categoria vê o aviso de novo, uma vez.
- Sinais do Google e personalização de anúncios ficam desligados. `ad_storage`, `ad_user_data` e `ad_personalization` ficam como "denied".
- **Nada digitado nos formulários vai para o Analytics.** Nome, telefone, modelo, ano e mensagem ficam de fora. Só vão textos fixos do site: o serviço escolhido na lista, o identificador do formulário e a seção da página.
- Anti-duplicação: o mesmo evento, com os mesmos parâmetros, em menos de 1,5 s conta uma vez só (clique duplo, toque repetido).
- `page_view`: o da página aberta no momento do consentimento é registrado pelo próprio GA4 (medição otimizada, que não pode ser desligada). As navegações internas (SPA) são enviadas pelo site. A opção "alterações de histórico" fica desligada para não contar duas vezes. Validado no Tempo real: 1 `page_view` por página.

## Eventos

| Evento | Nível | Quando dispara | Parâmetros |
|---|---|---|---|
| `page_view` | visita | cada página aberta (1 por página) | `page_location`, `page_title` |
| `whatsapp_click` | **clique** | qualquer botão ou link do WhatsApp (topo, hero, cards, rodapé, páginas de serviço) | `link_location`, `service`* |
| `quote_request` | **solicitação de orçamento** | botão "Pedir orçamento pelo WhatsApp" das páginas de serviço | `service`, `method=whatsapp` |
| `generate_lead` | **solicitação de contato** | formulário (contato ou widget) preenchido e validado, que abriu o WhatsApp com a mensagem pronta | `form_id` (`formulario_contato` / `widget_whatsapp`), `service`*, `method=whatsapp` |
| `phone_click` | clique | link de telefone (`tel:`) | `link_location` |
| `directions_click` | clique | "Como chegar" (rota no Google Maps) | `link_location` |
| `map_open_click` | clique | abrir o endereço no Google Maps | `link_location` |
| `scroll`, `video_*`, `file_download` | engajamento | medição otimizada do GA4 | automáticos |

\* quando houver. Todos os eventos levam também `page_type` (`home`, `servico`, `privacidade`), `page_service` (slug da página de serviço) e `page_path`. Com isso dá para cruzar eventos por página e por serviço.

**Eventos principais (conversões no GA4):** `generate_lead` e `quote_request`. `whatsapp_click` e `phone_click` ficam como eventos comuns: são intenção, não pedido.

**Dimensões personalizadas (escopo de evento):** `service`, `page_service`, `page_type`, `link_location`, `form_id`.

## Os três níveis

1. **Clique**: o visitante tocou em WhatsApp, telefone ou rota (`whatsapp_click`, `phone_click`, `directions_click`).
2. **Solicitação**: pediu orçamento ou preencheu um formulário válido (`quote_request`, `generate_lead`).
3. **Conversão efetivada**: a mensagem chegou no WhatsApp da JF e virou cliente ou serviço fechado. **O site não tem como saber disso.** O envio acontece no app do WhatsApp do visitante. Essa informação precisa vir do CRM (próxima seção).

## Integração futura: módulo "Performance Digital" do CRM Wexford

APIs oficiais do Google:

| Objetivo | API | Identificador |
|---|---|---|
| Ler visitas, origens, páginas, eventos e conversões | **Google Analytics Data API v1** (`properties/571333860:runReport`) | `properties/571333860` |
| Consultas, cliques, impressões e posição no Google | **Search Console API** (`searchanalytics.query`) | `sc-domain:jfoficina.com.br` |
| Enviar conversões efetivadas do CRM para o GA4 | **GA4 Measurement Protocol** (`/mp/collect`) | `measurement_id=G-GH6TBQ0KMG` + `api_secret` |
| Gerenciar acessos e configuração | **Google Analytics Admin API** | conta 421812850 |

### Autenticação recomendada

- **Conta de serviço** do Google Cloud (projeto da Wexford), com as APIs *Analytics Data*, *Analytics Admin* e *Search Console* ativadas.
  - Adicionar o e-mail da conta de serviço na propriedade do GA4 como **Leitor**.
  - Adicionar o mesmo e-mail no Search Console como usuário **Restrito**.
- Alternativa multi-cliente: OAuth 2.0 com o escopo `analytics.readonly` e `webmasters.readonly`, com o consentimento dado pelo dono de cada conta.
- O `api_secret` do Measurement Protocol é criado em Administrador › Fluxos de dados › Site JF Oficina › *Chaves secretas da API do Measurement Protocol*.
- Guardar as chaves só no servidor do CRM, por exemplo nos secrets das Edge Functions do Supabase. Nunca no front-end e nunca neste repositório.

### Fluxo sugerido para conversões efetivadas

1. O lead chega no WhatsApp e é registrado no CRM, com origem "site".
2. Quando o atendimento vira orçamento aprovado ou serviço feito, o CRM envia ao GA4, via Measurement Protocol, um evento `qualify_lead` ou `close_convert_lead` (eventos recomendados do GA4), com `value` e `currency=BRL`, se fizer sentido.
3. Nenhum dado pessoal vai junto: não enviar nome, telefone ou placa. Usar só um `client_id` aleatório gerado pelo CRM.
4. O painel do CRM lê os totais pela Data API e mostra o funil: visitas → cliques → solicitações → conversões efetivadas.

Para ligar o lead do CRM à visita exata seria preciso enviar o `client_id` do GA4 junto com a mensagem do WhatsApp. Isso **não** foi feito, por privacidade. A medição fica agregada, por período e por serviço.
