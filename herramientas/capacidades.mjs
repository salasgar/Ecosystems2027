// Ataque, fotosíntesis y defensa que suman 100 (experimento 6). Ejecuta varias
// semillas en paralelo, toma muestras del ecosistema cada pocos días y saca un
// informe: ¿equilibrio, ciclos o extinción?, qué reparto de A, F y D se impone,
// quién puede comerse a quién y, con parentesco, a qué umbral se llega.
//
//   node herramientas/capacidades.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 30] [--muestra 5] [--media 5] [--hilos N] [--salida archivo.csv]
//        [--barreras archivo.txt|ninguna] [clave=valor ...]
//
//   --muestra  cada cuántos días simulados se toma una muestra (la dinámica puede ser rápida)
//   --media    años finales sobre los que se promedia el resumen
//   --barreras mapa de barreras; sin ella, el barreras.txt junto al --parametros (si lo hay)
//
// Ejemplo: node herramientas/capacidades.mjs --parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json
//
// Con las opciones añadidas después (combate al azar, dos tipos de ataque, característica sin
// efecto, luz que cambia con los años, freno del tamaño) el informe lleva apartados de más; sin ellas sale igual
// que antes, letra a letra.
//
// Por la salida de errores va el seguimiento (una línea por semilla y año); por
// la estándar, el informe final. Misma semilla y mismos parámetros dan el mismo
// informe: todo se ordena por semilla y nada depende del reloj.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar, gananciaEnDia } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { DEFINICIONES } from '../js/motor/parametros.js';
import { leerArgumentos, ponerBarreras, nombreDeBarreras, cifras as f, numeroCsv as num } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

// ---------------------------------------------------------------------------
// Constantes que se pueden cambiar
// ---------------------------------------------------------------------------

// Tipos de organismo (solo para leer los resultados; no afectan a la simulación).
// Ver `tipoDe`. Una «planta» es quien tiene al menos esta fotosíntesis.
const FOTOSINTESIS_PLANTA = 80;
const TIPOS = ['planta', 'cazador', 'acorazado', 'mixto'];

// Clasificación de la serie temporal (ver `diagnostico`).
const FRACCION_TRANSITORIO = 0.2;  // se descarta este primer tramo de la serie posterior al arranque
const MIN_PUNTOS_SERIE = 20;       // con menos puntos no se diagnostica
const AUTOCORRELACION_CLARA = 0.3; // un máximo de la autocorrelación por debajo de esto no es un ciclo
// La amplitud de la A media se mide en unidades (de las 100 del reparto), no en proporción a su
// media: en la paz armada la A media ronda 5, y una deriva lenta de medio punto daría un 10 %.
// Fijado el 2026-12-24 tras ver las primeras ejecuciones (antes era 0,05 relativo).
const AMPLITUD_EQUILIBRIO_A = 1;    // desviación típica de la A media, en unidades: por debajo, «equilibrio»
const AMPLITUD_EQUILIBRIO_N = 0.10; // desviación típica / media de N (la población fluctúa más por puro azar)

// Opciones añadidas después: sus parámetros van en una línea aparte de la cabecera.
const CLAVES_AMPLIACION = ['combate', 'tiposAtaque', 'eleccionAtaque', 'probAtaque1', 'sigmaProbAtaque1', 'caracteristicaNeutra'];
const CLAVE_FRENO = 'costeReserva'; // el freno del tamaño, también en línea aparte y solo si está encendido
const TRAMOS_EVOLUCION = 20; // filas de la tabla «Evolución con la luz»

// Tramos del histograma del umbral de parentesco: [desde, hasta) (el último incluye el 33).
const TRAMOS_UMBRAL = [
  [0, 0.5, 'ataca a todos (también a copias idénticas)'],
  [0.5, 1.5, 'respeta solo a copias idénticas (grado 0)'],
  [1.5, 2.5, 'respeta a padres e hijos (grado 1)'],
  [2.5, 4.5, 'respeta hasta hermanos y abuelos/nietos (2) y tíos/primos (3-4)'],
  [4.5, 8, 'respeta a parientes lejanos (hasta grado 7)'],
  [8, 12, 'respeta hasta grado 11, casi el límite de lo que distingue la cadena'],
  [12, 20, 'respeta a casi todos, incluso a muchos sin relación (los no emparentados rondan 16)'],
  [20, 33, 'no ataca a nadie'],
];

// ---------------------------------------------------------------------------
// Medidas de una muestra (hilo de trabajo)
// ---------------------------------------------------------------------------

/**
 * Tipo de un organismo según su reparto (a, f, d), que suman 100:
 *   planta    F ≥ FOTOSINTESIS_PLANTA
 *   cazador   A es la mayor de las tres (en un empate con D o con F, gana A)
 *   acorazado D es la mayor (en un empate con F, gana D)
 *   mixto     el resto: F es la mayor, pero menor que FOTOSINTESIS_PLANTA
 * Devuelve el índice en TIPOS.
 */
export function tipoDe(a, fo, d) {
  if (fo >= FOTOSINTESIS_PLANTA) return 0;
  if (a >= d && a >= fo) return 1;
  if (d > a && d >= fo) return 2;
  return 3;
}

