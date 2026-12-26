// Los colores del autómata, iguales en la página y en las imágenes de la ficha.
import { DEPREDADOR, PRESA, VACIA } from './regla.js';

export const COLORES = { vacia: [18, 22, 27], presa: [88, 180, 130], depredador: [226, 96, 58] };

/** [r, g, b] de una casilla: el depredador se apaga con cada paso que pasa sin comer. */
export function colorDe(casilla) {
  if (casilla === VACIA) return COLORES.vacia;
  if (casilla === PRESA) return COLORES.presa;
  const f = 1 / (1 + 0.45 * ((casilla - DEPREDADOR) / 32));
  return COLORES.depredador.map((c, i) => Math.round(COLORES.vacia[i] + (c - COLORES.vacia[i]) * f));
}
