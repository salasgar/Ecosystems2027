// Competencia entre especies (experimentos 2 y 3). Ejecuta varias semillas en
// paralelo y sigue, año a año, cuántos organismos quedan de cada especie y cómo
// evolucionan su velocidad, su rumbo y su fidelidad, hasta que solo queda una
// especie o se acaban los años. Si se empieza con una sola especie, sigue hasta
// el final (sirve para ver evolucionar sus genes sin competencia).
//
//   node herramientas/especies.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 60] [--media 5] [--hilos 6] [--salida archivo.csv] [--barreras archivo.txt|ninguna]
//        [clave=valor ...]
//
// Barreras: las del --barreras, o el barreras.txt junto al --parametros (si lo hay).
//
// Al final da también dónde vive cada especie: su reparto por latitud en cada
// estación, promediado sobre los últimos `--media` años.
//
// Ejemplo: node herramientas/especies.mjs --parametros experimentos/02-dos-especies/parametros.json
//
// Por la salida de errores va el seguimiento año a año; por la estándar, el
// resumen final (qué especie se extingue y cuándo, en cada semilla).

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar, ESPECIES, ERRANTE, HEREDERO } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { diasDeSolsticio } from '../js/motor/astronomia.js';
import { cargarBarrerasTexto } from '../js/motor/barreras.js';
import { leerArgumentos, ponerBarreras, nombreDeBarreras, cifras as f, numeroCsv as num } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

const E = ESPECIES.length;
const DECILES = 10;
const BANDAS = 8; // franjas de latitud de 22,5°, de norte a sur
const ESTACIONES = [
  ['junio', 'Solsticio de junio (verano en el norte)'],
  ['septiembre', 'Equinoccio de septiembre'],
  ['diciembre', 'Solsticio de diciembre (verano en el sur)'],
  ['marzo', 'Equinoccio de marzo'],
];

/** Organismos de cada especie en cada franja de latitud: perfil[franja][especie]. */
export function perfil(mundo) {
  const p = Array.from({ length: BANDAS }, () => new Array(E).fill(0));
  for (let i = 0; i < mundo.N; i++) p[Math.floor((mundo.fila[i] * BANDAS) / mundo.m)][mundo.especie[i]]++;
  return p;
}

/** Recuento por especie en el estado actual. */
export function recuento(mundo) {
  const r = {
    n: new Array(E).fill(0),        // organismos
    vel: new Array(E).fill(0),      // velocidad media
    inmoviles: new Array(E).fill(0), // fracción con velocidad exactamente 0
    // Rumbo, entre los que se mueven (v > 0) de las especies con rumbo:
    senAbs: new Array(E).fill(0),   // media de |sen rumbo|: cuánto tiran al norte o al sur (al azar, 0,637)
    cos: new Array(E).fill(0),      // media de cos rumbo: > 0 tiran al este, < 0 al oeste (al azar, 0)
    fidelidad: NaN,                 // media del gen de fidelidad de los herederos
    fidelidadDeciles: new Array(DECILES).fill(0), // su reparto: fracción en [0; 0,1), [0,1; 0,2)…
  };
  const moviles = new Array(E).fill(0);
  let sumaFid = 0;
  for (let i = 0; i < mundo.N; i++) {
    const e = mundo.especie[i];
    const v = mundo.vel[i];
    r.n[e]++;
    r.vel[e] += v;
    if (v === 0) r.inmoviles[e]++;
    if (e !== ERRANTE && v > 0) {
      moviles[e]++;
      r.senAbs[e] += Math.abs(Math.sin(mundo.rumbo[i]));
      r.cos[e] += Math.cos(mundo.rumbo[i]);
    }
    if (e === HEREDERO) {
      const h = mundo.fidelidad[i];
      sumaFid += h;
      r.fidelidadDeciles[Math.min(DECILES - 1, Math.floor(h * DECILES))]++;
    }
  }
  for (let e = 0; e < E; e++) {
    r.vel[e] = r.n[e] > 0 ? r.vel[e] / r.n[e] : NaN;
    r.inmoviles[e] = r.n[e] > 0 ? r.inmoviles[e] / r.n[e] : NaN;
    r.senAbs[e] = moviles[e] > 0 ? r.senAbs[e] / moviles[e] : NaN;
    r.cos[e] = moviles[e] > 0 ? r.cos[e] / moviles[e] : NaN;
  }
  if (r.n[HEREDERO] > 0) {
    r.fidelidad = sumaFid / r.n[HEREDERO];
    r.fidelidadDeciles = r.fidelidadDeciles.map((c) => c / r.n[HEREDERO]);
  }
  return r;
}

