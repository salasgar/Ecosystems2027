// ¿Cuánto se desplaza cada organismo entre que nace y que muere?
//
// Tras unos años de calentamiento, sigue a todos los organismos que mueren en
// los últimos `--medida` años y resume cuánto se movieron en vida (ver
// activarSeguimiento en js/motor/mundo.js). Los fundadores (los sembrados al
// empezar) no cuentan. De paso da, año a año, la velocidad frente al gen testigo.
//
//   node herramientas/desplazamiento.mjs [--parametros archivo.json] [--semillas 1,2,3]
//        [--anios 50] [--medida 10] [--hilos 3] [--barreras archivo.txt|ninguna] [clave=valor ...]
//
// Barreras: las del --barreras, o el barreras.txt junto al --parametros (si lo hay).
//
// Ejemplo: node herramientas/desplazamiento.mjs --parametros experimentos/01-coste-de-moverse/parametros.json
//
// Por la salida de errores va el seguimiento año a año; por la estándar, el informe.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar, activarSeguimiento, ESPECIES, ERRANTE } from '../js/motor/mundo.js';
import { Registro, avanzarConRegistro, ESCALARES } from '../js/motor/estadisticas.js';
import { leerArgumentos, ponerBarreras, nombreDeBarreras, cifras as f } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

/** Lo que se guarda de cada muerte. */
const CAMPOS = ['edad', 'dx', 'dy', 'camino', 'cambios', 'vel', 'inanicion', 'especie'];

/** Lista de números que crece sola (hay cientos de miles de muertes). */
class Lista {
  constructor() { this.datos = new Float32Array(1 << 16); this.n = 0; }
  agregar(v) {
    if (this.n === this.datos.length) {
      const mas = new Float32Array(this.datos.length * 2);
      mas.set(this.datos);
      this.datos = mas;
    }
    this.datos[this.n++] = v;
  }
  recortada() { return this.datos.slice(0, this.n); }
}

function simular({ parametros, semilla, anios, medida, barreras }) {
  const mundo = crearMundo(parametros, semilla);
  ponerBarreras(mundo, barreras);
  const A = mundo.p.diasPorAnio;
  const D = mundo.p.ciclosPorDia;
  const t0 = mundo.t;
  const tMedida = t0 + (anios - medida) * A * D;
  const listas = Object.fromEntries(CAMPOS.map((c) => [c, new Lista()]));
  let fundadores = 0;
  activarSeguimiento(mundo, (i, t, porInanicion) => {
    if (t < tMedida) return;
    if (mundo.nacimiento[i] === t0) { fundadores++; return; }
    listas.edad.agregar(t - mundo.nacimiento[i]);
    listas.dx.agregar(mundo.vida[4 * i]);
    listas.dy.agregar(mundo.vida[4 * i + 1]);
    listas.camino.agregar(mundo.vida[4 * i + 2]);
    listas.cambios.agregar(mundo.vida[4 * i + 3]);
    listas.vel.agregar(mundo.vel[i]);
    listas.inanicion.agregar(porInanicion ? 1 : 0);
    listas.especie.agregar(mundo.especie[i]);
  });
  sembrar(mundo);
  const registro = new Registro(mundo, { capacidad: 256, capacidadEscalares: 2 ** Math.ceil(Math.log2(anios * A + 2)) });
  const IDX = Object.fromEntries(ESCALARES.map((n, i) => [n, i]));
  for (let anio = 1; anio <= anios; anio++) {
    avanzarConRegistro(mundo, registro, A * D);
    const esc = registro.escalares;
    const k = esc.canales;
    // Media del año de cada escalar.
    const media = (nombre) => {
      let s = 0, n = 0;
      for (let j = Math.max(0, esc.longitud - A); j < esc.longitud; j++) {
        const v = esc.datos[j * k + IDX[nombre]];
        if (v === v) { s += v; n++; }
      }
      return s / n;
    };
    parentPort.postMessage({
      tipo: 'anio', semilla, anio, N: mundo.N,
      ocupacion: media('ocupacion'), velMedia: media('velMedia'), velMediana: media('velMediana'),
      testigoMedia: media('testigoVelMedia'), testigoMediana: media('testigoVelMediana'),
      inmoviles: media('inmoviles'), exitoSaltos: media('exitoSaltos'),
      movSobreIngreso: media('movimiento') / media('ingreso'), capMediana: media('capMediana'),
    });
    if (mundo.N === 0) break;
  }
  const datos = Object.fromEntries(CAMPOS.map((c) => [c, listas[c].recortada()]));
  parentPort.postMessage({ tipo: 'fin', semilla, fundadores, datos, p: mundo.p },
    CAMPOS.map((c) => datos[c].buffer));
}

