// Cromosoma circular (experimento 8).
//
// Con el parámetro `cromosoma` en «no» (por defecto), nada de este archivo
// interviene, no se gasta ni un número al azar y el motor hace lo mismo que
// antes, número a número.
//
// Con «si», cada organismo lleva un cromosoma circular de `longitudCromosoma`
// letras (0 a 4). Sus capacidades no se heredan como cifras: se LEEN del
// cromosoma. Una capacidad existe si en algún lugar del cromosoma aparece su
// código (4 letras), y su nivel depende de cuántas de las 13 letras siguientes
// coinciden con su secuencia de nivel (ver `nivelDe`). Lo que se hereda y muta
// son las letras.
//
// En esta versión hay dos capacidades:
//   fotosíntesis  la cifra `fotosintesis` del experimento 6 pasa a valer
//                 100 · nivel / 14: de la luz se recibe esa parte. Sin el código
//                 (nivel 0), no se recibe luz.
//   sin efecto    la cifra `neutra`, 100 · nivel / 14. No hace nada: es la vara
//                 de medir. Tiene las mismas letras que la fotosíntesis en otro
//                 orden, así que es igual de probable que aparezca por azar.
// El ataque y la defensa valen 0 en todos: nadie ataca a nadie.
//
// Aquí está lo que ocurre pocas veces (sembrar, nacer, clonar, medir). En el
// bucle de ciclo.js solo hay dos enganches: el nacimiento y la compactación.

import { crearAzar, entero32, geometrica } from './azar.js';

/** Letras del código genético: 0, 1, 2, 3 y 4. */
export const LETRAS = 5;
/**
 * Frecuencia de cada letra, al sembrar y al mutar (las de la nota «Código
 * genético multifunción»): el 40 % de las veces sale un 0, el 30 % un 1…
 */
export const FRECUENCIAS = [0.40, 0.30, 0.20, 0.09, 0.01];
/** Letras del código que identifica una capacidad. */
export const LARGO_CODIGO = 4;
/** Letras de la secuencia de nivel, que van detrás del código. */
export const LARGO_NIVEL = 13;
/** Nivel de una capacidad cuando coinciden las 17 letras: 1 por el código y 1 por cada letra de nivel. */
export const NIVEL_MAXIMO = 1 + LARGO_NIVEL;
/** Cuando la prima por letra acertada baja de aquí (a la séptima letra fallada), se deja de contar. */
export const PRIMA_MINIMA = 0.01;
/** Cifra (de 0 a 100, como las del experimento 6) que corresponde a un nivel. */
export const CIFRA_POR_NIVEL = 100 / NIVEL_MAXIMO;

const DOS32 = 4294967296;
// Cortes acumulados de las frecuencias, sobre 2^32.
const CORTE0 = FRECUENCIAS[0] * DOS32;
const CORTE1 = (FRECUENCIAS[0] + FRECUENCIAS[1]) * DOS32;
const CORTE2 = (FRECUENCIAS[0] + FRECUENCIAS[1] + FRECUENCIAS[2]) * DOS32;
const CORTE3 = (FRECUENCIAS[0] + FRECUENCIAS[1] + FRECUENCIAS[2] + FRECUENCIAS[3]) * DOS32;

/** Una letra al azar, con las frecuencias de arriba (un número del generador). */
export function letraAlAzar(est) {
  const u = entero32(est);
  return u < CORTE0 ? 0 : u < CORTE1 ? 1 : u < CORTE2 ? 2 : u < CORTE3 ? 3 : 4;
}

/** Texto ('10241023…') → letras. */
export function letrasDeTexto(texto) {
  const v = new Uint8Array(texto.length);
  for (let k = 0; k < texto.length; k++) {
    const letra = texto.charCodeAt(k) - 48;
    if (!(letra >= 0 && letra < LETRAS)) throw new Error(`Letra no válida en el cromosoma: «${texto[k]}»`);
    v[k] = letra;
  }
  return v;
}

/** Letras → texto. `desde` y `largo` permiten sacar un trozo de un array mayor. */
export function textoDeLetras(letras, desde = 0, largo = letras.length - desde) {
  let s = '';
  for (let k = 0; k < largo; k++) s += letras[desde + k];
  return s;
}

// ---------------------------------------------------------------------------
// La tabla del código: qué secuencia tiene cada capacidad
// ---------------------------------------------------------------------------

