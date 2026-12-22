import { Link } from 'react-router-dom';
import { serviceSlides } from '@/config/content';
import { servicePageBySlug, type ServicePageData } from '@/config/services';
import { mapDirectionsUrl, site, waTarget, whatsappLink } from '@/config/site';
import { asset } from '@/lib/asset';
import { Icon } from '@/components/ui/Icon';
import { useSeo } from '@/components/seo/useSeo';
import { ClosureNotice } from '@/components/contact/ClosureNotice';

function WhatsAppCta({ s, className = 'btn btn--primary btn--lg' }: { s: ServicePageData; className?: string }) {
  return (
    <a className={className} href={whatsappLink(s.whatsappMessage)} target={waTarget} rel="noopener noreferrer" data-service={s.slug} data-quote>
      Pedir orçamento pelo WhatsApp
    </a>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  useSeo();
  const s = servicePageBySlug(slug)!;
  const slide = serviceSlides[s.slide];
  const related = s.related.map((r) => servicePageBySlug(r)!).filter(Boolean);
  const hours = site.contact.hours;

  return (
    <article className="svp">
      <header className="svp-hero band">
        <div className="wrap svp-hero__grid">
          <div className="svp-hero__copy">
            <nav className="svp-crumbs" aria-label="Você está em">
              <ol>
                <li>
                  <Link to="/">Início</Link>
                </li>
                <li>
                  <Link to="/#servicos">Serviços</Link>
                </li>
                <li aria-current="page">{s.name}</li>
              </ol>
            </nav>
            <p className="kicker">
              <Icon name={slide.icon} /> JF Oficina · Jardim Itapark, Mauá
            </p>
            <h1>{s.h1}</h1>
            <p className="svp-hero__lead">{s.lead}</p>
            <div className="svp-hero__actions">
              <WhatsAppCta s={s} />
              <a className="btn btn--ghost" href="#onde-estamos">
                Onde estamos
              </a>
            </div>
          </div>
          <figure className="svp-hero__photo">
            <img src={asset(slide.photo)} alt={slide.alt} width={700} height={552} fetchPriority="high" decoding="async" />
          </figure>
        </div>
      </header>

      <section className="band svp-body" aria-labelledby="svp-sobre">
        <div className="wrap svp-cols">
          <div className="svp-text">
            <h2 id="svp-sobre">O que é {s.name.toLowerCase()}</h2>
            {s.intro.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
            <h3>{s.whenTitle}</h3>
            <ul className="svp-list">
              {s.when.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
          <aside className="svp-card" aria-labelledby="svp-inclui">
            <h2 id="svp-inclui">{s.includesTitle}</h2>
            <ul className="svp-list svp-list--check">
              {s.includes.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <p className="svp-card__note">Nada é feito sem a sua aprovação: primeiro a avaliação e o orçamento.</p>
            <WhatsAppCta s={s} className="btn btn--primary" />
          </aside>
        </div>
      </section>

      <section className="band svp-benefits" aria-labelledby="svp-beneficios">
        <div className="wrap">
          <header className="section-head">
            <p className="kicker">Benefícios</p>
            <h2 id="svp-beneficios">Por que fazer na JF Oficina</h2>
          </header>
          <ul className="svp-grid">
            {s.benefits.map((b) => (
              <li key={b.title} className="svp-benefit">
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band svp-faq" aria-labelledby="svp-perguntas">
        <div className="wrap svp-faq__wrap">
          <header className="section-head section-head--left">
            <p className="kicker">Perguntas frequentes</p>
            <h2 id="svp-perguntas">Dúvidas sobre {s.name.toLowerCase()}</h2>
          </header>
          <div className="svp-faq__list">
            {s.faqs.map((f) => (
              <details key={f.q} className="svp-q">
                <summary>
                  <h3>{f.q}</h3>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="onde-estamos" className="band svp-local" aria-labelledby="svp-local">
        <div className="wrap svp-cols">
          <div className="svp-text">
            <p className="kicker">Atendimento</p>
            <h2 id="svp-local">{s.name} no Jardim Itapark, em Mauá</h2>
            <p>
              A JF Oficina e Troca de Óleo fica na <strong>{site.location.street}</strong>, {site.location.district}, {site.location.city} -{' '}
              {site.location.state}, CEP {site.location.cep}. Para atendimento, chame pelo WhatsApp{' '}
              <a href={`tel:+${site.contact.whatsapp}`}>{site.contact.phoneDisplay}</a>.
            </p>
            <div className="svp-hero__actions">
              <WhatsAppCta s={s} className="btn btn--primary" />
              <a className="btn btn--ghost" href={mapDirectionsUrl} target="_blank" rel="noopener noreferrer">
                Como chegar
              </a>
            </div>
          </div>
          <div className="svp-card">
            <h3>Horário de funcionamento</h3>
            <dl className="svp-hours">
              {hours.map((h) => (
                <div key={h.days}>
                  <dt>{h.days}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
            <ClosureNotice />
          </div>
        </div>
      </section>

      <nav className="band svp-related" aria-labelledby="svp-relacionados">
        <div className="wrap">
          <h2 id="svp-relacionados">Serviços relacionados</h2>
          <ul className="svp-related__list">
            {related.map((r) => (
              <li key={r.slug}>
                <Link to={`/${r.slug}`}>
                  <span>{r.name}</span>
                  <small>{r.lead}</small>
                </Link>
              </li>
            ))}
            <li>
              <Link to="/#servicos">
                <span>Todos os serviços</span>
                <small>Veja o que a JF Oficina faz pelo seu carro.</small>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </article>
  );
}
