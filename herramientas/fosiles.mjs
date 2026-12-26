// Experimento 21: fósiles de formas de transición. Simula mundos con cromosoma en los que un año
// aparece un tóxico en todo el tablero y guarda todas las muertes, por fecha y por forma, y la
// genealogía completa de los que viven al final. Lo analiza herramientas/analizar-fosiles.mjs.
//
//   node herramientas/fosiles.mjs --parametros archivo.json --salida carpeta --nombre serie
//        [--semillas 1,2,3] [--anios 60] [--ramas control:0:0,golpe:1.5:0] [--muestra 10] [--hilos 6]
//        [clave=valor …]
//
// De cada semilla se simula una sola vez el tronco (hasta `inicioToxicos`, cuando el tóxico no
// actúa todavía) y de él salen las ramas de --ramas, cada una NOMBRE:costeToxico:aniosSubidaToxicos:
// son la misma simulación hasta ese día. Con coste 0 el tóxico no hace nada: es el control.
//
// No cambia la simulación: el rastro de linaje y el aviso de cada muerte no gastan azar. Que
// un muerto se conserve o no se decide después: aquí se cuentan todos.
//
// Escribe un archivo por rama, SERIE-sSEMILLA-RAMA.json.gz:
//   formas    lista de formas: los niveles enteros (0 a 14) de cada capacidad de `caps`
//   serie     por muestra: día, organismos y contadores acumulados del motor
//   vivos, muertos   por muestra, [forma, cuántos, forma, cuántos, …]; los muertos, desde la anterior
//   linea     por muestra, los antepasados de los que viven al final: su padre en la muestra
//             anterior, forma, peso (parte de los vivos finales que desciende de él) y letras
//             que lo separan de su padre (todas, y las que caen en genes que cuentan)

import { mkdirSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { activas, nivelesDe } from '../js/motor/cromosoma.js';
import { estadoDeMundo, mundoDeEstado } from '../js/motor/serializar.js';
import { leerArgumentos } from './argumentos.mjs';
import { podar, pesos, letrasCambiadas } from './medidas-fosiles.mjs';

const CADA_PODA = 60; // muestras entre poda y poda de la genealogía (solo ahorra memoria)

/** Todo lo que se va anotando de una simulación; `copia` da otro cuaderno que sigue desde el mismo punto. */
function cuadernoNuevo(caps) {
  return { caps, formas: [], indice: new Map(), serie: [], vivos: [], muertos: [], bloques: [], sinPodar: 0 };
}
const copiar = (c) => ({ ...c, formas: c.formas.slice(), indice: new Map(c.indice), serie: c.serie.slice(), vivos: c.vivos.slice(), muertos: c.muertos.slice(), bloques: c.bloques.slice() });

function seguir(mundo, cuaderno, hastaDia, muestra, avisar) {
  const c = cuaderno;
  const L = mundo.p.longitudCromosoma;
  const D = mundo.p.ciclosPorDia;
  const formaDe = (i) => {
    const v = nivelesDe(mundo, i);
    const clave = c.caps.map((k) => Math.round(v[k])).join(',');
    let f = c.indice.get(clave);
    if (f === undefined) { f = c.formas.length; c.indice.set(clave, f); c.formas.push(clave.split(',').map(Number)); }
    return f;
  };
  const plano = (m) => { const v = []; for (const [f, n] of m) v.push(f, n); return v; };
  const sumar = (m, f) => m.set(f, (m.get(f) ?? 0) + 1);
  let muertos = new Map();
  mundo.alMorir = (i) => sumar(muertos, formaDe(i));
  const anotar = () => {
    const N = mundo.N;
    const vivos = new Map();
    const b = { n: N, padre: mundo.rastro.slice(0, N), forma: new Int32Array(N), crom: mundo.cromosoma.slice(0, N * L) };
    for (let i = 0; i < N; i++) { b.forma[i] = formaDe(i); sumar(vivos, b.forma[i]); mundo.rastro[i] = i; }
    const k = mundo.cont;
    c.serie.push([mundo.t / D, N, k.nacimientos, k.muertesInanicion, k.muertesAzar, k.muertesDepredacion, k.repuestos + k.clonados]);
    c.vivos.push(plano(vivos));
    c.muertos.push(plano(muertos));
    c.bloques.push(b);
    muertos = new Map();
    if (++c.sinPodar >= CADA_PODA) { c.bloques = podar(c.bloques, L); c.sinPodar = 0; }
  };
  // Con Int32Array y no con activarRastro (Int16Array): un número por organismo, el suyo en la última muestra.
  if (!mundo.rastro) {
    mundo.rastroLargo = 1;
    mundo.rastro = new Int32Array(mundo.capacidad).fill(-1);
    if (c.serie.length === 0) anotar();
    else for (let i = 0; i < mundo.N; i++) mundo.rastro[i] = i; // sigue desde un estado recién anotado
  }
  while (mundo.t / D < hastaDia && (mundo.N > 0 || mundo.arranque.activo)) {
    avanzar(mundo, Math.min(muestra, hastaDia - mundo.t / D) * D);
    anotar();
    avisar?.(mundo);
  }
}

function terminar(mundo, cuaderno, datos) {
  const L = mundo.p.longitudCromosoma;
  const b = podar(cuaderno.bloques, L);
  const w = pesos(b);
  const utiles = cuaderno.caps.filter((k) => k !== 'neutra').map((k) => mundo.tablaCodigo[k]);
  const linea = b.map((x, t) => {
    const cambios = Array.from({ length: x.n }, (_, i) => (t > 0 && x.padre[i] >= 0
      ? letrasCambiadas(b[t - 1].crom, x.padre[i] * L, x.crom, i * L, L, utiles) : [0, 0]));
    return { padre: [...x.padre], forma: [...x.forma], peso: [...w[t]].map((v) => +v.toPrecision(6)), letras: cambios.map((v) => v[0]), utiles: cambios.map((v) => v[1]) };
  });
  const { formas, serie, vivos, muertos, caps } = cuaderno;
  return { ...datos, parametros: mundo.p, finArranque: mundo.arranque.diaFin, caps, formas, serie, vivos, muertos, linea };
}

const archivoDe = (o, semilla, rama) => join(o.salida, `${o.nombre}-s${semilla}-${rama}.json.gz`);
const ramasDe = (o) => o.ramas.split(',').map((r) => { const [rama, coste, subida] = r.split(':'); return { rama, coste: Number(coste), subida: Number(subida) }; });

/** Simula una semilla: el tronco y una rama por cada coste. */
function semillaEntera({ parametros, o, semilla }) {
  const mundo = crearMundo({ ...parametros, costeToxico: 0, aniosSubidaToxicos: 0 }, semilla);
  sembrar(mundo);
  const p = mundo.p;
  const muestra = o.muestra;
  const inicio = Math.round(p.inicioToxicos * p.diasPorAnio);
  const fin = Math.round(o.anios * p.diasPorAnio);
  if (inicio % muestra !== 0) throw new Error('El año en que aparece el tóxico tiene que caer en una muestra.');
  const t0 = Date.now();
  const tronco = cuadernoNuevo(activas(p));
  let ultimo = -1;
  const avisar = (rama) => (m) => {
    const a = Math.floor(m.t / p.ciclosPorDia / p.diasPorAnio / 5);
    if (a !== ultimo) { ultimo = a; parentPort?.postMessage({ texto: `${o.nombre} s${semilla} ${rama} · año ${5 * a} · ${m.N} organismos · ${Math.round((Date.now() - t0) / 1000)} s` }); }
  };
  seguir(mundo, tronco, Math.min(inicio, fin), muestra, avisar('tronco'));
  const estado = estadoDeMundo(mundo);
  for (const { rama, coste, subida } of ramasDe(o)) {
    if (existsSync(archivoDe(o, semilla, rama))) continue;
    const mundoRama = mundoDeEstado({ ...structuredClone(estado), p: { ...p, costeToxico: coste, aniosSubidaToxicos: subida } });
    const cuaderno = copiar(tronco);
    ultimo = -1;
    seguir(mundoRama, cuaderno, fin, muestra, avisar(rama));
    const datos = terminar(mundoRama, cuaderno, { nombre: o.nombre, semilla, rama, coste, subida, inicio, muestra });
    // Con otro nombre y renombrado: si se corta a medias, no parece acabado.
    const archivo = archivoDe(o, semilla, rama);
    writeFileSync(`${archivo}.parcial`, gzipSync(JSON.stringify(datos)));
    renameSync(`${archivo}.parcial`, archivo);
  }
}

if (isMainThread) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    semillas: [1], anios: 60, ramas: 'control:0:0,golpe:1.5:0', muestra: 10, hilos: 1, salida: null, nombre: 'prueba',
  });
  if (!o.salida) { console.error('Falta --salida carpeta'); process.exit(1); }
  mkdirSync(o.salida, { recursive: true });
  // Reanudable: una semilla con todas sus ramas guardadas no se repite.
  const cola = o.semillas.filter((s) => !ramasDe(o).every((r) => existsSync(archivoDe(o, s, r.rama))));
  const uno = () => {
    const semilla = cola.shift();
    if (semilla === undefined) return;
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, o, semilla } });
    w.on('message', (m) => console.error(m.texto));
    w.on('error', (e) => { console.error(`semilla ${semilla}: ${e.stack}`); process.exitCode = 1; });
    w.on('exit', uno);
  };
  for (let h = 0; h < o.hilos; h++) uno();
} else semillaEntera(workerData);
