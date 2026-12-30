// Una simulación del experimento 31 (tamaño, superficie y volumen).
//   node herramientas/tamano.mjs --serie base --arranque p --semilla 1 --salida CARPETA [--anios 6] [clave=valor …]
//
// Deja CARPETA/SERIE_ARRANQUE_SEMILLA.json, y si ya está no hace nada. Todos los tamaños
// van en logaritmo natural. Las medidas «de la segunda mitad» son las que usa el análisis.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { leerArgumentos } from './argumentos.mjs';
import { SERIES, tamanoInicial } from './tamano-series.mjs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';

const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), { serie: 'base', arranque: 'p', semilla: 1, anios: 6, salida: '' });
const serie = SERIES.find((s) => s.nombre === o.serie);
if (!serie || !['p', 'g'].includes(o.arranque) || !o.salida) { console.error('Falta --serie (de tamano-series.mjs), --arranque p|g o --salida'); process.exit(1); }
const archivo = `${o.salida}/${o.serie}_${o.arranque}_${o.semilla}.json`;
if (existsSync(archivo)) process.exit(0);

const ficha = JSON.parse(readFileSync(new URL('../experimentos/31-tamano-superficie-volumen/parametros.json', import.meta.url), 'utf8')).parametros;
const mundo = crearMundo({ ...ficha, ...serie.cambios, ...tamanoInicial(serie, o.arranque), ...parametros }, o.semilla);
sembrar(mundo);
const p = mundo.p;
const D = p.ciclosPorDia;
const dias = Math.round(o.anios * p.diasPorAnio);
const MUESTRA = 10;  // días entre muestras de la población
const RECIEN = 20;   // un recién nacido tiene menos de estos ciclos cuando se mira
const ANCHO = 0.05;  // clases de ln s de los histogramas
const CLASE0 = -120; // la primera empieza en ln s = −6
const CLASES = 280;  // y la última acaba en 8
const clase = (x) => Math.max(0, Math.min(CLASES - 1, Math.floor(x / ANCHO) - CLASE0));

let midiendo = false;
const CAUSAS = ['hambre', 'azar', 'comidos'];
const muertos = Object.fromEntries(CAUSAS.map((c) => [c, { n: 0, suma: 0, hist: new Array(CLASES).fill(0) }]));
const recien = { n: 0, suma: 0, hist: new Array(CLASES).fill(0) };
const vivos = { n: 0, suma: 0, hist: new Array(CLASES).fill(0) };
const interior = { n: 0, suma: 0 };
const polos = { n: 0, suma: 0 };
const apunta = (a, x) => { a.n++; a.suma += x; if (a.hist) a.hist[clase(x)]++; };
mundo.alMorir = (i, t, hambre, _b, comido) => {
  if (midiendo) apunta(muertos[comido === true ? 'comidos' : hambre ? 'hambre' : 'azar'], Math.log(mundo.tamano[i]));
};

function muestra() {
  const { N, tamano, testigoTamano, fila, m } = mundo;
  const xs = new Float64Array(N);
  let s = 0, s2 = 0, w = 0, w2 = 0;
  for (let i = 0; i < N; i++) {
    const x = Math.log(tamano[i]);
    const y = Math.log(testigoTamano[i]);
    xs[i] = x; s += x; s2 += x * x; w += y; w2 += y * y;
    if (midiendo) { apunta(vivos, x); apunta(fila[i] < 2 || fila[i] >= m - 2 ? polos : interior, x); }
  }
  xs.sort();
  const q = (f) => (N ? xs[Math.floor(f * (N - 1))] : NaN);
  const desv = (a, b) => Math.sqrt(Math.max(0, b / N - (a / N) ** 2));
  return { dia: Math.floor(mundo.t / D), N, ln: s / N, desv: desv(s, s2), testigo: w / N, desvTestigo: desv(w, w2), p5: q(0.05), p50: q(0.5), p95: q(0.95) };
}

const inicio = Date.now();
const muestras = [muestra()];
let contMitad = null;
for (let dia = 1; dia <= dias && mundo.N > 0; dia++) {
  if (dia > dias / 2 && !midiendo) { midiendo = true; contMitad = { ...mundo.cont }; }
  avanzar(mundo, D);
  if (midiendo) for (let i = 0; i < mundo.N; i++) if (mundo.nacimiento[i] >= mundo.t - RECIEN) apunta(recien, Math.log(mundo.tamano[i]));
  if (dia % MUESTRA === 0) muestras.push(muestra());
}

const media = (desde, hasta, campo) => {
  const v = muestras.filter((x) => x.dia > desde * dias && x.dia <= hasta * dias).map((x) => x[campo]);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
};
let commit = '';
try { commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* sin git */ }
const deAcum = (a) => ({ n: a.n, ln: a.n ? a.suma / a.n : null, ...(a.hist ? { hist: Object.fromEntries(a.hist.map((v, k) => [k + CLASE0, v]).filter(([, v]) => v > 0)) } : {}) });
const datos = {
  serie: o.serie, arranque: o.arranque, semilla: o.semilla, anios: o.anios, dias, commit, segundos: (Date.now() - inicio) / 1000,
  extinta: mundo.N === 0, parametros: p,
  inicial: muestras[0],
  // ln s y ln del testigo: media de la segunda mitad, del tercer cuarto y del último
  ln: media(0.5, 1, 'ln'), ln3: media(0.5, 0.75, 'ln'), ln4: media(0.75, 1, 'ln'),
  testigo: media(0.5, 1, 'testigo'), desv: media(0.5, 1, 'desv'), ocupacion: media(0.5, 1, 'N') / (mundo.n * mundo.m),
  vivos: deAcum(vivos), recien: deAcum(recien), interior: deAcum(interior), polos: deAcum(polos),
  muertos: Object.fromEntries(CAUSAS.map((c) => [c, deAcum(muertos[c])])),
  cont: mundo.cont, contMitad, anchoClase: ANCHO, muestras,
};
mkdirSync(o.salida, { recursive: true });
writeFileSync(`${archivo}.tmp`, JSON.stringify(datos));
renameSync(`${archivo}.tmp`, archivo);
console.log(`${o.serie} ${o.arranque} ${o.semilla}: N ${mundo.N}, tamaño ${Math.exp(datos.ln).toFixed(3)}, testigo ${Math.exp(datos.testigo).toFixed(3)}, ${datos.segundos.toFixed(0)} s`);
