// Recursos que se agotan (experimento 29).
//
// Con `recursos` = 0 nada de este archivo interviene: ni se gasta azar ni cambia nada.
// Con K = 1 a 4 recursos:
//   - Todas las casillas del tablero tienen existencias de los K recursos, las mismas para
//     todas: ninguna zona es distinta de otra. Cada recurso se repone a ritmo fijo
//     (`reposicionRecurso` por casilla y ciclo) hasta `topeRecurso`.
//   - Cada organismo reparte una unidad entre los K recursos: son sus aptitudes, a₁ + … + a_K = 1.
//     Se heredan. De lo que haya del recurso k en la casilla donde come se lleva la parte
//     `voracidadRecurso` · a_k^`exponenteRecursos`. El exponente es el coste de ser generalista:
//     con 1, repartir rinde lo mismo que concentrar; con más de 1, rinde menos.
//   - Se come una vez por ciclo, antes de los turnos, en una casilla al azar del cuadrado de
//     radio `radioRecurso` alrededor de la propia (ella incluida). Como los vecinos comen de las
//     mismas casillas, lo que uno gasta se lo quita a los demás. Nadie come más de lo que le
//     cabe: si no le cabe todo, come de cada recurso en proporción y el resto se queda ahí.
//     En los polos el cuadrado se dobla hacia dentro (fila −1 = fila 0), de modo que todas las
//     casillas reciben las mismas visitas: comer en el borde no es ni mejor ni peor.
//   - Con `agotamientoRecursos` = «no», comer no baja las existencias: están siempre en el tope,
//     y lo que recibe cada uno no depende de los demás.
//   - Con `agotamientoRecursos` = «comun» (control), lo que come cada uno se descuenta a partes iguales
//     de los K recursos de la casilla. La comida escasea igual, pero vivir de un recurso no lo gasta
//     más que a los otros: de los K hay siempre lo mismo, y ser raro no tiene premio.
//   - Con `efectoRecursos` = «no» (control), las aptitudes se heredan y mutan igual, pero todos
//     comen lo mismo: la parte `voracidadRecurso` / K de cada recurso.
//
// Cada organismo lleva además un reparto testigo, que muta igual y no hace nada.
// No hay especialistas ni generalistas definidos de antemano.

import { entero32 } from './azar.js';
import { rebotar } from './capacidades.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

/** Prepara el mundo. Lo llama `crearMundo` si `recursos` > 0. */
export function prepararRecursos(mundo) {
  const { p, n, m, capacidad } = mundo;
  const K = p.recursos;
  const lado = 2 * p.radioRecurso + 1;
  mundo.recursos = {
    K,
    lado, // del cuadrado en el que se come, y a qué distancia en filas queda cada una de sus casillas
    sube: Int32Array.from({ length: lado * lado }, (_, k) => Math.floor(k / lado) - p.radioRecurso),
    aptitud: new Float64Array(capacidad * K),  // genes: suman 1
    testigo: new Float64Array(capacidad * K),  // el reparto testigo: suma 1
    parte: new Float64Array(capacidad * K),    // derivado: la parte que se come de cada recurso
    existencias: new Float64Array(n * m * K).fill(p.topeRecurso), // las que había en la última visita
    visita: new Float64Array(n * m).fill(mundo.t),                // ciclo de esa visita
    comido: new Float64Array(K),               // lo que se ha comido de cada recurso desde el principio
  };
}

/** Parte de las existencias de cada recurso que come el organismo i, según sus aptitudes. */
function derivarParte(mundo, i) {
  const { p, recursos: { K, aptitud, parte } } = mundo;
  for (let k = i * K; k < (i + 1) * K; k++) {
    parte[k] = p.voracidadRecurso * (p.efectoRecursos === 'no' ? 1 / K : Math.pow(aptitud[k], p.exponenteRecursos));
  }
}

/** Reparto inicial de una unidad entre K recursos. Solo «azar» gasta azar. */
function repartoInicial(p, est) {
  const K = p.recursos;
  if (p.aptitudInicial === 'especialista') return Array.from({ length: K }, (_, k) => (k === 0 ? 1 : 0));
  if (p.aptitudInicial === 'azar') {
    // Uniforme entre todos los repartos posibles.
    const v = Array.from({ length: K }, () => -Math.log((entero32(est) + 1) / DOS32));
    const suma = v.reduce((a, b) => a + b, 0);
    return suma > 0 ? v.map((x) => x / suma) : v.map(() => 1 / K);
  }
  return new Array(K).fill(1 / K);
}

