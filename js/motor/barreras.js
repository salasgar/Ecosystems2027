// Barreras geográficas: casillas prohibidas donde no puede haber organismos.
// Sin DOM: lo usan igual la interfaz y las herramientas de Node.
//
// El mapa vive en `mundo.barrera` (Uint8Array, 1 = barrera) y, para que el
// motor no tenga que mirarlo en cada casilla, cada barrera está marcada además
// con -2 en las dos rejillas, la de las plantas y la de los animales (libre = -1,
// ocupada = índice del organismo).
//
// Coordenadas: la casilla de la columna c y la fila f es el cuadrado de lado 1
// centrado en (c, f); la de un punto real u es floor(u + 0.5). Las columnas dan
// la vuelta al cilindro; las filas acaban en los polos.

import { CAMPOS_REALES, CAMPOS_ENTEROS, rejillaDe } from './mundo.js';
import { moverArmas } from './armas.js';
import { moverTrueque } from './trueque.js';
import { moverCromosoma } from './cromosoma.js';
import { moverCarrona } from './carrona.js';
import { moverRutas } from './rutas.js';
import { moverUniones, soltar } from './uniones.js';
import { moverParasitos, enterrarParasitos } from './parasitos.js';
import { moverLuz } from './luz.js';
import { moverSuelo, perderCuerpo } from './suelo.js';
import { moverRecursos } from './recursos.js';

const EPS = 1e-9;

// Casillas que toca un segmento, en pares (columna, fila) sin envolver. Se
// reutiliza el mismo búfer, así que solo valen hasta la siguiente llamada.
let buf = new Int32Array(512);

/**
 * Recorrido «supercover»: todas las casillas que toca el segmento de (x0, y0) a
 * (x0 + dx, y0 + dy), la de origen incluida. Si pasa exactamente por una
 * esquina, cuentan las dos casillas que la comparten además de la diagonal.
 * Devuelve cuántos pares quedan en `buf`.
 */
function recorrer(x0, y0, dx, dy) {
  let cx = Math.floor(x0 + 0.5);
  let cy = Math.floor(y0 + 0.5);
  let kx = Math.abs(Math.floor(x0 + dx + 0.5) - cx);
  let ky = Math.abs(Math.floor(y0 + dy + 0.5) - cy);
  const necesario = 4 * (kx + ky) + 8;
  if (buf.length < necesario) buf = new Int32Array(necesario);
  const sx = dx > 0 ? 1 : -1;
  const sy = dy > 0 ? 1 : -1;
  const dtx = kx > 0 ? 1 / Math.abs(dx) : Infinity;
  const dty = ky > 0 ? 1 / Math.abs(dy) : Infinity;
  let tx = kx > 0 ? (cx + 0.5 * sx - x0) / dx : Infinity;
  let ty = ky > 0 ? (cy + 0.5 * sy - y0) / dy : Infinity;
  let q = 0;
  buf[q++] = cx; buf[q++] = cy;
  while (kx > 0 || ky > 0) {
    const a = kx > 0 ? tx : Infinity;
    const b = ky > 0 ? ty : Infinity;
    if (a < b - EPS) {
      cx += sx; tx += dtx; kx--;
    } else if (b < a - EPS) {
      cy += sy; ty += dty; ky--;
    } else {
      buf[q++] = cx + sx; buf[q++] = cy;
      buf[q++] = cx; buf[q++] = cy + sy;
      cx += sx; cy += sy; tx += dtx; ty += dty; kx--; ky--;
    }
    buf[q++] = cx; buf[q++] = cy;
  }
  return q >> 1;
}

/**
 * ¿Toca el segmento de (x0, y0) a (x0 + dx, y0 + dy) alguna casilla de barrera?
 * Lo usa el motor para los saltos y los nacimientos. Las columnas se envuelven.
 */
export function segmentoToca(barrera, n, m, x0, y0, dx, dy) {
  const pares = recorrer(x0, y0, dx, dy);
  for (let k = 0, q = 0; k < pares; k++, q += 2) {
    const fila = buf[q + 1];
    if (fila < 0 || fila >= m) continue;
    let col = buf[q] % n;
    if (col < 0) col += n;
    if (barrera[fila * n + col] === 1) return true;
  }
  return false;
}

function distancia2ASegmento(px, py, ax, ay, bx, by) {
  const ux = bx - ax;
  const uy = by - ay;
  const largo2 = ux * ux + uy * uy;
  let s = largo2 > 0 ? ((px - ax) * ux + (py - ay) * uy) / largo2 : 0;
  if (s < 0) s = 0; else if (s > 1) s = 1;
  const qx = ax + s * ux - px;
  const qy = ay + s * uy - py;
  return qx * qx + qy * qy;
}

