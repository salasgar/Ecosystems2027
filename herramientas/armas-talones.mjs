// Armas y talones de Aquiles (experimento 16). Ejecuta varias semillas en
// paralelo, toma muestras del ecosistema cada pocos días y saca un informe con
// las medidas y los criterios de la ficha: ¿hay quien vive de cazar?, ¿conviven
// especialistas y generalistas?, ¿hay persecución entre armas y talones?
//
//   node herramientas/armas-talones.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 40] [--muestra 10] [--media 10] [--persecucion 30] [--hilos N]
//        [--salida archivo.csv] [--mapas archivo.txt] [clave=valor ...]
//
//   --muestra      cada cuántos días simulados se toma una muestra
//   --media        años finales sobre los que se promedia el resumen
//   --persecucion  años finales en que se cuentan los cambios del arma más eficaz
//   --salida       CSV con una fila por semilla y año
//   --mapas        el talón dominante de cada casilla al final de cada año, por semilla
//
// Ejemplo: node herramientas/armas-talones.mjs --parametros experimentos/16-especialistas-y-generalistas/parametros.json
//
// Por la salida de errores va el seguimiento (una línea por semilla y año); por
// la estándar, el informe final. Misma semilla y mismos parámetros dan el mismo
// informe: todo se ordena por semilla y nada depende del reloj.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar, activarSeguimiento } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';

// ---------------------------------------------------------------------------
// Definiciones de la ficha (solo para leer los resultados; no afectan a la simulación)
// ---------------------------------------------------------------------------

const ARMAMENTO_CAZADOR = 50;      // cazador: W ≥ 50
const FOTOSINTESIS_PLANTA = 50;    // planta: F > 50
const PARTE_ESPECIALISTA = 0.8;    // especialista: alguna arma con sᵢ ≥ 0,8
const PARTE_GENERALISTA = 0.8;     // generalista: número efectivo de armas ≥ 0,8 · n
// Añadido al escribir la herramienta (no está en los criterios de la ficha): las mismas medidas
// para los «armados», con un umbral más bajo, por si casi nadie llega a cazador.
const ARMAMENTO_ARMADO = 10;       // armado: W ≥ 10

// Criterios de la ficha.
const CRITERIO_INGRESO_PRESAS = 0.10;   // viven de cazar: ≥ 10 % del ingreso viene de las presas, en todas las semillas
const CRITERIO_GRUPO = 0.10;            // conviven: cada grupo es ≥ 10 % de los cazadores…
const CRITERIO_SEMILLAS = 5 / 6;        // …en al menos 5 de cada 6 semillas
const CRITERIO_CAMBIOS = 2;             // persecución: el arma más eficaz cambia ≥ 2 veces
const CRITERIO_PRESAS_CAZADORAS = 0.05; // niveles tróficos: ≥ 5 % de las presas eran cazadores

const TRAMOS_F = 10;   // tramos del histograma de la fotosíntesis (de 0 a 100)
const TRAMOS_NEF = 8;  // tramos del histograma del número efectivo de armas (de 1 a n)
const CLASES = ['especialistas', 'intermedios', 'generalistas'];
const GRUPOS = ['cazadores', 'armados'];
const CONTADORES = ['nacimientos', 'muertesInanicion', 'muertesAzar', 'muertesDepredacion', 'encuentros', 'repuestos',
  'ingreso', 'ingresoPresas', 'gastoFijo', 'gastoDefensa'];

// ---------------------------------------------------------------------------
// Medidas de una muestra (hilo de trabajo)
// ---------------------------------------------------------------------------

/**
 * Clase de un reparto de `n` cifras que empieza en `cifras[base]` y suma `total`:
 * 0 especialista, 1 intermedio, 2 generalista. Deja en `NEF[0]` su número efectivo.
 */
const NEF = new Float64Array(1);
function claseDe(cifras, base, n, total) {
  let q = 0;
  let mayor = 0;
  for (let a = 0; a < n; a++) {
    const s = cifras[base + a] / total;
    q += s * s;
    if (s > mayor) mayor = s;
  }
  const nef = 1 / q;
  NEF[0] = nef;
  if (mayor >= PARTE_ESPECIALISTA) return 0;
  return nef >= PARTE_GENERALISTA * n ? 2 : 1;
}

/** Acumuladores de un grupo (cazadores o armados) en una muestra. */
function grupoVacio() {
  return {
    cuantos: 0,
    clases: [0, 0, 0], clasesT: [0, 0, 0], // de verdad y en su reparto testigo
    nef: 0, nefT: 0,
    hist: new Array(TRAMOS_NEF).fill(0), histT: new Array(TRAMOS_NEF).fill(0),
    // Sumas para la correlación entre sᵢ y vᵢ (una pareja por organismo y arma).
    cn: 0, cx: 0, cy: 0, cxy: 0, cxx: 0, cyy: 0,
  };
}

