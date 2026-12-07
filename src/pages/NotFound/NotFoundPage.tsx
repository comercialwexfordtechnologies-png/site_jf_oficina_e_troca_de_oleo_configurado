import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="notfound">
      <p className="notfound__code">404</p>
      <h1>Essa rota ainda não existe</h1>
      <p>Estamos montando as próximas páginas. Volte para a página inicial.</p>
      <Link className="btn btn--primary" to="/">
        Voltar ao início
      </Link>
    </section>
  );
}
