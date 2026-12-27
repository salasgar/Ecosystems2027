// Sucesión en tierra nueva (experimento 30): simula una lista de series, cada una con varias
// semillas, y deja las medidas de cada simulación en un JSON. El informe lo hace
// herramientas/sucesion-analisis.mjs, que esta herramienta llama al acabar cada serie.
//
//   node herramientas/sucesion.mjs --parametros archivo.json --plan series.json --salida CARPETA
//        [--informe CARPETA] [--hilos 6] [--tope 85] [--solo serie1,serie2]
//   node herramientas/sucesion.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--ciclos 100000] [--lava CICLO] [clave=valor ...]
//
//   --tope   minutos: pasado este tiempo no se empieza ninguna simulación más (las que están en
//            marcha acaban). Se empieza por la primera serie del plan y por la primera semilla.
//   --lava   (campo `lava` en el plan) la población crece por todo el tablero hasta ese ciclo;
//            entonces la lava borra a los organismos y el suelo de la tierra nueva, y se mide desde ahí.
//   --siembra (campo `siembra` en el plan) lista de valores: cada organismo sembrado pide uno de ellos, al
//            azar, en vez de lo que le tocó. Con mutación 0, solo existen esos.
//   Solo en el plan:
//   `borrarVieja`: ciclo en que se borran los organismos y el suelo de la tierra vieja.
//   `colonos`: { primeros, antes, cuantos | densidad, piden }. No hay tierra vieja: todo empieza en roca pelada. Si hay
//            `primeros`, se siembran por medio tablero organismos que piden eso y viven solos `antes` ciclos.
//            Entonces llegan los que piden `piden`: `cuantos` sueltos en sitios al azar (si el sitio está ocupado, ocupan el
//            puesto) o sembrados con `densidad` por todo el tablero. Se mide desde ahí.
//   --hilos 0  una simulación detrás de otra, sin hilos aparte, y una línea por muestra (pruebas).
//
// La simulación que ya tenga su JSON no se repite: se puede cortar y volver a lanzar. Junto al JSON
// queda el mundo del final (se abre en la app).
//
// Cada `CADA` ciclos se mira la tierra nueva por franjas de `ANCHO` columnas según la distancia a la
// tierra vieja más cercana, sin las `MARGEN` filas de cada polo (allí hay menos vecinos y se muere
// menos). La franja 0 es toda la tierra vieja; las columnas que sobran en el centro, si la última franja
// no se llena, no se miran. De cada franja: casillas ocupadas, suelo, lo pedido
// (media, desviación e histograma), lo mismo del testigo, y cuántos son de cada clase. Además, cuando la mitad de las casillas de una
// franja se ocupa, se anota dónde vive cada organismo, y las crías heredan la nota: cuando los que piden
// mucho llenan la mitad de la franja, se sabe cuántos descienden de los primeros que hubo en ella y
// cuántos vienen de fuera. Medir no gasta azar ni cambia nada.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { crearMundo, sembrar, colocar, genesAlAzar, activarRastro, recalcularDerivados } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { cuentaDelSuelo } from '../js/motor/suelo.js';
import { estadoDeMundo, mundoDeEstado, guardarSimulacion } from '../js/motor/serializar.js';
import { definicion, validar } from '../js/motor/parametros.js';
import { leerArgumentos } from './argumentos.mjs';
import { informar, corteDeRoca, clase, CAJA } from './sucesion-analisis.mjs';

export const CADA = 1000;
export const ANCHO = 6;
export const MARGEN = 5;
const CAJAS = 30;      // histogramas de lo pedido y del testigo en cada franja, de 0 a 3
const cajaDe = (v) => Math.min(CAJAS - 1, Math.floor(v / CAJA + 1e-9)); // 0,7/0,1 no llega a 7 por el redondeo

const red = (v, n = 4) => (Number.isFinite(v) ? Number(v.toPrecision(n)) : null);

