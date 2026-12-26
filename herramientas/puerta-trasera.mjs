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
//        [--estados carpeta] [--hilos 6] [--anioMax 12] [--horizonte 10] [--objetivo 0]
//        [--minutosTareas 0] [--sinAtaqueHasta 1e9] [clave=valor ...]
//
// --objetivo K: con K mundos bifurcados que valgan, no empieza semillas nuevas; acaba las empezadas (0: todas).
// --minutosTareas M: pasados M minutos no empieza nada más (0: sin límite). Para seguir, se repite la orden.
// El brazo sin ataque va al final. El seguimiento no dice qué sale en cada mundo, para no decidir nada mirándolo.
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
// El rastro lleva dos anotaciones, que las crías heredan: el número en la muestra anterior y lo comido desde entonces.
function rastrear(mundo) {
  mundo.rastroLargo = 2;
  mundo.rastro = new Int32Array(2 * mundo.capacidad).fill(-1);
  ponerACero(mundo);
  mundo.alMorir = (j, t, a, b, comido, i, gana) => { if (comido === true) mundo.rastro[2 * i + 1] += Math.round(gana); };
}
function ponerACero(mundo) { for (let i = 0; i < mundo.N; i++) { mundo.rastro[2 * i] = i; mundo.rastro[2 * i + 1] = 0; } }
function paso(mundo, seg, dia) {
  const p = mundo.p;
  avanzar(mundo, MUESTRA * p.ciclosPorDia);
  const N = mundo.N, padre = new Int32Array(N), comido = new Int32Array(N);
  for (let i = 0; i < N; i++) { padre[i] = mundo.rastro[2 * i]; comido[i] = padre[i] < 0 ? 0 : mundo.rastro[2 * i + 1]; }
  const desde = mundo.t - MUESTRA * p.ciclosPorDia, nacido = Uint8Array.from({ length: N }, (_, i) => (mundo.nacimiento[i] >= desde ? 1 : 0));
  const c = seg.muestra(dia, { ...fotoDeMundo(mundo), comido, nacido }, padre);
  ponerACero(mundo);
  return c;
}
function fila(dia, c, mundo, antes, matados) {
  const q = mundo.cont, d = (k) => q[k] - (antes[k] ?? 0);
  const muertes = d('muertesDepredacion') + d('muertesAzar') + d('muertesInanicion');
  const f = { dia, N: c.N, topadas: r4(c.topadas / c.N), libres: r4(c.libres / c.N), sinDefensa: r4(c.sinDefensa / c.N), cazadoras: r4(c.cazadoras / c.N), previas: r4(c.previas / c.N),
    abiertas: CAMINOS.map((k) => r4(c.abiertas[k] / c.N)), reales: CAMINOS.map((k) => r4(c.reales[k] / c.N)), defensa: r4(c.defensaPlantas / Math.max(1, c.plantas)), conAtaque: r4(c.conAtaque / c.N),
    comidos: d('muertesDepredacion'), muertes, presas: Math.round(d('ingresoPresas')), luz: Math.round(d('ingreso')), matados,
    perfil: Object.fromEntries(Object.entries(c.perfil).map(([k, v]) => [k, [v[0], r4(v[1] / v[0]), r4(v[2] / v[0]), r4(v[3] / v[0])]])) }; // cuántas, ataque medio, parte con ataque, dieta media
  f.soloLatitud = c.soloLatitud; // no cubren gastos en su fila, pero sí los cubrirían en la de más luz: cuántos, y cuántos con ataque
  f.franjas = c.franjas;         // cuántos en cada franja de 15° de latitud y, al final, en las dos filas del borde
  f.crias = c.crias;             // de cada grupo de la muestra anterior: cuántos eran, descendientes vivos ahora, nacidos desde entonces
  for (const k of ['muertesDepredacion', 'muertesAzar', 'muertesInanicion', 'ingresoPresas', 'ingreso']) antes[k] = q[k];
  return f;
}
/** Cambios de sitio de los genes desde el día `d`, en linajes con tope y sin él, por camino. */
const mudanzasDesde = (seg, d) => { const de = (topada) => porCamino(seg.mudanzas.filter((x) => x.t > d && x.topada === topada), 'max'); return { topadas: de(true), libres: de(false) }; };
const eventos = (seg) => ({
  aperturas: { abiertas: porCamino(seg.aperturas.filter((x) => !x.previa), 'max'), reales: porCamino(seg.aperturas.filter((x) => !x.previa), 'maxReal') },
  aperturasMayores: seg.aperturas.filter((x) => !x.previa && x.max >= 0.005).sort((a, b) => b.maxReal - a.maxReal).slice(0, 40),
  expuesto: { ...seg.expuesto },
  descendencia: structuredClone(seg.descendencia), // copias: al bifurcar se ponen a cero
});

