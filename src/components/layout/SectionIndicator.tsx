import { useEffect, useState } from 'react';

/** Indicador discreto da seção atual (lateral direita, telas largas) */
const SECTIONS = [
  { id: 'inicio', label: 'Início' },
  { id: 'oficina', label: 'Oficina' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'diferenciais', label: 'Diferenciais' },
  { id: 'como-funciona', label: 'Como funciona' },
  { id: 'contato', label: 'Contato' },
];

export function SectionIndicator() {
  const [active, setActive] = useState('inicio');
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <nav className={`indicator ${active === 'inicio' ? 'indicator--quiet' : ''}`} aria-label="Seções da página">
      <ol>
        {SECTIONS.map((s) => (
          <li key={s.id} className={active === s.id ? 'is-active' : ''}>
            <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
              <span className="indicator__label">{s.label}</span>
              <span className="indicator__dot" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