// Las de la nota. La fotosíntesis es su «fotosíntesis tipo F1»: 1024 1023100201103.
// La capacidad sin efecto lleva las mismas letras en otro orden (código 4012 y nivel
// 0130211002031), elegido de modo que ningún código aparezca dentro de la otra
// secuencia, ni al derecho ni al revés: así tener una no da ni quita la otra.
const TABLA_NOTA = { fotosintesis: '10241023100201103', neutra: '40120130211002031' };

/** Si `codigo` (4 letras) aparece en algún lugar de `secuencia` o de su inversa (sin dar la vuelta). */
function contiene(secuencia, codigo) {
  const n = secuencia.length;
  const k = codigo.length;
  for (let i = 0; i + k <= n; i++) {
    let directo = true;
    let inverso = true;
    for (let j = 0; j < k; j++) {
      if (secuencia[i + j] !== codigo[j]) directo = false;
      if (secuencia[n - 1 - i - j] !== codigo[j]) inverso = false;
    }
    if (directo || inverso) return true;
  }
  return false;
}

const TABLAS = new Map();

/**
 * Tabla del código para una `semillaCodigo`: { fotosintesis, neutra }, cada una
 * con sus 17 letras (4 de código y 13 de nivel).
 *
 * Con 0, las secuencias de la nota. Con otro valor, se sortean con un generador
 * propio (no toca el del mundo): las 17 letras de la fotosíntesis, con las
 * frecuencias de las letras; la capacidad sin efecto son esas mismas letras
 * barajadas (las 4 del código entre sí y las 13 del nivel entre sí), de modo que
 * ningún código aparezca dentro de la otra secuencia. Si no hay forma (por
 * ejemplo, un código 0000), se sortea otra fotosíntesis.
 */
export function tablaDeCodigo(semillaCodigo) {
  const clave = semillaCodigo >>> 0;
  let tabla = TABLAS.get(clave);
  if (tabla) return tabla;
  if (clave === 0) {
    tabla = { fotosintesis: letrasDeTexto(TABLA_NOTA.fotosintesis), neutra: letrasDeTexto(TABLA_NOTA.neutra) };
  } else {
    const est = crearAzar((clave ^ 0x0c0d160) >>> 0);
    const total = LARGO_CODIGO + LARGO_NIVEL;
    const barajar = (v, desde, hasta) => {
      for (let i = hasta - 1; i > desde; i--) {
        const j = desde + Math.floor((entero32(est) / DOS32) * (i - desde + 1));
        const x = v[i]; v[i] = v[j]; v[j] = x;
      }
    };
    for (;;) {
      const foto = new Uint8Array(total);
      for (let k = 0; k < total; k++) foto[k] = letraAlAzar(est);
      let neutra = null;
      for (let intento = 0; intento < 50 && neutra === null; intento++) {
        const v = foto.slice();
        barajar(v, 0, LARGO_CODIGO);
        barajar(v, LARGO_CODIGO, total);
        if (!contiene(foto, v.subarray(0, LARGO_CODIGO)) && !contiene(v, foto.subarray(0, LARGO_CODIGO))) neutra = v;
      }
      if (neutra !== null) { tabla = { fotosintesis: foto, neutra }; break; }
    }
  }
  TABLAS.set(clave, tabla);
  return tabla;
}

/** Probabilidad de que cuatro letras al azar seguidas sean el código de la secuencia. */
export function probabilidadDelCodigo(secuencia) {
  let prob = 1;
  for (let k = 0; k < LARGO_CODIGO; k++) prob *= FRECUENCIAS[secuencia[k]];
  return prob;
}

// ---------------------------------------------------------------------------
// Leer el cromosoma
// ---------------------------------------------------------------------------

/**
 * Nivel de una capacidad en un cromosoma circular. `letras` es un array en el que
 * el cromosoma ocupa las posiciones `desde` … `desde + L − 1`; `secuencia`, las 17
 * letras de la capacidad.
 *
 * Se lee hacia delante, empezando en cada una de las L posiciones y dando la
 * vuelta al llegar al final. Donde aparece el código (las 4 primeras letras):
 *   - por el código, 1 punto;
 *   - cada una de las 13 letras siguientes que coincide suma la prima, que
 *     empieza valiendo 1;
 *   - cada una que no coincide no suma y deja la prima en la mitad;
 *   - cuando la prima baja de 0,01 (a la séptima letra fallada) se deja de contar.
 * Si el código aparece en varios sitios, vale la copia de más nivel. Sin el
 * código, el nivel es 0. El máximo es 14.
 */
export function nivelDe(letras, desde, L, secuencia) {
  return mejorCopia(letras, desde, L, secuencia);
}

let posicionMejor = -1; // dónde empieza la copia de más nivel de la última lectura

