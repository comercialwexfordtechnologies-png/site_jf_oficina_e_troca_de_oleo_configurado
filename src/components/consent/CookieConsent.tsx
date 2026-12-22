import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { analyticsEnabled } from '@/lib/analytics';
import { CATEGORIES, type Category, onConsentOpen, saveConsent, useConsent } from '@/lib/consent';

// quem escolheu antes de existir a categoria "Análise de visitas" precisa ser perguntado de novo
const missingCategory = (choices: Partial<Record<Category, boolean>>) => CATEGORIES.some((c) => typeof choices[c.id] !== 'boolean');

/**
 * Aviso de cookies (LGPD): não bloqueia a navegação (sem fundo escuro, sem travar a rolagem).
 * Três opções de mesmo peso: Aceitar todos · Recusar não essenciais · Personalizar.
 * Categorias não essenciais começam desmarcadas. A escolha fica salva no navegador e pode
 * ser revista pelo link "Preferências de cookies" do rodapé.
 */
const none = () => Object.fromEntries(CATEGORIES.map((c) => [c.id, false])) as Record<Category, boolean>;
const all = () => Object.fromEntries(CATEGORIES.map((c) => [c.id, true])) as Record<Category, boolean>;

export function CookieConsent() {
  const consent = useConsent();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [draft, setDraft] = useState<Record<Category, boolean>>(none);
  const boxRef = useRef<HTMLDivElement>(null);

  // primeira visita: mostra o aviso
  useEffect(() => {
    if (!consent) setOpen(true);
    else if (missingCategory(consent.choices)) {
      setDraft({ ...none(), ...consent.choices });
      setOpen(true);
    }
  }, [consent]);

  // link do rodapé: reabre já em "Personalizar", com a escolha atual marcada
  useEffect(
    () =>
      onConsentOpen(() => {
        setDraft(consent ? { ...none(), ...consent.choices } : none());
        setCustom(true);
        setOpen(true);
      }),
    [consent],
  );

  // reserva espaço para o botão do WhatsApp não ficar sob o aviso (celular)
  useLayoutEffect(() => {
    const root = document.documentElement;
    const el = boxRef.current;
    if (!open || !el) {
      root.style.removeProperty('--consent-offset');
      return;
    }
    const update = () => {
      const r = el.getBoundingClientRect();
      const fabZone = window.innerWidth - 100; // área do botão flutuante, à direita
      root.style.setProperty('--consent-offset', r.right > fabZone ? `${Math.ceil(window.innerHeight - r.top + 6)}px` : '0px');
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
      root.style.removeProperty('--consent-offset');
    };
  }, [open, custom]);

  // foco no aviso quando é reaberto pelo rodapé
  useEffect(() => {
    if (open && custom) boxRef.current?.querySelector<HTMLElement>('input, button')?.focus();
  }, [open, custom]);

  if (!open) return null;

  const decide = (choices: Record<Category, boolean>) => {
    saveConsent(choices);
    setOpen(false);
    setCustom(false);
  };

  return (
    <div
      ref={boxRef}
      className={`cc ${custom ? 'cc--custom' : ''}`}
      role="region"
      aria-label="Aviso de cookies"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && consent) setOpen(false);
      }}
    >
      <div className="cc__body">
        <p className="cc__title">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3.5-3A3 3 0 0 1 15 5.5 3 3 0 0 1 12 3z" />
            <circle cx="8.5" cy="11" r="1" />
            <circle cx="11.5" cy="16" r="1" />
            <circle cx="16" cy="14" r="1" />
          </svg>
          Cookies e privacidade
        </p>
        <p className="cc__text">
          Utilizamos cookies para melhorar sua experiência e oferecer conteúdos relevantes, como o mapa da oficina. Você pode aceitar ou recusar
          cookies não essenciais.
        </p>

        {custom && (
          <fieldset className="cc__cats">
            <legend className="cc__legend">Escolha as categorias</legend>
            <label className="cc__cat cc__cat--locked">
              <span>
                <b>Necessários</b>
                <small>Guardam apenas a sua escolha sobre cookies, neste navegador. Não coletam dados pessoais. Sempre ativos.</small>
              </span>
              <input type="checkbox" checked disabled />
              <i aria-hidden="true" />
            </label>
            {CATEGORIES.map((c) => (
              <label key={c.id} className="cc__cat">
                <span>
                  <b>{c.title}</b>
                  <small>{c.text}</small>
                </span>
                <input type="checkbox" checked={draft[c.id]} onChange={(e) => setDraft((d) => ({ ...d, [c.id]: e.target.checked }))} />
                <i aria-hidden="true" />
              </label>
            ))}
            <p className="cc__note">
              {analyticsEnabled
                ? 'Este site não usa publicidade nem rastreamento para anúncios. A análise de visitas só é ativada se você permitir.'
                : 'Este site não usa ferramentas de análise, publicidade ou rastreamento.'}
            </p>
          </fieldset>
        )}
      </div>

      <div className="cc__actions">
        <button type="button" className="cc__btn" onClick={() => decide(all())}>
          Aceitar todos
        </button>
        <button type="button" className="cc__btn" onClick={() => decide(none())}>
          Recusar não essenciais
        </button>
        {custom ? (
          <button type="button" className="cc__btn cc__btn--save" onClick={() => decide(draft)}>
            Salvar preferências
          </button>
        ) : (
          <button
            type="button"
            className="cc__btn cc__btn--ghost"
            onClick={() => {
              setDraft(consent ? { ...none(), ...consent.choices } : none());
              setCustom(true);
            }}
          >
            Personalizar
          </button>
        )}
      </div>
    </div>
  );
}
