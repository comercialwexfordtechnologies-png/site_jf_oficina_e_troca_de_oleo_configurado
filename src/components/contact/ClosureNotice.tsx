import { useEffect, useState } from 'react';
import { site } from '@/config/site';

/** data de hoje em São Paulo (AAAA-MM-DD) */
const todaySP = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

/**
 * Aviso de fechamento temporário (recesso), junto aos horários.
 * Vem no HTML pré-renderizado e some no navegador a partir da data de retorno.
 */
export function ClosureNotice({ className = '' }: { className?: string }) {
  const c = site.contact.closure;
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (!c || todaySP() >= c.reopen) setShow(false);
  }, [c]);
  if (!c || !show) return null;
  return (
    <p className={`closure-notice ${className}`} role="note">
      {c.text}
    </p>
  );
}