/** Fracción de parejas de casillas vecinas (8 vecinas) ocupadas en que uno puede comerse al otro. */
export function fraccionComestibles(mundo) {
  const { n, m, rejilla, ataque, defensa, ataque2, defensa2, energia } = mundo;
  const prop = mundo.p.capacidades === 'proporcionales';
  const dos = mundo.p.tiposAtaque === 'dos';
  const puede1 = (i, j) => (prop ? ataque[i] * energia[i] > defensa[j] * energia[j] : ataque[i] > defensa[j]);
  const puede2 = (i, j) => (prop ? ataque2[i] * energia[i] > defensa2[j] * energia[j] : ataque2[i] > defensa2[j]);
  // Con dos tipos de ataque, basta con que pueda con uno de los dos.
  const puede = dos ? (i, j) => puede1(i, j) || puede2(i, j) : puede1;
  // Para contar cada pareja una sola vez se miran solo 4 de las 8 vecinas: derecha y las tres de la fila de abajo.
  const vecinas = [[0, 1], [1, -1], [1, 0], [1, 1]];
  let parejas = 0;
  let comestibles = 0;
  for (let fi = 0; fi < m; fi++) {
    for (let c = 0; c < n; c++) {
      const i = rejilla[fi * n + c];
      if (i < 0) continue;
      for (const [df, dc] of vecinas) {
        const f2 = fi + df;
        if (f2 >= m) continue; // las filas no dan la vuelta
        const j = rejilla[f2 * n + ((c + dc + n) % n)]; // las columnas sí
        if (j < 0 || j === i) continue;
        parejas++;
        if (puede(i, j) || puede(j, i)) comestibles++;
      }
    }
  }
  return parejas > 0 ? comestibles / parejas : NaN;
}

export const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
export const desviacion = (v) => {
  if (!v.length) return NaN;
  const mu = media(v);
  return Math.sqrt(v.reduce((a, b) => a + (b - mu) ** 2, 0) / v.length);
};
export const mediana = (v) => {
  if (!v.length) return NaN;
  const o = Float64Array.from(v).sort();
  const k = o.length >> 1;
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
};

const CONTADORES = ['nacimientos', 'muertesInanicion', 'muertesAzar', 'muertesDepredacion', 'encuentros', 'perdonados', 'repuestos',
  'peleasTipo2', 'muertesTipo2'];

/** Error típico de la media de una lista: desviación con n − 1 / raíz de n (NaN con menos de dos). */
export const errorTipicoDe = (d) => (d.length > 1 ? desviacion(d) / Math.sqrt(d.length - 1) : NaN);

/** Correlación lineal entre dos listas de la misma longitud (NaN si alguna no varía). */
export function correlacion(x, y) {
  const n = x.length;
  if (n < 2) return NaN;
  const mx = media(x), my = media(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN;
}

/**
 * Medidas de las opciones añadidas: medias de ataque 2, defensa 2, característica sin efecto y
 * preferencia por el ataque 1; correlación entre los dos ataques; y, con dos tipos, qué parte de
 * la población podría comerse a un organismo corriente con cada ataque (su ataque de ese tipo
 * supera la mediana de la defensa de ese tipo): solo con el 1, solo con el 2, con los dos o con ninguno.
 */
export function medirAmpliacion(mundo) {
  const N = mundo.N;
  const a1 = [], d1 = [], a2 = [], d2 = [], ne = [], pr = [];
  for (let i = 0; i < N; i++) {
    a1.push(mundo.ataque[i]); d1.push(mundo.defensa[i]); a2.push(mundo.ataque2[i]); d2.push(mundo.defensa2[i]);
    ne.push(mundo.neutra[i]); pr.push(mundo.preferenciaAtaque1[i]);
  }
  const medD1 = mediana(d1), medD2 = mediana(d2);
  const clases = [0, 0, 0, 0]; // solo 1, solo 2, los dos, ninguno
  for (let i = 0; i < N; i++) {
    const c1 = a1[i] > medD1, c2 = a2[i] > medD2;
    clases[c1 && c2 ? 2 : c1 ? 0 : c2 ? 1 : 3]++;
  }
  return {
    mediaA2: media(a2), mediaD2: media(d2), mediaNe: media(ne), mediaPref: media(pr),
    sdA2: desviacion(a2), sdD2: desviacion(d2), sdNe: desviacion(ne), sdPref: desviacion(pr),
    corrAtaques: correlacion(a1, a2),
    clases: clases.map((c) => (N > 0 ? c / N : NaN)),
    luz: gananciaEnDia(mundo.p, Math.floor(mundo.t / mundo.p.ciclosPorDia)),
  };
}

/** Todas las medidas del estado actual. `dif` son los contadores acumulados desde la muestra anterior. */
export function medir(mundo, semilla, dia, dif, diasIntervalo, nAnterior) {
  const N = mundo.N;
  const A = mundo.p.diasPorAnio;
  const conParentesco = mundo.p.parentesco === 'si';
  const a = [], fo = [], d = [], vel = [], cap = [], en = [], um = [];
  const tipos = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    a.push(mundo.ataque[i]); fo.push(mundo.fotosintesis[i]); d.push(mundo.defensa[i]);
    vel.push(mundo.vel[i]); cap.push(mundo.cap[i]); en.push(mundo.energia[i]);
    if (conParentesco) um.push(mundo.umbralParentesco[i]);
    tipos[tipoDe(mundo.ataque[i], mundo.fotosintesis[i], mundo.defensa[i])]++;
  }
  return {
    semilla, dia, anio: dia / A, N,
    ocupacion: N / (mundo.p.columnas * mundo.p.filas),
    mediaA: media(a), mediaF: media(fo), mediaD: media(d),
    sdA: desviacion(a), sdF: desviacion(fo), sdD: desviacion(d),
    tipos: tipos.map((t) => (N > 0 ? t / N : NaN)),
    vel: media(vel), capMediana: mediana(cap), energia: media(en),
    umbral: conParentesco ? media(um) : NaN,
    comestibles: fraccionComestibles(mundo),
    ...medirAmpliacion(mundo),
    ...dif,
    diasIntervalo,
    nMedia: (N + nAnterior) / 2, // para pasar las muertes a «por organismo y año»
    arranque: mundo.arranque.activo,
  };
}

