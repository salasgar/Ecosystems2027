// Lo que el Worker calcula para ver en el mapa la carroña y quién la come (experimento 28).
// Solo mira el mundo: no lo cambia ni gasta azar.

/** Modos del mapa que se calculan aquí. */
export const MODOS_CARRONA = ['carronero', 'carronaCasilla'];

/**
 * Rellena `salida` con la cifra carroñera de cada organismo o con la carroña de cada casilla, que
 * se ve también donde no vive nadie. NaN: casilla vacía, o la regla apagada.
 */
export function campoDeCarrona(mundo, modo, salida) {
  salida.fill(NaN);
  if (mundo.carrona === null) return salida;
  if (modo === 'carronaCasilla') { salida.set(mundo.carrona); return salida; }
  for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = mundo.carronero[i];
  return salida;
}