/** Mundo igual a `m`, pero sin organismos ni suelo en la tierra nueva (la lava) o, con `vieja`, en la vieja. */
export function lava(m, vieja = false) {
  const e = estadoDeMundo(m);
  const { frontera } = m.suelo;
  const seBorra = (c) => (c >= frontera) !== vieja;
  const quedan = [];
  for (let i = 0; i < m.N; i++) if (!seBorra(m.col[i])) quedan.push(i);
  const elegir = (v) => v.constructor.from(quedan, (i) => v[i]);
  for (const c of Object.keys(e.campos)) e.campos[c] = elegir(e.campos[c]);
  for (const c of ['pide', 'testigo', 'cuerpo', 'origen', 'linaje']) e.suelo[c] = elegir(e.suelo[c]);
  e.N = quedan.length;
  for (let c = 0; c < e.suelo.cantidad.length; c++) if (seBorra(c % m.n)) e.suelo.cantidad[c] = 0;
  const w = mundoDeEstado(e);
  // La cuenta del suelo empieza de nuevo con lo que ha quedado.
  const k = cuentaDelSuelo(w);
  w.suelo.sumas.fill(0);
  w.suelo.sumas[5] = k.enSuelo + k.enCuerpos;
  if (m.rastro) {
    // El rastro no va en el estado guardado.
    const L = m.rastroLargo;
    activarRastro(w, L);
    quedan.forEach((i, j) => w.rastro.set(m.rastro.subarray(i * L, (i + 1) * L), j * L));
  }
  return w;
}

/** Tablero de roca pelada al que llegan colonos (ver `colonos` arriba). Los sorteos, con un generador aparte. */
export function mundoConColonos(parametros, semilla, { primeros = null, antes = 0, cuantos = 0, densidad = 0, piden }) {
  const m = crearMundo(parametros, semilla);
  if (m.p.densidadInicial !== 0 || m.p.sueloInicial !== 0) throw new Error('Con colonos, densidadInicial y sueloInicial tienen que ser 0.');
  const azar = crearAzar((semilla * 7919 + 1) >>> 0);
  const u = () => entero32(azar) / 4294967296;
  const poner = (f, c, pide) => { const g = genesAlAzar(m); return colocar(m, f, c, { ...g, pide, origen: pide }, g.reserva); }; // con la energía de una cría
  const porTodas = (d, pide) => { for (let f = 0; f < m.m; f++) for (let c = 0; c < m.n; c++) if (u() < d) poner(f, c, pide); };
  if (primeros !== null) { porTodas(0.5, primeros); avanzar(m, antes); }
  if (densidad > 0) porTodas(densidad, piden);
  for (let k = 0; k < cuantos;) {
    const f = MARGEN + Math.floor(u() * (m.m - 2 * MARGEN));
    const c = Math.floor(u() * m.n);
    let i = m.rejilla[f * m.n + c];
    if (i >= 0 && m.suelo.pide[i] === piden) continue; // ya le ha tocado a otro colono
    if (i < 0) i = poner(f, c, piden);
    m.suelo.pide[i] = m.suelo.origen[i] = piden;
    m.energia[i] = m.reserva[i];
    k++;
  }
  recalcularDerivados(m);
  return m;
}