/**
 * Casillas (índice fila·n + columna, sin repetir, en un Int32Array) que cubre una
 * línea quebrada con un pincel redondo.
 *   puntos  lista de [columna, fila] en coordenadas de casilla, números reales.
 *           Se unen en línea recta tal cual, sin envolver: para cruzar la costura
 *           del cilindro la columna se sale de 0..n−1 (por ejemplo 126 → 130).
 *   grosor  diámetro del pincel en casillas, entero ≥ 1.
 * Grosor 1: las casillas que toca la línea (recorrido supercover, sin huecos en
 * diagonal). Grosor ≥ 2: las casillas cuyo centro está a menos de grosor/2 de la
 * línea; con grosor par los puntos se ajustan a la esquina de casilla más
 * cercana para que el ancho no dependa de dónde caiga el ratón. Las filas que
 * se salen del tablero se recortan.
 */
export function casillasDeTrazo(n, m, puntos, grosor = 1) {
  const g = Math.max(1, Math.round(grosor));
  const marca = new Uint8Array(n * m);
  const salida = [];
  const anotar = (col, fila) => {
    if (fila < 0 || fila >= m) return;
    col %= n;
    if (col < 0) col += n;
    const c = fila * n + col;
    if (marca[c] === 0) { marca[c] = 1; salida.push(c); }
  };
  if (puntos.length === 0) return Int32Array.from(salida);

  let pts = puntos;
  if (g > 1 && g % 2 === 0) pts = puntos.map(([x, y]) => [Math.floor(x) + 0.5, Math.floor(y) + 0.5]);
  const tramos = pts.length === 1 ? [[pts[0], pts[0]]] : pts.slice(1).map((p, k) => [pts[k], p]);

  for (const [[ax, ay], [bx, by]] of tramos) {
    if (g === 1) {
      const pares = recorrer(ax, ay, bx - ax, by - ay);
      for (let k = 0, q = 0; k < pares; k++, q += 2) anotar(buf[q], buf[q + 1]);
      continue;
    }
    const r = g / 2;
    const r2 = r * r - EPS;
    const c0 = Math.floor(Math.min(ax, bx) - r);
    const c1 = Math.ceil(Math.max(ax, bx) + r);
    const f0 = Math.max(0, Math.floor(Math.min(ay, by) - r));
    const f1 = Math.min(m - 1, Math.ceil(Math.max(ay, by) + r));
    for (let fila = f0; fila <= f1; fila++) {
      for (let col = c0; col <= c1; col++) {
        if (distancia2ASegmento(col, fila, ax, ay, bx, by) < r2) anotar(col, fila);
      }
    }
  }
  return Int32Array.from(salida);
}

/** Casillas de una línea recta de un punto a otro (dos puntos de `casillasDeTrazo`). */
export function casillasDeLinea(n, m, desde, hasta, grosor = 1) {
  return casillasDeTrazo(n, m, [desde, hasta], grosor);
}

/**
 * Casillas de una línea recta discontinua: las de la recta de `desde` a `hasta`
 * (como `casillasDeTrazo`) cuya posición a lo largo de la línea, medida desde el
 * centro de la casilla inicial, cae en una raya. Cada periodo son `raya` casillas
 * con barrera seguidas de `hueco` sin ella, y empieza por raya. Las columnas pueden
 * salirse de 0..n−1 como en `casillasDeTrazo`.
 *
 * Todos los huecos se pueden cruzar, vaya como vaya la línea: además de las casillas
 * con el centro en el hueco, se quitan las que toca la perpendicular por su mitad.
 * Por eso, con la línea inclinada, un hueco de 1 puede quitar alguna casilla más.
 */
