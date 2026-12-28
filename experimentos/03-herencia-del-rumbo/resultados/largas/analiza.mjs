// Análisis de la simulación larga «fidelidad» (diseño: reparto-experimentos/disenos/largas.md, apartado «Fidelidad»).
// Lee fidelidad.csv (o .csv.gz) de esta carpeta y escribe resumen.txt. No interpreta: da las medidas y la lectura mecánica de los criterios.
// Uso: node analiza.mjs [carpeta]   (por defecto, la de este fichero; la prueba usa --nombre para otro nombre de fichero)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const carpeta = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.dirname(fileURLToPath(import.meta.url));
const iNombre = process.argv.indexOf('--nombre');
const nombre = iNombre >= 0 ? process.argv[iNombre + 1] : 'fidelidad';
const ANIOS_PUNTO = 1000;
const PUNTOS = [200, 400, 600, 800, 1000];

function leer(base) {
  const csv = path.join(carpeta, `${base}.csv`);
  const gz = `${csv}.gz`;
  if (fs.existsSync(csv)) return fs.readFileSync(csv, 'utf8');
  if (fs.existsSync(gz)) return zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8');
  return null;
}
const num = (s) => (s === '' || s === undefined ? NaN : Number(s.replace(',', '.')));
const media = (v) => { const w = v.filter(Number.isFinite); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN; };
const sd = (v) => { const w = v.filter(Number.isFinite); if (w.length < 2) return NaN; const m = media(w); return Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / (w.length - 1)); };
const f = (x, d = 4) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—');
const pad = (s, n) => String(s).padStart(n);

function pendiente(xs, ys) {
  const n = xs.length;
  if (n < 2) return NaN;
  const mx = media(xs), my = media(ys);
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  return sxy / sxx;
}

const texto = leer(nombre);
if (texto === null) { console.error(`No hay ${nombre}.csv ni ${nombre}.csv.gz en ${carpeta}`); process.exit(1); }
const lineas = texto.split('\n').filter((l) => l.length);
const cab = lineas[0].split(';');
const col = Object.fromEntries(cab.map((c, i) => [c, i]));
for (const c of ['semilla', 'anio', 'grupo', 'organismos', 'fidelidad_media', 'testFidelidad_media']) {
  if (!(c in col)) { console.error(`Falta la columna ${c}`); process.exit(1); }
}

// datos[semilla][grupo] = Map año -> {fid:[], test:[]}  (año y = muestras con anio en (y−1, y])
const datos = new Map();
const poblacion = new Map();
for (let k = 1; k < lineas.length; k++) {
  const c = lineas[k].split(';');
  const s = Number(c[col.semilla]);
  const anio = Math.ceil(num(c[col.anio]) - 1e-9);
  const g = c[col.grupo];
  if (!datos.has(s)) datos.set(s, new Map());
  const porGrupo = datos.get(s);
  if (!porGrupo.has(g)) porGrupo.set(g, new Map());
  const porAnio = porGrupo.get(g);
  if (!porAnio.has(anio)) porAnio.set(anio, { fid: [], test: [] });
  porAnio.get(anio).fid.push(num(c[col.fidelidad_media]));
  porAnio.get(anio).test.push(num(c[col.testFidelidad_media]));
  if (g === 'todos') {
    if (!poblacion.has(s)) poblacion.set(s, new Map());
    poblacion.get(s).set(anio, num(c[col.organismos]));
  }
}
const semillas = [...datos.keys()].sort((a, b) => a - b);
const SEMILLAS_ESPERADAS = 6;

// Último año con datos de cada semilla; A = año final común (1 000, o el de la parada anticipada).
const ultimo = new Map(semillas.map((s) => [s, Math.max(...datos.get(s).get('todos').keys())]));
const A = Math.max(...ultimo.values());
const extintas = semillas.filter((s) => ultimo.get(s) < A);
const seriePor = (s, grupo, clave) => {
  const m = datos.get(s).get(grupo);
  const r = new Map();
  if (m) for (const [y, o] of m) r.set(y, media(o[clave]));
  return r;
};
const mediaVentana = (serie, desde, hasta) => {
  const v = [];
  for (let y = desde; y <= hasta; y++) { if (!serie.has(y)) return NaN; v.push(serie.get(y)); }
  return media(v);
};
const puntos = PUNTOS.map((p) => (p === ANIOS_PUNTO ? A : p)).filter((p) => p <= A);
const ventanaPend = [Math.max(1, A - 299), A];

const out = [];
out.push('# Simulación larga «fidelidad» · resumen (analiza.mjs), sin interpretar');
out.push(`# Origen: ${nombre}.csv, grupo esp:Herederos (fidelidad y testigo de la fidelidad), grupo todos (población), grupos franja:k`);
out.push(`# Semillas con datos: ${semillas.join(', ')} (esperadas: ${SEMILLAS_ESPERADAS}). Año final A = ${A}${A < ANIOS_PUNTO ? ` (parada anticipada o corrida incompleta; el diseño es de ${ANIOS_PUNTO})` : ''}.`);
out.push(`# Media de 20 años en el año Y = media de las medias anuales de Y−19 a Y; la media de un año es la de sus muestras. Desviación = típica entre semillas (n−1).`);
out.push(`# Pendiente: recta de mínimos cuadrados sobre las medias anuales de los años ${ventanaPend[0]} a ${ventanaPend[1]}; «por siglo» = 100 × pendiente por año; «décimas por siglo» = 10 × eso.`);
if (extintas.length) {
  out.push('');
  out.push('## Extinciones o semillas más cortas que A');
  for (const s of extintas) out.push(`semilla ${s}: última muestra en el año ${ultimo.get(s)}, población ${poblacion.get(s).get(ultimo.get(s))}`);
}