function mejorCopia(letras, desde, L, secuencia) {
  const total = secuencia.length;
  const primera = secuencia[0];
  let mejor = 0;
  posicionMejor = -1;
  for (let i = 0; i < L; i++) {
    if (letras[desde + i] !== primera) continue;
    let k = 1;
    for (; k < LARGO_CODIGO; k++) {
      let pos = i + k;
      if (pos >= L) pos -= L;
      if (letras[desde + pos] !== secuencia[k]) break;
    }
    if (k < LARGO_CODIGO) continue;
    let nivel = 1;
    let prima = 1;
    for (; k < total; k++) {
      let pos = i + k;
      if (pos >= L) pos -= L;
      if (letras[desde + pos] === secuencia[k]) {
        nivel += prima;
      } else {
        prima /= 2;
        if (prima < PRIMA_MINIMA) break;
      }
    }
    if (nivel > mejor) {
      mejor = nivel;
      posicionMejor = i;
    }
  }
  return mejor;
}

/**
 * Posición del cromosoma en la que empieza la copia de más nivel de una capacidad
 * (la primera, si hay varias con el mismo), o −1 si no tiene el código.
 */
export function posicionDe(letras, desde, L, secuencia) {
  mejorCopia(letras, desde, L, secuencia);
  return posicionMejor;
}

/** Nivel de fotosíntesis por debajo del cual un organismo no cubre el gasto de seguir vivo con la luz uniforme. */
export function nivelViable(p, capacidad) {
  const gasto = p.mantenimiento + p.costeCapacidad * capacidad;
  return p.ganancia > 0 ? (gasto * NIVEL_MAXIMO) / (p.ganancia / 2) : Infinity;
}

// ---------------------------------------------------------------------------
// El cromosoma de cada organismo del mundo
// ---------------------------------------------------------------------------

/** Reserva en el mundo el sitio de los cromosomas. Se llama al crear el mundo, solo con `cromosoma` = «si». */
export function prepararCromosomas(mundo) {
  const L = mundo.p.longitudCromosoma;
  mundo.largoCromosoma = L;
  mundo.cromosoma = new Uint8Array(mundo.capacidad * L); // las letras del organismo i: de i·L a i·L + L − 1
  mundo.fundador = new Int32Array(mundo.capacidad);       // número del organismo al azar del que desciende
  mundo.nFundadores = 0;                                  // organismos al azar creados hasta ahora
  mundo.tablaCodigo = tablaDeCodigo(mundo.p.semillaCodigo);
}

/** Calcula las cifras del organismo `i` (fotosíntesis y sin efecto) leyendo su cromosoma. */
export function leerCromosoma(mundo, i) {
  const L = mundo.largoCromosoma;
  const tabla = mundo.tablaCodigo;
  mundo.fotosintesis[i] = CIFRA_POR_NIVEL * nivelDe(mundo.cromosoma, i * L, L, tabla.fotosintesis);
  mundo.neutra[i] = CIFRA_POR_NIVEL * nivelDe(mundo.cromosoma, i * L, L, tabla.neutra);
  mundo.ataque[i] = 0;
  mundo.defensa[i] = 0;
  mundo.ataque2[i] = 0;
  mundo.defensa2[i] = 0;
}

/**
 * Cromosoma de un organismo recién colocado (`colocar`, en mundo.js). Con
 * `letras` (texto o array de L letras), ese; sin ellas, uno al azar, letra a
 * letra, con el generador del mundo. Con `fundador`, desciende de ese organismo
 * al azar (es un clon); sin él, es un fundador nuevo.
 */
export function ponerCromosoma(mundo, i, letras, fundador) {
  const L = mundo.largoCromosoma;
  const crom = mundo.cromosoma;
  const desde = i * L;
  if (letras === undefined || letras === null) {
    for (let k = 0; k < L; k++) crom[desde + k] = letraAlAzar(mundo.azar);
  } else {
    const v = typeof letras === 'string' ? letrasDeTexto(letras) : letras;
    if (v.length !== L) throw new Error(`El cromosoma tiene ${v.length} letras y hacen falta ${L}.`);
    for (let k = 0; k < L; k++) crom[desde + k] = v[k];
  }
  mundo.fundador[i] = fundador === undefined || fundador === null ? mundo.nFundadores++ : fundador;
  leerCromosoma(mundo, i);
}

/**
 * Mutación de un cromosoma: cada letra cambia con probabilidad `mu`, y la nueva
 * se sortea con las frecuencias de las letras (puede salir la misma que había).
 * En vez de tirar un dado por letra, se sortea a cuántas letras está la
 * siguiente que muta. Devuelve cuántas letras han quedado distintas. Con
 * `mu` = 0 no gasta azar.
 */
