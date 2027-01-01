// Longitud óptima del cromosoma (experimento 19): si insertar y borrar letras es una mutación
// más y cada letra cuesta energía, ¿a qué longitud llega la población? Ejecuta varias semillas en
// paralelo y saca un informe: letras por organismo, cuántas de ellas hacen algo, niveles de las
// capacidades y si la longitud ha dejado de moverse.
//
//   node herramientas/longitud-cromosoma.mjs --parametros archivo.json [--semillas 1,2,3,4,5,6] [--anios 100]
//        [--muestra 20] [--hilos N] [--salida archivo.csv] [--cadaCsv 5] [--resumenes archivo.json] [clave=valor ...]
//
//   --muestra    cada cuántos días simulados se toma una muestra
//   --cadaCsv    en el CSV se escribe una de cada tantas muestras (el informe usa todas)
//   --resumenes  archivo JSON con el resumen de cada semilla, para comparar series
//
// Definiciones (están también en la ficha):
//   letras     longitud del cromosoma, media de la población en la segunda mitad de la simulación.
//   útiles     letras que ocupan las copias que cuentan (17 cada una) de las capacidades que tiene
//              el organismo, sin la que no hace nada. Las compartidas se cuentan una vez.
//   de más     las demás letras.
//   deriva     letras de media en el último cuarto menos en el tercero: cuánto se movía aún.
//
// Misma semilla y mismos parámetros dan el mismo informe.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { activas, nivelesDe, letrasUtiles } from '../js/motor/cromosoma.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

const NOMBRES = {
  fotosintesis: 'fotosíntesis', neutra: 'sin efecto', ataque: 'ataque', defensa: 'defensa',
  movilidad: 'movilidad', reproduccion: 'reproducción',
  toxico1: 'resistencia 1', toxico2: 'resistencia 2', nutriente1: 'absorción 1', nutriente2: 'absorción 2',
  ataque2: 'ataque 2', defensa2: 'defensa 2', ataque3: 'ataque 3', defensa3: 'defensa 3', ataque4: 'ataque 4', defensa4: 'defensa 4',
  almacen: 'almacén', umbral: 'umbral', reserva: 'dote', distancia: 'distancia', longevidad: 'longevidad',
};

export const media = (v) => {
  const w = v.filter(Number.isFinite);
  return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN;
};
export const errorTipico = (v) => {
  const w = v.filter(Number.isFinite);
  if (w.length < 2) return NaN;
  const m = media(w);
  return Math.sqrt(w.reduce((a, b) => a + (b - m) * (b - m), 0) / (w.length - 1) / w.length);
};

/** «media ± error típico» de los valores de las semillas, con `n` cifras en la media. */
export const mediaConError = (v, n = 4) => {
  const con = v.filter(Number.isFinite).length;
  const falta = con > 0 && con < v.length ? ` (n = ${con} de ${v.length})` : '';
  return `${f(media(v), n)} ± ${f(errorTipico(v), 2)}${falta}`;
};

/** Medidas del estado actual. No gasta azar ni cambia nada del mundo. */
export function medir(mundo, caps) {
  const N = mundo.N;
  const letras = Array.from(mundo.letras.subarray(0, N)).sort((a, b) => a - b);
  const cuantil = (q) => (N > 0 ? letras[Math.min(N - 1, Math.floor(q * N))] : NaN);
  let suma = 0, suma2 = 0, utiles = 0, tope = 0, energia = 0;
  const nivel = Object.fromEntries(caps.map((c) => [c, 0]));
  const con = Object.fromEntries(caps.map((c) => [c, 0]));
  for (let i = 0; i < N; i++) {
    const L = mundo.letras[i];
    suma += L;
    suma2 += L * L;
    if (L === mundo.largoCromosoma) tope++;
    utiles += letrasUtiles(mundo, i, caps);
    energia += mundo.energia[i];
    const niveles = nivelesDe(mundo, i);
    for (const c of caps) {
      nivel[c] += niveles[c];
      if (niveles[c] > 0) con[c]++;
    }
  }
  const porN = (x) => (N > 0 ? x / N : NaN);
  for (const c of caps) { nivel[c] = porN(nivel[c]); con[c] = porN(con[c]); }
  const m = porN(suma);
  const k = mundo.cont;
  return {
    N, ocupacion: N / (mundo.n * mundo.m),
    letras: m, desviacion: Math.sqrt(Math.max(0, porN(suma2) - m * m)),
    minimo: cuantil(0), p10: cuantil(0.1), mediana: cuantil(0.5), p90: cuantil(0.9), maximo: N > 0 ? letras[N - 1] : NaN,
    utiles: porN(utiles), tope: porN(tope), nivel, con, energia: porN(energia),
    nacimientos: k.nacimientos, depredacion: k.muertesDepredacion, inanicion: k.muertesInanicion, azar: k.muertesAzar,
    arranque: mundo.arranque.activo,
  };
}

