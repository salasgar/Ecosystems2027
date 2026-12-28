// Lo que el Worker calcula para ver en el mapa los parásitos (experimento 24): quién tiene alguno
// y cuánto le roban. Solo mira el mundo: no lo cambia ni gasta azar.

/** Modos del mapa que se calculan aquí. */
export const MODOS_PARASITOS = ['parasitos'];
/** Dónde empieza a robarse «algo» y «mucho»: parte de la energía en cada ciclo, o cantidad por ciclo. */
export const CORTES_ROBO = { fraccion: [0.003, 0.01], cantidad: [0.3, 1] };

/** Rellena `salida`: NaN, casilla vacía; 0, sano; 1, 2 o 3, le roban poco, algo o mucho (entre todos sus parásitos). */
export function campoDeParasitos(mundo, salida) {
  salida.fill(NaN);
  const par = mundo.parasitos;
  const [algo, mucho] = CORTES_ROBO[mundo.p.tipoRobo];
  for (let i = 0; i < mundo.N; i++) {
    let robo = 0;
    if (par !== null) for (let k = 0; k < par.hay[i]; k++) robo += par.robo[i * par.M + k];
    salida[mundo.celda[i]] = robo === 0 ? 0 : robo < algo ? 1 : robo < mucho ? 2 : 3;
  }
  return salida;
}
