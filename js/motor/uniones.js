// Uniones entre madre e hija (experimento 25): el primer paso hacia vivir en colonia.
//
// Cada organismo lleva el gen `apego`, entre 0 y 1: la probabilidad de que cada una de
// sus hijas nazca unida a él. Una hija unida nace siempre en una de las 8 casillas
// vecinas. Una colonia es un conjunto de organismos conectados por uniones: como solo
// se unen madre e hija, dentro de una colonia todos son parientes, y dos colonias no se
// juntan nunca. Una unión se deshace cuando muere uno de los dos o cuando uno de los
// dos cambia de casilla.
//
// Con el parámetro `uniones` en «no» nada de este archivo interviene, no se gasta ni un
// número al azar y el motor hace lo mismo que antes, número a número. Con «si», la
// unión por sí sola no da ni quita nada. Lo que hace va en dos opciones aparte:
//   - `defensaUnida` = «si»: para comerse a un organismo hay que ganarle a él y a cada
//     uno de los que están unidos a él (ver `defensaDeUnidos`). Con `probDefensaUnida`
//     menor que 1, cada unido defiende solo con esa probabilidad en cada ataque.
//   - `anclaUnida` = «si»: quien está unido a alguien no salta, y no paga el salto.
//
// Las uniones se guardan por casilla: `mascara[celda]` tiene encendido el bit k si su
// ocupante está unido al de la vecina número k. Cada unión está anotada en sus dos
// extremos. Así la compactación de la lista de organismos no tiene que tocarlas.

import { entero32 } from './azar.js';
import { rebotar } from './capacidades.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

// Las 8 vecinas, en el orden de `vecindad(1)` de ciclo.js. La contraria de la k es la 7 − k.
const DF = Int32Array.of(-1, -1, -1, 0, 0, 1, 1, 1);
const DC = Int32Array.of(-1, 0, 1, -1, 1, -1, 0, 1);

/** Prepara el mundo para llevar uniones. Lo llama `crearMundo` si `uniones` = «si». */
export function prepararUniones(mundo) {
  mundo.uniones = {
    mascara: new Uint8Array(mundo.n * mundo.m),
  };
  mundo.apego = new Float64Array(mundo.capacidad);       // gen: probabilidad de que cada hija nazca unida
  mundo.testigoApego = new Float64Array(mundo.capacidad); // gen testigo: muta igual y no hace nada
  mundo.apegoMadre = new Float64Array(mundo.capacidad);  // para medir: el apego de su madre, con el que se sorteó si nacía unido
  mundo.nacioUnido = new Uint8Array(mundo.capacidad);    // para medir: 1 si nació unido
}

/** Casilla vecina número k de `celda` (sin comprobar los polos: las unidas existen siempre). */
export function vecinaDe(mundo, celda, k) {
  const n = mundo.n;
  const c = celda % n;
  let vc = c + DC[k];
  if (vc < 0) vc += n;
  else if (vc >= n) vc -= n;
  return celda - c + DF[k] * n + vc;
}

/** Deshace todas las uniones del ocupante de `celda` (ha muerto o se va de ella). */
export function soltar(mundo, celda) {
  const { mascara } = mundo.uniones;
  const b = mascara[celda];
  if (b === 0) return;
  for (let k = 0; k < 8; k++) {
    if (b & (1 << k)) mascara[vecinaDe(mundo, celda, k)] &= ~(1 << (7 - k));
  }
  mascara[celda] = 0;
}

/** Une al ocupante de `celda` con el de su vecina número k. */
export function unir(mundo, celda, k) {
  const { mascara } = mundo.uniones;
  mascara[celda] |= 1 << k;
  mascara[vecinaDe(mundo, celda, k)] |= 1 << (7 - k);
}

/**
 * Genes de la hija `j` del organismo `i`: su apego y el testigo, cada uno con su
 * mutación (`sigmaApego` · normal, rebotando en 0 y en 1). `unida` dice si nace unida,
 * y entonces `k` es el número de la vecina de la madre en la que nace.
 */
export function nacerConUniones(mundo, i, j, unida, k, est) {
  const u1 = (entero32(est) + 1) / (DOS32 + 1);
  const u2 = entero32(est) / DOS32;
  const radio = mundo.p.sigmaApego * Math.sqrt(-2 * Math.log(u1));
  mundo.apego[j] = rebotar(mundo.apego[i] + radio * Math.cos(DOS_PI * u2), 1);
  mundo.testigoApego[j] = rebotar(mundo.testigoApego[i] + radio * Math.sin(DOS_PI * u2), 1);
  mundo.apegoMadre[j] = mundo.apego[i];
  mundo.nacioUnido[j] = unida ? 1 : 0;
  if (unida) {
    mundo.cont.nacidosUnidos++;
    unir(mundo, mundo.celda[i], k);
  }
}

