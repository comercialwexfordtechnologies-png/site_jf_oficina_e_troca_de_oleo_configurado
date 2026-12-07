import type { AnchorHTMLAttributes } from 'react';

/** Shim de react-router-dom para a pré-visualização de página única. */
export function Link({ to, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const href = to.startsWith('/#') ? to.slice(1) : '#conteudo';
  return <a href={href} {...rest} />;
}