export function simular({ serie, parametros, semilla, ciclos, lava: cicloLava, siembra, borrarVieja = 0, colonos = null }, alMedir = null) {
  const inicio = Date.now();
  let m = colonos ? mundoConColonos(parametros, semilla, colonos) : crearMundo(parametros, semilla);
  if (!colonos) sembrar(m);
  if (siembra) {
    const azar = crearAzar((semilla * 7919 + 1) >>> 0); // aparte del generador del mundo
    for (let i = 0; i < m.N; i++) m.suelo.pide[i] = m.suelo.origen[i] = siembra[Math.floor((entero32(azar) / 4294967296) * siembra.length)];
    recalcularDerivados(m);
  }
  if (cicloLava > 0) { avanzar(m, cicloLava); m = lava(m); }
  const { n, p } = m;
  const { frontera } = m.suelo;
  const corte = corteDeRoca(p);
  const corteTestigo = (p.pedirInicialMin + p.pedirInicialMax) / 2; // el testigo se parte por el medio de lo sembrado
  const nuevas = n - frontera;
  const franjas = 1 + Math.floor(Math.ceil(nuevas / 2) / ANCHO);
  const franjaDe = (c) => (c < frontera ? 0 : 1 + Math.floor((Math.min(c - frontera + 1, n - c) - 1) / ANCHO));
  const casillas = new Array(franjas).fill(0);
  for (let c = 0; c < n; c++) if (franjaDe(c) < franjas) casillas[franjaDe(c)] += m.m - 2 * MARGEN;
  const muestras = [];
  activarRastro(m, franjas);
  const ocupada = new Array(franjas).fill(null); // ciclo en que se ocupó la mitad de cada franja
  const relevo = new Array(franjas).fill(null);  // de dónde descienden los que piden mucho, cuando llenan la mitad
  let antes = { nac: 0, hambre: 0, azar: 0 };
  const medir = (ciclo) => {
    const s = m.suelo;
    const f = Array.from({ length: franjas }, () => ({ n: 0, suelo: 0, q: 0, q2: 0, w: 0, clases: [0, 0, 0], testigo: [0, 0], cajas: new Array(CAJAS).fill(0), cajasTestigo: new Array(CAJAS).fill(0) }));
    for (let fi = MARGEN; fi < m.m - MARGEN; fi++) for (let c = 0; c < n; c++) { const b = franjaDe(c); if (b < franjas) f[b].suelo += s.cantidad[fi * n + c]; }
    const linajes = new Set();
    let origen = 0, cuantos = 0;
    for (let i = 0; i < m.N; i++) {
      if (m.fila[i] < MARGEN || m.fila[i] >= m.m - MARGEN) continue;
      const b = franjaDe(m.col[i]);
      if (b >= franjas) continue;
      const q = s.pide[i];
      const w = s.testigo[i];
      f[b].n++; f[b].q += q; f[b].q2 += q * q; f[b].w += w;
      f[b].clases[clase(q, corte)]++; f[b].testigo[w >= corteTestigo ? 1 : 0]++;
      f[b].cajas[cajaDe(q)]++; f[b].cajasTestigo[cajaDe(w)]++;
      if (b > 0) { linajes.add(s.linaje[i]); origen += s.origen[i]; cuantos++; }
    }
    const c = m.cont;
    muestras.push({
      ciclo, N: m.N, nacimientos: c.nacimientos - antes.nac, hambre: c.muertesInanicion - antes.hambre, alAzar: c.muertesAzar - antes.azar,
      linajes: linajes.size, origen: cuantos > 0 ? red(origen / cuantos) : null,
      franjas: f.map((x, b) => ({
        n: x.n, suelo: red(x.suelo / casillas[b]), q: x.n > 0 ? red(x.q / x.n) : null, dq: x.n > 0 ? red(Math.sqrt(Math.max(0, x.q2 / x.n - (x.q / x.n) ** 2))) : null,
        w: x.n > 0 ? red(x.w / x.n) : null, clases: x.clases, testigo: x.testigo, cajas: x.cajas, cajasTestigo: x.cajasTestigo,
      })),
    });
    for (let b = 1; b < franjas; b++) {
      if (ocupada[b] === null && f[b].n >= casillas[b] / 2) {
        ocupada[b] = ciclo;
        for (let i = 0; i < m.N; i++) m.rastro[i * franjas + b] = Math.min(franjas, franjaDe(m.col[i]));
      } else if (ocupada[b] !== null && relevo[b] === null && f[b].clases[2] >= casillas[b] / 2) {
        // Número de los que piden mucho en la franja b según la franja en que vivía su antepasado.
        const de = new Array(franjas + 1).fill(0);
        for (let i = 0; i < m.N; i++) {
          if (franjaDe(m.col[i]) !== b || clase(s.pide[i], corte) !== 2 || m.fila[i] < MARGEN || m.fila[i] >= m.m - MARGEN) continue;
          de[m.rastro[i * franjas + b]]++;
        }
        relevo[b] = { ciclo, de };
      }
    }
    antes = { nac: c.nacimientos, hambre: c.muertesInanicion, azar: c.muertesAzar };
    if (alMedir !== null) alMedir(muestras.at(-1));
  };
  medir(0);
  for (let c = CADA; c <= ciclos; c += CADA) {
    avanzar(m, CADA);
    if (c === borrarVieja) m = lava(m, true);
    medir(c);
    if (m.N === 0) break;
  }
  return {
    mundo: guardarSimulacion(m, null),
    fin: { serie, semilla, ciclos, lava: cicloLava, siembra: siembra ?? null, borrarVieja, colonos, corte, ocupada, relevo, casillas, cada: CADA, ancho: ANCHO, margen: MARGEN, parametros: p, cuenta: cuentaDelSuelo(m), segundos: Math.round((Date.now() - inicio) / 1000), muestras },
  };
}