export function mutarCromosoma(letras, desde, L, mu, est) {
  if (!(mu > 0)) return 0;
  let cambios = 0;
  let pos = geometrica(est, mu) - 1;
  while (pos < L) {
    const nueva = letraAlAzar(est);
    if (letras[desde + pos] !== nueva) {
      letras[desde + pos] = nueva;
      cambios++;
    }
    pos += geometrica(est, mu);
  }
  return cambios;
}

/**
 * Cromosoma de la cría `j` del organismo `i`, con el generador `est` (el del
 * mundo, ya volcado). Es el del progenitor con sus mutaciones; con
 * `herenciaCromosoma` = «no» (el control), uno nuevo al azar. Desciende del
 * mismo fundador que su progenitor.
 */
export function nacerConCromosoma(mundo, i, j, est) {
  const L = mundo.largoCromosoma;
  const crom = mundo.cromosoma;
  let cambios;
  if (mundo.p.herenciaCromosoma === 'no') {
    for (let k = 0; k < L; k++) crom[j * L + k] = letraAlAzar(est);
    cambios = 1;
  } else {
    crom.copyWithin(j * L, i * L, (i + 1) * L);
    cambios = mutarCromosoma(crom, j * L, L, mundo.p.mutacionLetra, est);
  }
  mundo.fundador[j] = mundo.fundador[i];
  if (cambios > 0) {
    leerCromosoma(mundo, j);
  } else {
    mundo.fotosintesis[j] = mundo.fotosintesis[i];
    mundo.neutra[j] = mundo.neutra[i];
    mundo.ataque[j] = 0;
    mundo.defensa[j] = 0;
    mundo.ataque2[j] = 0;
    mundo.defensa2[j] = 0;
  }
  // Lo que no depende del cromosoma se copia del progenitor, como sin capacidades.
  mundo.parentesco[j] = mundo.parentesco[i];
  mundo.umbralParentesco[j] = mundo.umbralParentesco[i];
  mundo.preferenciaAtaque1[j] = mundo.preferenciaAtaque1[i];
}

/**
 * Letras del clon del organismo `i`: las suyas con sus mutaciones, como una
 * cría (o al azar, en el control sin herencia). Devuelve un array nuevo de L
 * letras; usa el generador del mundo.
 */
export function letrasDeClon(mundo, i) {
  const L = mundo.largoCromosoma;
  const v = mundo.cromosoma.slice(i * L, (i + 1) * L);
  if (mundo.p.herenciaCromosoma === 'no') {
    for (let k = 0; k < L; k++) v[k] = letraAlAzar(mundo.azar);
  } else {
    mutarCromosoma(v, 0, L, mundo.p.mutacionLetra, mundo.azar);
  }
  return v;
}

/** Copia el cromosoma y el fundador del organismo `u` en el hueco `h` (compactación, en ciclo.js). */
export function moverCromosoma(mundo, h, u) {
  const L = mundo.largoCromosoma;
  mundo.cromosoma.copyWithin(h * L, u * L, (u + 1) * L);
  mundo.fundador[h] = mundo.fundador[u];
}

/** Cromosoma del organismo `i`, como texto. */
export function cromosomaDe(mundo, i) {
  return textoDeLetras(mundo.cromosoma, i * mundo.largoCromosoma, mundo.largoCromosoma);
}

/** Nivel (0 a 14) de la fotosíntesis del organismo `i`. */
export function nivelFotosintesis(mundo, i) {
  return mundo.fotosintesis[i] / CIFRA_POR_NIVEL;
}

/** Nivel (0 a 14) de la capacidad sin efecto del organismo `i`. */
export function nivelNeutra(mundo, i) {
  return mundo.neutra[i] / CIFRA_POR_NIVEL;
}

/**
 * Distancia genética entre los organismos `i` y `j`: la fracción de posiciones
 * del cromosoma en que tienen letras distintas. Entre dos cromosomas al azar
 * vale de media 1 − Σ frecuencia² (0,70 con las frecuencias de la nota).
 */
export function distanciaGenetica(mundo, i, j) {
  const L = mundo.largoCromosoma;
  const crom = mundo.cromosoma;
  let distintas = 0;
  for (let k = 0; k < L; k++) if (crom[i * L + k] !== crom[j * L + k]) distintas++;
  return distintas / L;
}

/** Distancia genética media entre dos cromosomas al azar. */
export function distanciaAlAzar() {
  let iguales = 0;
  for (const f of FRECUENCIAS) iguales += f * f;
  return 1 - iguales;
}
