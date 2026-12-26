// Réplica de la «puerta trasera» del experimento 8, con el plan de
// experimentos/08-cromosoma-circular/replica-puerta-trasera/REPLICA.md. Por cada semilla simula el mundo del artículo
// hasta que la mitad de la población son plantas topadas (o hasta --anioMax); desde ahí, el mismo mundo sigue por
// varios brazos:
//   caza         sin tocar nada
//   tapiada      igual, pero se mata a quien abre viniendo de la caza (cada 10 días, en cuanto se le ve):
//                cazadores y presión siguen; la puerta trasera, no
//   sinataque    frecuenciaAtaque = 0: nadie ataca a nadie (solo en las semillas hasta --sinAtaqueHasta)
// Hasta que alguien abre viniendo de la caza, `tapiada` es `caza` número a número: no se repite, se copia y sigue desde ahí.
//
//   node herramientas/puerta-trasera.mjs --parametros archivo.json --semillas 101,102 --salida carpeta
//        [--estados carpeta] [--hilos 6] [--anioMax 12] [--horizonte 10] [--minutosSemillas 0]
//        [--sinAtaqueHasta 1e9] [clave=valor ...]
//
// --minutosSemillas M: pasados M minutos no empieza semillas nuevas (0: sin límite); acaba los brazos pendientes.
// Es reanudable: lo que ya está en la carpeta de salida (sNNN-raiz.json, sNNN-BRAZO.json) no se repite.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { estadoDeMundo, mundoDeEstado, empaquetar, desempaquetar } from '../js/motor/serializar.js';
import { crearSeguidor, fotoDeMundo, porCamino, CAMINOS } from './puerta-trasera-medida.mjs';
import { leerArgumentos } from './argumentos.mjs';

export const BRAZOS = ['caza', 'tapiada', 'sinataque'];
const MUESTRA = 10;          // días entre muestras
const CADA = 4;              // una de cada tantas muestras va a la serie que se guarda
const N_MINIMO = 20000;      // no se bifurca con el tablero casi vacío
const PARTE_TOPADA = 0.5;    // ni antes de que esta parte de la población sean plantas topadas
const EXITO = 0.05;          // escape logrado: esta parte de la población son escapadas
const ANIOS_TRAS_EXITO = 2;  // logrado el escape, el brazo sigue estos años y para

const suma = (o) => CAMINOS.reduce((s, k) => s + o[k], 0);
const r4 = (x) => Math.round(x * 1e4) / 1e4;

/** Avanza `mundo` una muestra y la mide. */
function paso(mundo, seg, dia) {
  const p = mundo.p;
  avanzar(mundo, MUESTRA * p.ciclosPorDia);
  const c = seg.muestra(dia, fotoDeMundo(mundo), mundo.rastro);
  for (let i = 0; i < mundo.N; i++) mundo.rastro[i] = i;
  return c;
}
function fila(dia, c, mundo, antes, matados) {
  const q = mundo.cont, d = (k) => q[k] - (antes[k] ?? 0);
  const muertes = d('muertesDepredacion') + d('muertesAzar') + d('muertesInanicion');
  const f = { dia, N: c.N, topadas: r4(c.topadas / c.N), libres: r4(c.libres / c.N), sinDefensa: r4(c.sinDefensa / c.N), cazadoras: r4(c.cazadoras / c.N), previas: r4(c.previas / c.N),
    abiertas: CAMINOS.map((k) => r4(c.abiertas[k] / c.N)), reales: CAMINOS.map((k) => r4(c.reales[k] / c.N)), defensa: r4(c.defensaPlantas / Math.max(1, c.plantas)), conAtaque: r4(c.conAtaque / c.N),
    comidos: d('muertesDepredacion'), muertes, presas: Math.round(d('ingresoPresas')), luz: Math.round(d('ingreso')), matados };
  for (const k of ['muertesDepredacion', 'muertesAzar', 'muertesInanicion', 'ingresoPresas', 'ingreso']) antes[k] = q[k];
  return f;
}
/** Cambios de sitio de los genes desde el día `d`, en linajes con tope y sin él, por camino. */
const mudanzasDesde = (seg, d) => { const de = (topada) => porCamino(seg.mudanzas.filter((x) => x.t > d && x.topada === topada), 'max'); return { topadas: de(true), libres: de(false) }; };
const eventos = (seg) => ({
  aperturas: { abiertas: porCamino(seg.aperturas.filter((x) => !x.previa), 'max'), reales: porCamino(seg.aperturas.filter((x) => !x.previa), 'maxReal') },
  aperturasMayores: seg.aperturas.filter((x) => !x.previa && x.max >= 0.005).sort((a, b) => b.maxReal - a.maxReal).slice(0, 40),
  expuesto: seg.expuesto,
});

