import { Link } from 'react-router-dom';
import { navLinks, site, waTarget, whatsappLink } from '@/config/site';
import { asset } from '@/lib/asset';
import { openConsentPreferences } from '@/lib/consent';
import { InstagramIcon } from '@/components/ui/InstagramIcon';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <img src={asset('/brand/jf-logo-520.webp')} alt="JF Oficina e Troca de Óleo" width={200} height={100} loading="lazy" />
          <p>{site.slogan}.</p>
        </div>
        <nav className="footer__nav" aria-label="Rodapé">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="footer__contact">
          <p className="footer__title">Atendimento</p>
          {site.contact.phoneDisplay && (
            <a href={`tel:+${site.contact.whatsapp}`} aria-label={`Ligar para ${site.contact.phoneDisplay}`}>
              {site.contact.phoneDisplay}
            </a>
          )}
          {site.contact.whatsapp && (
            <a className="footer__wa" href={whatsappLink()} target={waTarget} rel="noopener noreferrer">
              Conversar pelo WhatsApp
            </a>
          )}
          <a href="#contato">Enviar mensagem pelo formulário</a>
          {site.contact.instagram && (
            <a className="footer__ig" href={site.contact.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${site.contact.instagramHandle} (abre em nova aba)`}>
              <InstagramIcon />
              {site.contact.instagramHandle}
            </a>
          )}
          {site.contact.address && <p>{site.contact.address}</p>}
        </div>
      </div>
      <div className="footer__legal">
        <p>
          © {year} {site.name}. Todos os direitos reservados.
        </p>
        <span className="footer__legal-links">
          <Link className="footer__cookies" to="/politica-de-privacidade">
            Política de privacidade
          </Link>
          <button type="button" className="footer__cookies" onClick={openConsentPreferences}>
            Preferências de cookies
          </button>
        </span>
        <p className="footer__credit">
          Desenvolvido por <span className="footer__credit-name">WEXFORD TECHNOLOGY</span>
        </p>
      </div>
    </footer>
  );
}