const fid = new Map(semillas.map((s) => [s, seriePor(s, 'esp:Herederos', 'fid')]));
const tes = new Map(semillas.map((s) => [s, seriePor(s, 'esp:Herederos', 'test')]));

function tabla(titulo, series) {
  out.push('', `## ${titulo}`);
  out.push(`semilla${puntos.map((p) => pad(`año ${p}`, 12)).join('')}`);
  const filas = semillas.map((s) => puntos.map((p) => mediaVentana(series.get(s), p - 19, p)));
  semillas.forEach((s, i) => out.push(`${pad(s, 7)}${filas[i].map((x) => pad(f(x), 12)).join('')}`));
  out.push(`${pad('media', 7)}${puntos.map((_, j) => pad(f(media(filas.map((r) => r[j]))), 12)).join('')}`);
  out.push(`${pad('sd', 7)}${puntos.map((_, j) => pad(f(sd(filas.map((r) => r[j]))), 12)).join('')}`);
  return filas;
}
const filasFid = tabla('Fidelidad: media de 20 años', fid);
const filasTes = tabla('Testigo de la fidelidad: media de 20 años', tes);

const pend = new Map();
out.push('', `## Pendiente de la fidelidad, años ${ventanaPend[0]} a ${ventanaPend[1]}`);
out.push(`semilla   por siglo   décimas por siglo`);
for (const s of semillas) {
  const xs = [], ys = [];
  for (let y = ventanaPend[0]; y <= ventanaPend[1]; y++) if (fid.get(s).has(y)) { xs.push(y); ys.push(fid.get(s).get(y)); }
  const p = xs.length === ventanaPend[1] - ventanaPend[0] + 1 ? pendiente(xs, ys) * 100 : NaN;
  pend.set(s, p);
  out.push(`${pad(s, 7)}${pad(f(p, 5), 12)}${pad(f(p * 10, 4), 20)}`);
}
const pv = semillas.map((s) => pend.get(s));
out.push(`${pad('media', 7)}${pad(f(media(pv), 5), 12)}${pad(f(media(pv) * 10, 4), 20)}`);
out.push(`${pad('sd', 7)}${pad(f(sd(pv), 5), 12)}${pad(f(sd(pv) * 10, 4), 20)}`);

out.push('', `## Fidelidad por franjas de latitud: media de 20 años en el año ${A}`);
out.push(`semilla${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => pad(`franja ${k}`, 11)).join('')}`);
const franjas = semillas.map((s) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => mediaVentana(seriePor(s, `franja:${k}`, 'fid'), A - 19, A)));
semillas.forEach((s, i) => out.push(`${pad(s, 7)}${franjas[i].map((x) => pad(f(x), 11)).join('')}`));
out.push(`${pad('media', 7)}${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => pad(f(media(franjas.map((r) => r[k]))), 11)).join('')}`);
out.push(`${pad('sd', 7)}${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => pad(f(sd(franjas.map((r) => r[k]))), 11)).join('')}`);

// Criterios del diseño
const mA = filasFid.map((r) => r[r.length - 1]);
const llega = semillas.filter((s, i) => mA[i] > 0.95).length;
const intermedio = semillas.filter((s, i) => Number.isFinite(pend.get(s)) && Math.abs(pend.get(s)) <= 0.01 && mA[i] <= 0.95).length;
const sube = semillas.filter((s) => pend.get(s) > 0).length;
let lectura;
if (llega >= 5) lectura = 'llega a 1';
else if (intermedio >= 5) lectura = 'se para en un valor intermedio';
else if (sube === SEMILLAS_ESPERADAS && semillas.length === SEMILLAS_ESPERADAS) lectura = 'sigue subiendo';
else lectura = 'no concluyente';
const tesA = filasTes.map((r) => r[r.length - 1]);
const lejos = semillas.filter((s, i) => Math.abs(tesA[i] - 0.5) > 0.1);
out.push('', '## Criterios del diseño (lectura mecánica)');
out.push(`semillas con media de 20 años en el año ${A} por encima de 0,95: ${llega} de ${SEMILLAS_ESPERADAS}   (llega a 1 si ≥ 5)`);
out.push(`semillas con pendiente entre −0,01 y +0,01 por siglo y media ≤ 0,95: ${intermedio} de ${SEMILLAS_ESPERADAS}   (valor intermedio si ≥ 5)`);
out.push(`semillas con pendiente positiva: ${sube} de ${SEMILLAS_ESPERADAS}   (sigue subiendo si son las 6 y no se cumple lo anterior)`);
out.push(`lectura: ${lectura}`);
out.push(`testigo en el año ${A}: media ${f(media(tesA))}; semillas a más de 0,1 de 0,5: ${lejos.length ? lejos.join(', ') : 'ninguna'}${lejos.length ? '  → el testigo se aleja de 0,5' : ''}`);
if (A < ANIOS_PUNTO) out.push(`Las conclusiones valen hasta el año ${A}.`);

fs.writeFileSync(path.join(carpeta, 'resumen.txt'), `${out.join('\n')}\n`);
console.log(`Escrito ${path.join(carpeta, 'resumen.txt')}`);
