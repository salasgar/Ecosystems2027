// Reproducción sexual en el cromosoma circular (experimento 23).
//
// Con el parámetro `sexo` en «no» (por defecto), nada de este archivo interviene
// y no se gasta ni un número al azar.
//
// Encendida, cuando un organismo va a criar (ya tiene energía y casilla para la
// cría) puede cruzarse con otro:
//   1. ¿Lo intenta? Con `sexo` = «siempre», siempre. Con «gen», el sexo es una
//      capacidad más del cromosoma, con su código y su nivel como las otras: lo
//      intenta con probabilidad nivel / 14.
//   2. Pareja: uno al azar de los organismos vivos que haya a `radioPareja` casillas
//      o menos. No hay sexos. Si no hay nadie, o si su cromosoma tiene otra longitud,
//      la cría es asexual. Con `sexo` = «gen» y `parejaSexo` = «dispuesta», la pareja
//      además tiene que querer, con la probabilidad que le dé su propio nivel; con
//      «cualquiera» (por defecto) no se le pregunta.
//   3. Coste: `costeSexo`, que paga quien se reproduce, además del de criar. Si no le
//      llega, no cría en ese ciclo (se mira antes de preguntar a la pareja si quiere).
//      La pareja no pone energía: solo genes.
//   4. Recombinación: dos cortes al azar en el cromosoma. La cría lleva de la pareja
//      el arco que hay entre los dos y del progenitor, el resto. Después, las
//      mutaciones de siempre. Con `mezclaSexo` = «entero» (un control) no se mezcla nada: la
//      cría lleva entero el cromosoma de uno de los dos, a cara o cruz.
//
// Enganches: `elegirPareja` en ciclo.js, justo antes del nacimiento, y `cruzar` en
// `nacerConCromosoma` (cromosoma.js), después de copiar el cromosoma del progenitor.

import { crearAzar, entero32 } from './azar.js';
import { LARGO_CODIGO, LARGO_NIVEL, NIVEL_MAXIMO, GENES_LEIDOS, nivelLeido } from './cromosoma.js';

const DOS32 = 4294967296;

/** Un entero al azar de 0 a n − 1. */
const alAzar = (est, n) => Math.floor((entero32(est) / DOS32) * n);

// ---------------------------------------------------------------------------
// La secuencia de la capacidad de reproducirse con sexo
// ---------------------------------------------------------------------------

function contieneAlDerecho(secuencia, codigo) {
  for (let i = 0; i + LARGO_CODIGO <= secuencia.length; i++) {
    let igual = true;
    for (let j = 0; j < LARGO_CODIGO && igual; j++) if (secuencia[i + j] !== codigo[j]) igual = false;
    if (igual) return true;
  }
  return false;
}

/** Si ninguna de las dos secuencias lleva dentro, leída al derecho, el código de la otra. */
export function seEstorban(una, otra) {
  return contieneAlDerecho(una, otra) || contieneAlDerecho(otra, una);
}

/**
 * Secuencia del sexo para una tabla del código: las letras de la fotosíntesis en otro
 * orden (como la capacidad sin efecto: las dos son igual de probables por azar), de
 * modo que no se estorbe con ninguna otra de la tabla, salvo las cinco de GENES_LEIDOS.
 * Usa un generador propio, así que no cambia las demás secuencias. En las tablas en las
 * que no salga (códigos con letras repetidas, que tienen pocas ordenaciones), basta con
 * que no se estorbe con la fotosíntesis y la capacidad sin efecto.
 */
export function secuenciaDelSexo(tabla, semillaCodigo) {
  const est = crearAzar((Math.imul(semillaCodigo ^ 0x5e0c0de, 0x9e3779b1) + 0x23) >>> 0);
  const total = LARGO_CODIGO + LARGO_NIVEL;
  const barajar = (v, desde, hasta) => {
    for (let i = hasta - 1; i > desde; i--) {
      const j = desde + alAzar(est, i - desde + 1);
      const x = v[i]; v[i] = v[j]; v[j] = x;
    }
  };
  // Las cinco de GENES_LEIDOS no cuentan: no quedan códigos libres para esquivarlas a todas, y
  // así la secuencia es la misma que antes de que existieran.
  const nuevas = new Set(GENES_LEIDOS.map((g) => g.nombre));
  const todas = Object.keys(tabla).filter((nombre) => !nuevas.has(nombre)).map((nombre) => tabla[nombre]);
  for (const otras of [todas, [tabla.fotosintesis, tabla.neutra]]) {
    for (let intento = 0; intento < 5000; intento++) {
      const v = tabla.fotosintesis.slice();
      barajar(v, 0, LARGO_CODIGO);
      barajar(v, LARGO_CODIGO, total);
      if (otras.every((otra) => !seEstorban(v, otra))) return v;
    }
  }
  throw new Error(`No hay secuencia para el sexo en la tabla ${semillaCodigo}.`);
}

// ---------------------------------------------------------------------------
// El estado que hace falta en el mundo
// ---------------------------------------------------------------------------

/** Prepara el mundo para la reproducción sexual. Se llama al crearlo, con el cromosoma ya preparado. */
export function prepararSexo(mundo) {
  const p = mundo.p;
  if (p.sexo === 'no') return;
  mundo.conSexo = true;
  mundo.pareja = -1; // con quién se cruza el que está criando (−1: con nadie)
  mundo.cont.nacimientosSexuales = 0;
  mundo.cont.gastoSexo = 0; // la parte del coste de reproducirse que se debe a `costeSexo`
  if (p.sexo === 'gen') {
    mundo.tablaCodigo = { ...mundo.tablaCodigo, sexo: secuenciaDelSexo(mundo.tablaCodigo, p.semillaCodigo) };
    mundo.probSexo = new Float64Array(mundo.capacidad); // de cada organismo: nivel / 14
  }
}