function apuntar(g, A, i, n) {
  const b = i * n;
  const W = A.total[i];
  g.cuantos++;
  const clase = claseDe(A.w, b, n, W);
  g.clases[clase]++;
  g.nef += NEF[0];
  const tramo = n > 1 ? Math.min(TRAMOS_NEF - 1, Math.floor(((NEF[0] - 1) / (n - 1)) * TRAMOS_NEF)) : 0;
  g.hist[tramo]++;
  if (A.testigoW !== null) {
    g.clasesT[claseDe(A.testigoW, b, n, 100)]++;
    g.nefT += NEF[0];
    g.histT[n > 1 ? Math.min(TRAMOS_NEF - 1, Math.floor(((NEF[0] - 1) / (n - 1)) * TRAMOS_NEF)) : 0]++;
  }
  for (let a = 0; a < n; a++) {
    const x = A.w[b + a] / W;
    const y = A.v[b + a] / 100;
    g.cn++; g.cx += x; g.cy += y; g.cxy += x * y; g.cxx += x * x; g.cyy += y * y;
  }
}

/** Talón dominante de cada organismo y cuánto se agrupan en el tablero los que lo comparten. */
function mosaico(mundo, talon) {
  const { n: columnas, m: filas, rejilla } = mundo;
  const vecinas = [[0, 1], [1, -1], [1, 0], [1, 1]]; // cada pareja de vecinos, una sola vez
  let parejas = 0;
  let iguales = 0;
  for (let fi = 0; fi < filas; fi++) {
    for (let c = 0; c < columnas; c++) {
      const i = rejilla[fi * columnas + c];
      if (i < 0) continue;
      for (const [df, dc] of vecinas) {
        const f2 = fi + df;
        if (f2 >= filas) continue;
        const j = rejilla[f2 * columnas + ((c + dc + columnas) % columnas)];
        if (j < 0 || j === i) continue;
        parejas++;
        if (talon[i] === talon[j]) iguales++;
      }
    }
  }
  return { parejas, iguales };
}

function medir(mundo, semilla, dia, dif, comidas) {
  const A = mundo.armas;
  const n = A.n;
  const N = mundo.N;
  const conTestigos = A.testigoW !== null;
  let sumaF = 0, sumaW = 0, plantas = 0, sumaGasto = 0, sumaV = 0;
  let nefTalones = 0, nefTalonesT = 0;
  const e = new Array(n).fill(0);
  const v = new Array(n).fill(0);
  const histF = new Array(TRAMOS_F).fill(0);
  const dominante = new Array(n).fill(0);
  const talon = new Int8Array(N);
  const talonT = new Int8Array(N); // lo mismo en el reparto testigo de las vulnerabilidades
  const grupos = [grupoVacio(), grupoVacio()];
  for (let i = 0; i < N; i++) {
    const b = i * n;
    const F = mundo.fotosintesis[i];
    const W = A.total[i];
    sumaF += F;
    sumaW += W;
    sumaGasto += A.gasto[i];
    if (F > FOTOSINTESIS_PLANTA) plantas++;
    histF[Math.min(TRAMOS_F - 1, Math.floor((F / 100) * TRAMOS_F))]++;
    let mayor = -1, cual = 0, expuesta = 0;
    for (let a = 0; a < n; a++) {
      e[a] += A.eficacia[b + a];
      v[a] += A.v[b + a];
      expuesta += A.expuesta[b + a];
      if (A.v[b + a] > mayor) { mayor = A.v[b + a]; cual = a; }
    }
    sumaV += expuesta;
    talon[i] = cual;
    dominante[cual]++;
    claseDe(A.v, b, n, 100);
    nefTalones += NEF[0];
    if (conTestigos) {
      claseDe(A.testigoV, b, n, 100);
      nefTalonesT += NEF[0];
      let mayorT = -1;
      for (let a = 0; a < n; a++) if (A.testigoV[b + a] > mayorT) { mayorT = A.testigoV[b + a]; talonT[i] = a; }
    }
    if (W >= ARMAMENTO_CAZADOR) apuntar(grupos[0], A, i, n);
    if (W >= ARMAMENTO_ARMADO) apuntar(grupos[1], A, i, n);
  }
  const d = N > 0 ? N : 1;
  return {
    semilla, dia, N,
    F: sumaF / d, W: sumaW / d, plantas, gasto: sumaGasto / d, V: sumaV / d,
    nefTalones: nefTalones / d, nefTalonesT: nefTalonesT / d,
    e: e.map((x) => x / d), v: v.map((x) => x / d),
    histF, dominante, grupos,
    mosaico: mosaico(mundo, talon),
    mosaicoT: conTestigos ? mosaico(mundo, talonT) : { parejas: 0, iguales: 0 },
    dif, comidas,
  };
}

