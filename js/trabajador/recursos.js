// Lo que el Worker calcula para ver en el mapa a qué recursos se dedica cada organismo
// (experimento 29). Solo mira el mundo: no lo cambia ni gasta azar.

/** Modos del mapa que se calculan aquí. */
export const MODOS_RECURSOS = ['aptitudes', 'testigoAptitudes'];

/** Color de cada recurso: azul, naranja, verde y morado. */
export const COLOR_RECURSO = [[37, 125, 224], [244, 114, 48], [0, 168, 120], [176, 79, 216]];

/** Mezcla de los colores de los recursos según un reparto que suma 1, como rojo·65536 + verde·256 + azul. */
export function mezclar(reparto) {
  const [r, g, b] = [0, 1, 2].map((canal) => Math.min(255, Math.round(reparto.reduce((s, a, k) => s + a * COLOR_RECURSO[k][canal], 0))));
  return r * 65536 + g * 256 + b;
}

/** Rellena `salida` con el color de las aptitudes de cada organismo, o de su reparto testigo. NaN: casilla vacía, o la regla apagada. */
export function campoDeRecursos(mundo, modo, salida) {
  salida.fill(NaN);
  if (mundo.recursos === null) return salida;
  const { K, aptitud, testigo } = mundo.recursos;
  const v = modo === 'aptitudes' ? aptitud : testigo;
  for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = mezclar(Array.from(v.subarray(i * K, (i + 1) * K)));
  return salida;
}
