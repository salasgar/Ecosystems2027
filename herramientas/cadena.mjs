// Cadena trófica (experimento 4). Ejecuta varias semillas en paralelo y sigue,
// año a año, cuántos organismos hay de cada especie (plantas; herbívoros y
// carnívoros de cada modalidad de movimiento) y cómo evolucionan sus genes.
//
//   node herramientas/cadena.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 20] [--censo-dias 0] [--hilos 6] [--salida archivo.csv]
//        [--pareja-anio -1] [--pareja-densidad 0.01]
//        [--barreras archivo.txt|ninguna] [clave=valor ...]
//
// Barreras: las del --barreras, o el barreras.txt junto al --parametros (si lo hay).
//
// Diseño por parejas (--pareja-anio Y ≥ 0): cada semilla se simula Y años tal
// cual (sin carnívoros, si densidadCarnivoros = 0) y desde ese mismo estado
// salen dos ramas de --anios años: «sin» sigue igual y «con» recibe carnívoros
// con densidad --pareja-densidad. Las dos ramas parten del mismo mundo. Con
// Y = 0 se separan nada más sembrar.
//
// --censo-dias N: un censo cada N días (por defecto, uno al año). Las
// extinciones se dan en días desde el principio.
//
// Con diasArranque > 0 (reposición en el arranque), las especies de un nivel no
// cuentan como extinguidas hasta que acaba su arranque: las plantas y los herbívoros, desde
// la siembra; los carnívoros, desde que se siembran o se introducen. Durante el
// arranque la simulación no se para aunque se queden sin animales.
//
// Por la salida de errores va el seguimiento año a año; por la estándar, el
// resumen: en qué año se extingue cada especie, en cada semilla y rama.
// --salida escribe un CSV (punto y coma, coma decimal) con una fila por año.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  crearMundo, sembrar, introducir, censoCadena, enArranque, NIVELES, ESPECIES,
  PLANTA, HERBIVORO, CARNIVORO, CON_RUMBO,
} from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import { estadoDeMundo, mundoDeEstado } from '../js/motor/serializar.js';
import { leerArgumentos, ponerBarreras, nombreDeBarreras, cifras as f, numeroCsv as num } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

/** Las especies que se siguen: [nivel, especie, nombre corto]. */
const MOVIMIENTOS = [0, 2, 3, 4]; // errante, heredero, por tramos, con giro (no «con rumbo»)
const CORTO = ['err', 'con rumbo', 'her', 'tra', 'giro'];
const SEGUIDAS = [[PLANTA, 0, 'plantas']];
for (const nv of [HERBIVORO, CARNIVORO]) {
  for (const e of MOVIMIENTOS) SEGUIDAS.push([nv, e, `${nv === HERBIVORO ? 'H' : 'C'}-${CORTO[e]}`]);
}
void CON_RUMBO;

export const mediana = (a) => {
  if (a.length === 0) return NaN;
  a.sort((x, y) => x - y);
  const k = a.length >> 1;
  return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2;
};

/** Censo y medianas de los genes de cada especie seguida. */
export function resumen(mundo) {
  const censo = censoCadena(mundo);
  const genes = SEGUIDAS.map(() => ({ vel: [], fid: [], tramo: [], giro: [], fuerza: [], dist: [] }));
  const indice = new Map(SEGUIDAS.map(([nv, e], k) => [nv * 10 + e, k]));
  for (let i = 0; i < mundo.N; i++) {
    const k = indice.get(mundo.nivel[i] * 10 + mundo.especie[i]);
    if (k === undefined) continue;
    const g = genes[k];
    if (mundo.nivel[i] === PLANTA) { g.dist.push(mundo.distSemilla[i]); continue; }
    g.vel.push(mundo.vel[i]);
    if (mundo.especie[i] === 2) g.fid.push(mundo.fidelidad[i]);
    if (mundo.especie[i] === 3) g.tramo.push(mundo.tramo[i]);
    if (mundo.especie[i] === 4) g.giro.push(mundo.giro[i]);
    if (mundo.nivel[i] === CARNIVORO) g.fuerza.push(mundo.fuerza[i]);
  }
  return SEGUIDAS.map(([nv, e], k) => {
    const g = genes[k];
    return {
      n: censo[nv][e],
      vel: mediana(g.vel), fid: mediana(g.fid), tramo: mediana(g.tramo),
      giro: mediana(g.giro), fuerza: mediana(g.fuerza), dist: mediana(g.dist),
    };
  });
}