function simular({ parametros, semilla, anios, muestra }) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  const caps = activas(mundo.p);
  const D = mundo.p.ciclosPorDia;
  const A = mundo.p.diasPorAnio;
  const total = Math.round(anios * A);
  parentPort.postMessage({ tipo: 'muestra', semilla, dia: 0, ...medir(mundo, caps) });
  for (let dia = 1; dia <= total; dia++) {
    avanzar(mundo, D);
    const extinta = mundo.N === 0 && !mundo.arranque.activo;
    if (dia % muestra === 0 || dia === total || extinta) {
      parentPort.postMessage({ tipo: 'muestra', semilla, dia, ...medir(mundo, caps) });
    }
    if (extinta) { parentPort.postMessage({ tipo: 'extincion', semilla, dia }); break; }
  }
  parentPort.postMessage({ tipo: 'fin', semilla, finArranque: mundo.arranque.activo ? null : mundo.arranque.diaFin });
}

/** Resumen de una semilla (segunda mitad de la simulación) a partir de sus muestras. `A`: días por año. */
export function resumirSemilla(semilla, serie, anios, A, caps) {
  const entre = (muestras, desde, hasta) => muestras.filter((x) => x.dia > desde * A && x.dia <= hasta * A && x.N > 0);
  const { muestras, extincion, finArranque } = serie;
  const encendida = finArranque !== null;
  const vale = encendida && extincion === null;
  const m = vale ? entre(muestras, anios / 2, anios) : [];
  const de = (g) => media(m.map(g));
  const ultima = muestras[muestras.length - 1];
  const primera = m.length ? m[0] : null;
  const muertes = primera ? ['depredacion', 'inanicion', 'azar'].map((k) => ultima[k] - primera[k]) : [NaN, NaN, NaN];
  const enTramo = (a, b) => (vale ? media(entre(muestras, anios * a, anios * b).map((x) => x.letras)) : NaN);
  return {
    semilla, extincion, finArranque,
    letras: de((x) => x.letras), utiles: de((x) => x.utiles), deMas: de((x) => x.letras - x.utiles),
    desviacion: de((x) => x.desviacion), p10: de((x) => x.p10), p90: de((x) => x.p90), tope: de((x) => x.tope),
    cuartos: [enTramo(0, 0.25), enTramo(0.25, 0.5), enTramo(0.5, 0.75), enTramo(0.75, 1)],
    deriva: enTramo(0.75, 1) - enTramo(0.5, 0.75),
    ocupacion: de((x) => x.ocupacion), energia: de((x) => x.energia),
    depredacion: muertes[0] / (muertes[0] + muertes[1] + muertes[2]),
    nacimientosPorAnio: primera ? ((ultima.nacimientos - primera.nacimientos) / (de((x) => x.N) * (ultima.dia - primera.dia))) * A : NaN,
    nivel: Object.fromEntries(caps.map((c) => [c, de((x) => x.nivel[c])])),
    con: Object.fromEntries(caps.map((c) => [c, de((x) => x.con[c])])),
  };
}

