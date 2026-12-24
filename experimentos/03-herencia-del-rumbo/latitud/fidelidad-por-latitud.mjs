// Fidelidad por franja de latitud (montaje «solo herederos» del experimento 3).
// Cuatro censos al año (cada cuarto de año); por franja de 22,5°: organismos y fidelidad media.
//   node experimentos/03-herencia-del-rumbo/latitud/fidelidad-por-latitud.mjs . salida.csv [años]
// (desde la raíz del repositorio; el primer argumento es la raíz). Montajes: con estaciones (la
// inclinación del experimento 3) y sin estaciones (inclinación 0); semillas 1-6; tablero 64 × 32.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const BANDAS = 8;
if (!isMainThread) {
  const { raiz, parametros, semilla, anios, etiqueta } = workerData;
  const { crearMundo, sembrar } = await import(`${raiz}/js/motor/mundo.js`);
  const { avanzar } = await import(`${raiz}/js/motor/ciclo.js`);
  const m = crearMundo(parametros, semilla);
  sembrar(m);
  const D = m.p.ciclosPorDia, A = m.p.diasPorAnio;
  const cuarto = Math.round(A / 4) * D;
  const filas = [];
  const censo = (anio, q) => {
    const n = new Float64Array(BANDAS), s = new Float64Array(BANDAS);
    for (let i = 0; i < m.N; i++) { const b = Math.floor((m.fila[i] * BANDAS) / m.m); n[b]++; s[b] += m.fidelidad[i]; }
    filas.push([etiqueta, semilla, anio, q, ...Array.from(n), ...Array.from(s, (x, b) => (n[b] ? x / n[b] : NaN))]);
  };
  censo(0, 0);
  for (let anio = 0; anio < anios; anio++) {
    for (let q = 1; q <= 4; q++) { avanzar(m, q < 4 ? cuarto : A * D - 3 * cuarto); censo(anio + (q === 4 ? 1 : 0), q % 4); }
    if (anio % 20 === 19) parentPort.postMessage({ progreso: `${etiqueta} semilla ${semilla} año ${anio + 1}` });
  }
  parentPort.postMessage({ filas });
} else {
  const raiz = process.argv[2], salida = process.argv[3];
  const base = JSON.parse(readFileSync(`${raiz}/experimentos/03-herencia-del-rumbo/parametros.json`, 'utf8')).parametros;
  const p0 = { ...base, fraccionConRumbo: 0, fraccionHerederos: 1, columnas: 64, filas: 32 };
  const trabajos = [];
  for (const [etiqueta, inclinacion] of [['estaciones', base.inclinacion], ['sin-estaciones', 0]])
    for (const semilla of [1, 2, 3, 4, 5, 6]) trabajos.push({ raiz, parametros: { ...p0, inclinacion }, semilla, anios: Number(process.argv[4] ?? 200), etiqueta });
  const todas = [];
  const hilo = () => new Promise((fin) => {
    const sig = () => {
      const t = trabajos.shift(); if (!t) return fin();
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: t });
      w.on('message', (x) => { if (x.progreso) console.error(x.progreso); else todas.push(...x.filas); });
      w.on('error', (e) => { console.error(e); process.exitCode = 1; });
      w.on('exit', sig);
    };
    sig();
  });
  await Promise.all(Array.from({ length: 7 }, hilo));
  const cab = ['montaje', 'semilla', 'anio', 'cuarto', ...Array.from({ length: BANDAS }, (_, b) => `n${b}`), ...Array.from({ length: BANDAS }, (_, b) => `fid${b}`)];
  writeFileSync(salida, [cab.join(';'), ...todas.map((f) => f.map((v) => (typeof v === 'number' ? String(v).replace('.', ',') : v)).join(';'))].join('\n') + '\n');
  console.error('escrito', salida);
}
