// Ataque, fotosíntesis y defensa que suman 100 (experimento 6). Ejecuta varias
// semillas en paralelo, toma muestras del ecosistema cada pocos días y saca un
// informe: ¿equilibrio, ciclos o extinción?, qué reparto de A, F y D se impone,
// quién puede comerse a quién y, con parentesco, a qué umbral se llega.
//
//   node herramientas/capacidades.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 30] [--muestra 5] [--media 5] [--hilos N] [--salida archivo.csv] [clave=valor ...]
//
//   --muestra  cada cuántos días simulados se toma una muestra (la dinámica puede ser rápida)
//   --media    años finales sobre los que se promedia el resumen
//
// Ejemplo: node herramientas/capacidades.mjs --parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json
//
// Por la salida de errores va el seguimiento (una línea por semilla y año); por
// la estándar, el informe final. Misma semilla y mismos parámetros dan el mismo
// informe: todo se ordena por semilla y nada depende del reloj.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { DEFINICIONES } from '../js/motor/parametros.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';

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
function tipoDe(a, fo, d) {
  if (fo >= FOTOSINTESIS_PLANTA) return 0;
  if (a >= d && a >= fo) return 1;
  if (d > a && d >= fo) return 2;
  return 3;
}

/** Fracción de parejas de casillas vecinas (8 vecinas) ocupadas en que uno puede comerse al otro. */
function fraccionComestibles(mundo) {
  const { n, m, rejilla, ataque, defensa, energia } = mundo;
  const prop = mundo.p.capacidades === 'proporcionales';
  const puede = (i, j) => (prop ? ataque[i] * energia[i] > defensa[j] * energia[j] : ataque[i] > defensa[j]);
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

const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
const desviacion = (v) => {
  if (!v.length) return NaN;
  const mu = media(v);
  return Math.sqrt(v.reduce((a, b) => a + (b - mu) ** 2, 0) / v.length);
};
const mediana = (v) => {
  if (!v.length) return NaN;
  const o = Float64Array.from(v).sort();
  const k = o.length >> 1;
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
};

const CONTADORES = ['nacimientos', 'muertesInanicion', 'muertesAzar', 'muertesDepredacion', 'encuentros', 'perdonados', 'repuestos'];

/** Todas las medidas del estado actual. `dif` son los contadores acumulados desde la muestra anterior. */
function medir(mundo, semilla, dia, dif, diasIntervalo, nAnterior) {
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
function simular({ parametros, semilla, anios, muestra }) {
  const mundo = crearMundo(parametros, semilla);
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
function autocorrelacion(serie, maxRetardo) {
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
function primerMaximo(r) {
  let k = 1;
  while (k < r.length && r[k] > 0) k++;       // primer cruce por cero
  for (k += 1; k < r.length - 1; k++) {
    if (r[k] >= r[k - 1] && r[k] > r[k + 1]) return { retardo: k, valor: r[k] };
  }
  return null;
}

/** Amplitud relativa y ciclo de una serie con una muestra cada `paso` días. */
function analizarSerie(serie, paso) {
  const mu = media(serie);
  const absoluta = desviacion(serie);
  const amplitud = mu > 0 ? absoluta / mu : NaN;
  const r = autocorrelacion(serie, Math.floor(serie.length / 2));
  const max = primerMaximo(r);
  const claro = max !== null && max.valor >= AUTOCORRELACION_CLARA;
  return { amplitud, absoluta, periodo: max ? max.retardo * paso : NaN, valor: max ? max.valor : NaN, claro };
}

/** Etiqueta y medidas de una semilla a partir de sus muestras. */
function diagnostico(muestras, extinguida, paso) {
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

if (!isMainThread) {
  simular(workerData);
} else {
  const { parametros, opciones } = leerArgumentos(process.argv.slice(2), {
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
      const hilo = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios, muestra } });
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
      dias,
      diag: diagnostico(ms, fin.extincion !== null, muestra),
    };
  });

  console.log(`# Experimento 6: ataque, fotosíntesis y defensa`);
  console.log(`# capacidades=${p.capacidades} parentesco=${p.parentesco} ganancia=${p.ganancia} mortalidad=${p.mortalidad}`);
  const claves = DEFINICIONES.filter((d) => d.grupo === 'capacidades' && !['capacidades', 'parentesco'].includes(d.clave)).map((d) => d.clave);
  console.log(`# ${claves.map((c) => `${c}=${p[c]}`).join(' ')}`);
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
    const filas = [cabecera.join(';')];
    for (const s of semillas) {
      for (const m of muestras.get(s)) {
        filas.push([m.semilla, m.dia, num(m.anio), m.N, num(m.ocupacion), num(m.mediaA), num(m.mediaF), num(m.mediaD),
          num(m.sdA), num(m.sdF), num(m.sdD), ...m.tipos.map(num), num(m.vel), num(m.capMediana), num(m.energia), num(m.umbral),
          num(m.comestibles), m.nacimientos, m.muertesInanicion, m.muertesAzar, m.muertesDepredacion,
          m.encuentros, m.perdonados, m.repuestos, m.arranque ? 1 : 0].join(';'));
      }
    }
    writeFileSync(salida, filas.join('\n') + '\n');
    console.error(`Escrito ${salida}`);
  }
}