/** Reparto del umbral de parentesco en TRAMOS_UMBRAL (recuento de organismos). */
function histogramaUmbral(mundo) {
  const h = new Array(TRAMOS_UMBRAL.length).fill(0);
  if (mundo.p.parentesco !== 'si') return h;
  for (let i = 0; i < mundo.N; i++) {
    const u = mundo.umbralParentesco[i];
    let k = TRAMOS_UMBRAL.findIndex(([desde, hasta]) => u >= desde && u < hasta);
    if (k < 0) k = TRAMOS_UMBRAL.length - 1;
    h[k]++;
  }
  return h;
}

/** Simula `anios` años día a día; manda una muestra cada `muestra` días y un aviso cada año. */
function simular({ parametros, semilla, anios, muestra, barreras }) {
  const mundo = crearMundo(parametros, semilla);
  ponerBarreras(mundo, barreras);
  sembrar(mundo);
  const A = mundo.p.diasPorAnio;
  const D = mundo.p.ciclosPorDia;
  const totalDias = anios * A;
  let previo = Object.fromEntries(CONTADORES.map((c) => [c, mundo.cont[c] ?? 0]));
  let previoAnio = previo.muertesDepredacion;
  let nPrevio = mundo.N;
  let diaPrevio = 0;
  let extincion = null;
  const tomar = (dia) => {
    const dif = {};
    for (const c of CONTADORES) { const v = mundo.cont[c] ?? 0; dif[c] = v - previo[c]; previo[c] = v; }
    const m = medir(mundo, semilla, dia, dif, dia - diaPrevio, nPrevio);
    nPrevio = mundo.N; diaPrevio = dia;
    parentPort.postMessage({ tipo: 'muestra', ...m });
    return m;
  };
  let ultima = null;
  for (let dia = 1; dia <= totalDias; dia++) {
    avanzar(mundo, D);
    // Con el arranque activo, quedarse sin nadie no es una extinción: se repone al día siguiente.
    if (mundo.N === 0 && !mundo.arranque.activo) extincion = dia;
    if (dia % muestra === 0 || dia === totalDias || extincion !== null) ultima = tomar(dia);
    if (dia % A === 0 || dia === totalDias || extincion !== null) {
      const dep = (mundo.cont.muertesDepredacion ?? 0) - previoAnio;
      previoAnio = mundo.cont.muertesDepredacion ?? 0;
      parentPort.postMessage({ tipo: 'anio', semilla, anio: dia / A, N: mundo.N,
        A: ultima.mediaA, F: ultima.mediaF, D: ultima.mediaD, depredacion: dep });
    }
    if (extincion !== null) break;
  }
  parentPort.postMessage({ tipo: 'fin', semilla, extincion, diaFinArranque: mundo.arranque.diaFin,
    arranqueActivo: mundo.arranque.activo, histograma: histogramaUmbral(mundo) });
}

// ---------------------------------------------------------------------------
// Diagnóstico de ciclos (hilo principal)
// ---------------------------------------------------------------------------

/**
 * Autocorrelación de una serie para los retardos 0..maxRetardo (normalizada: r[0] = 1).
 * Coste n · maxRetardo, bien para unos miles de puntos.
 */
export function autocorrelacion(serie, maxRetardo) {
  const n = serie.length;
  const mu = media(serie);
  const x = serie.map((v) => v - mu);
  const r = new Array(maxRetardo + 1).fill(0);
  for (let k = 0; k <= maxRetardo; k++) {
    let s = 0;
    for (let i = 0; i + k < n; i++) s += x[i] * x[i + k];
    r[k] = s;
  }
  return r[0] > 0 ? r.map((v) => v / r[0]) : r.map(() => NaN);
}

/**
 * Periodo dominante: primer máximo local de la autocorrelación tras su primer cruce
 * por cero. Devuelve { retardo, valor } o null si no hay cruce ni máximo.
 */
export function primerMaximo(r) {
  let k = 1;
  while (k < r.length && r[k] > 0) k++;       // primer cruce por cero
  for (k += 1; k < r.length - 1; k++) {
    if (r[k] >= r[k - 1] && r[k] > r[k + 1]) return { retardo: k, valor: r[k] };
  }
  return null;
}

