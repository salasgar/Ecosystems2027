// Los colores del autómata, iguales en la página y en las imágenes de la ficha.
import { DEPREDADOR, PRESA, VACIA } from './regla.js';

// Azul y naranja, y no verde y rojo, para que los distinga quien no ve bien el rojo y el verde.
export const COLORES = { vacia: [18, 22, 27], presa: [63, 159, 216], depredador: [231, 102, 36] };

/** [r, g, b] de una casilla: el depredador se apaga con cada paso que pasa sin comer. */
export function colorDe(casilla) {
  if (casilla === VACIA) return COLORES.vacia;
  if (casilla === PRESA) return COLORES.presa;
  const f = 1 / (1 + 0.45 * ((casilla - DEPREDADOR) / 32));
  return COLORES.depredador.map((c, i) => Math.round(COLORES.vacia[i] + (c - COLORES.vacia[i]) * f));
}