/** Simula `anios` años más, con un censo cada `cicloCenso` ciclos. */
function seguir(mundo, anios, cicloAnio, cicloCenso, filas, etiqueta) {
  const D = mundo.p.ciclosPorDia;
  const fin = mundo.t + anios * cicloAnio;
  let proximoAviso = mundo.t + cicloAnio;
  while (mundo.t < fin) {
    avanzar(mundo, Math.min(cicloCenso, fin - mundo.t));
    const r = resumen(mundo);
    filas.push({ rama: etiqueta, dia: mundo.t / D, r, cont: { ...mundo.cont } });
    if (mundo.t >= proximoAviso || mundo.t >= fin) {
      proximoAviso += cicloAnio;
      parentPort.postMessage({
        tipo: 'progreso',
        texto: `semilla ${workerData.semilla} ${etiqueta} día ${mundo.t / D}: ${r.map((x, k) => `${SEGUIDAS[k][2]} ${x.n}`).join(' · ')}`,
      });
    }
    // Sin animales ya no puede cambiar nada de lo que se mide: se para (salvo en el
    // arranque, que los repone).
    if (r.slice(1).every((x) => x.n === 0) && !enArranque(mundo)) break;
  }
}

if (!isMainThread) {
  const { parametros, semilla, anios, parejaAnio, parejaDensidad, censoDias, barreras } = workerData;
  const p = validar(parametros);
  const cicloAnio = p.ciclosPorDia * p.diasPorAnio;
  const cicloCenso = censoDias > 0 ? censoDias * p.ciclosPorDia : cicloAnio;
  const mundo = crearMundo(p, semilla);
  ponerBarreras(mundo, barreras);
  sembrar(mundo);
  const filas = [{ rama: parejaAnio >= 0 ? 'comun' : 'unica', dia: mundo.t / p.ciclosPorDia, r: resumen(mundo), cont: { ...mundo.cont } }];
  // Día en que acaba el arranque de cada nivel, por rama (negativo: no hay arranque).
  const finArranque = (m) => m.finArranque.map((t) => t / p.ciclosPorDia);
  const arranque = { unica: finArranque(mundo), sin: finArranque(mundo) };
  if (parejaAnio >= 0) {
    if (parejaAnio > 0) seguir(mundo, parejaAnio, cicloAnio, cicloCenso, filas, 'comun');
    const copia = mundoDeEstado(estadoDeMundo(mundo));
    seguir(mundo, anios, cicloAnio, cicloCenso, filas, 'sin');
    const introducidos = introducir(copia, CARNIVORO, parejaDensidad);
    arranque.con = finArranque(copia);
    parentPort.postMessage({ tipo: 'progreso', texto: `semilla ${semilla}: ${introducidos} carnívoros introducidos en el año ${parejaAnio}` });
    filas.push({ rama: 'con', dia: copia.t / p.ciclosPorDia, r: resumen(copia), cont: { ...copia.cont } });
    seguir(copia, anios, cicloAnio, cicloCenso, filas, 'con');
  } else {
    seguir(mundo, anios, cicloAnio, cicloCenso, filas, 'unica');
  }
  parentPort.postMessage({ tipo: 'fin', semilla, filas, arranque });
}