export function casillasDeDiscontinua(n, m, desde, hasta, grosor = 1, raya = 7, hueco = 1) {
  const g = Math.max(1, Math.round(grosor));
  const r = Math.max(1, Math.round(raya));
  const h = Math.max(0, Math.round(hueco));
  const todas = casillasDeTrazo(n, m, [desde, hasta], g);
  if (h === 0) return todas;
  let [ax, ay] = desde;
  let [bx, by] = hasta;
  if (g > 1 && g % 2 === 0) {
    ax = Math.floor(ax) + 0.5; ay = Math.floor(ay) + 0.5;
    bx = Math.floor(bx) + 0.5; by = Math.floor(by) + 0.5;
  }
  const ux = bx - ax;
  const uy = by - ay;
  const largo = Math.hypot(ux, uy);
  const periodo = r + h;
  // Posición de la casilla inicial: las distancias se miden desde su centro.
  const t0 = largo > 0 ? ((Math.round(desde[0]) - ax) * ux + (Math.round(desde[1]) - ay) * uy) / largo : 0;
  const mitad = r + (h - 1) / 2; // la del primer hueco
  // Lo que ocupa media casilla a lo largo de la línea: 0,5 en horizontal, 0,71 en diagonal.
  const media = largo > 0 ? (Math.abs(ux) + Math.abs(uy)) / (2 * largo) : 0.5;
  const salida = [];
  for (const c of todas) {
    const fila = Math.floor(c / n);
    const col0 = c % n;
    // La casilla puede estar a una vuelta del cilindro de donde se trazó la línea.
    const centro = (ax + bx) / 2;
    const k0 = Math.round((centro - col0) / n);
    let mejor = Infinity;
    let t = 0;
    for (let k = k0 - 1; k <= k0 + 1; k++) {
      const col = col0 + k * n;
      const d2 = distancia2ASegmento(col, fila, ax, ay, bx, by);
      if (d2 < mejor) {
        mejor = d2;
        t = largo > 0 ? ((col - ax) * ux + (fila - ay) * uy) / largo : 0;
      }
    }
    t = Math.min(largo, Math.max(0, t)) - t0;
    const k = Math.max(0, Math.round((t - mitad) / periodo)); // el hueco más cercano
    const d = t - (mitad + k * periodo);
    const enHueco = d >= -h / 2 - EPS && d < h / 2 - EPS;
    if (!enHueco && Math.abs(d) > media + EPS) salida.push(c);
  }
  return Int32Array.from(salida);
}

/**
 * Casillas de una nube de puntos: dentro del trazo (`casillasDeTrazo`, el grosor
 * es el diámetro del círculo) cada casilla se sortea una sola vez y entra con
 * probabilidad `densidad` (en %). `sorteadas` (Uint8Array n·m) recuerda las ya
 * sorteadas del trazo y se modifica: pásala igual en todas las llamadas de un
 * mismo trazo. `azar` es una función () => [0, 1); nunca el generador del mundo.
 */
export function casillasDeNube(n, m, puntos, grosor, densidad, azar, sorteadas) {
  const p = Math.min(100, Math.max(0, densidad)) / 100;
  const salida = [];
  for (const c of casillasDeTrazo(n, m, puntos, grosor)) {
    if (sorteadas[c] === 1) continue;
    sorteadas[c] = 1;
    if (azar() < p) salida.push(c);
  }
  return Int32Array.from(salida);
}

/**
 * Quita del todo al organismo `i` poniendo en su lugar al último, como hace la
 * compactación del ciclo (también los datos de cada regla, con sus `mover…`).
 * Antes hace lo que hace el ciclo al morir uno, salvo dejar carroña o restos: la
 * casilla va a ser una barrera. Sus uniones se sueltan y sus parásitos mueren con él.
 * No toca la rejilla de la casilla que deja.
 */
function quitarOrganismo(mundo, i) {
  if (mundo.uniones !== null) soltar(mundo, mundo.celda[i]);
  if (mundo.parasitos !== null) enterrarParasitos(mundo, [i], 1);
  if (mundo.suelo !== null) perderCuerpo(mundo, i);
  const u = mundo.N - 1;
  if (i < u) {
    for (const c of CAMPOS_REALES) mundo[c][i] = mundo[c][u];
    for (const c of CAMPOS_ENTEROS) mundo[c][i] = mundo[c][u];
    const L = mundo.rastroLargo;
    if (mundo.rastro) mundo.rastro.copyWithin(i * L, u * L, (u + 1) * L);
    if (mundo.vida) mundo.vida.copyWithin(4 * i, 4 * u, 4 * u + 4);
    if (mundo.armas !== null) moverArmas(mundo, i, u);
    if (mundo.trueque !== null) moverTrueque(mundo, i, u);
    if (mundo.cromosoma !== null) moverCromosoma(mundo, i, u);
    if (mundo.carronero !== null) moverCarrona(mundo, i, u);
    if (mundo.rutasDe !== null) moverRutas(mundo, i, u);
    if (mundo.uniones !== null) moverUniones(mundo, i, u);
    if (mundo.parasitos !== null) moverParasitos(mundo, i, u);
    if (mundo.luz !== null) moverLuz(mundo, i, u);
    if (mundo.suelo !== null) moverSuelo(mundo, i, u);
    if (mundo.recursos !== null) moverRecursos(mundo, i, u);
    rejillaDe(mundo, mundo.nivel[i])[mundo.celda[i]] = i;
  }
  mundo.N = u;
}

/**
 * Pone (valor 1) o quita (valor 0) barreras en una lista de casillas (índices
 * fila·n + columna). Poner una barrera donde hay organismos los mata: cuentan en
 * `cont.muertesBarrera`, su energía va a `cont.energiaMuertos` y, si hay
 * `alMorir`, se le llama con (i, t, false, true): sin inanición y por barrera.
 * Devuelve { cambiadas, muertos }.
 */