/** Recuento de presas comidas en un intervalo: por clase y grupo del atacante, y cuántas eran cazadores o armados. */
function comidasVacias() {
  return { total: 0, porClase: [[0, 0, 0], [0, 0, 0]], presaCazadora: 0, presaArmada: 0 };
}

function simular({ parametros, semilla, anios, muestra, conMapas }) {
  const mundo = crearMundo(parametros, semilla);
  const A = mundo.armas;
  const n = A.n;
  let comidas = comidasVacias();
  // No altera la simulación: solo avisa de cada muerte. Las presas comidas traen `comido`.
  activarSeguimiento(mundo, (j, t, porInanicion, _sinUso, comido) => {
    if (!comido) return;
    comidas.total++;
    if (A.total[j] >= ARMAMENTO_CAZADOR) comidas.presaCazadora++;
    if (A.total[j] >= ARMAMENTO_ARMADO) comidas.presaArmada++;
    const i = A.atacante;
    const W = A.total[i];
    if (W < ARMAMENTO_ARMADO) return;
    const clase = claseDe(A.w, i * n, n, W);
    if (W >= ARMAMENTO_CAZADOR) comidas.porClase[0][clase]++;
    comidas.porClase[1][clase]++;
  });
  sembrar(mundo);
  const diasAnio = mundo.p.diasPorAnio;
  const D = mundo.p.ciclosPorDia;
  const totalDias = anios * diasAnio;
  const previo = Object.fromEntries(CONTADORES.map((c) => [c, mundo.cont[c]]));
  let nPrevio = mundo.N;
  let diaPrevio = 0;
  let extincion = null;
  const tomar = (dia) => {
    const dif = {};
    for (const c of CONTADORES) { dif[c] = mundo.cont[c] - previo[c]; previo[c] = mundo.cont[c]; }
    dif.dias = dia - diaPrevio;
    dif.nMedia = (nPrevio + mundo.N) / 2;
    nPrevio = mundo.N; diaPrevio = dia;
    const m = medir(mundo, semilla, dia, dif, comidas);
    comidas = comidasVacias();
    parentPort.postMessage({ tipo: 'muestra', ...m });
    return m;
  };
  let ultima = null;
  for (let dia = 1; dia <= totalDias; dia++) {
    avanzar(mundo, D);
    // Con el arranque activo, quedarse sin nadie no es una extinción: se repone al día siguiente.
    if (mundo.N === 0 && !mundo.arranque.activo) extincion = dia;
    const finDeAnio = dia % diasAnio === 0 || dia === totalDias || extincion !== null;
    if (dia % muestra === 0 || finDeAnio) ultima = tomar(dia);
    if (finDeAnio) {
      let mapa = null;
      if (conMapas) {
        // Talón dominante de cada casilla: un dígito por casilla, punto si está vacía.
        const filas = [];
        for (let fi = 0; fi < mundo.m; fi++) {
          let linea = '';
          for (let c = 0; c < mundo.n; c++) {
            const i = mundo.rejilla[fi * mundo.n + c];
            if (i < 0) { linea += '.'; continue; }
            let mayor = -1, cual = 0;
            for (let a = 0; a < n; a++) if (A.v[i * n + a] > mayor) { mayor = A.v[i * n + a]; cual = a; }
            linea += String(cual + 1);
          }
          filas.push(linea);
        }
        mapa = filas;
      }
      parentPort.postMessage({ tipo: 'anio', semilla, anio: dia / diasAnio, N: mundo.N, F: ultima.F, W: ultima.W,
        cazadores: ultima.grupos[0].cuantos, comidos: ultima.dif.muertesDepredacion, mapa });
    }
    if (extincion !== null) break;
  }
  parentPort.postMessage({ tipo: 'fin', semilla, extincion, diaFinArranque: mundo.arranque.diaFin,
    arranqueActivo: mundo.arranque.activo, repuestos: mundo.cont.repuestos });
}

// ---------------------------------------------------------------------------
// Hilo principal: reparto de semillas e informe
// ---------------------------------------------------------------------------

const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
const desviacion = (v) => {
  if (!v.length) return NaN;
  const mu = media(v);
  return Math.sqrt(v.reduce((a, b) => a + (b - mu) ** 2, 0) / v.length);
};
/** Error típico de la media de varias semillas. */
const errorTipico = (v) => (v.length > 1 ? (desviacion(v) * Math.sqrt(v.length / (v.length - 1))) / Math.sqrt(v.length) : NaN);
const sumaListas = (listas) => listas.reduce((a, l) => a.map((x, k) => x + l[k]));
const indiceMayor = (v) => v.reduce((mejor, x, k) => (x > v[mejor] ? k : mejor), 0);

