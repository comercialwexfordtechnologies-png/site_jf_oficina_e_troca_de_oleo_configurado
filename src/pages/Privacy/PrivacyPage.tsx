import { Link } from 'react-router-dom';
import { site, waTarget, whatsappLink } from '@/config/site';
import { openConsentPreferences } from '@/lib/consent';
import { analyticsEnabled } from '@/lib/analytics';
import { useSeo } from '@/components/seo/useSeo';

/**
 * Política de privacidade escrita a partir do funcionamento real do site (dez/2026).
 * ⚠️ Antes de publicar, a JF deve confirmar: razão social / CNPJ e um e-mail de contato
 * para assuntos de privacidade (hoje o canal indicado é o WhatsApp oficial).
 */
export function PrivacyPage() {
  useSeo();
  return (
    <article className="band legal">
      <div className="wrap legal__wrap">
        <nav className="svp-crumbs" aria-label="Você está em">
          <ol>
            <li>
              <Link to="/">Início</Link>
            </li>
            <li aria-current="page">Política de privacidade</li>
          </ol>
        </nav>
        <h1>Política de privacidade</h1>
        <p className="legal__updated">Atualizada em dezembro de 2026.</p>

        <p>
          Esta política explica como o site da <strong>{site.name}</strong> trata informações dos visitantes, em linha com a Lei Geral de
          Proteção de Dados (Lei nº 13.709/2018, LGPD).
        </p>

        <h2>1. Dados que o site coleta</h2>
        <p>
          O site não tem cadastro, login nem banco de dados. Os formulários de contato e de agendamento <strong>não enviam seus dados para um
          servidor da JF</strong>: o que você preenche (por exemplo, nome, telefone, veículo e mensagem) é usado apenas para montar uma
          mensagem que abre no WhatsApp. Ela só é enviada se você confirmar o envio no próprio WhatsApp.
        </p>
        <p>
          A partir do envio, a conversa segue as regras do WhatsApp, e a JF usa as informações recebidas somente para responder,
          fazer o orçamento e prestar o atendimento solicitado.
        </p>

        <h2>2. Cookies e armazenamento no navegador</h2>
        <ul>
          <li>
            <strong>Necessário:</strong> o site guarda no seu navegador (localStorage) apenas a escolha feita no aviso de cookies, com a data
            da escolha. Nenhum dado pessoal é registrado.
          </li>
          <li>
            <strong>Mapa do Google (opcional):</strong> o mapa interativo da página de contato só é carregado com a sua permissão. Ao ser
            exibido, o Google pode gravar cookies próprios.
          </li>
          {analyticsEnabled && (
            <li>
              <strong>Análise de visitas (opcional):</strong> com a sua permissão, o Google Analytics mede de forma estatística o uso do
              site (páginas visitadas e botões clicados). Os dados digitados nos formulários não são enviados, e os sinais de publicidade e a
              personalização de anúncios ficam desativados.
            </li>
          )}
        </ul>
        <p>
          Você pode mudar a sua escolha a qualquer momento em{' '}
          <button type="button" className="legal__link" onClick={openConsentPreferences}>
            Preferências de cookies
          </button>
          .
        </p>

        <h2>3. Serviços de terceiros</h2>
        <ul>
          <li>
            <strong>Hospedagem (Vercel):</strong> como em qualquer site, o servidor de hospedagem registra dados técnicos de acesso, como
            endereço IP e navegador, para funcionamento e segurança.
          </li>
          <li>
            <strong>WhatsApp e Instagram:</strong> ao abrir esses links, você passa a usar serviços da Meta, sujeitos às políticas de
            privacidade dessas plataformas.
          </li>
          <li>
            <strong>Google Maps:</strong> os botões “Como chegar” e “Abrir no Google Maps” levam ao site ou app do Google.
          </li>
          {analyticsEnabled && (
            <li>
              <strong>Google Analytics:</strong> serviço de estatísticas do Google, usado só com a sua permissão, sujeito à política de
              privacidade do Google.
            </li>
          )}
        </ul>

        <h2>4. Seus direitos</h2>
        <p>
          Pela LGPD, você pode pedir confirmação de tratamento, acesso, correção ou eliminação dos seus dados, entre outros direitos. Para
          isso, ou para qualquer dúvida sobre esta política, fale com a JF pelo{' '}
          <a href={whatsappLink('Olá! Tenho uma dúvida sobre privacidade e dados pessoais.')} target={waTarget} rel="noopener noreferrer">
            WhatsApp {site.contact.phoneDisplay}
          </a>
          .
        </p>

        <h2>5. Alterações</h2>
        <p>Esta política pode ser atualizada quando o site mudar. A data da última atualização aparece no início da página.</p>

        <p className="legal__back">
          <Link className="btn btn--ghost" to="/">
            Voltar ao início
          </Link>
        </p>
      </div>
    </article>
  );
}
