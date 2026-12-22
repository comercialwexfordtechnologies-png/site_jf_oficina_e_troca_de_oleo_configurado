import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { navLinks, waTarget, whatsappLink } from '@/config/site';
import { asset } from '@/lib/asset';
import { servicePageBySlug } from '@/config/services';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const { pathname } = useLocation();

  // destaca no menu a seção que está na tela (só visual; os links não mudam)
  useEffect(() => {
    setActive('');
    if (pathname !== '/') return;
    const ids = navLinks.map((l) => l.to.split('#')[1]).filter(Boolean) as string[];
    // "Como chegar" (#localizacao) fica dentro de "Contato": entre as áreas visíveis no meio
    // da tela, vale a última da ordem do menu (a mais específica)
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
        const current = [...ids].reverse().find((id) => visible.has(id));
        if (current) setActive(current);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const onTop = () => window.scrollY < 80 && setActive('');
    window.addEventListener('scroll', onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onTop);
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`header ${scrolled ? 'header--solid' : ''} ${open ? 'header--open' : ''}`}>
      <div className="header__inner">
        <Link to="/" className="header__brand" aria-label="JF Oficina — início" onClick={() => setOpen(false)}>
          <img src={asset('/brand/jf-logo-520.webp')} alt="JF Oficina e Troca de Óleo" width={156} height={78} />
        </Link>

        <nav className="header__nav" aria-label="Principal">
          {navLinks.map((l) => {
            const id = l.to.split('#')[1] ?? '';
            // fora da Home: nas páginas de serviço destaca "Serviços"; nas demais, nenhum item
            const isActive =
              pathname !== '/' ? id === 'servicos' && Boolean(servicePageBySlug(pathname.slice(1))) : id ? id === active : active === '' || active === 'inicio';
            return (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className={isActive ? 'is-active' : undefined} aria-current={isActive ? 'location' : undefined}>
              {l.label}
            </Link>
            );
          })}
        </nav>

        <a className="btn btn--primary header__cta" href={whatsappLink()} target={waTarget} rel="noreferrer">
          Agendar serviço
        </a>

        <button
          className="header__burger"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
