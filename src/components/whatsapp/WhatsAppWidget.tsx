import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { site, waMeUrl } from '@/config/site';
import { trackLead } from '@/lib/analytics';

/**
 * Botão flutuante do WhatsApp + formulário "Fale com a JF Oficina".
 * Montado uma única vez no layout (MainLayout), por isso aparece em todas as
 * páginas sem duplicar. Ao enviar, abre uma conversa real no wa.me com a
 * mensagem pré-preenchida — o visitante confirma o envio no próprio WhatsApp.
 */
const SERVICES = ['Troca de óleo', 'Revisão preventiva', 'Filtros e lubrificação', 'Diagnóstico automotivo', 'Manutenção automotiva', 'Outro'];

type Fields = { nome: string; modelo: string; ano: string; servico: string; mensagem: string };
type Errors = Partial<Record<keyof Fields, string>>;
const EMPTY: Fields = { nome: '', modelo: '', ano: '', servico: SERVICES[0], mensagem: '' };

export function buildMessage(f: Fields) {
  const v = (s: string) => s.trim() || 'Não informado';
  return [
    'Olá, JF Oficina! Gostaria de solicitar atendimento.',
    `Nome: ${f.nome.trim()}`,
    `Veículo: ${f.modelo.trim()}`,
    `Ano: ${v(f.ano)}`,
    `Serviço desejado: ${f.servico}`,
    `Mensagem: ${v(f.mensagem)}`,
    'Aguardo o contato. Obrigado!',
  ].join('\n');
}

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.nome.trim().length < 2) e.nome = 'Informe seu nome.';
  if (f.modelo.trim().length < 2) e.modelo = 'Informe o modelo do veículo.';
  if (f.ano.trim()) {
    const y = Number(f.ano);
    const max = new Date().getFullYear() + 1;
    if (!/^\d{4}$/.test(f.ano.trim()) || y < 1950 || y > max) e.ano = `Use um ano entre 1950 e ${max}.`;
  }
  return e;
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"
      />
    </svg>
  );
}

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [lift, setLift] = useState(0);
  const [tucked, setTucked] = useState(false);
  const fabRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;

  const url = useMemo(() => waMeUrl(buildMessage(fields)), [fields]);
  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const close = useCallback(() => {
    setOpen(false);
    setSent(false);
    requestAnimationFrame(() => fabRef.current?.focus());
  }, []);

  // abre: foca o primeiro campo; Esc fecha; Tab fica dentro da janela; trava a rolagem do fundo
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => firstRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab' && dialogRef.current) {
        const els = dialogRef.current.querySelectorAll<HTMLElement>('input,select,textarea,button,a[href]');
        const list: HTMLElement[] = [];
        els.forEach((el) => {
          if (!el.hasAttribute('disabled')) list.push(el);
        });
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  // nunca cobrir botões/textos: se algo importante estiver sob o botão, ele sobe
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const fab = fabRef.current;
      if (!fab) return;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const size = fab.offsetWidth;
      const margin = parseFloat(getComputedStyle(fab).right) || 20;
      const left = vw - margin - size - 8;
      const right = vw - margin + 8;
      // base do botão sem deslocamento (+ espaço reservado pelo aviso de cookies, se aberto)
      const consentOffset = parseFloat(getComputedStyle(fab).marginBottom) || 0;
      const bottom = vh - margin - consentOffset;
      const top = bottom - size - 8;
      // celular: quando o formulário de contato da página ocupa a área do botão,
      // o botão se recolhe (o próprio formulário já leva ao WhatsApp) e volta depois
      const panel = document.querySelector<HTMLElement>('#contato .contact__panel');
      if (panel) {
        const p = panel.getBoundingClientRect();
        const covers = p.left < right && p.right > left && p.top < bottom && p.bottom > top;
        setTucked(covers);
        if (covers) {
          setLift(0);
          return;
        }
      }
      const nodes = document.querySelectorAll<HTMLElement>(
        'main a, main button, main input, main select, main textarea, main label, .chapter.is-on, footer a, footer button',
      );
      // aviso de cookies aberto (celular): o botão fica logo acima do aviso; se ali houver um
      // controle da página, ele se recolhe até o visitante fazer a escolha (sem cobrir nada)
      if (consentOffset > 0) {
        let blocked = false;
        nodes.forEach((el) => {
          if (blocked || el.closest('.wa, .indicator')) return;
          const r = el.getBoundingClientRect();
          if (r.width && r.left < right && r.right > left && r.top < bottom && r.bottom > top) blocked = true;
        });
        setLift(0);
        setTucked(blocked);
        return;
      }
      let need = 0;
      nodes.forEach((el) => {
        if (el.closest('.wa, .indicator')) return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.top > vh || r.top < vh * 0.4) return;
        const overlapX = r.left < right && r.right > left;
        const overlapY = r.bottom > top && r.top < bottom + 8;
        // sobe o botão até ficar 12 px acima do elemento
        if (overlapX && overlapY) need = Math.max(need, bottom - (r.top - 12));
      });
      // desvio curto: o botão sobe um pouco; se precisaria subir demais (ficaria
      // flutuando no meio da tela por cima do conteúdo), ele se recolhe até a área liberar
      if (need > 112) {
        setTucked(true);
        setLift(0);
      } else {
        setTucked(false);
        setLift(need);
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const interval = window.setInterval(schedule, 600);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.clearInterval(interval);
      cancelAnimationFrame(raf);
    };
  }, []);

  const tryOpenWhatsApp = (e?: { preventDefault(): void }) => {
    const er = validate(fields);
    setErrors(er);
    if (Object.keys(er).length) {
      e?.preventDefault();
      const firstBad = (['nome', 'modelo', 'ano'] as const).find((k) => er[k]);
      if (firstBad) document.getElementById(id(firstBad))?.focus();
      return false;
    }
    setSent(true);
    return true;
  };

  // Enter no formulário: valida e aciona o link real do WhatsApp
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (tryOpenWhatsApp()) linkRef.current?.click();
  };

  return (
    <div className={`wa ${tucked && !open ? 'is-tucked' : ''}`}>
      <button
        ref={fabRef}
        type="button"
        className={`wa-fab ${open ? 'is-open' : ''}`}
        style={{ transform: lift ? `translateY(${-lift}px)` : undefined }}
        onClick={() => (open ? close() : setOpen(true))}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Falar com a JF Oficina pelo WhatsApp"
      >
        <WhatsAppIcon className="wa-fab__icon" />
        <span className="wa-fab__tip" aria-hidden="true">
          Fale conosco
        </span>
      </button>

      {open && (
        <div className="wa-layer" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div ref={dialogRef} className="wa-dialog" role="dialog" aria-modal="true" aria-labelledby={id('title')} aria-describedby={id('desc')}>
            <button type="button" className="wa-close" onClick={close} aria-label="Fechar">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <header className="wa-head">
              <span className="wa-head__badge">
                <WhatsAppIcon />
              </span>
              <div>
                <h2 id={id('title')}>Fale com a JF Oficina</h2>
                <p id={id('desc')}>Preencha os dados abaixo e fale diretamente com nossa equipe pelo WhatsApp.</p>
              </div>
            </header>

            {sent ? (
              <div className="wa-sent" role="status">
                <WhatsAppIcon className="wa-sent__icon" />
                <h3>Abrimos o WhatsApp para você</h3>
                <p>A mensagem já está escrita na conversa com a JF Oficina. Confira e toque em enviar por lá.</p>
                <p className="wa-sent__alt">
                  Não abriu?{' '}
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    Abrir o WhatsApp novamente
                  </a>{' '}
                  ou ligue para <span className="nowrap">{site.contact.phoneDisplay}</span>.
                </p>
                <div className="wa-actions">
                  <button type="button" className="wa-secondary" onClick={() => setSent(false)}>
                    Editar dados
                  </button>
                  <button type="button" className="wa-secondary" onClick={close}>
                    Fechar
                  </button>
                </div>
              </div>
            ) : (
              <form className="wa-form" noValidate onSubmit={onSubmit}>
                <div className={`wa-field ${errors.nome ? 'has-error' : ''}`}>
                  <label htmlFor={id('nome')}>
                    Nome <b aria-hidden="true">*</b>
                  </label>
                  <input
                    ref={firstRef}
                    id={id('nome')}
                    name="nome"
                    autoComplete="name"
                    value={fields.nome}
                    onChange={set('nome')}
                    required
                    aria-invalid={!!errors.nome}
                    aria-describedby={errors.nome ? id('nome-err') : undefined}
                    placeholder="Seu nome"
                  />
                  {errors.nome && <span id={id('nome-err')} className="wa-error">{errors.nome}</span>}
                </div>
                <div className="wa-row">
                  <div className={`wa-field ${errors.modelo ? 'has-error' : ''}`}>
                    <label htmlFor={id('modelo')}>
                      Modelo do veículo <b aria-hidden="true">*</b>
                    </label>
                    <input
                      id={id('modelo')}
                      name="modelo"
                      value={fields.modelo}
                      onChange={set('modelo')}
                      required
                      aria-invalid={!!errors.modelo}
                      aria-describedby={errors.modelo ? id('modelo-err') : undefined}
                      placeholder="Ex.: Honda HR-V"
                    />
                    {errors.modelo && <span id={id('modelo-err')} className="wa-error">{errors.modelo}</span>}
                  </div>
                  <div className={`wa-field wa-field--year ${errors.ano ? 'has-error' : ''}`}>
                    <label htmlFor={id('ano')}>Ano</label>
                    <input
                      id={id('ano')}
                      name="ano"
                      inputMode="numeric"
                      value={fields.ano}
                      onChange={(e) => set('ano')({ target: { value: e.target.value.replace(/\D/g, '').slice(0, 4) } })}
                      aria-invalid={!!errors.ano}
                      aria-describedby={errors.ano ? id('ano-err') : undefined}
                      placeholder="2022"
                    />
                    {errors.ano && <span id={id('ano-err')} className="wa-error">{errors.ano}</span>}
                  </div>
                </div>
                <div className="wa-field">
                  <label htmlFor={id('servico')}>Serviço desejado</label>
                  <div className="wa-select">
                    <select id={id('servico')} name="servico" value={fields.servico} onChange={set('servico')}>
                      {SERVICES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="wa-field">
                  <label htmlFor={id('mensagem')}>Mensagem</label>
                  <textarea id={id('mensagem')} name="mensagem" rows={3} value={fields.mensagem} onChange={set('mensagem')} placeholder="Conte o que o carro está apresentando (opcional)" />
                </div>
                <p className="wa-note">
                  <b aria-hidden="true">*</b> Campos obrigatórios. A conversa abre no WhatsApp para você confirmar o envio.
                </p>
                {/* link real do wa.me: o clique do visitante abre o WhatsApp (nada é enviado sem a confirmação dele) */}
                <a
                  ref={linkRef}
                  className="wa-submit"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ga-form
                  onClick={(e) => {
                    if (tryOpenWhatsApp(e)) trackLead('widget_whatsapp', fields.servico || undefined);
                  }}
                >
                  <WhatsAppIcon />
                  Chamar no WhatsApp
                </a>
                <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