/** Simula hasta `anios` años y avisa al acabar cada uno. Para cuando queda una sola especie. */
function simular({ parametros, semilla, anios, barreras }) {
  const mundo = crearMundo(parametros, semilla);
  ponerBarreras(mundo, barreras);
  sembrar(mundo);
  const A = mundo.p.diasPorAnio;
  const D = mundo.p.ciclosPorDia;
  const [junio, diciembre] = diasDeSolsticio(A);
  const diaDe = { [junio]: 'junio', [Math.floor(A / 2)]: 'septiembre', [diciembre]: 'diciembre', [A]: 'marzo' };
  let r = recuento(mundo);
  const presentes = r.n.map((n) => n > 0);
  const iniciales = presentes.filter(Boolean).length;
  // Con varias especies se para cuando queda una sola; con una, cuando no queda nadie.
  const terminado = (vivas) => vivas === 0 || (iniciales > 1 && vivas <= 1);
  const extincion = new Array(E).fill(null); // día en que se extingue cada especie
  parentPort.postMessage({ semilla, anio: 0, dia: 0, ...r, extincion: [...extincion] });
  for (let anio = 1; anio <= anios; anio++) {
    // Día a día, para saber en qué día se extingue cada especie.
    let dia = (anio - 1) * A;
    let vivas = 0;
    const perfiles = {}; // el reparto por latitud al llegar a cada estación
    for (let d = 0; d < A; d++) {
      avanzar(mundo, D);
      dia++;
      if (diaDe[d + 1]) perfiles[diaDe[d + 1]] = perfil(mundo);
      r = recuento(mundo);
      vivas = 0;
      for (let e = 0; e < E; e++) {
        if (r.n[e] > 0) vivas++;
        else if (presentes[e] && extincion[e] === null) extincion[e] = dia;
      }
      if (terminado(vivas)) break;
    }
    const fin = terminado(vivas);
    parentPort.postMessage({ semilla, anio, dia, ...r, extincion: [...extincion], fin, perfiles });
    if (fin) return;
  }
}