function raiz({ parametros, semilla, anioMax, estados }) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  mundo.rastroLargo = 1;
  mundo.rastro = new Int32Array(mundo.capacidad).fill(-1);
  const p = mundo.p, seg = crearSeguidor(p), serie = [], antes = {};
  seg.muestra(0, fotoDeMundo(mundo), mundo.rastro);
  for (let i = 0; i < mundo.N; i++) mundo.rastro[i] = i;
  let bifurca = null, maxTopadas = 0, n = 0;
  for (let dia = MUESTRA; dia <= anioMax * p.diasPorAnio && mundo.N > 0; dia += MUESTRA) {
    const c = paso(mundo, seg, dia);
    if (c.N >= N_MINIMO) maxTopadas = Math.max(maxTopadas, c.topadas / c.N);
    const ya = c.N >= N_MINIMO && c.topadas / c.N >= PARTE_TOPADA;
    if (++n % CADA === 0 || ya) serie.push(fila(dia, c, mundo, antes, 0));
    if (ya) { bifurca = dia; break; }
  }
  const r = { semilla, bifurca, anioBifurca: bifurca === null ? null : bifurca / p.diasPorAnio, maxTopadas: r4(maxTopadas), abiertasAntes: bifurca === null ? null : r4(serie.at(-1).abiertas.reduce((a, b) => a + b, 0)), mudanzas: mudanzasDesde(seg, 0), ...eventos(seg), serie };
  if (bifurca !== null) {
    seg.bifurcar();
    writeFileSync(join(estados, `s${semilla}.eco`), Buffer.from(empaquetar({ mundo: estadoDeMundo(mundo), seg: seg.guardar(), dia: bifurca })));
  }
  return r;
}

