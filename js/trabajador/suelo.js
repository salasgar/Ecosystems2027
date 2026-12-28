// Lo que el Worker calcula para ver en el mapa el suelo y lo que pide cada uno (experimento 30).
// Solo mira el mundo: no lo cambia ni gasta azar.

/** Modos del mapa que se calculan aquí. */
export const MODOS_SUELO = ['pide', 'testigoPide', 'sueloCasilla'];

/**
 * Rellena `salida` con lo que pide cada organismo, su testigo o el suelo de cada casilla. El suelo
 * se ve también donde no vive nadie. NaN: casilla vacía, o la regla apagada.
 */
export function campoDeSuelo(mundo, modo, salida) {
  salida.fill(NaN);
  if (mundo.suelo === null) return salida;
  if (modo === 'sueloCasilla') { salida.set(mundo.suelo.cantidad); return salida; }
  const valores = modo === 'pide' ? mundo.suelo.pide : mundo.suelo.testigo;
  for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = valores[i];
  return salida;
}