/** La serie menos su recta de mínimos cuadrados. */
export function sinTendencia(serie) {
  const n = serie.length;
  const mx = (n - 1) / 2, my = media(serie);
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (i - mx) * (serie[i] - my); sxx += (i - mx) ** 2; }
  const pendiente = sxx > 0 ? sxy / sxx : 0;
  const resto = serie.map((v, i) => v - my - pendiente * (i - mx));
  // Una recta exacta deja solo restos de redondeo: serie constante, sin ciclo.
  const escala = Math.max(1, Math.abs(my)) * 1e-9;
  return resto.every((v) => Math.abs(v) < escala) ? resto.fill(0) : resto;
}

/** Amplitud relativa y ciclo de una serie con una muestra cada `paso` días. */
export function analizarSerie(serie, paso) {
  const mu = media(serie);
  const absoluta = desviacion(serie);
  const amplitud = mu > 0 ? absoluta / mu : NaN;
  // La autocorrelación, sobre la serie sin su tendencia: una deriva lenta tapa los ciclos.
  const r = autocorrelacion(sinTendencia(serie), Math.floor(serie.length / 2));
  const max = primerMaximo(r);
  const claro = max !== null && max.valor >= AUTOCORRELACION_CLARA;
  return { amplitud, absoluta, periodo: max ? max.retardo * paso : NaN, valor: max ? max.valor : NaN, claro };
}

/** Etiqueta y medidas de una semilla a partir de sus muestras. */
export function diagnostico(muestras, extinguida, paso) {
  const posteriores = muestras.filter((m) => !m.arranque && m.N > 0);
  const serie = posteriores.slice(Math.floor(posteriores.length * FRACCION_TRANSITORIO));
  if (extinguida) return { etiqueta: 'extinción', puntos: serie.length };
  if (serie.length < MIN_PUNTOS_SERIE) {
    return { etiqueta: muestras.some((m) => !m.arranque) ? 'serie demasiado corta' : 'arranque sin acabar', puntos: serie.length };
  }
  const a = analizarSerie(serie.map((m) => m.mediaA), paso);
  const n = analizarSerie(serie.map((m) => m.N), paso);
  const cicloA = a.claro && a.absoluta >= AMPLITUD_EQUILIBRIO_A;
  const cicloN = n.claro && n.amplitud >= AMPLITUD_EQUILIBRIO_N;
  let etiqueta;
  if (cicloA || cicloN) etiqueta = `ciclos (periodo ${f(cicloA ? a.periodo : n.periodo)} días)`;
  else if (a.absoluta < AMPLITUD_EQUILIBRIO_A && n.amplitud < AMPLITUD_EQUILIBRIO_N) etiqueta = 'equilibrio';
  else etiqueta = 'oscilación irregular';
  return { etiqueta, puntos: serie.length, a, n };
}

const claseDe = (etiqueta) => (etiqueta.startsWith('ciclos') ? 'ciclos' : etiqueta);

// ---------------------------------------------------------------------------
// Programa principal
// ---------------------------------------------------------------------------