const leerEstado = (archivo) => { const b = readFileSync(archivo); return desempaquetar(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
/** Mata a esos organismos: caen en el ciclo siguiente, sin dar de comer a nadie. */
const matar = (mundo, lista) => { for (const i of lista) { mundo.energia[i] = 0; mundo.gastoFijo[i] = 1e6; } return lista.length; };

function brazo({ semilla, nombre, horizonte, estados }) {
  const primera = join(estados, `s${semilla}-primera.eco`); // el brazo `caza` justo cuando alguien abre por primera vez viniendo de la caza
  const sigue = nombre === 'tapiada';
  const e = leerEstado(sigue ? primera : join(estados, `s${semilla}.eco`));
  const mundo = mundoDeEstado(e.mundo), p = mundo.p;
  if (nombre === 'sinataque') p.frecuenciaAtaque = 0; // se lee en cada tramo: no hay nada que recalcular
  mundo.rastroLargo = 1;
  mundo.rastro = new Int32Array(mundo.capacidad).fill(-1);
  for (let i = 0; i < mundo.N; i++) mundo.rastro[i] = i;
  const seg = crearSeguidor(p, e.seg), fin = e.dia + horizonte * p.diasPorAnio;
  // La cuenta del brazo. logro: día en que las escapadas llegan al 5 %, en total y por cada camino.
  const q = sigue ? e.cuenta : { antes: { ...mundo.cont }, serie: [], logro: {}, mejor: { total: 0, reales: null, dia: null }, abiertas: { max: 0, reparto: null }, matados: 0, para: null, n: 0, dia: e.dia };
  if (sigue) q.matados += matar(mundo, e.nuevas);
  let guardada = false;
  for (let dia = q.dia + MUESTRA; dia <= fin && (q.para === null || dia <= q.para) && mundo.N > 0; dia += MUESTRA) {
    const c = paso(mundo, seg, dia);
    q.dia = dia;
    const total = suma(c.reales) / c.N, ab = suma(c.abiertas) / c.N;
    if (total > q.mejor.total) q.mejor = { total: r4(total), reales: CAMINOS.map((k) => r4(c.reales[k] / c.N)), dia };
    if (ab > q.abiertas.max) q.abiertas = { max: r4(ab), reparto: CAMINOS.map((k) => r4(c.abiertas[k] / c.N)) };
    if (total >= EXITO && q.logro.total === undefined) { q.logro.total = dia; q.para = dia + ANIOS_TRAS_EXITO * p.diasPorAnio; }
    for (const k of CAMINOS) if (c.reales[k] / c.N >= EXITO) q.logro[k] ??= dia;
    if (++q.n % CADA === 0) q.serie.push(fila(dia, c, mundo, q.antes, q.matados));
    if (c.nuevas.length) {
      if (nombre === 'tapiada') q.matados += matar(mundo, c.nuevas);
      else if (nombre === 'caza' && !guardada) {
        writeFileSync(primera, Buffer.from(empaquetar({ mundo: estadoDeMundo(mundo), seg: seg.guardar(), dia: e.dia, cuenta: q, nuevas: Int32Array.from(c.nuevas) })));
        guardada = true;
      }
    }
  }
  const anios = (d) => (d === undefined || d === null ? null : +((d - e.dia) / p.diasPorAnio).toFixed(2));
  return { semilla, brazo: nombre, anioBifurca: e.dia / p.diasPorAnio, escapa: q.logro.total !== undefined, aniosHastaEscape: anios(q.logro.total), logroPorCamino: Object.fromEntries(CAMINOS.map((k) => [k, anios(q.logro[k])])),
    mejor: { total: q.mejor.total, reales: q.mejor.reales, anios: anios(q.mejor.dia) }, abiertas: q.abiertas, matados: q.matados, N: mundo.N, hayPrimera: guardada, mudanzas: mudanzasDesde(seg, e.dia), ...eventos(seg), serie: q.serie };
}

if (!isMainThread) {
  parentPort.on('message', (tarea) => { parentPort.postMessage({ tarea, r: (tarea.nombre ? brazo : raiz)({ ...workerData, ...tarea }) }); });
} else if (process.argv[1] && import.meta.url.endsWith('/puerta-trasera.mjs')) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), { semillas: [101], salida: null, estados: '/tmp/eco-cola/exp8pt', hilos: 6, anioMax: 12, horizonte: 10, minutosSemillas: 0, sinAtaqueHasta: 1e9 });
  if (!o.salida) { console.error('Falta --salida carpeta'); process.exit(1); }
  mkdirSync(o.salida, { recursive: true }); mkdirSync(o.estados, { recursive: true });
  const t0 = Date.now(), min = () => ((Date.now() - t0) / 60000).toFixed(1);
  const ruta = (s, que) => join(o.salida, `s${s}-${que}.json`), estado = (s) => join(o.estados, `s${s}.eco`);
  const leer = (s, que) => JSON.parse(readFileSync(ruta(s, que), 'utf8'));
  const primera = (s) => join(o.estados, `s${s}-primera.eco`);
  const brazos = [], semillas = [];
  const hecho = (s, b) => existsSync(ruta(s, b));
  const faltan = (s) => BRAZOS.filter((b) => !hecho(s, b) && (b !== 'sinataque' || s <= o.sinAtaqueHasta));
  const guardar = (s, que, r) => { writeFileSync(`${ruta(s, que)}.tmp`, JSON.stringify(r)); renameSync(`${ruta(s, que)}.tmp`, ruta(s, que)); };
  /** Pone en la lista lo que ya se puede hacer de una semilla bifurcada; `tapiada` espera a `caza`. */
  const poner = (s, delante = false) => {
    if (hecho(s, 'caza') && !hecho(s, 'tapiada')) {
      const c = leer(s, 'caza');
      if (!c.hayPrimera) guardar(s, 'tapiada', { ...c, brazo: 'tapiada', copiadaDeCaza: true });
    }
    const lista = faltan(s).filter((b) => (b === 'tapiada' ? hecho(s, 'caza') : true)).map((b) => ({ semilla: s, nombre: b })).filter((t) => !pedidos.has(`${t.semilla}${t.nombre}`));
    for (const t of lista) pedidos.add(`${t.semilla}${t.nombre}`);
    if (delante) brazos.unshift(...lista); else brazos.push(...lista);
    if (faltan(s).length === 0) { rmSync(estado(s), { force: true }); rmSync(primera(s), { force: true }); }
  };
  const pedidos = new Set();
  for (const s of o.semillas) {
    if (!hecho(s, 'raiz')) { semillas.push(s); continue; }
    if (leer(s, 'raiz').bifurca === null || faltan(s).length === 0) continue;
    const c = hecho(s, 'caza') ? leer(s, 'caza') : null;
    const sirve = faltan(s).every((b) => (b === 'tapiada' && c ? !c.hayPrimera || existsSync(primera(s)) : existsSync(estado(s))));
    if (sirve) { poner(s); continue; }
    for (const b of BRAZOS) rmSync(ruta(s, b), { force: true }); // sin los estados hay que rehacerla desde la raíz
    semillas.push(s);
  }
  const sinTiempo = () => o.minutosSemillas > 0 && Date.now() - t0 > o.minutosSemillas * 60000;
  const siguiente = () => brazos.shift() ?? (sinTiempo() ? undefined : semillas.length ? { semilla: semillas.shift() } : undefined);
  let enMarcha = 0;
  const libres = [];
  const repartir = () => {
    while (libres.length) { const t = siguiente(); if (!t) break; enMarcha++; libres.shift().postMessage(t); }
    if (enMarcha === 0) { for (const w of trabajadores) w.terminate(); console.error(`fin a los ${min()} min · semillas sin empezar: ${semillas.length}`); }
  };
  const trabajadores = Array.from({ length: o.hilos }, () => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, anioMax: o.anioMax, horizonte: o.horizonte, estados: o.estados } });
    w.on('error', (e) => { console.error(e); process.exit(1); });
    w.on('message', ({ tarea, r }) => {
      const que = tarea.nombre ?? 'raiz';
      guardar(tarea.semilla, que, r);
      if (que === 'raiz') {
        console.error(`${min()} min · s${tarea.semilla}: ${r.bifurca === null ? `sin bifurcar (topadas, máximo ${(100 * r.maxTopadas).toFixed(0)} %)` : `bifurca en el año ${r.anioBifurca.toFixed(1)}`}`);
        if (r.bifurca !== null) poner(tarea.semilla);
      } else {
        console.error(`${min()} min · s${tarea.semilla} ${que}: ${r.escapa ? `escapa a los ${r.aniosHastaEscape} años` : 'no escapa'} · escapadas, máximo ${(100 * r.mejor.total).toFixed(1)} % (${CAMINOS.map((k, i) => `${k} ${(100 * (r.mejor.reales?.[i] ?? 0)).toFixed(1)}`).join(', ')})`);
        poner(tarea.semilla, true);
      }
      enMarcha--; libres.push(w); repartir();
    });
    libres.push(w);
    return w;
  });
  repartir();
}
