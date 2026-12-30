// Funciones de medida del experimento 21 (herramientas/fosiles.mjs y analizar-fosiles.mjs):
// la genealogía de los que viven al final y el reparto de la escasez de fósiles entre sus
// causas. Sin estado y sin azar.

import { posicionDe, LARGO_CODIGO, LARGO_NIVEL } from '../js/motor/cromosoma.js';

const LARGO = LARGO_CODIGO + LARGO_NIVEL;

// --- Genealogía por bloques. Un bloque por muestra: { n, padre, forma, crom }. `padre[i]` es el
// número, en el bloque anterior, del antepasado del organismo i (−1: no lo tiene).
// Los bloques no se modifican nunca: podar devuelve bloques nuevos, así que varias
// simulaciones que salen del mismo tronco pueden compartir los de antes.

/** Quita de los bloques a quien no tiene descendientes en el último. Devuelve otra lista. */
export function podar(bloques, L) {
  const salida = bloques.slice();
  for (let t = salida.length - 1; t > 0; t--) {
    const b = salida[t], a = salida[t - 1];
    const nuevo = new Int32Array(a.n).fill(-1);
    for (let i = 0; i < b.n; i++) if (b.padre[i] >= 0) nuevo[b.padre[i]] = 0;
    let n = 0;
    for (let i = 0; i < a.n; i++) if (nuevo[i] === 0) nuevo[i] = n++;
    if (n === a.n) continue; // todos tienen descendientes: nada que quitar
    salida[t] = { ...b, padre: b.padre.map((q) => (q < 0 ? -1 : nuevo[q])) };
    const c = { n, padre: new Int32Array(n), forma: new Int32Array(n), crom: new Uint8Array(n * L) };
    for (let i = 0; i < a.n; i++) {
      const j = nuevo[i];
      if (j < 0) continue;
      c.padre[j] = a.padre[i];
      c.forma[j] = a.forma[i];
      c.crom.set(a.crom.subarray(i * L, (i + 1) * L), j * L);
    }
    salida[t - 1] = c;
  }
  return salida;
}

/** Parte de los vivos del último bloque que desciende de cada organismo, bloque a bloque. */
export function pesos(bloques) {
  const T = bloques.length;
  const w = bloques.map((b) => new Float64Array(b.n));
  if (T === 0 || bloques[T - 1].n === 0) return w;
  w[T - 1].fill(1 / bloques[T - 1].n);
  for (let t = T - 1; t > 0; t--) {
    const { padre, n } = bloques[t];
    for (let i = 0; i < n; i++) if (padre[i] >= 0) w[t - 1][padre[i]] += w[t][i];
  }
  return w;
}

/** Marca (1) las letras que ocupan los genes que cuentan de las capacidades de `secuencias`. */
export function letrasConFuncion(crom, desde, L, secuencias, marca = new Uint8Array(L)) {
  for (const s of secuencias) {
    const pos = posicionDe(crom, desde, L, s);
    if (pos < 0) continue;
    for (let k = 0; k < LARGO; k++) marca[(pos + k) % L] = 1;
  }
  return marca;
}

/** Letras distintas entre dos cromosomas y, de ellas, las que caen en un gen que cuenta en alguno de los dos. */
export function letrasCambiadas(a, desdeA, b, desdeB, L, secuencias) {
  let total = 0;
  for (let k = 0; k < L; k++) if (a[desdeA + k] !== b[desdeB + k]) total++;
  if (total === 0) return [0, 0];
  const marca = letrasConFuncion(a, desdeA, L, secuencias);
  letrasConFuncion(b, desdeB, L, secuencias, marca);
  let dentro = 0;
  for (let k = 0; k < L; k++) if (marca[k] && a[desdeA + k] !== b[desdeB + k]) dentro++;
  return [total, dentro];
}

// --- Fósiles por unidad de cambio y sus factores.

/**
 * Junta tramos { anios, N, muertes, cambio } (N: población media del tramo) en uno: años, población
 * media, muertes por organismo y año, y años por unidad de cambio. El producto de los tres
 * últimos es, exactamente, las muertes por unidad de cambio.
 */
export function juntar(tramos) {
  let anios = 0, vida = 0, muertes = 0, cambio = 0;
  for (const x of tramos) { anios += x.anios; vida += x.N * x.anios; muertes += x.muertes; cambio += x.cambio; }
  return {
    anios, muertes, cambio,
    poblacion: vida / anios, mortalidad: muertes / vida, duracion: anios / cambio,
    porCambio: muertes / cambio,
  };
}

/**
 * Reparto de la escasez de fósiles de `rapido` frente a `quieto` (lo que da `juntar`). `escasez`
 * es cuántas veces menos fósiles por unidad de cambio hay en el rápido; `partes`, los logaritmos
 * de lo que pone cada factor: suman el de la escasez.
 */
export function repartir(rapido, quieto) {
  const l = (k) => Math.log(quieto[k] / rapido[k]);
  const partes = { poblacion: l('poblacion'), mortalidad: l('mortalidad'), duracion: l('duracion') };
  return { escasez: quieto.porCambio / rapido.porCambio, partes };
}