function raiz({ parametros, semilla, anioMax, estados }) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  const p = mundo.p, seg = crearSeguidor(p), serie = [], antes = {};
  seg.muestra(0, fotoDeMundo(mundo), null);
  rastrear(mundo);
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
  rastrear(mundo);
  const seg = crearSeguidor(p, e.seg), fin = e.dia + horizonte * p.diasPorAnio;
  // La cuenta del brazo. logro: día en que las escapadas llegan al 5 %, en total y por cada camino.
  const q = sigue ? e.cuenta : { antes: { ...mundo.cont }, serie: [], logro: {}, logro5: {}, mejor: { total: 0, reales: null, dia: null }, abiertas: { max: 0, reparto: null }, matados: 0, matadosDebil: 0, para: null, n: 0, dia: e.dia };
  if (sigue) { q.matados += matar(mundo, e.nuevas); q.matadosDebil += e.nuevasDebil; }
  let guardada = false;
  for (let dia = q.dia + MUESTRA; dia <= fin && (q.para === null || dia <= q.para) && mundo.N > 0; dia += MUESTRA) {
    const c = paso(mundo, seg, dia);
    q.dia = dia;
    const total = suma(c.reales) / c.N, ab = suma(c.abiertas) / c.N;
    if (total > q.mejor.total) q.mejor = { total: r4(total), reales: CAMINOS.map((k) => r4(c.reales[k] / c.N)), dia };
    if (ab > q.abiertas.max) q.abiertas = { max: r4(ab), reparto: CAMINOS.map((k) => r4(c.abiertas[k] / c.N)) };
    if (total >= EXITO && q.logro.total === undefined) { q.logro.total = dia; q.para = dia + ANIOS_TRAS_EXITO * p.diasPorAnio; }
    for (const k of CAMINOS) { if (c.reales[k] / c.N >= EXITO) q.logro[k] ??= dia; if (c.reales5[k] / c.N >= EXITO) q.logro5[k] ??= dia; }
    if (++q.n % CADA === 0) q.serie.push(fila(dia, c, mundo, q.antes, q.matados));
    if (c.nuevas.length) {
      if (nombre === 'tapiada') { q.matados += matar(mundo, c.nuevas); q.matadosDebil += c.nuevasDebil; }
      else if (nombre === 'caza' && !guardada) {
        writeFileSync(primera, Buffer.from(empaquetar({ mundo: estadoDeMundo(mundo), seg: seg.guardar(), dia: e.dia, cuenta: q, nuevas: Int32Array.from(c.nuevas), nuevasDebil: c.nuevasDebil })));
        guardada = true;
      }
    }
  }
  const anios = (d) => (d === undefined || d === null ? null : +((d - e.dia) / p.diasPorAnio).toFixed(2));
  return { semilla, brazo: nombre, anioBifurca: e.dia / p.diasPorAnio, escapa: q.logro.total !== undefined, aniosHastaEscape: anios(q.logro.total), logroPorCamino: Object.fromEntries(CAMINOS.map((k) => [k, anios(q.logro[k])])), logroTechoBajo: Object.fromEntries(CAMINOS.map((k) => [k, anios(q.logro5[k])])),
    mejor: { total: q.mejor.total, reales: q.mejor.reales, anios: anios(q.mejor.dia) }, abiertas: q.abiertas, matados: q.matados, matadosDebil: q.matadosDebil, N: mundo.N, hayPrimera: guardada, mudanzas: mudanzasDesde(seg, e.dia), ...eventos(seg), serie: q.serie };
}

