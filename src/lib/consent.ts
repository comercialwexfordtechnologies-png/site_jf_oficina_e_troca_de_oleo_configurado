import { useEffect, useState } from 'react';
import { analyticsEnabled } from './analytics';

/**
 * Consentimento de cookies (LGPD) — JF Oficina.
 *
 * Inventário real do site (dez/2026):
 *   • O site NÃO usa cookies próprios, nem ferramentas de análise, publicidade ou rastreamento.
 *   • Necessário: apenas o registro da escolha abaixo, guardado no próprio navegador
 *     (localStorage), sem nome, e-mail, IP ou qualquer dado pessoal.
 *   • Terceiros: o mapa incorporado do Google Maps pode gravar cookies do Google.
 *     Por isso ele só é carregado com permissão ("maps").
 *   • Análise (Google Analytics 4): só existe quando VITE_GA4_ID estiver configurado
 *     (ver src/lib/analytics.ts). Sem o ID, a categoria nem aparece no aviso.
 */
export type Category = 'maps' | 'analytics';

export const CATEGORIES: { id: Category; title: string; text: string }[] = [
  {
    id: 'maps',
    title: 'Mapa do Google (conteúdo de terceiros)',
    text: 'Exibe o mapa interativo da localização da oficina. Ao ser carregado, o Google pode gravar cookies próprios, conforme a política de privacidade do Google.',
  },
  ...(analyticsEnabled
    ? [
        {
          id: 'analytics' as Category,
          title: 'Análise de visitas (Google Analytics)',
          text: 'Mede de forma estatística quantas pessoas visitam o site e quais páginas e botões são usados. Os dados digitados nos formulários não são enviados.',
        },
      ]
    : []),
];

export type ConsentState = { version: 1; date: string; choices: Record<Category, boolean> };

const KEY = 'jf-cookie-consent';
const EVENT = 'jf-consent-change';
const OPEN_EVENT = 'jf-consent-open';

export function readConsent(): ConsentState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as ConsentState;
    return v && v.version === 1 && v.choices ? v : null;
  } catch {
    return null;
  }
}

/** grava a escolha (data + categorias). Nenhum dado pessoal é registrado. */
export function saveConsent(choices: Record<Category, boolean>) {
  const state: ConsentState = { version: 1, date: new Date().toISOString(), choices };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* navegador sem armazenamento: a escolha vale só para esta visita */
  }
  memory = state;
  window.dispatchEvent(new CustomEvent(EVENT));
}

let memory: ConsentState | null = null;

export function currentConsent(): ConsentState | null {
  return readConsent() ?? memory;
}

export function hasConsent(c: Category) {
  return Boolean(currentConsent()?.choices[c]);
}

/** reabre o painel de preferências (link do rodapé) */
export function openConsentPreferences() {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

export function onConsentOpen(fn: () => void) {
  window.addEventListener(OPEN_EVENT, fn);
  return () => window.removeEventListener(OPEN_EVENT, fn);
}

/** estado atual do consentimento, atualizado quando a escolha muda */
export function useConsent() {
  const [state, setState] = useState<ConsentState | null>(() => (typeof window === 'undefined' ? null : currentConsent()));
  useEffect(() => {
    const on = () => setState(currentConsent());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return state;
}
