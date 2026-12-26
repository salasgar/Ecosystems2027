// Cuánto del genoma codifica algo y cuánto es ADN basura (experimento 19). Solo mide:
// no gasta azar ni cambia nada del mundo.
//
// Una letra codifica una capacidad si está en las 17 letras (el código y la secuencia de
// nivel) de la copia que cuenta, la de más nivel. Es lo mismo que `letrasUtiles`, en
// cromosoma.js: valen las 17, aunque alguna no coincida con la secuencia y no sume nivel.
// Como los genes pueden solaparse, una letra puede codificar varias capacidades. Es ADN
// basura la que no codifica ninguna: lo que hay entre genes, las copias peores de un gen
// que está repetido y el gen de la capacidad sin efecto, que no hace nada.

import { LETRAS, LARGO_CODIGO, activas, posicionDe } from './cromosoma.js';

/** Partes en que se reparte el genoma: letras que codifican 0, 1, 2 y 3 capacidades o más. */
export const PARTES_GENOMA = 4;

const CODIGOS = LETRAS ** LARGO_CODIGO; // cuántos códigos distintos hay (4 letras, de 0 a 4)
const PRIMERA = CODIGOS / LETRAS;       // lo que pesa en el número de un código su primera letra

/**
 * Qué buscar en los cromosomas: las capacidades encendidas que hacen algo (todas menos la que
 * no tiene efecto) y, para cada código posible, un bit por cada capacidad que lo tiene.
 */
function preparar(mundo) {
  const secuencias = activas(mundo.p).filter((nombre) => nombre !== 'neutra').map((nombre) => mundo.tablaCodigo[nombre]);
  const bits = new Uint32Array(CODIGOS);
  secuencias.forEach((secuencia, c) => {
    let codigo = 0;
    for (let k = 0; k < LARGO_CODIGO; k++) codigo = codigo * LETRAS + secuencia[k];
    bits[codigo] |= 1 << c;
  });
  return { secuencias, bits, posiciones: new Int32Array(secuencias.length) };
}

const REPETIDA = -2; // el código sale en varios sitios
let veces = new Uint8Array(0); // memoria de trabajo: en cuántos genes está cada letra

/** Letras del cromosoma del organismo `i` que codifican 0, 1, 2 y 3 capacidades o más. */
export function repartoDelGenoma(mundo, i, { secuencias, bits, posiciones } = preparar(mundo)) {
  const n = mundo.letras[i];
  const desde = i * mundo.largoCromosoma;
  const crom = mundo.cromosoma;
  // Dónde está cada código, en una sola pasada: `codigo` son las 4 letras que empiezan en `k`.
  posiciones.fill(-1);
  let codigo = 0;
  for (let k = 0; k < LARGO_CODIGO - 1; k++) codigo = codigo * LETRAS + crom[desde + k];
  for (let k = 0, fin = LARGO_CODIGO - 1; k < n; k++, fin++) {
    codigo = codigo * LETRAS + crom[desde + (fin < n ? fin : fin - n)];
    if (bits[codigo] !== 0) {
      for (let c = 0; c < secuencias.length; c++) if (bits[codigo] & (1 << c)) posiciones[c] = posiciones[c] === -1 ? k : REPETIDA;
    }
    codigo -= crom[desde + k] * PRIMERA; // la letra que sale
  }
  if (veces.length < n) veces = new Uint8Array(mundo.largoCromosoma);
  veces.fill(0, 0, n);
  for (let c = 0; c < secuencias.length; c++) {
    if (posiciones[c] === -1) continue;
    // Con varias copias hay que leerlas para saber cuál cuenta.
    const pos = posiciones[c] === REPETIDA ? posicionDe(crom, desde, n, secuencias[c]) : posiciones[c];
    // Un cromosoma más corto que el gen se lee dando más de una vuelta: cada letra, una vez por gen.
    const largo = Math.min(secuencias[c].length, n);
    for (let k = 0; k < largo; k++) veces[(pos + k) % n]++;
  }
  let una = 0, dos = 0, mas = 0;
  for (let k = 0; k < n; k++) {
    const v = veces[k];
    if (v === 0) continue;
    if (v === 1) una++; else if (v === 2) dos++; else mas++;
  }
  return [n - una - dos - mas, una, dos, mas];
}

/**
 * Reparto del genoma en la población: la fracción del cromosoma que codifica 0, 1, 2 y 3
 * capacidades o más, de media entre los organismos (cada uno cuenta igual, tenga las letras
 * que tenga). Las cuatro suman 1. Sin nadie, sin dato.
 */
export function genomaMedio(mundo) {
  const suma = new Array(PARTES_GENOMA).fill(0);
  if (mundo.N === 0) return suma.fill(NaN);
  const buscar = preparar(mundo);
  for (let i = 0; i < mundo.N; i++) {
    const reparto = repartoDelGenoma(mundo, i, buscar);
    for (let k = 0; k < PARTES_GENOMA; k++) suma[k] += reparto[k] / mundo.letras[i];
  }
  return suma.map((v) => v / mundo.N);
}