export function pintarBarreras(mundo, celdas, valor) {
  const { rejilla, rejillaAnimal, barrera, cont } = mundo;
  const total = mundo.n * mundo.m;
  let cambiadas = 0;
  let muertos = 0;
  for (const c of celdas) {
    if (c < 0 || c >= total) continue;
    if (valor === 1) {
      if (barrera[c] === 1) continue;
      // Con la cadena trófica puede haber dos: una planta y un animal. El segundo índice
      // se lee después de quitar al primero, que puede haber cambiado de sitio al animal.
      for (const capa of [rejilla, rejillaAnimal]) {
        const i = capa[c];
        if (i < 0) continue;
        cont.energiaMuertos += mundo.energia[i];
        cont.muertesBarrera++;
        muertos++;
        if (mundo.alMorir) mundo.alMorir(i, mundo.t, false, true);
        quitarOrganismo(mundo, i);
      }
      barrera[c] = 1;
      rejilla[c] = -2;
      rejillaAnimal[c] = -2;
      mundo.nBarreras++;
      cambiadas++;
    } else {
      if (barrera[c] === 0) continue;
      barrera[c] = 0;
      rejilla[c] = -1;
      rejillaAnimal[c] = -1;
      mundo.nBarreras--;
      cambiadas++;
    }
  }
  return { cambiadas, muertos };
}

/** Deja el mapa de barreras del mundo igual que `mapa` (Uint8Array, 1 = barrera). */
export function aplicarMapaDeBarreras(mundo, mapa) {
  const poner = [];
  const quitar = [];
  for (let c = 0; c < mapa.length; c++) {
    if (mapa[c] === 1 && mundo.barrera[c] === 0) poner.push(c);
    else if (mapa[c] !== 1 && mundo.barrera[c] === 1) quitar.push(c);
  }
  const a = pintarBarreras(mundo, quitar, 0);
  const b = pintarBarreras(mundo, poner, 1);
  return { cambiadas: a.cambiadas + b.cambiadas, muertos: b.muertos };
}

/** El mapa de barreras como texto (formato de `barreras.txt`). */
export function barrerasATexto(mundo) {
  const { n, m, barrera } = mundo;
  const lineas = [`barreras ${n} ${m}`];
  for (let f = 0; f < m; f++) {
    let l = '';
    for (let c = 0; c < n; c++) l += barrera[f * n + c] === 1 ? '#' : '.';
    lineas.push(l);
  }
  return lineas.join('\n') + '\n';
}

/**
 * Lee un `barreras.txt`. Devuelve un Uint8Array(n·m) (1 = barrera). Si se dan
 * `n` y `m`, el fichero tiene que ser de esas dimensiones. Lanza un Error con el
 * número de línea y lo que se esperaba.
 */
export function leerBarreras(texto, n, m) {
  const lineas = String(texto).replace(/\r\n?/g, '\n').split('\n');
  while (lineas.length > 0 && lineas[lineas.length - 1].trim() === '') lineas.pop();
  const cab = /^barreras\s+(\d+)\s+(\d+)\s*$/.exec(lineas[0] ?? '');
  if (!cab) {
    throw new Error('Línea 1: se esperaba «barreras <columnas> <filas>» (por ejemplo «barreras 128 64»).');
  }
  const fn = Number(cab[1]);
  const fm = Number(cab[2]);
  if ((n !== undefined && fn !== n) || (m !== undefined && fm !== m)) {
    throw new Error(`Línea 1: el fichero es de ${fn} columnas y ${fm} filas, y el tablero es de ${n ?? fn} y ${m ?? fm}.`);
  }
  if (lineas.length - 1 !== fm) {
    throw new Error(`Se esperaban ${fm} líneas de tablero tras la primera y hay ${lineas.length - 1}.`);
  }
  const mapa = new Uint8Array(fn * fm);
  for (let f = 0; f < fm; f++) {
    const l = lineas[f + 1];
    if (l.length !== fn) {
      throw new Error(`Línea ${f + 2}: se esperaban ${fn} caracteres y hay ${l.length}.`);
    }
    for (let c = 0; c < fn; c++) {
      const ch = l[c];
      if (ch === '#') mapa[f * fn + c] = 1;
      else if (ch !== '.') {
        throw new Error(`Línea ${f + 2}, columna ${c + 1}: se esperaba «#» o «.» y hay «${ch}».`);
      }
    }
  }
  return mapa;
}

/** Lee un `barreras.txt` y lo aplica al mundo. Devuelve { cambiadas, muertos }. */
export function cargarBarrerasTexto(mundo, texto) {
  return aplicarMapaDeBarreras(mundo, leerBarreras(texto, mundo.n, mundo.m));
}
