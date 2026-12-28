// Recursos que se agotan (experimento 29): simula una lista de series, cada una con varias
// semillas, y deja las medidas de cada simulación en un JSON. El informe lo hace
// herramientas/recursos-analisis.mjs, que esta herramienta llama al acabar cada serie.
//
//   node herramientas/recursos.mjs --parametros archivo.json --plan series.json --salida CARPETA
//        [--informe CARPETA] [--hilos 6] [--tope 90] [--solo serie1,serie2]
//   node herramientas/recursos.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--anios 60] [--rama 5] [--ramasin 20] [clave=valor ...]
//
//   --tope    minutos: pasado este tiempo no se empieza ninguna simulación más (las que están en
//             marcha acaban). Se empieza por la primera serie del plan y por la primera semilla.
//   --rama    años que dura cada rama en la que se enrarece un grupo
//   --ramasin años que dura la rama sin mutación
//
// La simulación que ya tenga su JSON no se repite: se puede cortar y volver a lanzar. Junto al
// JSON queda el mundo del final (se abre en la app), por si hace falta otra medida.
//
// Medidas (las definiciones, en la ficha y en recursos-grupos.mjs):
//   cada medio año  población, existencias de cada recurso, lo comido de cada uno, aptitud media,
//                   los grupos por aptitudes y, de control, los grupos por el reparto testigo.
//   cada año        con una marca que heredan las crías, de qué grupo desciende cada organismo: la
//                   descendencia por cabeza de cada grupo y cuántos linajes cambian de grupo.
//   al final        ramas que salen del mismo mundo: una intacta, una por grupo en la que ese
//                   grupo se deja en la cuarta parte, y una sin mutación.
// Medir no gasta azar del mundo ni cambia nada.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { crearMundo, sembrar, activarRastro } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { cambiarAptitud, datosRecursos, existenciasMedias } from '../js/motor/recursos.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { definicion } from '../js/motor/parametros.js';
import { leerArgumentos } from './argumentos.mjs';
import { buscarGrupos, masCercano } from './recursos-grupos.mjs';
import { informar } from './recursos-analisis.mjs';

const GRUPO_DE_RAMA = 0.05; // parte mínima de la población para que un grupo tenga su rama
const QUEDAN = 0.25;        // parte del grupo que se deja al enrarecerlo
const MAX_RAMAS = 4;

const red = (v, n = 5) => (Number.isFinite(v) ? Number(v.toPrecision(n)) : null);

