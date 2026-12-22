import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppWidget } from '@/components/whatsapp/WhatsAppWidget';
import { CookieConsent } from '@/components/consent/CookieConsent';
import { useConsent } from '@/lib/consent';
import { setAnalyticsConsent } from '@/lib/analytics';

/** Análise de visitas: liga/desliga conforme a escolha no aviso de cookies (só se houver GA4 configurado) */
function useAnalyticsConsent() {
  const consent = useConsent();
  useEffect(() => setAnalyticsConsent(Boolean(consent?.choices.analytics)), [consent]);
}

/** true só depois da hidratação: o aviso de cookies depende do navegador (localStorage) */
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** Rola até a âncora (#servicos etc.) ao navegar entre rotas */
function useHashScroll() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash, pathname]);
}

export function MainLayout() {
  useHashScroll();
  useAnalyticsConsent();
  const mounted = useMounted();
  return (
    <>
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Outlet />
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
      {/* global: montado uma vez no layout, presente em todas as páginas */}
      <Suspense fallback={null}>
        <WhatsAppWidget />
      </Suspense>
      {mounted && <CookieConsent />}
    </>
  );
}