export async function programa(argumentos) {
  const { parametros, opciones, barreras } = leerArgumentos(argumentos, {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 30,
    muestra: 5,
    media: 5,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
    salida: null,
  });
  const { anios, muestra, media: aniosMedia, hilos, salida } = opciones;
  const semillas = [...opciones.semillas].sort((a, b) => a - b); // el informe va siempre ordenado por semilla
  const p = crearMundo(parametros, 1).p;
  if (p.capacidades === 'no') {
    console.error('Este experimento necesita capacidades = absolutas o proporcionales.');
    process.exit(1);
  }
  const parentesco = p.parentesco === 'si';
  const dosTipos = p.tiposAtaque === 'dos';
  const conNeutra = p.caracteristicaNeutra === 'si';
  const alAzar = p.combate === 'azar';
  const luzCambia = p.aniosCambioLuz > 0;
  const conFreno = p.capacidades === 'proporcionales' && p.costeReserva > 0;
  const ampliado = dosTipos || conNeutra || alAzar || luzCambia; // alguna de las opciones añadidas después

  const muestras = new Map(semillas.map((s) => [s, []]));
  const fines = new Map();
  const inicio = performance.now();
  console.error(`# capacidades=${p.capacidades} ganancia=${p.ganancia} parentesco=${p.parentesco}  ${semillas.length} semillas, ${anios} años, ${hilos} hilos`);
  console.error(['semilla', 'año', 'N', 'A', 'F', 'D', 'depredación'].map((t, k) => t.padStart(k < 3 ? 7 : 8)).join(' '));

  let siguiente = 0;
  await new Promise((resolver) => {
    let activos = 0;
    const lanzar = () => {
      if (siguiente >= semillas.length) { if (activos === 0) resolver(); return; }
      const semilla = semillas[siguiente++];
      activos++;
      const hilo = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios, muestra, barreras: barreras?.texto ?? null } });
      hilo.on('message', (m) => {
        if (m.tipo === 'muestra') muestras.get(m.semilla).push(m);
        else if (m.tipo === 'fin') fines.set(m.semilla, m);
        else {
          console.error([String(m.semilla).padStart(7), f(m.anio).padStart(7), String(m.N).padStart(7),
            f(m.A).padStart(8), f(m.F).padStart(8), f(m.D).padStart(8), String(m.depredacion).padStart(8)].join(' '));
        }
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
      hilo.once('exit', () => { activos--; lanzar(); });
    };
    for (let h = 0; h < hilos; h++) lanzar();
  });

  // --- Resultados por semilla ---
  const diasPorAnio = p.diasPorAnio;
  const porcentaje = (v, n = 3) => (Number.isFinite(v) ? `${f(100 * v, n)} %` : '—');
  const masMenos = (v, sd) => (Number.isFinite(v) ? `${f(v)} ± ${f(sd, 2)}` : '—');
  const resultados = semillas.map((s) => {
    const ms = muestras.get(s);
    const fin = fines.get(s);
    const ultima = ms.at(-1);
    // Ventana: muestras con gente de los últimos `media` años simulados.
    const desde = ultima.dia - aniosMedia * diasPorAnio;
    const v = ms.filter((m) => m.dia > desde && m.N > 0);
    const col = (g) => v.map(g);
    const dias = v.reduce((a, m) => a + m.diasIntervalo, 0);
    const orgDias = v.reduce((a, m) => a + m.nMedia * m.diasIntervalo, 0);
    const sumar = (c) => v.reduce((a, m) => a + m[c], 0);
    return {
      s, ms, fin, ultima, v,
      A: media(col((m) => m.mediaA)), sdA: desviacion(col((m) => m.mediaA)),
      F: media(col((m) => m.mediaF)), sdF: desviacion(col((m) => m.mediaF)),
      D: media(col((m) => m.mediaD)), sdD: desviacion(col((m) => m.mediaD)),
      tipos: TIPOS.map((_, k) => media(col((m) => m.tipos[k]))),
      depPorOrgAnio: orgDias > 0 ? (sumar('muertesDepredacion') / orgDias) * diasPorAnio : NaN,
      comestibles: media(col((m) => m.comestibles)),
      umbral: media(col((m) => m.umbral)),
      perdonados: sumar('encuentros') > 0 ? sumar('perdonados') / sumar('encuentros') : NaN,
      // Tamaño: reserva media en la ventana y en la ventana anterior, de la misma duración.
      energia: media(col((m) => m.energia)), sdEnergia: desviacion(col((m) => m.energia)),
      energiaAntes: media(ms.filter((m) => m.dia > desde - aniosMedia * diasPorAnio && m.dia <= desde && m.N > 0).map((m) => m.energia)),
      energiaMax: ms.reduce((a, m) => (m.N > 0 && m.energia > a ? m.energia : a), 0),
      capMediana: media(col((m) => m.capMediana)), vel: media(col((m) => m.vel)),
      // Opciones añadidas:
      A2: media(col((m) => m.mediaA2)), sdA2: desviacion(col((m) => m.mediaA2)),
      D2: media(col((m) => m.mediaD2)), sdD2: desviacion(col((m) => m.mediaD2)),
      Ne: media(col((m) => m.mediaNe)), sdNe: desviacion(col((m) => m.mediaNe)),
      pref: media(col((m) => m.mediaPref)), sdPref: desviacion(col((m) => m.mediaPref)),
      corrAtaques: media(col((m) => m.corrAtaques).filter(Number.isFinite)),
      clases: [0, 1, 2, 3].map((k) => media(col((m) => m.clases[k]))),
      peleas: sumar('encuentros') - sumar('perdonados'),
      peleas2: sumar('peleasTipo2'), muertes: sumar('muertesDepredacion'), muertes2: sumar('muertesTipo2'),
      dias,
      diag: diagnostico(ms, fin.extincion !== null, muestra),
    };
  });

  console.log(`# Experimento 6: ataque, fotosíntesis y defensa`);
  if (barreras) console.log(`# barreras: ${nombreDeBarreras(barreras)}`);
  console.log(`# capacidades=${p.capacidades} parentesco=${p.parentesco} ganancia=${p.ganancia} mortalidad=${p.mortalidad}`);
  const claves = DEFINICIONES.filter((d) => d.grupo === 'capacidades' && !['capacidades', 'parentesco', CLAVE_FRENO, ...CLAVES_AMPLIACION].includes(d.clave)).map((d) => d.clave);
  console.log(`# ${claves.map((c) => `${c}=${p[c]}`).join(' ')}`);
  if (conFreno) console.log(`# freno del tamaño: ${CLAVE_FRENO}=${p.costeReserva}`);
  if (ampliado) {
    console.log(`# ${CLAVES_AMPLIACION.map((c) => `${c}=${p[c]}`).join(' ')}`);
    console.log(`# luz: aniosCambioLuz=${p.aniosCambioLuz} inicioCambioLuz=${p.inicioCambioLuz} gananciaFinal=${p.gananciaFinal}`);
  }
  console.log(`# tablero ${p.columnas}x${p.filas}, ${p.ciclosPorDia} ciclos por día, ${diasPorAnio} días por año, inclinacion=${p.inclinacion}`);
  console.log(`# arranque: poblacionArranque=${p.poblacionArranque} diasEstablesArranque=${p.diasEstablesArranque}`);
  console.log(`# semillas ${semillas.join(',')}, ${anios} años, muestra cada ${muestra} días, medias sobre los últimos ${aniosMedia} años`);
  console.log(`# tipos: planta F≥${FOTOSINTESIS_PLANTA}; cazador A mayor; acorazado D mayor; mixto el resto`);

  const fila = (cols, anchos) => cols.map((t, k) => String(t).padStart(anchos[k])).join(' ');

  console.log('\n## Estado final');
  console.log('(arranque = día en que acabó la fase de arranque; repuestos = organismos añadidos por ella)');
  let anchos = [7, 16, 9, 22, 7, 9];
  console.log(fila(['semilla', 'arranque', 'repuestos', 'extinción', 'N', 'ocupación'], anchos));
  for (const r of resultados) {
    const arr = r.fin.diaFinArranque >= 0 ? `día ${r.fin.diaFinArranque}`
      : (p.poblacionArranque > 0 ? 'no acabó' : 'sin arranque');
    const ext = r.fin.extincion !== null ? `día ${r.fin.extincion} (año ${f(r.fin.extincion / diasPorAnio)})` : 'no';
    console.log(fila([r.s, arr, r.ms.reduce((a, m) => a + m.repuestos, 0), ext, r.ultima.N, porcentaje(r.ultima.ocupacion)], anchos));
  }

  console.log(`\n## Reparto y tipos (media ± desviación temporal de las medias de la población, últimos ${aniosMedia} años)`);
  anchos = [7, 14, 14, 14, 9, 9, 9, 9];
  console.log(fila(['semilla', 'A', 'F', 'D', ...TIPOS], anchos));
  for (const r of resultados) {
    console.log(fila([r.s, masMenos(r.A, r.sdA), masMenos(r.F, r.sdF), masMenos(r.D, r.sdD), ...r.tipos.map((t) => porcentaje(t, 3))], anchos));
  }

  if (conFreno) {
    console.log(`\n## Tamaño (reserva media de la población)`);
    console.log(`(años finales = los últimos ${aniosMedia}, con su desviación temporal; antes = los ${aniosMedia} anteriores; cambio = de «antes» a «finales»;`);
    console.log(' máxima = la mayor reserva media de todas las muestras; capacidad = media de las medianas; velocidad = media)');
    anchos = [7, 16, 10, 10, 10, 12, 12];
    console.log(fila(['semilla', 'años finales', 'antes', 'cambio', 'máxima', 'capacidad', 'velocidad'], anchos));
    for (const r of resultados) {
      console.log(fila([r.s, masMenos(r.energia, r.sdEnergia), f(r.energiaAntes), porcentaje(r.energia / r.energiaAntes - 1), f(r.energiaMax), f(r.capMediana), f(r.vel)], anchos));
    }
  }

  if (dosTipos || conNeutra) {
    console.log(`\n## Reparto con las cifras añadidas (media ± desviación temporal, últimos ${aniosMedia} años)`);
    console.log('(A1 y D1 son el ataque y la defensa de siempre; A2 y D2, el segundo tipo; «sin efecto», la característica que no hace nada;');
    console.log(' pref. = media del gen de preferencia por el ataque 1, si lo decide un gen)');
    const cols = ['semilla', 'A1', 'D1'];
    if (dosTipos) cols.push('A2', 'D2');
    if (conNeutra) cols.push('sin efecto');
    cols.push('F');
    if (dosTipos && p.eleccionAtaque === 'hereditaria') cols.push('pref.');
    anchos = cols.map((_, k) => (k === 0 ? 7 : 14));
    console.log(fila(cols, anchos));
    const filaDe = (etq, g) => {
      const v2 = [etq, g('A'), g('D')];
      if (dosTipos) v2.push(g('A2'), g('D2'));
      if (conNeutra) v2.push(g('Ne'));
      v2.push(g('F'));
      if (dosTipos && p.eleccionAtaque === 'hereditaria') v2.push(g('pref'));
      return v2;
    };
    for (const r of resultados) console.log(fila(filaDe(r.s, (k) => masMenos(r[k], r['sd' + k])), anchos));
    const conGente = resultados.filter((r) => r.fin.extincion === null && r.v.length > 0);
    console.log(fila(filaDe('media', (k) => masMenos(media(conGente.map((r) => r[k])), desviacion(conGente.map((r) => r[k])))), anchos));
    console.log('(última fila: media de las semillas con población al final ± desviación entre semillas)');
  }

  if (conNeutra) {
    console.log('\n## Ataque frente a la característica sin efecto');
    console.log('(diferencia entre la media del ataque y la de la característica sin efecto, por semilla; las dos mutan igual, así que');
    console.log(' una diferencia que no se distinga de 0 dice que el ataque se mantiene solo por mutación. La última fila es la media de');
    console.log(' las diferencias ± su error típico entre semillas: desviación / raíz del número de semillas)');
    const cols = ['semilla', 'A1 − sin efecto'];
    if (dosTipos) cols.push('A2 − sin efecto');
    anchos = [7, 17, 17];
    console.log(fila(cols, anchos));
    const conGente = resultados.filter((r) => r.fin.extincion === null && r.v.length > 0);
    for (const r of conGente) console.log(fila([r.s, f(r.A - r.Ne), ...(dosTipos ? [f(r.A2 - r.Ne)] : [])], anchos));
    const resumenDif = (k) => {
      const d = conGente.map((r) => r[k] - r.Ne);
      return `${f(media(d))} ± ${f(errorTipicoDe(d), 2)}`;
    };
    console.log(fila(['media', resumenDif('A'), ...(dosTipos ? [resumenDif('A2')] : [])], anchos));
  }

  if (dosTipos) {
    console.log('\n## Los dos tipos de ataque');
    console.log('(uso y muertes = parte de las peleas y de los comidos que fueron con el ataque 2; éxito = comidos / peleas de cada tipo;');
    console.log(' corr. = correlación entre el ataque 1 y el ataque 2 de cada organismo (negativa: especialistas; positiva: generalistas);');
    console.log(' depredadores = organismos cuyo ataque de ese tipo supera la mediana de la defensa de ese tipo en la población)');
    anchos = [7, 10, 12, 10, 10, 8, 10, 10, 10, 10];
    console.log(fila(['semilla', 'uso del 2', 'muertes del 2', 'éxito 1', 'éxito 2', 'corr.', 'solo 1', 'solo 2', 'los dos', 'ninguno'], anchos));
    for (const r of resultados) {
      const peleas1 = r.peleas - r.peleas2;
      console.log(fila([r.s, porcentaje(r.peleas > 0 ? r.peleas2 / r.peleas : NaN), porcentaje(r.muertes > 0 ? r.muertes2 / r.muertes : NaN),
        porcentaje(peleas1 > 0 ? (r.muertes - r.muertes2) / peleas1 : NaN), porcentaje(r.peleas2 > 0 ? r.muertes2 / r.peleas2 : NaN),
        f(r.corrAtaques, 2), ...r.clases.map((c) => porcentaje(c))], anchos));
    }
  } else if (alAzar) {
    console.log('\n## Peleas');
    console.log('(éxito = comidos / ataques que llegaron a resolverse, en los años del resumen)');
    anchos = [7, 12, 12, 10];
    console.log(fila(['semilla', 'peleas', 'comidos', 'éxito'], anchos));
    for (const r of resultados) console.log(fila([r.s, r.peleas, r.muertes, porcentaje(r.peleas > 0 ? r.muertes / r.peleas : NaN)], anchos));
  }

  if (luzCambia) {
    console.log('\n## Evolución con la luz (media de las semillas con población en cada tramo)');
    console.log('(luz = energía por ciclo de luz; vivas = semillas con población en ese tramo; muertes = comidos por organismo y año)');
    const cols = ['años', 'luz', 'vivas', 'N', 'A1', ...(dosTipos ? ['A2'] : []), ...(conNeutra ? ['sin ef.'] : []), 'F', 'D1', ...(dosTipos ? ['D2'] : []), 'muertes'];
    anchos = cols.map((_, k) => (k === 0 ? 13 : 8));
    console.log(fila(cols, anchos));
    const ancho = (anios * diasPorAnio) / TRAMOS_EVOLUCION;
    // La población, redondeada a la unidad: con tres cifras significativas un tablero lleno de 2 048 salía 2050.
    const entero = (v) => (Number.isFinite(v) ? String(Math.round(v)) : '—');
    for (let k = 0; k < TRAMOS_EVOLUCION; k++) {
      const desde = k * ancho, hasta = (k + 1) * ancho;
      const porSemilla = resultados.map((r) => r.ms.filter((m) => m.dia > desde && m.dia <= hasta && m.N > 0)).filter((v) => v.length > 0);
      const med = (g) => media(porSemilla.map((v) => media(v.map(g))));
      const dep = media(porSemilla.map((v) => {
        const orgDias = v.reduce((a, m) => a + m.nMedia * m.diasIntervalo, 0);
        return orgDias > 0 ? (v.reduce((a, m) => a + m.muertesDepredacion, 0) / orgDias) * diasPorAnio : NaN;
      }));
      const todas = resultados.flatMap((r) => r.ms.filter((m) => m.dia > desde && m.dia <= hasta));
      console.log(fila([`${f(desde / diasPorAnio)}–${f(hasta / diasPorAnio)}`, f(media(todas.map((m) => m.luz))), porSemilla.length, entero(med((m) => m.N)),
        f(med((m) => m.mediaA)), ...(dosTipos ? [f(med((m) => m.mediaA2))] : []), ...(conNeutra ? [f(med((m) => m.mediaNe))] : []),
        f(med((m) => m.mediaF)), f(med((m) => m.mediaD)), ...(dosTipos ? [f(med((m) => m.mediaD2))] : []), f(dep)], anchos));
    }
  }

  console.log('\n## Depredación y paz');
  console.log('(muertes por organismo y año; pareja comestible = vecinos en que uno puede comerse al otro, sin contar el parentesco;');
  console.log(' perdonados = encuentros en que no se atacó por parentesco)');
  anchos = [7, 14, 18, 14, 11];
  console.log(fila(['semilla', 'muertes/org/año', 'parejas comestibles', 'umbral parent.', 'perdonados'], anchos));
  for (const r of resultados) {
    console.log(fila([r.s, f(r.depPorOrgAnio), porcentaje(r.comestibles), parentesco ? f(r.umbral) : '—', parentesco ? porcentaje(r.perdonados) : '—'], anchos));
  }

  console.log(`\n## Diagnóstico de ciclos (A media y N, desde el fin del arranque, sin el primer ${100 * FRACCION_TRANSITORIO} %)`);
  console.log('(ampl. A = desviación típica de la A media, en unidades; ampl. N = desviación típica / media; periodo y valor = primer máximo de la autocorrelación tras el primer cruce por cero;');
  console.log(` «sin ciclo claro» si ese máximo es < ${AUTOCORRELACION_CLARA} o no existe)`);
  anchos = [7, 8, 10, 22, 10, 22, 0];
  console.log(fila(['semilla', 'puntos', 'ampl. A', 'periodo A (valor)', 'ampl. N', 'periodo N (valor)', 'etiqueta'], anchos));
  const periodo = (x) => (x.claro ? `${f(x.periodo)} días (${f(x.valor, 2)})` : 'sin ciclo claro');
  for (const r of resultados) {
    const g = r.diag;
    console.log(fila([r.s, g.puntos, g.a ? f(g.a.absoluta) : '—', g.a ? periodo(g.a) : '—',
      g.n ? f(g.n.amplitud) : '—', g.n ? periodo(g.n) : '—', g.etiqueta], anchos));
  }

  console.log('\n## Resumen de todas las semillas');
  const cuenta = new Map();
  for (const r of resultados) cuenta.set(claseDe(r.diag.etiqueta), (cuenta.get(claseDe(r.diag.etiqueta)) ?? 0) + 1);
  console.log([...cuenta].sort().map(([e, c]) => `${e}: ${c}`).join(', '));
  const vivos = resultados.filter((r) => r.fin.extincion === null && r.v.length > 0);
  console.log(`Media entre las ${vivos.length} semillas con población al final: A ${f(media(vivos.map((r) => r.A)))}, F ${f(media(vivos.map((r) => r.F)))}, D ${f(media(vivos.map((r) => r.D)))}` +
    (parentesco ? `, umbral de parentesco ${f(media(vivos.map((r) => r.umbral)))}` : ''));

  if (parentesco) {
    const total = new Array(TRAMOS_UMBRAL.length).fill(0);
    for (const r of resultados) r.fin.histograma.forEach((c, k) => { total[k] += c; });
    const suma = total.reduce((a, b) => a + b, 0);
    console.log('\n## Umbral de parentesco al final (organismos de todas las semillas)');
    console.log('(sin selección sería uniforme entre 0 y 33; el grado de parentesco es el número de bits distintos: hijo 1, hermano 2, primo hasta 4)');
    anchos = [12, 10, 9];
    console.log(fila(['tramo', 'organismos', '%'], anchos) + '  significado');
    TRAMOS_UMBRAL.forEach(([desde, hasta, texto], k) => {
      const nombre = `[${String(desde).replace('.', ',')};${String(hasta).replace('.', ',')}${k === TRAMOS_UMBRAL.length - 1 ? ']' : ')'}`;
      console.log(fila([nombre, total[k], suma > 0 ? porcentaje(total[k] / suma) : '—'], anchos) + `  ${texto}`);
    });
  }
  console.error(`Total: ${((performance.now() - inicio) / 1000).toFixed(0)} s`);

  if (salida) {
    // CSV para hoja de cálculo en español: «;» y coma decimal. Una fila por semilla y muestra.
    const cabecera = ['semilla', 'dia', 'anio', 'N', 'ocupacion', 'A_media', 'F_media', 'D_media', 'A_sd', 'F_sd', 'D_sd',
      ...TIPOS.map((t) => `frac_${t}`), 'velocidad_media', 'capacidad_mediana', 'energia_media', 'umbral_parentesco_medio',
      'parejas_comestibles', 'nacimientos', 'muertes_inanicion', 'muertes_azar', 'muertes_depredacion',
      'encuentros', 'perdonados', 'repuestos', 'arranque_activo'];
    // Con las opciones añadidas, columnas de más al final.
    if (ampliado) cabecera.push('A2_media', 'D2_media', 'sin_efecto_media', 'preferencia_ataque1_media', 'corr_ataques', 'peleas_tipo2', 'muertes_tipo2', 'luz');
    const filas = [cabecera.join(';')];
    for (const s of semillas) {
      for (const m of muestras.get(s)) {
        filas.push([m.semilla, m.dia, num(m.anio), m.N, num(m.ocupacion), num(m.mediaA), num(m.mediaF), num(m.mediaD),
          num(m.sdA), num(m.sdF), num(m.sdD), ...m.tipos.map(num), num(m.vel), num(m.capMediana), num(m.energia), num(m.umbral),
          num(m.comestibles), m.nacimientos, m.muertesInanicion, m.muertesAzar, m.muertesDepredacion,
          m.encuentros, m.perdonados, m.repuestos, m.arranque ? 1 : 0,
          ...(ampliado ? [num(m.mediaA2), num(m.mediaD2), num(m.mediaNe), num(m.mediaPref), num(m.corrAtaques), m.peleasTipo2, m.muertesTipo2, num(m.luz)] : [])].join(';'));
      }
    }
    writeFileSync(salida, filas.join('\n') + '\n');
    console.error(`Escrito ${salida}`);
  }
}

if (!isMainThread) simular(workerData);
else if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