function simular({ serie, parametros, semilla, anios, rama, ramasin }) {
  const inicio = Date.now();
  const m = crearMundo(parametros, semilla);
  sembrar(m);
  activarRastro(m, 1);
  const { p } = m;
  const { K } = m.recursos;
  const anio = p.diasPorAnio * p.ciclosPorDia;
  const medio = Math.round(anio / 2);
  const muestras = [];
  const anuales = [];
  let marca = null;                // grupos del último fin de año
  let antes = { nac: 0, ham: 0, azar: 0, comido: new Array(K).fill(0), generaciones: 0 };

  const resumir = (g, N) => g.lista.map((x) => ({ parte: red(x.n / N), centro: x.centro.map((v) => red(v, 4)) }));
  const medir = (s) => {
    const N = m.N;
    const T = m.recursos;
    const g = buscarGrupos(T.aptitud, N, K);
    const gt = buscarGrupos(T.testigo, N, K);
    const media = new Array(K).fill(0);
    let mayor = 0, mayorT = 0, energia = 0;
    for (let i = 0; i < N; i++) {
      let a = 0, b = 0;
      for (let k = 0; k < K; k++) { const v = T.aptitud[i * K + k]; media[k] += v / N; if (v > a) a = v; if (T.testigo[i * K + k] > b) b = T.testigo[i * K + k]; }
      mayor += a / N; mayorT += b / N; energia += m.energia[i] / N;
    }
    const c = m.cont;
    const ahora = {
      nac: c.nacimientos, ham: c.muertesInanicion, azar: c.muertesAzar, comido: Array.from(T.comido),
      generaciones: antes.generaciones + (N > 0 ? (c.nacimientos - antes.nac) / N : 0),
    };
    muestras.push({
      anio: s / 2, N, generaciones: red(ahora.generaciones), energia: red(energia),
      nacimientos: ahora.nac - antes.nac, hambre: ahora.ham - antes.ham, alAzar: ahora.azar - antes.azar,
      existencias: existenciasMedias(m).map((v) => red(v)), comido: ahora.comido.map((v, k) => red(v - antes.comido[k])),
      aptitud: media.map((v) => red(v)), especializacion: red(mayor), especializacionTestigo: red(mayorT),
      grupos: resumir(g, N), gruposTestigo: resumir(gt, N),
    });
    antes = ahora;
    return g;
  };
  const cerrarAnio = (g) => {
    const N = m.N;
    if (marca !== null) {
      // tabla[a][b]: organismos de hoy en el grupo b que descienden de uno del grupo a de hace un año
      // (la última fila y la última columna, los sueltos).
      const A = marca.lista.length;
      const B = g.lista.length;
      const tabla = Array.from({ length: A + 1 }, () => new Array(B + 1).fill(0));
      for (let i = 0; i < N; i++) tabla[m.rastro[i] < 0 ? A : m.rastro[i]][g.de[i] < 0 ? B : g.de[i]]++;
      anuales.push({ N0: marca.N, N, antes: marca.lista.map((x) => x.n), centrosAntes: marca.lista.map((x) => x.centro.map((v) => red(v, 4))), centros: g.lista.map((x) => x.centro.map((v) => red(v, 4))), tabla });
    }
    marca = { N, lista: g.lista };
    for (let i = 0; i < N; i++) m.rastro[i] = g.de[i];
  };

  let extinta = null;
  let g = null;
  for (let s = 1; s <= 2 * anios; s++) {
    avanzar(m, s % 2 === 0 ? anio - medio : medio);
    if (m.N === 0) { extinta = s / 2; break; }
    g = medir(s);
    if (s % 2 === 0) cerrarAnio(g);
  }

  // Ramas: todas salen de este mismo mundo.
  const guardado = guardarSimulacion(m, null);
  const ramas = [];
  if (extinta === null && rama > 0) {
    const centros = g.lista.filter((x) => x.n >= GRUPO_DE_RAMA * m.N).slice(0, MAX_RAMAS).map((x) => x.centro);
    const copia = () => cargarSimulacion(guardado).mundo;
    const partes = (w) => {
      const de = masCercano(w.recursos.aptitud, w.N, K, centros);
      return centros.map((_, q) => red(de.reduce((a, v) => a + (v === q ? 1 : 0), 0) / Math.max(1, w.N)));
    };
    const cuarto = Math.round(anio / 4);
    const seguir = (w, cuantos) => {
      const v = [partes(w)];
      for (let q = 0; q < cuantos && w.N > 0; q++) { avanzar(w, cuarto); v.push(partes(w)); }
      return v;
    };
    if (centros.length >= 2) {
      ramas.push({ tipo: 'intacta', partes: seguir(copia(), 4 * rama) });
      for (let q = 0; q < centros.length; q++) {
        const w = copia();
        const original = partes(w)[q];
        const de = masCercano(w.recursos.aptitud, w.N, K, centros);
        const azar = crearAzar((semilla * 1009 + q + 1) >>> 0);
        const suyos = [];
        const otros = [];
        for (let i = 0; i < w.N; i++) (de[i] === q ? suyos : otros).push(i);
        // Los que se quitan no mueren: pasan a llevar las aptitudes de uno de otro grupo, al azar.
        const cambian = Math.round((1 - QUEDAN) * suyos.length);
        const nuevas = [];
        for (let k = 0; k < cambian; k++) {
          const r = k + Math.floor((entero32(azar) / 4294967296) * (suyos.length - k));
          [suyos[k], suyos[r]] = [suyos[r], suyos[k]];
          nuevas.push([suyos[k], datosRecursos(w, otros[Math.floor((entero32(azar) / 4294967296) * otros.length)]).aptitud]);
        }
        for (const [i, a] of nuevas) cambiarAptitud(w, i, a);
        ramas.push({ tipo: 'enrarecido', grupo: q, centro: centros[q].map((v) => red(v, 4)), original, partes: seguir(w, 4 * rama) });
      }
    }
    if (ramasin > 0) {
      const w = copia();
      w.p.sigmaRecursos = 0;
      const gruposSin = [];
      for (let q = 0; q < ramasin / 5 && w.N > 0; q++) { avanzar(w, 5 * anio); gruposSin.push(resumir(buscarGrupos(w.recursos.aptitud, w.N, K), w.N)); }
      ramas.push({ tipo: 'sinMutacion', cada: 5, grupos: gruposSin });
    }
  }
  parentPort.postMessage({
    mundo: guardado,
    fin: {
      serie, semilla, anios, rama, ramasin, parametros: p, extinta, segundos: Math.round((Date.now() - inicio) / 1000),
      muestras, anuales, ramas,
    },
  });
}

