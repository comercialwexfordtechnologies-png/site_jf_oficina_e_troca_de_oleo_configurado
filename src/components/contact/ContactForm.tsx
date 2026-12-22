import { useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { site, waMeUrl } from '@/config/site';
import { WhatsAppIcon } from '@/components/whatsapp/WhatsAppWidget';
import { trackLead } from '@/lib/analytics';

/**
 * Formulário "Fale com a JF Oficina" fixo na seção/página CONTATO.
 * Valida os campos obrigatórios, monta a mensagem e abre uma conversa real
 * no wa.me com o número oficial — o visitante confirma o envio no WhatsApp.
 * (O botão flutuante continua com o formulário próprio dele, sem alterações.)
 */
export const CONTACT_SERVICES = [
  'Troca de óleo',
  'Revisão preventiva',
  'Filtros e lubrificação',
  'Diagnóstico automotivo',
  'Manutenção automotiva',
  'Outro',
];

type Fields = { nome: string; telefone: string; modelo: string; ano: string; servico: string; mensagem: string };
type Key = keyof Fields;
type Errors = Partial<Record<Key, string>>;
const EMPTY: Fields = { nome: '', telefone: '', modelo: '', ano: '', servico: '', mensagem: '' };
const ORDER: Key[] = ['nome', 'telefone', 'modelo', 'ano'];

const digits = (s: string) => s.replace(/\D/g, '');

/** (11) 95858-6176 enquanto digita; aceita também +55 na frente */
export function formatPhone(raw: string) {
  let d = digits(raw).slice(0, 13);
  let prefix = '';
  if (d.length > 11 && d.startsWith('55')) {
    prefix = '+55 ';
    d = d.slice(2);
  }
  d = d.slice(0, 11);
  if (d.length <= 2) return prefix + (d ? `(${d}` : '');
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  const body = rest.length > split ? `${rest.slice(0, split)}-${rest.slice(split)}` : rest;
  return `${prefix}(${ddd}) ${body}`;
}

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.nome.trim().length < 3) e.nome = 'Informe seu nome completo.';
  let d = digits(f.telefone);
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  if (!d) e.telefone = 'Informe seu telefone ou WhatsApp.';
  else if (d.length < 10 || d.length > 11) e.telefone = 'Informe o número com DDD. Ex.: (11) 95858-6176';
  if (f.modelo.trim().length < 2) e.modelo = 'Informe o modelo do veículo.';
  if (f.ano.trim()) {
    const y = Number(f.ano);
    const max = new Date().getFullYear() + 1;
    if (!/^\d{4}$/.test(f.ano.trim()) || y < 1950 || y > max) e.ano = `Use um ano entre 1950 e ${max}.`;
  }
  return e;
}

export function buildContactMessage(f: Fields) {
  const v = (s: string) => s.trim() || 'Não informado';
  return [
    'Olá, JF Oficina! Gostaria de solicitar atendimento.',
    '',
    `Nome: ${f.nome.trim()}`,
    `Telefone/WhatsApp: ${f.telefone.trim()}`,
    `Veículo: ${f.modelo.trim()}`,
    `Ano: ${v(f.ano)}`,
    `Serviço desejado: ${v(f.servico)}`,
    `Mensagem: ${v(f.mensagem)}`,
    '',
    'Aguardo o contato. Obrigado!',
  ].join('\n');
}

/* ícones de linha discretos (20 px) */
const ICONS: Record<string, ReactNode> = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </>
  ),
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" />,
  car: (
    <>
      <path d="M3 15l1.6-5A2 2 0 0 1 6.5 8.6h11a2 2 0 0 1 1.9 1.4L21 15v3a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-1h-11v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path d="M3 15h18" />
      <circle cx="7" cy="15" r=".6" />
      <circle cx="17" cy="15" r=".6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  wrench: <path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8a2.8 2.8 0 0 1-4-4l8-8-1.3-1.3a4 4 0 0 0-5-5l2.6 2.6-1.4 2.8-2.8 1.4L6.5 6.9" />,
  message: <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />,
};

function FieldIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="cf-field__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}