if (!isMainThread) {
  parentPort.on('message', (tarea) => { parentPort.postMessage({ tarea, r: (tarea.nombre ? brazo : raiz)({ ...workerData, ...tarea }) }); });
} else if (process.argv[1] && import.meta.url.endsWith('/puerta-trasera.mjs')) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), { semillas: [101], salida: null, estados: '/tmp/eco-cola/exp8pt', hilos: 6, anioMax: 12, horizonte: 10, objetivo: 0, minutosTareas: 0, sinAtaqueHasta: 1e9 });
  if (!o.salida) { console.error('Falta --salida carpeta'); process.exit(1); }
  mkdirSync(o.salida, { recursive: true }); mkdirSync(o.estados, { recursive: true });
  const t0 = Date.now(), min = () => ((Date.now() - t0) / 60000).toFixed(1);
  const ruta = (s, que) => join(o.salida, `s${s}-${que}.json`), estado = (s) => join(o.estados, `s${s}.eco`);
  const leer = (s, que) => JSON.parse(readFileSync(ruta(s, que), 'utf8'));
  const primera = (s) => join(o.estados, `s${s}-primera.eco`);
  const brazos = [], semillas = [], ultimos = []; // `ultimos`: los brazos sin ataque
  let buenos = 0; // mundos bifurcados que valen
  const hecho = (s, b) => existsSync(ruta(s, b));
  const faltan = (s) => BRAZOS.filter((b) => !hecho(s, b) && (b !== 'sinataque' || s <= o.sinAtaqueHasta));
  const guardar = (s, que, r) => { writeFileSync(`${ruta(s, que)}.tmp`, JSON.stringify(r)); renameSync(`${ruta(s, que)}.tmp`, ruta(s, que)); };
  /** Pone en la lista lo que ya se puede hacer de una semilla bifurcada; `tapiada` espera a `caza`. */
  const poner = (s, delante = false) => {
    if (hecho(s, 'caza') && !hecho(s, 'tapiada')) {
      const c = leer(s, 'caza');
      if (!c.hayPrimera) guardar(s, 'tapiada', { ...c, brazo: 'tapiada', copiadaDeCaza: true });
    }
    const lista = faltan(s).filter((b) => (b === 'tapiada' ? hecho(s, 'caza') : true)).map((b) => ({ semilla: s, nombre: b })).filter((t) => !pedidos.has(`${t.semilla}${t.nombre}`) && existsSync(t.nombre === 'tapiada' ? primera(s) : estado(s)));
    for (const t of lista) pedidos.add(`${t.semilla}${t.nombre}`);
    ultimos.push(...lista.filter((t) => t.nombre === 'sinataque'));
    const antes = lista.filter((t) => t.nombre !== 'sinataque');
    if (delante) brazos.unshift(...antes); else brazos.push(...antes);
    if (hecho(s, 'tapiada')) rmSync(primera(s), { force: true });
    if (faltan(s).length === 0) rmSync(estado(s), { force: true });
  };
  const pedidos = new Set(), empezadas = []; // `empezadas`: raíces que se quedaron a medias; se acaban siempre
  const vale = (x) => x.bifurca !== null && x.abiertasAntes < 0.01;
  for (const s of o.semillas) {
    if (!hecho(s, 'raiz')) { (hecho(s, 'empezada') ? empezadas : semillas).push(s); continue; }
    const x = leer(s, 'raiz');
    if (vale(x)) buenos++;
    if (!vale(x) || faltan(s).length === 0) continue;
    const c = hecho(s, 'caza') ? leer(s, 'caza') : null;
    const sirve = faltan(s).filter((b) => b !== 'sinataque').every((b) => (b === 'tapiada' && c ? !c.hayPrimera || existsSync(primera(s)) : existsSync(estado(s))));
    if (sirve) { poner(s); continue; }
    for (const b of BRAZOS) rmSync(ruta(s, b), { force: true }); // sin los estados hay que rehacerla desde la raíz
    buenos--;
    empezadas.push(s);
  }
  const sinTiempo = () => o.minutosTareas > 0 && Date.now() - t0 > o.minutosTareas * 60000;
  const semillaNueva = () => {
    const s = empezadas.shift() ?? (o.objetivo > 0 && buenos >= o.objetivo ? undefined : semillas.shift());
    if (s === undefined) return undefined;
    guardar(s, 'empezada', {});
    return { semilla: s };
  };
  const siguiente = () => (sinTiempo() ? undefined : brazos.shift() ?? semillaNueva() ?? ultimos.shift());
  let enMarcha = 0;
  const libres = [];
  const repartir = () => {
    while (libres.length) { const t = siguiente(); if (!t) break; enMarcha++; libres.shift().postMessage(t); }
    if (enMarcha === 0) { for (const w of trabajadores) w.terminate(); console.error(`fin a los ${min()} min · mundos que valen: ${buenos} · pendientes: ${brazos.length + ultimos.length + empezadas.length} tareas; semillas sin empezar: ${semillas.length}`); }
  };
  const trabajadores = Array.from({ length: o.hilos }, () => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, anioMax: o.anioMax, horizonte: o.horizonte, estados: o.estados } });
    w.on('error', (e) => { console.error(e); process.exit(1); });
    w.on('message', ({ tarea, r }) => {
      const que = tarea.nombre ?? 'raiz';
      guardar(tarea.semilla, que, r);
      if (que === 'raiz') {
        console.error(`${min()} min · s${tarea.semilla}: ${r.bifurca === null ? `sin bifurcar (topadas, máximo ${(100 * r.maxTopadas).toFixed(0)} %)` : `bifurca en el año ${r.anioBifurca.toFixed(1)}`}`);
        if (vale(r)) { buenos++; poner(tarea.semilla); } else rmSync(estado(tarea.semilla), { force: true });
      } else {
        console.error(`${min()} min · s${tarea.semilla} ${que}: acabado`);
        poner(tarea.semilla, true);
      }
      enMarcha--; libres.push(w); repartir();
    });
    libres.push(w);
    return w;
  });
  repartir();
}