/** Aptitudes de un organismo recién colocado: las de `genes.aptitud` (y `genes.testigoAptitud`) o las iniciales. */
export function ponerRecursos(mundo, i, genes) {
  const { K, aptitud, testigo } = mundo.recursos;
  const a = genes.aptitud ?? repartoInicial(mundo.p, mundo.azar);
  aptitud.set(a, i * K);
  testigo.set(genes.testigoAptitud ?? (genes.aptitud ? a : repartoInicial(mundo.p, mundo.azar)), i * K);
  derivarParte(mundo, i);
}

/** Cambia las aptitudes de un organismo vivo (para las herramientas). */
export function cambiarAptitud(mundo, i, a) {
  mundo.recursos.aptitud.set(a, i * mundo.recursos.K);
  derivarParte(mundo, i);
}

/** Lo que lleva el organismo i. */
export function datosRecursos(mundo, i) {
  const { K, aptitud, testigo } = mundo.recursos;
  return { aptitud: Array.from(aptitud.subarray(i * K, (i + 1) * K)), testigoAptitud: Array.from(testigo.subarray(i * K, (i + 1) * K)) };
}

/** Pasa una cantidad normal de un recurso a otro, elegidos al azar. Lo que se salga rebota. */
function mutar(v, desde, K, sigma, est) {
  const una = Math.floor((entero32(est) / DOS32) * K);
  let otra = Math.floor((entero32(est) / DOS32) * (K - 1));
  if (otra >= una) otra++;
  const u1 = (entero32(est) + 1) / (DOS32 + 1);
  const u2 = entero32(est) / DOS32;
  const paso = sigma * Math.sqrt(-2 * Math.log(u1)) * Math.cos(DOS_PI * u2);
  const suma = v[desde + una] + v[desde + otra];
  if (!(suma > 0)) return; // no hay nada que pasar entre estos dos
  const queda = rebotar(v[desde + una] + paso, suma);
  v[desde + una] = queda;
  v[desde + otra] = suma - queda;
}

/** Aptitudes de la cría j del organismo i: las suyas, con una mutación. El testigo, igual. */
export function nacerConRecursos(mundo, i, j, est) {
  const { K, aptitud, testigo } = mundo.recursos;
  aptitud.copyWithin(j * K, i * K, (i + 1) * K);
  testigo.copyWithin(j * K, i * K, (i + 1) * K);
  if (K > 1) {
    mutar(aptitud, j * K, K, mundo.p.sigmaRecursos, est);
    mutar(testigo, j * K, K, mundo.p.sigmaRecursos, est);
  }
  derivarParte(mundo, j);
}

/** Al compactar, el organismo u pasa al hueco. */
export function moverRecursos(mundo, hueco, u) {
  const { K, aptitud, testigo, parte } = mundo.recursos;
  aptitud.copyWithin(hueco * K, u * K, (u + 1) * K);
  testigo.copyWithin(hueco * K, u * K, (u + 1) * K);
  parte.copyWithin(hueco * K, u * K, (u + 1) * K);
}

/**
 * Comen todos, una vez, en el orden de este ciclo (desde `inicio` y en el sentido `sentido`).
 * Gasta un número al azar por organismo. Las existencias se ponen al día al visitar la casilla.
 */
