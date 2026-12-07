/**
 * Geometria da imagem original (1672 x 941 px). Todas as camadas interativas
 * do hero são posicionadas nessas coordenadas, então acompanham a imagem em
 * qualquer tamanho de tela.
 */
export const IMG_W = 1672;
export const IMG_H = 941;

/** Centro do ponteiro do velocímetro pintado na imagem */
export const PIVOT = { x: 425, y: 612 };

/**
 * Ângulo (graus, horário a partir do topo) e distância de cada número do
 * mostrador da arte, medidos na imagem. O mostrador é levemente elíptico,
 * por isso o comprimento do ponteiro também varia.
 */
export const DIAL: { v: number; a: number; r: number }[] = [
  { v: 0, a: -114.6, r: 187 },
  { v: 20, a: -91, r: 175 },
  { v: 60, a: -68.5, r: 177 },
  { v: 80, a: -48.2, r: 165 },
  { v: 100, a: -26.4, r: 146 },
  { v: 120, a: 0.8, r: 142 },
  { v: 140, a: 26.6, r: 134 },
  { v: 180, a: 52.5, r: 135 },
  { v: 200, a: 76.7, r: 139 },
  { v: 220, a: 99.6, r: 144 },
  { v: 240, a: 120.6, r: 157 },
];

export function dialAt(speed: number) {
  const s = Math.max(0, Math.min(240, speed));
  for (let i = 0; i < DIAL.length - 1; i++) {
    const p = DIAL[i];
    const q = DIAL[i + 1];
    if (s <= q.v) {
      const t = (s - p.v) / (q.v - p.v);
      return { a: p.a + (q.a - p.a) * t, r: p.r + (q.r - p.r) * t };
    }
  }
  const last = DIAL[DIAL.length - 1];
  return { a: last.a, r: last.r };
}

/** Converte um retângulo em px da imagem para porcentagens CSS */
export const pct = (x: number, y: number, w: number, h: number) => ({
  left: `${(x / IMG_W) * 100}%`,
  top: `${(y / IMG_H) * 100}%`,
  width: `${(w / IMG_W) * 100}%`,
  height: `${(h / IMG_H) * 100}%`,
});

/** Pontos de interesse da arte */
export const SPOTS = {
  sound: { cx: 130, cy: 795, r: 68 }, // botão de som pintado
  volume: { x: 224, y: 798, w: 364, h: 54 }, // barra de volume pintada (inclui o cursor)
  throttle: { x: 702, y: 766, w: 236, h: 68 }, // piso livre entre o velocímetro e o HB20
  readout: { x: 430, y: 718 }, // visor digital
  hb20Lights: [
    { x: 972, y: 594 },
    { x: 1238, y: 584 },
  ],
  hrvLights: [
    { x: 582, y: 426 },
    { x: 668, y: 423 },
  ],
};
