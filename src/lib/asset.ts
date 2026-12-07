/** Caminho de arquivos da pasta public/ respeitando o `base` do Vite */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`;
