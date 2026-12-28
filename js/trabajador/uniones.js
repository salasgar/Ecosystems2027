// Lo que el Worker calcula para ver en el mapa las uniones entre madre e hija (experimento 25): el
// gen, su testigo y el tamaño de la colonia. Solo mira el mundo: no lo cambia ni gasta azar.

import { colonias } from '../motor/uniones.js';

/** Modos del mapa que se calculan aquí. */
export const MODOS_UNIONES = ['colonia', 'apego', 'testigoApego'];
/** Tamaño desde el que empieza cada clase de colonia (1: suelto). */
export const CORTES_COLONIA = [1, 2, 5, 10, 20];

/** Rellena `salida`: NaN, casilla vacía; en «colonia», la clase de tamaño; en los otros dos, el valor del gen. */
export function campoDeUniones(mundo, modo, salida) {
  salida.fill(NaN);
  if (mundo.uniones === null) return salida;
  if (modo !== 'colonia') {
    for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = mundo[modo][i];
    return salida;
  }
  const { colonia, tamanos } = colonias(mundo);
  for (let i = 0; i < mundo.N; i++) {
    let clase = CORTES_COLONIA.length - 1;
    while (tamanos[colonia[i]] < CORTES_COLONIA[clase]) clase--;
    salida[mundo.celda[i]] = clase;
  }
  return salida;
}