if (!isMainThread) {
  parentPort.postMessage(simular(workerData));
} else if (process.argv[1] && process.argv[1].endsWith('sucesion.mjs')) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    plan: null, serie: 'prueba', solo: null, salida: '/tmp/eco-cola/exp30-crudos', informe: null,
    semillas: [1], ciclos: 100000, lava: 0, siembra: [], hilos: 6, tope: 1e9,
  });
  let series = o.plan === null ? [{ serie: o.serie, semillas: o.semillas }] : JSON.parse(readFileSync(o.plan, 'utf8')).series;
  if (o.solo !== null) series = series.filter((s) => o.solo.split(',').includes(s.serie));
  mkdirSync(o.salida, { recursive: true });
  const archivo = (t) => join(o.salida, `${t.serie}-${t.semilla}.json`);
  const tareas = [];
  for (const s of series) {
    const cambios = s.cambios ?? {};
    for (const clave of Object.keys(cambios)) if (!definicion(clave)) throw new Error(`${s.serie}: parámetro desconocido ${clave}`);
    const suyos = validar({ ...parametros, ...cambios });
    if (suyos.suelo !== 'si') throw new Error('Hace falta suelo = si.');
    for (const semilla of s.semillas) tareas.push({ serie: s.serie, semilla, ciclos: s.ciclos ?? o.ciclos, lava: s.lava ?? o.lava, siembra: s.siembra ?? (o.siembra.length > 0 ? o.siembra : null), borrarVieja: s.borrarVieja, colonos: s.colonos, parametros: suyos });
  }
  const cola = tareas.filter((t) => !existsSync(archivo(t)));
  console.log(`${series.length} series, ${tareas.length} simulaciones; quedan ${cola.length}`);
  const inicio = Date.now();
  const minutos = () => (Date.now() - inicio) / 60000;
  const guardar = (t, x) => {
    writeFileSync(join(o.salida, `${t.serie}-${t.semilla}.eco`), new Uint8Array(x.mundo));
    // Se escribe con otro nombre y se cambia al final: un JSON a medias no cuenta como hecho.
    writeFileSync(`${archivo(t)}.tmp`, JSON.stringify(x.fin));
    renameSync(`${archivo(t)}.tmp`, archivo(t));
    const u = x.fin.muestras.at(-1);
    console.log(`[${minutos().toFixed(1)} min] ${t.serie} semilla ${t.semilla}: ${x.fin.segundos} s, N ${u.N}, pedido por franjas ${u.franjas.map((f) => f.q).join(' ')}`);
  };
  const escribirInforme = () => {
    if (o.informe === null) return;
    try { informar(o.salida, o.informe, o.plan); } catch (e) { console.error(`informe: ${e.stack}`); }
  };
  if (o.hilos === 0) {
    for (const t of cola) {
      guardar(t, simular(t, (x) => { if (x.ciclo % (5 * CADA) === 0) console.log(`${x.ciclo / 1000}k N ${x.N} h ${x.hambre} a ${x.alAzar} L ${x.linajes} | ${x.franjas.map((f) => `${f.n}/${f.q === null ? '-' : f.q.toFixed(2)}/${Math.round(f.suelo)}`).join(' ')}`); }));
    }
  } else {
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
            guardar(t, x);
            if (tareas.filter((q) => q.serie === t.serie).every((q) => existsSync(archivo(q)))) escribirInforme();
          });
          w.on('error', (e) => { fallos++; console.error(`${t.serie} semilla ${t.semilla}: ${e.stack}`); });
          w.on('exit', () => { enMarcha--; lanzar(); });
        }
        if (enMarcha === 0) resolver();
      };
      lanzar();
    });
    if (fallos > 0) process.exitCode = 1;
  }
  escribirInforme();
}
