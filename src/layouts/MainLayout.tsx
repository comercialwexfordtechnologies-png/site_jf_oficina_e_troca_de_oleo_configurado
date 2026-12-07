import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppWidget } from '@/components/whatsapp/WhatsAppWidget';
import { CookieConsent } from '@/components/consent/CookieConsent';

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
  return (
    <>
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Outlet />
      </main>
      <Footer />
      {/* global: montado uma vez no layout, presente em todas as páginas */}
      <WhatsAppWidget />
      <CookieConsent />
    </>
  );
}
