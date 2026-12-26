// Resume lo que guarda herramientas/genealogia-cromosoma.mjs (medio giga por mundo, que se borra) sin perder lo que
// haga falta para volver a clasificar: el CRUDO lleva, comprimidos, la fila y los seis niveles de cada organismo en cada muestra.
//   node experimentos/comprobaciones-16-19/resume.mjs CARPETA SALIDA.json CRUDO.br
//
// Clasifica de dos maneras, con las definiciones del artículo salvo el nivel de fotosíntesis que cubre gastos:
//   ecuador   el mismo para todo el tablero, el de la luz uniforme (lo que hace analizar-genealogia.mjs)
//   fila      el que hace falta en cada fila con la luz media de un año
//
// CRUDO (brotli): por muestra, 7 bloques de N octetos: la fila de cada organismo y sus niveles × 10 (fotosíntesis, ataque,
// defensa, movilidad, reproducción, sin efecto), con los organismos ordenados por fila y niveles. Los N, en el JSON.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import { nivelViable } from '../../js/motor/cromosoma.js';
import { latitudDeFila } from '../../js/motor/astronomia.js';
import { nivelViablePorFila, clasificar } from './calculos.mjs';

const [carpeta, salida, crudo] = process.argv.slice(2);
const J = JSON.parse(readFileSync(join(carpeta, 'indice.json'), 'utf8'));
const p = J.parametros, niv = readFileSync(join(carpeta, 'niveles.bin')), b = readFileSync(join(carpeta, 'celdas.bin'));
if (p.filas > 256) throw new Error('la fila no cabe en un octeto');
const total = J.muestras.reduce((s, m) => s + m.N, 0);
if (niv.length !== 6 * total || b.length !== 4 * total) { console.error('Los archivos no cuadran con indice.json'); process.exit(1); }
const viables = { ecuador: new Float64Array(p.filas).fill(nivelViable(p, p.capacidadInicialMax)), fila: nivelViablePorFila(p) };
const lat = Array.from({ length: p.filas }, (_, r) => Math.abs(latitudDeFila(r, p.filas)));
const trozos = [];
let base = 0;
const muestras = J.muestras.map((m) => {
  const N = m.N, filas = new Uint8Array(N);
  for (let i = 0; i < N; i++) filas[i] = Math.floor(b.readInt32LE(4 * (base + i)) / p.columnas);
  const orden = Array.from({ length: N }, (_, i) => i).sort((x, y) => {
    let d = filas[x] - filas[y];
    for (let c = 0; d === 0 && c < 6; c++) d = niv[6 * (base + x) + c] - niv[6 * (base + y) + c];
    return d;
  });
  const t = new Uint8Array(7 * N);
  orden.forEach((i, k) => { t[k] = filas[i]; for (let c = 0; c < 6; c++) t[(c + 1) * N + k] = niv[6 * (base + i) + c]; });
  trozos.push(t);
  const x = { a: m.dia / p.diasPorAnio, N, arranque: m.arranque };
  for (const [nombre, v] of Object.entries(viables)) x[nombre] = clasificar(t, N, v, lat);
  base += N;
  return x;
});
writeFileSync(crudo, brotliCompressSync(Buffer.concat(trozos), { params: { [constants.BROTLI_PARAM_QUALITY]: 8, [constants.BROTLI_PARAM_LGWIN]: 24 } }));
writeFileSync(salida, JSON.stringify({ semilla: J.semilla, semillaCodigo: p.semillaCodigo, anios: J.anios, viableEcuador: viables.ecuador[0], viablePorFila: [...viables.fila].map((x) => +Math.min(x, 999).toFixed(3)), muestras },
  (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(4) : v)));