export function ContactForm() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const url = useMemo(() => waMeUrl(buildContactMessage(fields)), [fields]);

  const setValue = (k: Key, value: string) => {
    setFields((f) => ({ ...f, [k]: value }));
    setSent(false);
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const onText = (k: Key) => (e: { target: { value: string } }) => setValue(k, e.target.value);

  const check = (e?: { preventDefault(): void }) => {
    const er = validate(fields);
    setErrors(er);
    const firstBad = ORDER.find((k) => er[k]);
    if (firstBad) {
      e?.preventDefault();
      setSent(false);
      document.getElementById(id(firstBad))?.focus();
      return false;
    }
    setSent(true);
    return true;
  };

  // Enter em qualquer campo: valida e aciona o link real do WhatsApp
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (check()) linkRef.current?.click();
  };

  const field = (
    k: Key,
    label: string,
    icon: keyof typeof ICONS,
    control: ReactNode,
    opts: { required?: boolean; className?: string } = {},
  ) => (
    <div className={`cf-field ${opts.className ?? ''} ${errors[k] ? 'has-error' : ''}`}>
      <label htmlFor={id(k)}>
        {label} {opts.required ? <b aria-hidden="true">*</b> : <em>(opcional)</em>}
      </label>
      <div className="cf-field__control">
        <FieldIcon name={icon} />
        {control}
      </div>
      {errors[k] && (
        <span id={id(`${k}-err`)} className="cf-error" role="alert">
          {errors[k]}
        </span>
      )}
    </div>
  );

  const aria = (k: Key) => ({
    id: id(k),
    name: k,
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? id(`${k}-err`) : undefined,
  });

  return (
    <form className="cf" noValidate onSubmit={onSubmit} aria-label="Formulário de contato da JF Oficina">
      <div className="cf-grid">
        {field(
          'nome',
          'Nome completo',
          'user',
          <input {...aria('nome')} autoComplete="name" required value={fields.nome} onChange={onText('nome')} placeholder="Seu nome completo" />,
          { required: true, className: 'cf-field--full' },
        )}
        {field(
          'telefone',
          'Telefone/WhatsApp',
          'phone',
          <input
            {...aria('telefone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            value={fields.telefone}
            onChange={(e) => setValue('telefone', formatPhone(e.target.value))}
            placeholder="(11) 90000-0000"
          />,
          { required: true },
        )}
        {field(
          'modelo',
          'Modelo do veículo',
          'car',
          <input {...aria('modelo')} required value={fields.modelo} onChange={onText('modelo')} placeholder="Ex.: Hyundai HB20" />,
          { required: true },
        )}
        {field(
          'ano',
          'Ano do veículo',
          'calendar',
          <input
            {...aria('ano')}
            inputMode="numeric"
            value={fields.ano}
            onChange={(e) => setValue('ano', digits(e.target.value).slice(0, 4))}
            placeholder="Ex.: 2022"
          />,
        )}
        {field(
          'servico',
          'Serviço desejado',
          'wrench',
          <select {...aria('servico')} value={fields.servico} onChange={onText('servico')} className={fields.servico ? '' : 'is-placeholder'}>
            <option value="">Selecione um serviço</option>
            {CONTACT_SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>,
          { className: 'cf-field--select' },
        )}
        {field(
          'mensagem',
          'Mensagem',
          'message',
          <textarea {...aria('mensagem')} rows={4} value={fields.mensagem} onChange={onText('mensagem')} placeholder="Conte o que o carro está apresentando ou o que você precisa" />,
          { className: 'cf-field--full cf-field--area' },
        )}
      </div>

      <div className="cf-foot">
        <p className="cf-note">
          <b aria-hidden="true">*</b> Campos obrigatórios. A conversa abre no WhatsApp da JF Oficina ({site.contact.phoneDisplay}) para você confirmar o envio.
        </p>
        {/* link real do wa.me: abre o WhatsApp com a mensagem pronta (nada é enviado sem a confirmação do visitante) */}
        <a
          ref={linkRef}
          className="cf-submit"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          data-ga-form
          onClick={(e) => {
            if (check(e)) trackLead('formulario_contato', fields.servico || undefined);
          }}
        >
          <WhatsAppIcon />
          Enviar pelo WhatsApp
        </a>
        <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      </div>

      <p className={`cf-status ${sent ? 'is-on' : ''}`} role="status" aria-live="polite">
        {sent && (
          <>
            Abrimos o WhatsApp com a sua mensagem pronta — é só tocar em enviar. Não abriu?{' '}
            <a href={url} target="_blank" rel="noopener noreferrer">
              Abrir novamente
            </a>
            .
          </>
        )}
      </p>
    </form>
  );
}