if (!isMainThread) {
  simular(workerData);
} else {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    plan: null, serie: 'prueba', solo: null, salida: '/tmp/eco-cola/exp29-crudos', informe: null,
    semillas: [1], anios: 60, rama: 5, ramasin: 20, hilos: 6, tope: 1e9,
  });
  const comun = { anios: o.anios, semillas: o.semillas, rama: o.rama, ramasin: o.ramasin, cambios: {} };
  let series = o.plan === null ? [{ serie: o.serie }] : JSON.parse(readFileSync(o.plan, 'utf8')).series;
  if (o.solo !== null) series = series.filter((s) => o.solo.split(',').includes(s.serie));
  mkdirSync(o.salida, { recursive: true });
  const archivo = (t) => join(o.salida, `${t.serie}-${t.semilla}.json`);
  const tareas = [];
  for (const s of series) {
    const x = { ...comun, ...s };
    for (const clave of Object.keys(x.cambios)) if (!definicion(clave)) throw new Error(`${x.serie}: parámetro desconocido ${clave}`);
    const suyos = { ...parametros, ...x.cambios };
    if (!(crearMundo(suyos, 1).p.recursos > 0)) throw new Error('Hace falta recursos > 0.');
    for (const semilla of x.semillas) tareas.push({ serie: x.serie, semilla, anios: x.anios, rama: x.rama, ramasin: x.ramasin, parametros: suyos });
  }
  const cola = tareas.filter((t) => !existsSync(archivo(t)));
  console.log(`${series.length} series, ${tareas.length} simulaciones; quedan ${cola.length}`);
  const inicio = Date.now();
  const minutos = () => (Date.now() - inicio) / 60000;
  const escribirInforme = () => {
    if (o.informe === null) return;
    try { informar(o.salida, o.informe, o.plan); } catch (e) { console.error(`informe: ${e.stack}`); }
  };
  let fallos = 0;
  await new Promise((resolver) => {
    let enMarcha = 0;
    let avisado = false;
    const lanzar = () => {
      if (minutos() >= o.tope && cola.length > 0 && !avisado) { avisado = true; console.log(`Tope de ${o.tope} minutos: quedan sin hacer ${cola.length} simulaciones.`); }
      while (enMarcha < o.hilos && cola.length > 0 && minutos() < o.tope) {
        const t = cola.shift();
        enMarcha++;
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: t });
        w.on('message', (x) => {
          writeFileSync(join(o.salida, `${t.serie}-${t.semilla}.eco`), new Uint8Array(x.mundo));
          // Se escribe con otro nombre y se cambia al final: un JSON a medias no cuenta como hecho.
          writeFileSync(`${archivo(t)}.tmp`, JSON.stringify(x.fin));
          renameSync(`${archivo(t)}.tmp`, archivo(t));
          const u = x.fin.muestras.at(-1);
          console.log(`[${minutos().toFixed(1)} min] ${t.serie} semilla ${t.semilla}: ${x.fin.segundos} s, ${x.fin.extinta ? `extinta en el año ${x.fin.extinta}` : `N ${u.N}, grupos ${u.grupos.map((q) => q.parte).join(' ')}`}`);
          if (tareas.filter((q) => q.serie === t.serie).every((q) => existsSync(archivo(q)))) escribirInforme();
        });
        w.on('error', (e) => { fallos++; console.error(`${t.serie} semilla ${t.semilla}: ${e.stack}`); });
        w.on('exit', () => { enMarcha--; lanzar(); });
      }
      if (enMarcha === 0) resolver();
    };
    lanzar();
  });
  escribirInforme();
  if (fallos > 0) process.exitCode = 1;
}
