import { useEffect, useRef, useState } from 'react';
import { mapDirectionsUrl, mapEmbedUrl, mapOpenUrl, site } from '@/config/site';
import { saveConsent, useConsent } from '@/lib/consent';

/**
 * ENCONTRE A JF OFICINA — mapa do Google Maps com o marcador no endereço oficial,
 * dados da oficina e botão de rota. O mapa só é carregado quando a seção se aproxima
 * da tela (não pesa na abertura do site) E depois que o visitante permite conteúdo do
 * Google Maps (LGPD: o mapa incorporado pode gravar cookies do Google).
 * Na pré-visualização do Claude, mapas de outros sites são bloqueados pelo próprio
 * visualizador; ali aparece um quadro substituto com os mesmos botões.
 */
const IS_PREVIEW = Boolean(import.meta.env.VITE_PREVIEW);

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  );
}
function RouteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2l9.5 9.5a.7.7 0 0 1 0 1L12 22l-9.5-9.5a.7.7 0 0 1 0-1z" />
      <path d="M9 14v-2.5a1.5 1.5 0 0 1 1.5-1.5H15M13 8l2 2-2 2" />
    </svg>
  );
}

export function LocationMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const consent = useConsent();
  const mapsOk = Boolean(consent?.choices.maps);
  const L = site.location;

  useEffect(() => {
    const el = ref.current;
    if (!el || IS_PREVIEW) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="loc" id="localizacao" aria-labelledby="loc-titulo">
      <header className="loc__head">
        <p className="kicker">Localização</p>
        <h2 id="loc-titulo">Encontre a JF Oficina</h2>
        <p>Estamos prontos para receber você. Venha conhecer nossa estrutura e conte com nossa equipe.</p>
      </header>

      <div className="loc__grid">
        <address className="loc__card">
          <span className="loc__pin">
            <PinIcon />
          </span>
          <strong className="loc__name">{site.name}</strong>
          <span className="loc__line">{L.street}</span>
          <span className="loc__line">{L.district}</span>
          <span className="loc__line">
            {L.city} — {L.state}
          </span>
          <span className="loc__line">CEP {L.cep}</span>
          <span className="loc__line loc__line--muted">{L.country}</span>

          <a className="loc__route" href={mapDirectionsUrl} target="_blank" rel="noopener noreferrer">
            <RouteIcon />
            Como chegar
          </a>
          <a className="loc__open" href={mapOpenUrl} target="_blank" rel="noopener noreferrer">
            Abrir no Google Maps
          </a>
        </address>

        <div ref={ref} className="loc__map">
          {!mapsOk ? (
            <div className="loc__preview loc__consent" role="note">
              <span className="loc__preview-grid" aria-hidden="true" />
              <span className="loc__preview-pin" aria-hidden="true">
                <PinIcon />
              </span>
              <p>
                <b>Mapa do Google Maps</b>
                Para exibir o mapa interativo, é preciso permitir conteúdo do Google Maps, que pode gravar cookies do Google.
              </p>
              <button type="button" className="loc__allow" onClick={() => saveConsent({ ...(consent?.choices ?? { maps: false }), maps: true })}>
                Permitir e carregar o mapa
              </button>
              <a href={mapOpenUrl} target="_blank" rel="noopener noreferrer">
                Ou ver o local direto no Google Maps
              </a>
            </div>
          ) : IS_PREVIEW ? (
            <div className="loc__preview" role="note">
              <span className="loc__preview-grid" aria-hidden="true" />
              <span className="loc__preview-pin" aria-hidden="true">
                <PinIcon />
              </span>
              <p>
                <b>Mapa interativo do Google Maps</b>
                No site publicado, o mapa com o marcador da JF aparece aqui, com zoom e movimentação.
                Esta pré-visualização não permite exibir mapas de outros sites.
              </p>
              <a href={mapOpenUrl} target="_blank" rel="noopener noreferrer">
                Ver o local no Google Maps
              </a>
            </div>
          ) : near ? (
            <iframe
              src={mapEmbedUrl}
              title={`Mapa: ${site.name}, ${L.street}, ${L.district}, ${L.city} – ${L.state}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          ) : (
            <div className="loc__placeholder" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}