export async function programa(argumentos) {
  const { parametros, opciones, barreras } = leerArgumentos(argumentos, {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 60,
    media: 5,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
    salida: null,
  });
  const { semillas, anios, media, hilos, salida } = opciones;
  const pValidos = crearMundo(parametros, 1).p;
  const diasPorAnio = pValidos.diasPorAnio;

  const historia = new Map(semillas.map((s) => [s, []]));
  const inicio = performance.now();
  const ancho = 11;
  console.error(`# ${JSON.stringify(parametros)}  ${semillas.length} semillas, hasta ${anios} años, ${hilos} hilos`);
  console.error(['semilla', 'año',
    ...ESPECIES.map((n) => `N ${n}`.slice(0, ancho - 1)),
    ...ESPECIES.map((n) => `v ${n}`.slice(0, ancho - 1)),
    'fidelidad', '|sen| rumbo', '|sen| hered',
  ].map((t, k) => t.padStart(k < 2 ? 7 : ancho)).join(' '));

  let siguiente = 0;
  await new Promise((resolver) => {
    let activos = 0;
    const lanzar = () => {
      if (siguiente >= semillas.length) { if (activos === 0) resolver(); return; }
      const semilla = semillas[siguiente++];
      activos++;
      const hilo = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios, barreras: barreras?.texto ?? null } });
      hilo.on('message', (m) => {
        historia.get(m.semilla).push(m);
        console.error([
          String(m.semilla).padStart(7), String(m.anio).padStart(7),
          ...m.n.map((n) => String(n).padStart(ancho)),
          ...m.vel.map((v) => f(v).padStart(ancho)),
          f(m.fidelidad).padStart(ancho), f(m.senAbs[1]).padStart(ancho), f(m.senAbs[2]).padStart(ancho),
        ].join(' '));
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
      hilo.once('exit', () => { activos--; lanzar(); });
    };
    for (let h = 0; h < hilos; h++) lanzar();
  });

  // Resumen: qué pasó en cada semilla.
  console.log(`# ${JSON.stringify(parametros)}  barreras: ${nombreDeBarreras(barreras)}`);
  console.log(`# ${semillas.length} semillas, hasta ${anios} años de ${diasPorAnio} días`);
  console.log('\nsemilla  resultado');
  for (const s of semillas) {
    const h = historia.get(s);
    const u = h[h.length - 1];
    const total = u.n.reduce((a, b) => a + b, 0);
    const extintas = ESPECIES.map((nombre, e) => [nombre, u.extincion[e]])
      .filter(([, dia]) => dia !== null).sort((a, b) => a[1] - b[1])
      .map(([nombre, dia]) => `${nombre} (día ${dia}, año ${f(dia / diasPorAnio)})`);
    const vivas = ESPECIES.map((nombre, e) => [nombre, u.n[e]]).filter(([, n]) => n > 0)
      .map(([nombre, n]) => `${nombre} ${n} (${f(100 * n / total)} %)`);
    const partes = [];
    if (extintas.length) partes.push(`se extinguen: ${extintas.join(', ')}`);
    partes.push(vivas.length ? `${u.fin ? 'quedan' : `tras ${u.anio} años conviven`}: ${vivas.join(', ')}` : 'no queda nadie');
    console.log(`${String(s).padStart(7)}  ${partes.join('; ')}`);
  }

  // Estado al final de cada semilla.
  console.log('\nAl final de cada semilla (velocidad media; inmóviles = fracción con velocidad 0;');
  console.log('|sen rumbo| = cuánto tiran al norte o al sur los que se mueven: al azar sería 0,637;');
  console.log('cos rumbo: mayor que 0 tiran al este, menor al oeste, al azar sería 0)');
  console.log(['semilla', 'especie', 'N', 'velocidad', 'inmóviles', '|sen rumbo|', 'cos rumbo'].map((t) => t.padStart(12)).join(' '));
  for (const s of semillas) {
    const u = historia.get(s).at(-1);
    for (let e = 0; e < E; e++) {
      if (u.n[e] === 0) continue;
      console.log([String(s), ESPECIES[e], String(u.n[e]), f(u.vel[e]), f(u.inmoviles[e], 2), f(u.senAbs[e]), f(u.cos[e], 2)].map((t) => t.padStart(12)).join(' '));
    }
  }
  if (semillas.some((s) => historia.get(s).at(-1).n[HEREDERO] > 0)) {
    console.log('\nFidelidad al rumbo de los herederos al final (sin selección: media 0,5 y un 10 % en cada tramo)');
    console.log(['semilla', 'media', ...Array.from({ length: DECILES }, (_, k) => `${k / 10}–${(k + 1) / 10}`.replace(/\./g, ','))].map((t) => t.padStart(9)).join(' '));
    for (const s of semillas) {
      const u = historia.get(s).at(-1);
      if (u.n[HEREDERO] === 0) continue;
      console.log([String(s), f(u.fidelidad), ...u.fidelidadDeciles.map((d) => `${f(100 * d, 2)} %`)].map((t) => t.padStart(9)).join(' '));
    }
  }
  // Dónde vive cada especie: reparto por latitud y estación, últimos `media` años de cada semilla.
  const casillasPorFranja = (pValidos.columnas * pValidos.filas) / BANDAS;
  const grados = (k) => 90 - (k * 180) / BANDAS;
  const nombreFranja = (b) => {
    const [a, z] = [grados(b), grados(b + 1)];
    const txt = (g) => String(Math.abs(g)).replace('.', ',');
    return a > 0 ? `${txt(z)}–${txt(a)}° N` : `${txt(a)}–${txt(z)}° S`;
  };
  console.log(`\nDónde vive cada especie: franjas de latitud de ${String(180 / BANDAS).replace('.', ',')}°, media de los últimos ${media} años de todas las semillas`);
  console.log('(ocupación = casillas ocupadas de la franja; lo demás, reparto de sus organismos entre las especies)');
  for (const [clave, titulo] of ESTACIONES) {
    const suma = Array.from({ length: BANDAS }, () => new Array(E).fill(0));
    let muestras = 0;
    for (const s of semillas) {
      for (const m of historia.get(s).slice(-media)) {
        const pf = m.perfiles && m.perfiles[clave];
        if (!pf) continue;
        muestras++;
        for (let b = 0; b < BANDAS; b++) for (let e = 0; e < E; e++) suma[b][e] += pf[b][e];
      }
    }
    if (muestras === 0) continue;
    console.log(`\n${titulo}`);
    console.log(['franja', 'ocupación', ...ESPECIES].map((t) => t.padStart(13)).join(' '));
    for (let b = 0; b < BANDAS; b++) {
      const total = suma[b].reduce((a, c) => a + c, 0);
      console.log([nombreFranja(b), `${f(100 * total / (muestras * casillasPorFranja))} %`,
        ...suma[b].map((c) => (total > 0 ? `${f(100 * c / total)} %` : '—'))].map((t) => t.padStart(13)).join(' '));
    }
  }
  console.error(`Total: ${((performance.now() - inicio) / 1000).toFixed(0)} s`);

  if (salida) {
    // CSV para hoja de cálculo en español: «;» y coma decimal. Una fila por semilla y año.
    const clave = ['errantes', 'conRumbo', 'herederos', 'porTramos', 'conGiro']; // en el orden de ESPECIES
    const filas = [['semilla', 'anio', 'dia',
      ...clave.map((c) => `n_${c}`), ...clave.map((c) => `vel_${c}`), ...clave.map((c) => `inmoviles_${c}`),
      'senAbs_conRumbo', 'senAbs_herederos', 'cos_conRumbo', 'cos_herederos', 'fidelidad',
      ...Array.from({ length: DECILES }, (_, k) => `fidelidad_decil${k + 1}`), 'barreras'].join(';')];
    for (const s of semillas) {
      for (const m of historia.get(s)) {
        filas.push([m.semilla, m.anio, m.dia, ...m.n, ...m.vel.map(num), ...m.inmoviles.map(num),
          num(m.senAbs[1]), num(m.senAbs[2]), num(m.cos[1]), num(m.cos[2]), num(m.fidelidad),
          ...m.fidelidadDeciles.map(num), nombreDeBarreras(barreras)].join(';'));
      }
    }
    writeFileSync(salida, filas.join('\n') + '\n');
    console.error(`Escrito ${salida}`);
  }
}

if (!isMainThread) simular(workerData);
else if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
