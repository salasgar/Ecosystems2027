// Lo que el Worker calcula para ver en el mapa la disposición al trueque (experimento 26).
// Solo mira el mundo: no lo cambia ni gasta azar.

/** Modos del mapa que se calculan aquí. */
export const MODOS_TRUEQUE = ['disposicion', 'testigoDisposicion'];

/** Rellena `salida` con el valor del gen `modo`; NaN, casilla vacía o trueque apagado. */
export function campoDeTrueque(mundo, modo, salida) {
  salida.fill(NaN);
  if (mundo.trueque === null) return salida;
  const valores = mundo.trueque[modo];
  for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = valores[i];
  return salida;
}
