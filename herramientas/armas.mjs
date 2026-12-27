// Medidas de los varios tipos de ataque del cromosoma (experimento 8): lo que cada
// ataque puede hacer de verdad, no si su código está. Las usa cromosoma-capacidades.mjs
// con `--armas 1`. Las definiciones están en la ficha, «Corridas de los tipos de ataque».

/** Un ataque es un arma si supera la defensa de su tipo de al menos esta parte de la población. */
export const PRESAS_ARMA = 0.10;
/** Un armamento «convive» si lo lleva al menos esta parte de la población. */
export const ARMAMENTO_CONVIVE = 0.10;
/** Un año cuenta para los relevos si al menos esta parte de sus muertes son por depredación. */
export const ANIO_DE_CAZA = 0.10;

/**
 * Armamento de cada organismo: qué tipos de ataque suyos son un arma, como suma de
 * bits (1 el tipo 1, 2 el 2, 4 el 3, 8 el 4; 0, ninguno). `ataques` y `defensas` son
 * un array de cifras por tipo; cuentan los `N` primeros organismos.
 */
export function armamentos(ataques, defensas, N) {
  const salida = new Uint8Array(N);
  if (N === 0) return salida;
  const presas = Math.ceil(PRESAS_ARMA * N);
  for (let k = 0; k < ataques.length; k++) {
    // El ataque tiene que pasar de la defensa que hace el número `presas` de menor a mayor.
    const corte = Float64Array.from(defensas[k].subarray(0, N)).sort()[presas - 1];
    for (let i = 0; i < N; i++) if (ataques[k][i] > corte) salida[i] |= 1 << k;
  }
  return salida;
}

/**
 * Diversidad de armamentos contando solo los `tipos` primeros tipos de ataque:
 *   efectivos  1 / Σ fracción² de los armamentos, con «ninguno» como uno más;
 *   conviven   1 si hay dos armamentos distintos con algún arma, cada uno con al
 *              menos ARMAMENTO_CONVIVE de la población; si no, 0;
 *   armados    parte de la población con algún arma.
 */
export function diversidadDeArmas(lista, tipos) {
  const N = lista.length;
  if (N === 0) return { efectivos: NaN, conviven: NaN, armados: NaN };
  const mascara = (1 << tipos) - 1;
  const cuenta = new Array(mascara + 1).fill(0);
  for (const a of lista) cuenta[a & mascara]++;
  const suma2 = cuenta.reduce((s, c) => s + (c / N) ** 2, 0);
  const frecuentes = cuenta.filter((c, a) => a > 0 && c / N >= ARMAMENTO_CONVIVE).length;
  return { efectivos: 1 / suma2, conviven: frecuentes >= 2 ? 1 : 0, armados: 1 - cuenta[0] / N };
}

/** Si el organismo `i` podría comerse al `j` con alguno de sus ataques (combate determinista). */
export function puedeComer(ataques, defensas, i, j) {
  return ataques.some((a, k) => a[i] > defensas[k][j]);
}

/**
 * Relevos del ataque que más mata. `anios` es una lista, en orden, de
 * { muertes, comidos: [los del tipo 1, los del 2…] }. En cada año de caza, manda el
 * tipo con más de la mitad de los comidos (si lo hay); hay un relevo cada vez que manda
 * uno distinto del último que mandó. Devuelve { aniosDeCaza, relevos }.
 */
export function relevosDeArma(anios) {
  let ultimo = -1;
  let relevos = 0;
  let aniosDeCaza = 0;
  for (const { muertes, comidos } of anios) {
    const total = comidos.reduce((a, b) => a + b, 0);
    if (!(total > 0) || total < ANIO_DE_CAZA * muertes) continue;
    aniosDeCaza++;
    const manda = comidos.findIndex((c) => c > total / 2);
    if (manda < 0) continue;
    if (ultimo >= 0 && manda !== ultimo) relevos++;
    ultimo = manda;
  }
  return { aniosDeCaza, relevos };
}