export async function programa(argumentos) {
  const { parametros, opciones: o, barreras } = leerArgumentos(argumentos, {
    semillas: [1, 2, 3, 4, 5, 6], anios: 20, hilos: Math.max(1, availableParallelism() - 2),
    salida: null, 'pareja-anio': -1, 'pareja-densidad': 0.01, 'censo-dias': 0,
  });
  const p = validar({ cadenaTrofica: 'si', ...parametros });
  if (p.cadenaTrofica !== 'si') { console.error('Esta herramienta es para la cadena trófica (cadenaTrofica=si).'); process.exit(1); }
  const resultados = new Map();
  const arranques = new Map();
  const cola = [...o.semillas];
  const archivo = fileURLToPath(import.meta.url);
  const lanzar = () => new Promise((resolver) => {
    const siguiente = () => {
      const semilla = cola.shift();
      if (semilla === undefined) { resolver(); return; }
      const w = new Worker(archivo, {
        workerData: {
          parametros: p, semilla, anios: o.anios, parejaAnio: o['pareja-anio'],
          parejaDensidad: o['pareja-densidad'], censoDias: o['censo-dias'],
          barreras: barreras?.texto ?? null,
        },
      });
      w.on('message', (m) => {
        if (m.tipo === 'progreso') console.error(m.texto);
        else { resultados.set(m.semilla, m.filas); arranques.set(m.semilla, m.arranque); }
      });
      w.on('error', (e) => { console.error(`semilla ${semilla}:`, e); process.exitCode = 1; });
      w.on('exit', siguiente);
    };
    siguiente();
  });
  await Promise.all(Array.from({ length: Math.min(o.hilos, o.semillas.length) }, lanzar));

  // --- Resumen: día de extinción de cada especie que había al empezar (o al introducirla).
  const parejas = o['pareja-anio'] >= 0;
  console.log(`# ${JSON.stringify(parametros)}`);
  if (barreras) console.log(`# barreras: ${nombreDeBarreras(barreras)}`);
  console.log(`# años: ${o.anios}${parejas ? `, por parejas desde el año ${o['pareja-anio']} (carnívoros ${o['pareja-densidad']})` : ''}`);
  if (p.diasArranque > 0) console.log(`# arranque: ${p.diasArranque} días con reposición hasta ${p.minimoArranque} por especie; las extinciones cuentan desde que acaba`);
  console.log(['semilla', 'rama', ...SEGUIDAS.map((s) => s[2])].join('\t'));
  for (const semilla of o.semillas) {
    const filas = resultados.get(semilla);
    if (!filas) continue;
    const ramas = parejas ? ['sin', 'con'] : ['unica'];
    for (const rama of ramas) {
      const serie = filas.filter((x) => x.rama === rama || x.rama === 'comun');
      const fin = arranques.get(semilla)[rama];
      const celdas = SEGUIDAS.map(([nv], k) => {
        let presente = false;
        for (const x of serie) {
          if (x.r[k].n > 0) presente = true;
          else if (presente && x.dia >= fin[nv]) return `† ${x.dia}`;
        }
        const ultimo = serie[serie.length - 1].r[k].n;
        return presente ? String(ultimo) : '—';
      });
      console.log([semilla, rama, ...celdas].join('\t'));
    }
  }
  console.log('# † d: se extinguió el día d (o antes, desde el censo anterior); un número: los que quedan al final; —: no la hubo nunca.');

  if (o.salida) {
    const cab = ['semilla', 'rama', 'dia'];
    for (const [, , nombre] of SEGUIDAS) {
      cab.push(`${nombre} n`);
      if (nombre === 'plantas') { cab.push('plantas distancia'); continue; }
      cab.push(`${nombre} vel`);
      if (nombre.endsWith('her')) cab.push(`${nombre} fidelidad`);
      if (nombre.endsWith('tra')) cab.push(`${nombre} tramo`);
      if (nombre.endsWith('giro')) cab.push(`${nombre} giro`);
      if (nombre.startsWith('C-')) cab.push(`${nombre} fuerza`);
    }
    cab.push('plantas comidas', 'ataques', 'cazas', 'semillas', 'repuestos');
    const lineas = [cab.join(';')];
    for (const semilla of o.semillas) {
      for (const x of resultados.get(semilla) ?? []) {
        const fila = [semilla, x.rama, x.dia];
        x.r.forEach((g, k) => {
          const nombre = SEGUIDAS[k][2];
          fila.push(g.n);
          if (nombre === 'plantas') { fila.push(num(g.dist)); return; }
          fila.push(num(g.vel));
          if (nombre.endsWith('her')) fila.push(num(g.fid));
          if (nombre.endsWith('tra')) fila.push(num(g.tramo));
          if (nombre.endsWith('giro')) fila.push(num(g.giro));
          if (nombre.startsWith('C-')) fila.push(num(g.fuerza));
        });
        fila.push(x.cont.plantasComidas, x.cont.ataques, x.cont.cazas, x.cont.semillas, x.cont.repuestos ?? 0);
        lineas.push(fila.join(';'));
      }
    }
    writeFileSync(o.salida, lineas.join('\n') + '\n');
    console.error(`CSV escrito en ${o.salida}`);
  }
  void f; void NIVELES; void ESPECIES;
}

if (isMainThread && esPrograma(import.meta.url)) await programa(process.argv.slice(2));