export function comerTodos(mundo, N, inicio, sentido, est) {
  const { p, n, m, t, energia, cap, fila, col } = mundo;
  const { K, parte, existencias, visita, comido, sube, lado } = mundo.recursos;
  const tope = p.topeRecurso;
  const repone = p.reposicionRecurso;
  const seAgota = p.agotamientoRecursos !== 'no';
  const comun = p.agotamientoRecursos === 'comun';
  const casillas = lado * lado;
  const R = p.radioRecurso;
  const R2 = 2 * m; // para doblar las filas en los polos
  // El generador sfc32 (azar.js, entero32), en variables locales: es el punto caliente.
  let ra = est[0], rb = est[1], rc = est[2], rd = est[3];
  let ingreso = 0;
  let i = inicio;
  for (let q = 0; q < N; q++) {
    const tt = (((ra + rb) | 0) + rd) | 0;
    rd = (rd + 1) | 0;
    ra = rb ^ (rb >>> 9);
    rb = (rc + (rc << 3)) | 0;
    rc = (rc << 21) | (rc >>> 11);
    rc = (rc + tt) | 0;
    const E = energia[i];
    const hueco = cap[i] - E;
    if (hueco > 0) {
      const idx = ((tt >>> 0) / DOS32 * casillas) | 0;
      const df = sube[idx];
      let f = fila[i] + df;
      while (f < 0 || f >= m) f = f < 0 ? -1 - f : R2 - 1 - f;
      let c = col[i] + (idx - (df + R) * lado) - R;
      if (c < 0 || c >= n) c = ((c % n) + n) % n;
      const celda = f * n + c;
      const base = celda * K;
      const suyo = i * K;
      let total = 0;
      if (seAgota) {
        const nuevo = repone * (t - visita[celda]);
        visita[celda] = t;
        for (let k = 0; k < K; k++) {
          let hay = existencias[base + k] + nuevo;
          if (hay > tope) hay = tope;
          existencias[base + k] = hay;
          total += parte[suyo + k] * hay;
        }
      } else {
        for (let k = 0; k < K; k++) total += parte[suyo + k] * tope;
      }
      if (total > 0) {
        const cabe = total > hueco ? hueco / total : 1;
        for (let k = 0; k < K; k++) {
          const come = cabe * parte[suyo + k] * existencias[base + k];
          comido[k] += come;
          if (seAgota && !comun) existencias[base + k] -= come;
        }
        const gana = total > hueco ? hueco : total;
        if (comun) for (let k = 0; k < K; k++) existencias[base + k] = Math.max(0, existencias[base + k] - gana / K);
        energia[i] = total > hueco ? cap[i] : E + gana;
        ingreso += gana;
      }
    }
    i += sentido;
    if (i === N) i = 0;
    else if (i < 0) i = N - 1;
  }
  est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
  mundo.cont.ingreso += ingreso;
}

/** Existencias medias por casilla de cada recurso en este momento, contando lo repuesto desde la última visita. */
export function existenciasMedias(mundo) {
  const { p, t, recursos: { K, existencias, visita } } = mundo;
  const suma = new Array(K).fill(0);
  for (let c = 0; c < visita.length; c++) {
    const nuevo = p.agotamientoRecursos === 'no' ? 0 : p.reposicionRecurso * (t - visita[c]);
    for (let k = 0; k < K; k++) suma[k] += Math.min(p.topeRecurso, existencias[c * K + k] + nuevo);
  }
  return suma.map((s) => s / visita.length);
}

/** Fallos de coherencia (para comprobarInvariantes). */
export function fallosDeRecursos(mundo) {
  const fallos = [];
  const { K, aptitud, testigo, existencias } = mundo.recursos;
  for (let c = 0; c < existencias.length; c++) {
    if (!(existencias[c] >= 0) || existencias[c] > mundo.p.topeRecurso) { fallos.push(`casilla ${Math.floor(c / K)}: existencias ${existencias[c]}`); break; }
  }
  for (const [nombre, v] of [['aptitudes', aptitud], ['testigo de las aptitudes', testigo]]) {
    for (let i = 0; i < mundo.N; i++) {
      const suyas = v.subarray(i * K, (i + 1) * K);
      const suma = suyas.reduce((a, b) => a + b, 0);
      if (Math.abs(suma - 1) > 1e-9 || suyas.some((x) => !(x >= 0))) { fallos.push(`organismo ${i}: ${nombre} ${Array.from(suyas)}`); break; }
    }
  }
  return fallos;
}

/** Lo que hay que guardar con la simulación. */
export function estadoDeRecursos(mundo) {
  const T = mundo.recursos;
  const e = { existencias: T.existencias.slice(), visita: T.visita.slice(), comido: T.comido.slice() };
  for (const c of ['aptitud', 'testigo']) e[c] = T[c].slice(0, mundo.N * T.K);
  return e;
}
export function restaurarRecursos(mundo, e) {
  for (const c of Object.keys(e)) mundo.recursos[c].set(e[c]);
  for (let i = 0; i < mundo.N; i++) derivarParte(mundo, i);
}
