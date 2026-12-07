import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HomePage } from '@/pages/Home/HomePage';
import { WhatsAppWidget } from '@/components/whatsapp/WhatsAppWidget';
import { CookieConsent } from '@/components/consent/CookieConsent';
import '@/styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <a className="skip" href="#conteudo">Pular para o conteúdo</a>
    <Header />
    <main id="conteudo">
      <HomePage />
    </main>
    <Footer />
    <WhatsAppWidget />
    <CookieConsent />
  </StrictMode>,
);

// prévia: como o site real (MainLayout), abre já na seção quando o link tem âncora (#oficina etc.)
if (location.hash.length > 1) {
  let tries = 0;
  const go = () => {
    const el = document.getElementById(location.hash.slice(1));
    if (el) el.scrollIntoView({ block: 'start' });
    else if (tries++ < 60) requestAnimationFrame(go);
  };
  window.addEventListener('load', () => requestAnimationFrame(go), { once: true });
}