export async function programa(argumentos) {
  const { parametros, opciones } = leerArgumentos(argumentos, {
    semillas: [1, 2, 3, 4, 5, 6], anios: 100, muestra: 20, cadaCsv: 5,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)), salida: null, resumenes: null,
  });
  const { anios, muestra, hilos } = opciones;
  const semillas = [...opciones.semillas].sort((a, b) => a - b);
  const p = crearMundo(parametros, 1).p;
  if (p.cromosoma !== 'si') { console.error('Hace falta cromosoma = si.'); process.exit(1); }
  const caps = activas(p);
  const A = p.diasPorAnio;

  const series = new Map(semillas.map((s) => [s, { muestras: [], extincion: null, finArranque: null }]));
  const cola = [...semillas];
  await new Promise((resolver, rechazar) => {
    let enMarcha = 0;
    const lanzar = () => {
      while (enMarcha < hilos && cola.length > 0) {
        const semilla = cola.shift();
        enMarcha++;
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios, muestra } });
        const serie = series.get(semilla);
        let anioVisto = 0;
        w.on('message', (x) => {
          if (x.tipo === 'muestra') {
            serie.muestras.push(x);
            const anio = Math.floor(x.dia / A);
            if (anio > anioVisto) {
              anioVisto = anio;
              console.error(`semilla ${semilla} año ${anio}: N ${x.N} letras ${f(x.letras)} [${x.minimo}-${x.maximo}] útiles ${f(x.utiles)} `
                + caps.map((c) => `${c.slice(0, 5)} ${f(x.nivel[c], 2)}`).join(' ') + (x.arranque ? ' (arranque)' : ''));
            }
          } else if (x.tipo === 'extincion') serie.extincion = x.dia;
          else serie.finArranque = x.finArranque;
        });
        w.on('error', rechazar);
        w.on('exit', () => { enMarcha--; if (enMarcha === 0 && cola.length === 0) resolver(); else lanzar(); });
      }
    };
    lanzar();
  });

  // --- Resumen de cada semilla.
  const resumenes = semillas.map((semilla) => resumirSemilla(semilla, series.get(semilla), anios, A, caps));

  // --- Informe.
  const lineas = [];
  lineas.push('# Longitud del cromosoma (experimento 19)');
  lineas.push(`# ${p.columnas}×${p.filas}, ${anios} años, semillas ${semillas.join(',')}, muestra cada ${muestra} días`);
  lineas.push(`# longitudCromosoma=${p.longitudCromosoma} mutacionLetra=${p.mutacionLetra} mutacionLongitudCiclo=${p.mutacionLongitudCiclo} mutacionLongitud=${p.mutacionLongitud} costeLetra=${p.costeLetra} longitudMaxima=${p.longitudMaxima}`);
  lineas.push(`# ganancia=${p.ganancia} mortalidad=${p.mortalidad} capacidades: ${caps.map((c) => NOMBRES[c]).join(', ')} toxicos=${p.toxicos} nutrientes=${p.nutrientes} repartoSustancias=${p.repartoSustancias}`);
  lineas.push('');
  lineas.push('Segunda mitad de la simulación. deriva = último cuarto menos tercero.');
  lineas.push('semilla | letras | útiles | de más | desv. en la población | cuartos 1 / 2 / 3 / 4 | deriva | ocupación | muertes por depredación | nacim. por organismo y año | fin arranque (día) | extinción (día)');
  for (const r of resumenes) {
    lineas.push([r.semilla, f(r.letras, 4), f(r.utiles), f(r.deMas), f(r.desviacion), r.cuartos.map((x) => f(x, 4)).join(' / '), f(r.deriva),
      f(r.ocupacion), f(r.depredacion), f(r.nacimientosPorAnio), r.finArranque ?? 'no acaba', r.extincion ?? '—'].join(' | '));
  }
  const conError = (g, n = 4) => mediaConError(resumenes.map(g), n);
  lineas.push('');
  lineas.push(`Letras: ${conError((r) => r.letras)}   Útiles: ${conError((r) => r.utiles)}   De más: ${conError((r) => r.deMas)}   Deriva: ${conError((r) => r.deriva, 3)}`);
  lineas.push('');
  lineas.push('capacidad | nivel medio (0 a 14) | organismos que la tienen');
  for (const c of caps) lineas.push(`${NOMBRES[c]} | ${conError((r) => r.nivel[c], 3)} | ${conError((r) => r.con[c], 3)}`);
  if (resumenes.some((r) => r.tope > 0)) lineas.push(`\nOJO: hay organismos en el tope de ${p.longitudMaxima} letras: ${resumenes.map((r) => f(r.tope)).join(', ')}`);
  console.log(lineas.join('\n'));

  if (opciones.salida) {
    const cab = ['semilla', 'anio', 'N', 'letras', 'desviacion', 'minimo', 'p10', 'mediana', 'p90', 'maximo', 'utiles', ...caps.map((c) => `nivel_${c}`), 'depredados', 'nacimientos'];
    const filas = [cab.join(';')];
    for (const s of semillas) {
      series.get(s).muestras.forEach((x, k, todas) => {
        if (k % opciones.cadaCsv !== 0 && k !== todas.length - 1) return;
        filas.push([s, num(x.dia / A), x.N, ...[x.letras, x.desviacion, x.minimo, x.p10, x.mediana, x.p90, x.maximo, x.utiles].map(num),
          ...caps.map((c) => num(x.nivel[c])), x.depredacion, x.nacimientos].join(';'));
      });
    }
    writeFileSync(opciones.salida, filas.join('\n') + '\n');
  }
  if (opciones.resumenes) {
    writeFileSync(opciones.resumenes, JSON.stringify({ parametros: p, anios, muestra, resumenes }, null, 1) + '\n');
  }
}

if (!isMainThread) simular(workerData);
else if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