/** Genes de un organismo colocado. Nace suelto. */
export function ponerUniones(mundo, i, genes) {
  mundo.apego[i] = genes.apego ?? 0;
  mundo.testigoApego[i] = genes.testigoApego ?? mundo.apego[i];
  mundo.apegoMadre[i] = 0;
  mundo.nacioUnido[i] = 0;
}

/** Al compactar la lista, el organismo `u` pasa al hueco. */
export function moverUniones(mundo, hueco, u) {
  mundo.apego[hueco] = mundo.apego[u];
  mundo.testigoApego[hueco] = mundo.testigoApego[u];
  mundo.apegoMadre[hueco] = mundo.apegoMadre[u];
  mundo.nacioUnido[hueco] = mundo.nacioUnido[u];
}

/**
 * Defensa que presentan los que están unidos a la presa `j`, sin contar al atacante `i`
 * (que puede ser uno de ellos: no hay reconocimiento de colonia). Cada uno pone la suya
 * con la misma regla que la presa: con combate al azar saca su propio número entre 0 y
 * su defensa (un número de `est`), y con cifras proporcionales a la reserva se
 * multiplica por ella. Se devuelve la mayor, no la suma: por muchos que sean, nunca pasa
 * de la defensa del mejor. Con `probDefensaUnida` < 1 se sortea antes si cada uno
 * defiende (un número de `est` por unido); con 1 no se gasta. `defensa` es el array de la defensa que toca (hay varias si
 * hay varios tipos de ataque).
 */
export function defensaDeUnidos(mundo, i, j, defensa, est) {
  const p = mundo.p;
  const celda = mundo.celda[j];
  const b = mundo.uniones.mascara[celda];
  let mayor = 0;
  if (b === 0) return mayor;
  const azar = p.combate === 'azar';
  const proporcional = p.capacidades === 'proporcionales';
  const q = p.probDefensaUnida;
  for (let k = 0; k < 8; k++) {
    if (!(b & (1 << k))) continue;
    const u = mundo.rejilla[vecinaDe(mundo, celda, k)];
    if (u === i) continue;
    if (q < 1 && !(entero32(est) < q * DOS32)) continue;
    let d = defensa[u];
    if (azar) d *= entero32(est) / DOS32;
    if (proporcional) d *= mundo.energia[u];
    if (d > mayor) mayor = d;
  }
  return mayor;
}

/**
 * Colonias del momento. Devuelve { colonia, tamanos }: `colonia[i]` es el número de la
 * colonia del organismo i y `tamanos[c]`, cuántos tiene. Los sueltos son colonias de 1.
 */
export function colonias(mundo) {
  const { mascara } = mundo.uniones;
  const colonia = new Int32Array(mundo.N).fill(-1);
  const tamanos = [];
  const pila = [];
  for (let i = 0; i < mundo.N; i++) {
    if (colonia[i] >= 0) continue;
    const c = tamanos.length;
    let cuantos = 0;
    colonia[i] = c;
    pila.push(i);
    while (pila.length) {
      const a = pila.pop();
      cuantos++;
      const b = mascara[mundo.celda[a]];
      for (let k = 0; k < 8; k++) {
        if (!(b & (1 << k))) continue;
        const o = mundo.rejilla[vecinaDe(mundo, mundo.celda[a], k)];
        if (colonia[o] < 0) { colonia[o] = c; pila.push(o); }
      }
    }
    tamanos.push(cuantos);
  }
  return { colonia, tamanos };
}

/** Con cuántos está unido el organismo i. */
export function cuantosUnidos(mundo, i) {
  let b = mundo.uniones.mascara[mundo.celda[i]];
  let c = 0;
  while (b) { c += b & 1; b >>= 1; }
  return c;
}

/** Fallos de coherencia de las uniones (lista vacía si todo está bien). */
export function fallosDeUniones(mundo) {
  const fallos = [];
  const { mascara } = mundo.uniones;
  const { n, m, rejilla } = mundo;
  for (let celda = 0; celda < n * m; celda++) {
    const b = mascara[celda];
    if (b === 0) continue;
    if (rejilla[celda] < 0) fallos.push(`casilla ${celda}: vacía y con uniones`);
    const f = Math.floor(celda / n);
    for (let k = 0; k < 8; k++) {
      if (!(b & (1 << k))) continue;
      if (f + DF[k] < 0 || f + DF[k] >= m) { fallos.push(`casilla ${celda}: unida a una casilla de fuera del tablero`); continue; }
      const v = vecinaDe(mundo, celda, k);
      if (rejilla[v] < 0) fallos.push(`casilla ${celda}: unida a la ${v}, que está vacía`);
      if (!(mascara[v] & (1 << (7 - k)))) fallos.push(`casilla ${celda}: unida a la ${v}, pero no al revés`);
    }
  }
  for (let i = 0; i < mundo.N; i++) {
    for (const gen of ['apego', 'testigoApego']) {
      if (!(mundo[gen][i] >= 0 && mundo[gen][i] <= 1)) fallos.push(`organismo ${i}: ${gen} fuera de [0, 1] (${mundo[gen][i]})`);
    }
  }
  return fallos;
}