/** Suma los acumuladores de un grupo a lo largo de varias muestras. */
function juntarGrupo(lista) {
  const g = grupoVacio();
  for (const x of lista) {
    g.cuantos += x.cuantos; g.nef += x.nef; g.nefT += x.nefT;
    for (let k = 0; k < 3; k++) { g.clases[k] += x.clases[k]; g.clasesT[k] += x.clasesT[k]; }
    for (let k = 0; k < TRAMOS_NEF; k++) { g.hist[k] += x.hist[k]; g.histT[k] += x.histT[k]; }
    g.cn += x.cn; g.cx += x.cx; g.cy += x.cy; g.cxy += x.cxy; g.cxx += x.cxx; g.cyy += x.cyy;
  }
  return g;
}

function correlacionDe(g) {
  if (g.cn < 2) return NaN;
  const sxy = g.cxy - (g.cx * g.cy) / g.cn;
  const sxx = g.cxx - (g.cx * g.cx) / g.cn;
  const syy = g.cyy - (g.cy * g.cy) / g.cn;
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN;
}

if (!isMainThread) {
  simular(workerData);
} else {
  const { parametros, opciones } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 40,
    muestra: 10,
    media: 10,
    persecucion: 30,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
    salida: null,
    mapas: null,
  });
  const { anios, muestra, media: aniosMedia, persecucion, hilos, salida, mapas } = opciones;
  const semillas = [...opciones.semillas].sort((a, b) => a - b); // el informe va siempre ordenado por semilla
  const p = crearMundo(parametros, 1).p;
  if (!(p.armas > 0)) {
    console.error('Este experimento necesita armas > 0.');
    process.exit(1);
  }
  const n = p.armas;
  const conTestigos = p.testigosArmas === 'si';
  const dePago = p.defensaDePago === 'si';

  const muestras = new Map(semillas.map((s) => [s, []]));
  const mapasDe = new Map(semillas.map((s) => [s, []]));
  const fines = new Map();
  console.error(`# armas=${n} γ=${p.exponenteArmas} γF=${p.exponenteFotosintesis} ganancia=${p.ganancia}  ${semillas.length} semillas, ${anios} años, ${hilos} hilos`);
  console.error(['semilla', 'año', 'N', 'F', 'W', 'cazadores', 'comidos'].map((t) => t.padStart(9)).join(' '));

  let siguiente = 0;
  await new Promise((resolver) => {
    let activos = 0;
    const lanzar = () => {
      if (siguiente >= semillas.length) { if (activos === 0) resolver(); return; }
      const semilla = semillas[siguiente++];
      activos++;
      const hilo = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios, muestra, conMapas: mapas !== null } });
      hilo.on('message', (m) => {
        if (m.tipo === 'muestra') muestras.get(m.semilla).push(m);
        else if (m.tipo === 'fin') fines.set(m.semilla, m);
        else {
          if (m.mapa) mapasDe.get(m.semilla).push({ anio: m.anio, filas: m.mapa });
          console.error([String(m.semilla), f(m.anio), String(m.N), f(m.F), f(m.W), String(m.cazadores), String(m.comidos)]
            .map((t) => t.padStart(9)).join(' '));
        }
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
      hilo.once('exit', () => { activos--; lanzar(); });
    };
    for (let h = 0; h < hilos; h++) lanzar();
  });

  // --- Resultados por semilla ---
  const diasAnio = p.diasPorAnio;
  const pc = (v, c = 3) => (Number.isFinite(v) ? `${f(100 * v, c)} %` : '—');
  const fila = (celdas, ancho = 13) => celdas.map((t, k) => String(t).padStart(k === 0 ? 7 : ancho)).join(' ');
  const resultados = semillas.map((s) => {
    const ms = muestras.get(s);
    const ultima = ms.at(-1);
    const ventana = ms.filter((m) => m.dia > ultima.dia - aniosMedia * diasAnio && m.N > 0);
    const sumar = (c) => ventana.reduce((a, m) => a + m.dif[c], 0);
    const orgDias = ventana.reduce((a, m) => a + m.dif.nMedia * m.dif.dias, 0);
    const organismos = ventana.reduce((a, m) => a + m.N, 0);
    const grupos = GRUPOS.map((_, k) => juntarGrupo(ventana.map((m) => m.grupos[k])));
    const comidas = comidasVacias();
    for (const m of ventana) {
      comidas.total += m.comidas.total;
      comidas.presaCazadora += m.comidas.presaCazadora;
      comidas.presaArmada += m.comidas.presaArmada;
      for (let g = 0; g < 2; g++) for (let k = 0; k < 3; k++) comidas.porClase[g][k] += m.comidas.porClase[g][k];
    }
    // Series anuales: media de las muestras de cada año. El arma más eficaz y el talón dominante de cada año.
    const anual = [];
    for (const m of ms) {
      if (m.N === 0) continue;
      const anio = Math.ceil(m.dia / diasAnio);
      let a = anual.at(-1);
      if (!a || a.anio !== anio) { a = { anio, k: 0, N: 0, F: 0, W: 0, gasto: 0, V: 0, e: new Array(n).fill(0), v: new Array(n).fill(0), comidos: 0, cazadores: 0 }; anual.push(a); }
      a.k++; a.N += m.N; a.F += m.F; a.W += m.W; a.gasto += m.gasto; a.V += m.V; a.comidos += m.dif.muertesDepredacion; a.cazadores += m.grupos[0].cuantos;
      for (let x = 0; x < n; x++) { a.e[x] += m.e[x]; a.v[x] += m.v[x]; }
    }
    for (const a of anual) {
      for (const c of ['N', 'F', 'W', 'gasto', 'V', 'cazadores']) a[c] /= a.k;
      a.e = a.e.map((x) => x / a.k); a.v = a.v.map((x) => x / a.k);
      a.arma = indiceMayor(a.e); a.talon = indiceMayor(a.v);
    }
    const tramo = anual.filter((a) => a.anio > anual.at(-1).anio - persecucion);
    const cambios = (c) => tramo.reduce((cuenta, a, k) => cuenta + (k > 0 && a[c] !== tramo[k - 1][c] ? 1 : 0), 0);
    const mos = ventana.reduce((a, m) => ({ parejas: a.parejas + m.mosaico.parejas, iguales: a.iguales + m.mosaico.iguales }), { parejas: 0, iguales: 0 });
    const mosT = ventana.reduce((a, m) => ({ parejas: a.parejas + m.mosaicoT.parejas, iguales: a.iguales + m.mosaicoT.iguales }), { parejas: 0, iguales: 0 });
    const dominante = sumaListas(ventana.map((m) => m.dominante)).map((x) => x / (organismos || 1));
    const ingresoTotal = sumar('ingreso') + sumar('ingresoPresas');
    return {
      s, ms, ultima, fin: fines.get(s), ventana, grupos, comidas, anual,
      N: media(ventana.map((m) => m.N)),
      F: media(ventana.map((m) => m.F)), W: media(ventana.map((m) => m.W)),
      plantas: organismos > 0 ? ventana.reduce((a, m) => a + m.plantas, 0) / organismos : NaN,
      cazadores: organismos > 0 ? grupos[0].cuantos / organismos : NaN,
      armados: organismos > 0 ? grupos[1].cuantos / organismos : NaN,
      histF: sumaListas(ventana.map((m) => m.histF)).map((x) => x / (organismos || 1)),
      partePresas: ingresoTotal > 0 ? sumar('ingresoPresas') / ingresoTotal : NaN,
      depPorOrgAnio: orgDias > 0 ? (sumar('muertesDepredacion') / orgDias) * diasAnio : NaN,
      exito: sumar('encuentros') > 0 ? sumar('muertesDepredacion') / sumar('encuentros') : NaN,
      cambiosArma: cambios('arma'), cambiosTalon: cambios('talon'), aniosTramo: tramo.length,
      mosaicoVisto: mos.parejas > 0 ? mos.iguales / mos.parejas : NaN,
      mosaicoAzar: dominante.reduce((a, x) => a + x * x, 0),
      mosaicoTestigo: mosT.parejas > 0 ? mosT.iguales / mosT.parejas : NaN,
      dominante,
      e: n > 0 ? sumaListas(ventana.map((m) => m.e)).map((x) => x / ventana.length) : [],
      v: sumaListas(ventana.map((m) => m.v)).map((x) => x / ventana.length),
      nefTalones: media(ventana.map((m) => m.nefTalones)), nefTalonesT: media(ventana.map((m) => m.nefTalonesT)),
      gasto: media(ventana.map((m) => m.gasto)), V: media(ventana.map((m) => m.V)),
      parteDefensa: sumar('gastoFijo') > 0 ? sumar('gastoDefensa') / sumar('gastoFijo') : NaN,
    };
  });
  const vivos = resultados.filter((r) => r.ventana.length > 0);
  const mediaSemillas = (g) => { const v = vivos.map(g).filter(Number.isFinite); return `${f(media(v))} ± ${f(errorTipico(v), 2)}`; };
  const mediaPc = (g) => { const v = vivos.map(g).filter(Number.isFinite); return `${f(100 * media(v))} ± ${f(100 * errorTipico(v), 2)} %`; };

  // --- Informe ---
  const L = [];
  L.push('# Experimento 16: especialistas y generalistas (armas y talones de Aquiles)');
  L.push(`# armas=${n} exponenteArmas=${p.exponenteArmas} exponenteFotosintesis=${p.exponenteFotosintesis} siembraArmas=${p.siembraArmas} testigosArmas=${p.testigosArmas}`);
  L.push(`# defensaDePago=${p.defensaDePago}${dePago ? ` costeDefensaMitad=${p.costeDefensaMitad} sigmaGastoDefensa=${p.sigmaGastoDefensa}` : ''}`);
  L.push(`# ganancia=${p.ganancia} mantenimiento=${p.mantenimiento} frecuenciaAtaque=${p.frecuenciaAtaque} aprovechamientoPresa=${p.aprovechamientoPresa} sigmaCapacidades=${p.sigmaCapacidades} sigmaVulnerabilidad=${p.sigmaVulnerabilidad} mortalidad=${p.mortalidad}`);
  L.push(`# tablero ${p.columnas}x${p.filas}, ${p.ciclosPorDia} ciclos por día, ${p.diasPorAnio} días por año, modoLuz=${p.modoLuz}, inclinacion=${p.inclinacion}`);
  L.push(`# arranque: poblacionArranque=${p.poblacionArranque} diasEstablesArranque=${p.diasEstablesArranque}`);
  L.push(`# semillas ${semillas.join(',')}, ${anios} años, muestra cada ${muestra} días, medias sobre los últimos ${aniosMedia} años`);
  L.push(`# cazador: W ≥ ${ARMAMENTO_CAZADOR}; planta: F > ${FOTOSINTESIS_PLANTA}; armado: W ≥ ${ARMAMENTO_ARMADO} (no está en los criterios de la ficha)`);
  L.push(`# especialista: alguna arma con ≥ ${100 * PARTE_ESPECIALISTA} % del armamento; generalista: número efectivo de armas ≥ ${f(PARTE_GENERALISTA * n)}`);

  L.push('', '## Estado final');
  L.push(fila(['semilla', 'arranque', 'repuestos', 'extinción', 'N']));
  for (const r of resultados) {
    L.push(fila([r.s, r.fin.arranqueActivo ? 'sin acabar' : `día ${r.fin.diaFinArranque}`, r.fin.repuestos,
      r.fin.extincion === null ? 'no' : `día ${r.fin.extincion}`, r.ultima.N]));
  }

  L.push('', '## 1. ¿Viven de cazar?');
  L.push('(presas/ingreso = parte del ingreso de energía que viene de las presas; comidos = muertes por depredación por organismo y año;');
  L.push(' éxito = encuentros que acaban en presa)');
  L.push(fila(['semilla', 'F media', 'W media', 'plantas', 'cazadores', 'armados', 'presas/ingreso', 'comidos', 'éxito'], 15));
  for (const r of vivos) {
    L.push(fila([r.s, f(r.F), f(r.W), pc(r.plantas), pc(r.cazadores), pc(r.armados), pc(r.partePresas), f(r.depPorOrgAnio), pc(r.exito)], 15));
  }
  L.push(fila(['media', mediaSemillas((r) => r.F), mediaSemillas((r) => r.W), mediaPc((r) => r.plantas), mediaPc((r) => r.cazadores),
    mediaPc((r) => r.armados), mediaPc((r) => r.partePresas), mediaSemillas((r) => r.depPorOrgAnio), mediaPc((r) => r.exito)], 15));
  L.push('', 'Histograma de la fotosíntesis (parte de la población en cada tramo, media de las semillas):');
  L.push(fila(['F', ...Array.from({ length: TRAMOS_F }, (_, k) => `${k * 10}-${k * 10 + 10}`)], 8));
  L.push(fila(['', ...Array.from({ length: TRAMOS_F }, (_, k) => pc(media(vivos.map((r) => r.histF[k])), 2))], 8));

  for (let g = 0; g < 2; g++) {
    const nombre = GRUPOS[g];
    L.push('', `## 2${g === 0 ? '' : 'b'}. Especialistas y generalistas entre los ${nombre} (W ≥ ${g === 0 ? ARMAMENTO_CAZADOR : ARMAMENTO_ARMADO})${g === 1 ? ' — medida añadida, no es la del criterio' : ''}`);
    L.push(`(entre paréntesis, lo mismo en el reparto testigo de esos ${nombre}; N.º ef. = número efectivo de armas, de 1 a ${n})`);
    L.push(fila(['semilla', 'por muestra', ...CLASES, 'N.º ef.'], 22));
    const texto = (r, k) => {
      const x = r.grupos[g];
      if (x.cuantos === 0) return '—';
      return conTestigos ? `${pc(x.clases[k] / x.cuantos)} (${pc(x.clasesT[k] / x.cuantos)})` : pc(x.clases[k] / x.cuantos);
    };
    for (const r of vivos) {
      const x = r.grupos[g];
      L.push(fila([r.s, f(x.cuantos / r.ventana.length), texto(r, 0), texto(r, 1), texto(r, 2),
        x.cuantos === 0 ? '—' : conTestigos ? `${f(x.nef / x.cuantos)} (${f(x.nefT / x.cuantos)})` : f(x.nef / x.cuantos)], 22));
    }
    L.push('', `Histograma del número efectivo de armas de los ${nombre} (todas las semillas juntas):`);
    const todo = juntarGrupo(vivos.map((r) => r.grupos[g]));
    const borde = (k) => f(1 + (k * (n - 1)) / TRAMOS_NEF);
    L.push(fila(['N.º ef.', ...Array.from({ length: TRAMOS_NEF }, (_, k) => `${borde(k)}-${borde(k + 1)}`)], 11));
    L.push(fila(['verdad', ...todo.hist.map((x) => (todo.cuantos ? pc(x / todo.cuantos, 2) : '—'))], 11));
    if (conTestigos) L.push(fila(['testigo', ...todo.histT.map((x) => (todo.cuantos ? pc(x / todo.cuantos, 2) : '—'))], 11));
    L.push('', `Presas que se come cada clase de ${nombre} (parte de todas las presas comidas):`);
    L.push(fila(['semilla', ...CLASES, `todos los ${nombre}`], 22));
    for (const r of vivos) {
      const c = r.comidas;
      const t = c.total || NaN;
      L.push(fila([r.s, ...c.porClase[g].map((x) => pc(x / t)), pc(c.porClase[g].reduce((a, b) => a + b, 0) / t)], 22));
    }
  }

  L.push('', '## 3. Persecución entre armas y talones');
  L.push(`(cambios = veces que cambia de un año al siguiente, en los últimos ${persecucion} años, cuál es el arma más eficaz de media o el talón más extendido;`);
  L.push(' mosaico = parejas de vecinos con el mismo talón dominante: lo visto, lo que saldría con los mismos talones repartidos al azar');
  L.push(' y lo mismo en el reparto testigo, que dice cuánto se parecen los vecinos solo por ser parientes)');
  L.push(fila(['semilla', 'años', 'cambios arma', 'cambios talón', 'mosaico visto', 'mosaico azar', 'mosaico testigo', 'N.º ef. talones'], 16));
  for (const r of vivos) {
    L.push(fila([r.s, r.aniosTramo, r.cambiosArma, r.cambiosTalon, pc(r.mosaicoVisto), pc(r.mosaicoAzar), pc(r.mosaicoTestigo),
      conTestigos ? `${f(r.nefTalones)} (${f(r.nefTalonesT)})` : f(r.nefTalones)], 16));
  }
  L.push('', 'Eficacia media de cada arma y vulnerabilidad media a cada una (últimos años, por semilla):');
  L.push(fila(['semilla', ...Array.from({ length: n }, (_, a) => `e${a + 1}`), ...Array.from({ length: n }, (_, a) => `v${a + 1}`)], 9));
  for (const r of vivos) L.push(fila([r.s, ...r.e.map((x) => f(x)), ...r.v.map((x) => f(x))], 9));

  L.push('', '## 4. Talón y arma propia');
  L.push('(correlación entre la parte del armamento en cada arma y la vulnerabilidad a esa misma arma; negativa = nadie tiene el talón en su propia arma)');
  L.push(fila(['semilla', ...GRUPOS], 14));
  for (const r of vivos) L.push(fila([r.s, f(correlacionDe(r.grupos[0])), f(correlacionDe(r.grupos[1]))], 14));

  L.push('', '## 5. Niveles tróficos');
  L.push(fila(['semilla', 'presas comidas', 'eran cazadores', 'eran armados'], 16));
  for (const r of vivos) {
    const c = r.comidas;
    L.push(fila([r.s, c.total, pc(c.presaCazadora / (c.total || NaN)), pc(c.presaArmada / (c.total || NaN))], 16));
  }

  if (dePago) {
    L.push('', '## 6. Defensa de pago');
    L.push('(m = energía por ciclo gastada en defensa; V = vulnerabilidad total; parte del gasto = gasto en defensa / gasto fijo total)');
    L.push(fila(['semilla', 'm media', 'V media', 'parte del gasto'], 16));
    for (const r of vivos) L.push(fila([r.s, f(r.gasto), f(r.V), pc(r.parteDefensa)], 16));
    L.push('', 'Serie anual (media de las semillas): gasto medio, vulnerabilidad total media y presas comidas');
    L.push(fila(['año', 'm', 'V', 'comidos'], 12));
    const ultimoAnio = Math.max(...vivos.map((r) => r.anual.at(-1).anio));
    for (let a = 1; a <= ultimoAnio; a++) {
      const filas = vivos.map((r) => r.anual.find((x) => x.anio === a)).filter(Boolean);
      if (filas.length) L.push(fila([a, f(media(filas.map((x) => x.gasto))), f(media(filas.map((x) => x.V))), f(media(filas.map((x) => x.comidos)))], 12));
    }
  }

  // --- Criterios de la ficha ---
  const cuantas = (cond) => vivos.filter(cond).length;
  const exigidas = Math.ceil(CRITERIO_SEMILLAS * semillas.length - 1e-9);
  const viven = cuantas((r) => r.partePresas >= CRITERIO_INGRESO_PRESAS);
  const convive = (r) => {
    const x = r.grupos[0];
    if (x.cuantos === 0) return false;
    const esp = x.clases[0] / x.cuantos, gen = x.clases[2] / x.cuantos;
    return esp >= CRITERIO_GRUPO && gen >= CRITERIO_GRUPO && (!conTestigos || (esp > x.clasesT[0] / x.cuantos && gen > x.clasesT[2] / x.cuantos));
  };
  const conviven = cuantas(convive);
  const persiguen = cuantas((r) => r.cambiosArma >= CRITERIO_CAMBIOS);
  const correlNeg = cuantas((r) => correlacionDe(r.grupos[0]) < 0);
  const troficos = cuantas((r) => r.comidas.total > 0 && r.comidas.presaCazadora / r.comidas.total >= CRITERIO_PRESAS_CAZADORAS);
  const veredicto = (ok) => (ok ? 'SÍ' : 'NO');
  L.push('', '## Criterios de la ficha');
  L.push(`- Hay quien vive de cazar (≥ ${100 * CRITERIO_INGRESO_PRESAS} % del ingreso viene de las presas, en todas las semillas): ${veredicto(viven === semillas.length)} (${viven} de ${semillas.length})`);
  L.push(`- Conviven especialistas y generalistas (cada grupo ≥ ${100 * CRITERIO_GRUPO} % de los cazadores${conTestigos ? ' y por encima de su testigo' : '; sin testigos, no se compara con ellos'}, en ${exigidas} de ${semillas.length}): ${veredicto(conviven >= exigidas)} (${conviven} de ${semillas.length})`);
  L.push(`- Hay persecución (el arma más eficaz cambia ≥ ${CRITERIO_CAMBIOS} veces en los últimos ${persecucion} años, en ${exigidas} de ${semillas.length}): ${veredicto(persiguen >= exigidas)} (${persiguen} de ${semillas.length})`);
  L.push(`- Nadie tiene el talón en su propia arma (correlación negativa entre los cazadores, en todas): ${veredicto(correlNeg === semillas.length)} (${correlNeg} de ${semillas.length})`);
  L.push(`- Niveles tróficos (≥ ${100 * CRITERIO_PRESAS_CAZADORAS} % de las presas eran cazadores, en todas): ${veredicto(troficos === semillas.length)} (${troficos} de ${semillas.length})`);
  if (vivos.length < semillas.length) L.push(`- Ojo: ${semillas.length - vivos.length} semilla(s) sin población en la ventana final.`);
  console.log(L.join('\n'));

  // --- Archivos ---
  if (salida) {
    const cab = ['semilla', 'anio', 'N', 'F', 'W', 'cazadores', 'comidos', 'gasto', 'V', 'armaMasEficaz', 'talonDominante',
      ...Array.from({ length: n }, (_, a) => `e${a + 1}`), ...Array.from({ length: n }, (_, a) => `v${a + 1}`)];
    const filas = [cab.join(';')];
    for (const r of resultados) {
      for (const a of r.anual) {
        filas.push([r.s, a.anio, num(a.N), num(a.F), num(a.W), num(a.cazadores), a.comidos, num(a.gasto), num(a.V), a.arma + 1, a.talon + 1,
          ...a.e.map(num), ...a.v.map(num)].join(';'));
      }
    }
    writeFileSync(salida, filas.join('\n') + '\n');
    console.error(`Serie anual guardada en ${salida}`);
  }
  if (mapas) {
    const trozos = [];
    for (const s of semillas) for (const { anio, filas } of mapasDe.get(s)) trozos.push(`# semilla ${s}, año ${f(anio)}`, ...filas, '');
    writeFileSync(mapas, trozos.join('\n'));
    console.error(`Mapas del talón dominante guardados en ${mapas}`);
  }
}