/** Resumen de un grupo de muertes (índices `idx` sobre las columnas `d`). */
export function resumen(titulo, d, idx, p) {
  const n = idx.length;
  if (n === 0) return;
  const D = p.ciclosPorDia;
  const grados = 180 / p.filas;
  const col = (g) => { const a = new Float64Array(n); for (let k = 0; k < n; k++) a[k] = g(idx[k]); return a; };
  const media = (a) => { let s = 0; for (const v of a) s += v; return s / a.length; };
  const cuantiles = (a) => { const o = Float64Array.from(a).sort(); return (q) => o[Math.min(o.length - 1, Math.floor(q * o.length))]; };
  const cuenta = (a, g) => { let c = 0; for (const v of a) if (g(v)) c++; return (100 * c) / a.length; };
  const neto = col((i) => Math.hypot(d.dx[i], d.dy[i]));
  const edad = col((i) => d.edad[i] / D);
  const camino = col((i) => d.camino[i]);
  const cambios = col((i) => d.cambios[i]);
  const lat = col((i) => Math.abs(d.dy[i]));
  const vel = col((i) => d.vel[i]);
  const qNeto = cuantiles(neto), qEdad = cuantiles(edad), qCamino = cuantiles(camino);
  console.log(`\n${titulo}: ${n} organismos`);
  console.log(`  vida (días):                 media ${f(media(edad))}   mediana ${f(qEdad(0.5))}   percentil 90: ${f(qEdad(0.9))}`);
  console.log(`  mueren de inanición:         ${f(cuenta(col((i) => d.inanicion[i]), (v) => v === 1))} %`);
  console.log(`  desplazamiento neto (casillas, del nacimiento a la muerte):`);
  console.log(`                               media ${f(media(neto))}   mediana ${f(qNeto(0.5))}   percentil 90: ${f(qNeto(0.9))}   percentil 99: ${f(qNeto(0.99))}   máximo ${f(qNeto(1))}`);
  console.log(`  solo en latitud:             media ${f(media(lat))} filas = ${f(media(lat) * grados)}°`);
  console.log(`  camino recorrido (casillas): media ${f(media(camino))}   mediana ${f(qCamino(0.5))}   percentil 90: ${f(qCamino(0.9))}`);
  console.log(`  cambios de casilla:          media ${f(media(cambios))}   no salen de su casilla: ${f(cuenta(cambios, (v) => v === 0))} %`);
  console.log(`  velocidad (gen):             media ${f(media(vel))}   inmóviles (v = 0): ${f(cuenta(vel, (v) => v === 0))} %`);
  // Lo que se alejarían con su velocidad y su vida si nada les estorbara:
  // un errante difunde (v·√(2T)); uno con rumbo avanza en línea recta (v·T).
  const libre = col((i) => (d.especie[i] === ERRANTE ? d.vel[i] * Math.sqrt(2 * d.edad[i]) : d.vel[i] * d.edad[i]));
  const rms = (a) => Math.sqrt(media(a.map((v) => v * v)));
  console.log(`  media cuadrática del neto:   ${f(rms(neto))}   (sin estorbos, con su velocidad y su vida: ${f(rms(libre))})`);
  const cortes = [0, 1e-9, 0.5, 1, 2, 5, 10, Infinity];
  const nombres = ['nulo', 'menos de 0,5', 'de 0,5 a 1', 'de 1 a 2', 'de 2 a 5', 'de 5 a 10', 'más de 10'];
  console.log(`  reparto del neto:            ${nombres.map((nombre, k) => `${nombre}: ${f(cuenta(neto, (v) => v >= cortes[k] && v < cortes[k + 1]))} %`).join(' · ')}`);
}

