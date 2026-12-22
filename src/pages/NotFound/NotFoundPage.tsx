import { Link } from 'react-router-dom';
import { servicePages } from '@/config/services';
import { useSeo } from '@/components/seo/useSeo';

export function NotFoundPage() {
  useSeo(true);
  return (
    <section className="notfound">
      <p className="notfound__code">404</p>
      <h1>Página não encontrada</h1>
      <p>O endereço pode ter mudado ou não existe. Veja os serviços da JF Oficina:</p>
      <ul className="notfound__links">
        {servicePages.map((s) => (
          <li key={s.slug}>
            <Link to={`/${s.slug}`}>{s.name}</Link>
          </li>
        ))}
      </ul>
      <Link className="btn btn--primary" to="/">
        Voltar ao início
      </Link>
    </section>
  );
}