/** Probabilidad de intentar cruzarse que da el cromosoma del organismo `i`: nivel / 14. */
export function probSexoLeida(mundo, i) {
  return nivelLeido(mundo, i, 'sexo') / NIVEL_MAXIMO;
}

/** Vuelve a leer del cromosoma del organismo `i` su capacidad de reproducirse con sexo, si es un gen. */
export function leerSexo(mundo, i) {
  if (mundo.probSexo !== null) mundo.probSexo[i] = probSexoLeida(mundo, i);
}

/** Copia del organismo `u` al `h` su capacidad de reproducirse con sexo, si es un gen. */
export function copiarSexo(mundo, h, u) {
  if (mundo.probSexo !== null) mundo.probSexo[h] = mundo.probSexo[u];
}

// ---------------------------------------------------------------------------
// Cruzarse
// ---------------------------------------------------------------------------

/** Si sale algo que pasa con probabilidad `q`. No gasta azar cuando es seguro (0 o 1). */
const sale = (q, est) => q >= 1 || (q > 0 && entero32(est) < q * DOS32);

/**
 * Decide si la cría que va a tener el organismo `i`, que está en la fila `f` y la
 * columna `c`, es sexual y con quién. Deja la pareja en `mundo.pareja` (−1 si es
 * asexual) y devuelve lo que cuesta el sexo: 0 si es asexual, o −1 si iba a ser
 * sexual y la energía que le sobra después de criar (`libre`) no llega para pagarlo.
 */
export function elegirPareja(mundo, i, f, c, libre, est) {
  mundo.pareja = -1;
  const { p, n, m, rejilla, probSexo } = mundo;
  if (p.herenciaCromosoma === 'no') return 0; // el control sin herencia: no hay nada que mezclar
  if (probSexo !== null && !sale(probSexo[i], est)) return 0;
  const R = p.radioPareja;
  // Dos vueltas a las casillas: contar a los vecinos y quedarse con el que toque.
  let cuantos = 0;
  let elegido = -1;
  for (let vuelta = 0, k = -1; vuelta < 2; vuelta++) {
    if (vuelta === 1) {
      if (cuantos === 0) return 0;
      k = alAzar(est, cuantos);
    }
    for (let a = -R; a <= R && elegido < 0; a++) {
      const ff = f + a;
      if (ff < 0 || ff >= m) continue;
      for (let b = -R; b <= R; b++) {
        const j = rejilla[ff * n + ((c + b) % n + n) % n];
        if (j < 0 || j === i) continue;
        if (vuelta === 0) cuantos++;
        else if (k-- === 0) { elegido = j; break; }
      }
    }
  }
  if (mundo.letras[elegido] !== mundo.letras[i]) return 0; // sin las mismas letras no hay cortes que casen
  // Primero la energía y después la pareja: si fuera al revés, quien no puede pagar reintentaría
  // hasta dar con un vecino que no quiere, y criaría gratis sin sexo.
  if (libre < p.costeSexo) return -1;
  if (probSexo !== null && p.parejaSexo === 'dispuesta' && !sale(probSexo[elegido], est)) return 0;
  mundo.pareja = elegido;
  return p.costeSexo;
}

/**
 * Recombina en su sitio el cromosoma que empieza en `aqui` (la cría, que ya lleva el del
 * progenitor) con el que empieza en `alla` (la pareja), los dos de `n` letras: sortea dos
 * cortes distintos y copia de la pareja el arco que va del primero al segundo, dando la
 * vuelta si hace falta. Cada uno pone al menos una letra y, de media, la mitad. Devuelve
 * cuántas letras han quedado distintas de las del progenitor.
 */
export function recombinar(letras, aqui, alla, n, est) {
  const primero = alAzar(est, n);
  const largo = 1 + alAzar(est, n - 1);
  let cambios = 0;
  for (let k = 0; k < largo; k++) {
    let pos = primero + k;
    if (pos >= n) pos -= n;
    if (letras[aqui + pos] !== letras[alla + pos]) {
      letras[aqui + pos] = letras[alla + pos];
      cambios++;
    }
  }
  return cambios;
}

/**
 * El control sin mezcla: a cara o cruz, el cromosoma que empieza en `aqui` se queda como está
 * o pasa a ser el que empieza en `alla`, entero. Cada progenitor pone, de media, lo mismo que
 * con `recombinar`, pero no sale ninguna combinación nueva. Devuelve cuántas letras cambian.
 */
export function copiarEntero(letras, aqui, alla, n, est) {
  if (entero32(est) >= DOS32 / 2) return 0;
  let cambios = 0;
  for (let k = 0; k < n; k++) {
    if (letras[aqui + k] !== letras[alla + k]) { letras[aqui + k] = letras[alla + k]; cambios++; }
  }
  return cambios;
}

/**
 * Si hay pareja elegida, cruza con ella el cromosoma de la cría `j` del organismo `i`,
 * que ya es copia del de `i`. Devuelve cuántas letras han cambiado.
 */
export function cruzar(mundo, i, j, est) {
  const k = mundo.pareja;
  if (k < 0) return 0;
  mundo.pareja = -1;
  const L = mundo.largoCromosoma;
  const n = mundo.letras[i];
  const cambios = mundo.p.mezclaSexo === 'entero'
    ? copiarEntero(mundo.cromosoma, j * L, k * L, n, est) : recombinar(mundo.cromosoma, j * L, k * L, n, est);
  mundo.cont.nacimientosSexuales++;
  mundo.cont.gastoSexo += mundo.p.costeSexo;
  if (mundo.alCruzar !== null) mundo.alCruzar(i, k, j); // para las herramientas: antes de mutar
  return cambios;
}