export async function programa(argumentos) {
  const { parametros, opciones, barreras } = leerArgumentos(argumentos, {
    semillas: [1, 2, 3],
    anios: 50,
    medida: 10,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
  });
  const { semillas, anios, medida, hilos } = opciones;
  const inicio = performance.now();
  const porAnio = new Map(semillas.map((s) => [s, []]));
  const finales = new Map();
  console.error(`# ${JSON.stringify(parametros)}  ${semillas.length} semillas, ${anios} años, se miden los últimos ${medida}`);
  console.error('semilla  año      N   ocup.  v media  v mediana  testigo(media)  inmóv.  éxito saltos  mov/ingreso  C mediana');

  let siguiente = 0;
  await new Promise((resolver) => {
    let activos = 0;
    const lanzar = () => {
      if (siguiente >= semillas.length) { if (activos === 0) resolver(); return; }
      const semilla = semillas[siguiente++];
      activos++;
      const hilo = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios, medida, barreras: barreras?.texto ?? null } });
      hilo.on('message', (m) => {
        if (m.tipo === 'fin') { finales.set(m.semilla, m); return; }
        porAnio.get(m.semilla).push(m);
        console.error([
          String(m.semilla).padStart(7), String(m.anio).padStart(4), String(m.N).padStart(6),
          f(m.ocupacion).padStart(7), f(m.velMedia).padStart(8), f(m.velMediana).padStart(10),
          f(m.testigoMedia).padStart(15), f(m.inmoviles).padStart(7), f(m.exitoSaltos).padStart(13),
          f(m.movSobreIngreso).padStart(12), f(m.capMediana).padStart(10),
        ].join(' '));
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
      hilo.once('exit', () => { activos--; lanzar(); });
    };
    for (let h = 0; h < hilos; h++) lanzar();
  });

  const p = finales.get(semillas[0]).p;
  console.log(`# ${JSON.stringify(parametros)}  barreras: ${nombreDeBarreras(barreras)}`);
  console.log(`# ${semillas.length} semillas (${semillas.join(', ')}), ${anios} años; muertes de los últimos ${medida} años`);
  console.log(`# Una casilla son ${f(180 / p.filas)}° de latitud y ${f(360 / p.columnas)}° de longitud. Un día son ${p.ciclosPorDia} ciclos.`);

  // Estado de la población en los años de medida.
  console.log(`\nMedia de los últimos ${medida} años (la velocidad se compara con el gen testigo, que muta igual y no hace nada)`);
  console.log(['semilla', 'ocupación', 'v media', 'v mediana', 'testigo', 'inmóviles', 'éxito saltos', 'mov/ingreso', 'C mediana'].map((t) => t.padStart(12)).join(' '));
  for (const s of semillas) {
    const ult = porAnio.get(s).slice(-medida);
    const m = (k) => ult.reduce((a, x) => a + x[k], 0) / ult.length;
    console.log([String(s), f(m('ocupacion')), f(m('velMedia')), f(m('velMediana')), f(m('testigoMedia')),
      f(m('inmoviles')), f(m('exitoSaltos')), f(m('movSobreIngreso')), f(m('capMediana'))].map((t) => t.padStart(12)).join(' '));
  }

  // Todas las muertes juntas, columna a columna.
  const total = semillas.reduce((a, s) => a + finales.get(s).datos.edad.length, 0);
  const d = Object.fromEntries(CAMPOS.map((c) => [c, new Float32Array(total)]));
  let desde = 0;
  console.log('\nMuertes medidas');
  for (const s of semillas) {
    const fin = finales.get(s);
    const n = fin.datos.edad.length;
    for (const c of CAMPOS) d[c].set(fin.datos[c], desde);
    const idx = Array.from({ length: n }, (_, k) => desde + k);
    let suma = 0;
    for (const i of idx) suma += Math.hypot(d.dx[i], d.dy[i]);
    console.log(`  semilla ${s}: ${n} (y ${fin.fundadores} fundadores, que no cuentan); desplazamiento neto medio ${f(suma / n)} casillas`);
    desde += n;
  }
  const todos = Array.from({ length: total }, (_, k) => k);
  const D = p.ciclosPorDia;
  resumen('TODOS', d, todos, p);
  resumen('Los que viven menos de 1 día', d, todos.filter((i) => d.edad[i] < D), p);
  resumen('Los que viven 100 días o más', d, todos.filter((i) => d.edad[i] >= 100 * D), p);
  const especies = new Set(d.especie);
  if (especies.size > 1) {
    for (let e = 0; e < ESPECIES.length; e++) {
      if (especies.has(e)) resumen(`Especie: ${ESPECIES[e]}`, d, todos.filter((i) => d.especie[i] === e), p);
    }
  }
  console.error(`Total: ${((performance.now() - inicio) / 1000).toFixed(0)} s`);
}

if (!isMainThread) simular(workerData);
else if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
