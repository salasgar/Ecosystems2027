// Lo que el Worker calcula para ver en el mapa los genes de la competencia por la luz (experimento 27).
// Solo mira el mundo: no lo cambia ni gasta azar.

import { GENES_LUZ } from '../motor/luz.js';

/** Modos del mapa que se calculan aquí. */
export const MODOS_LUZ = GENES_LUZ;

/** Rellena `salida` con el valor del gen `modo`; NaN, casilla vacía o luz sin repartir por zonas. */
export function campoDeLuz(mundo, modo, salida) {
  salida.fill(NaN);
  if (mundo.luz !== null) for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = mundo[modo][i];
  return salida;
}
