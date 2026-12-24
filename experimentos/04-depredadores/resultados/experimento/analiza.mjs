// Análisis del experimento 4 (fase 4). Escrito antes de ver los resultados.
//
//   node experimentos/04-depredadores/resultados/experimento/analiza.mjs
//
// Lee los CSV comprimidos de las tandas (s201-206.csv.gz, …) de esta carpeta y saca, pareja a pareja:
//  - Medida principal: si la rama pierde todos sus herbívoros antes de los 50 años,
//    contando desde que acaba el arranque (día 30). Prueba exacta de McNemar sobre las
//    parejas en que una rama los pierde y la otra no (bilateral).
//  - Día en que se quedan sin herbívoros, si pasa.
//  - Si los carnívoros se extinguen en la rama «con» (no se quita ninguna pareja).
//  - Modalidades de herbívoros vivas al final (la antigua medida principal) y cuál.
//  - Oscilación: desviación típica de log(población) / media de log(población) en los
//    últimos 10 años, para las plantas y para el total de herbívoros, en las ramas que
//    llegan al final con herbívoros.
//  - Al final: mediana de la fidelidad de los herederos, de la fuerza de los carnívoros y
//    de la distancia de la semilla de las plantas.

import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const T = 50 * 356;          // días
const FIN_ARRANQUE = 30;     // días
const ULTIMOS = 10 * 356;    // días para medir la oscilación
const H = ['H-err', 'H-her', 'H-tra', 'H-giro'];
const C = ['C-err', 'C-her', 'C-tra', 'C-giro'];

const numero = (s) => (s === '' || s === undefined ? NaN : Number(String(s).replace(',', '.')));
const cifra = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
const mediana = (a) => {
  const b = a.filter(Number.isFinite).sort((x, y) => x - y);
  if (!b.length) return NaN;
  const k = b.length >> 1;
  return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2;
};

// --- Lectura
const series = new Map(); // `${semilla} ${rama}` → filas
for (const archivo of readdirSync(DIR).filter((a) => /^s\d+-\d+\.csv\.gz$/.test(a)).sort()) {
  const [cab, ...lineas] = gunzipSync(readFileSync(join(DIR, archivo))).toString('utf8').trim().split('\n');
  const col = cab.split(';');
  for (const l of lineas) {
    const c = l.split(';');
    const fila = Object.fromEntries(col.map((k, i) => [k, i < 2 ? c[i] : numero(c[i])]));
    const ramas = fila.rama === 'comun' ? ['sin'] : [fila.rama];
    for (const r of ramas) {
      const clave = `${fila.semilla} ${r}`;
      if (!series.has(clave)) series.set(clave, []);
      series.get(clave).push(fila);
    }
  }
}
const semillas = [...new Set([...series.keys()].map((k) => Number(k.split(' ')[0])))].sort((a, b) => a - b);

// --- Medidas por rama
const suma = (f, nombres) => nombres.reduce((s, n) => s + f[`${n} n`], 0);
function medir(filas) {
  filas.sort((a, b) => a.dia - b.dia);
  const ultima = filas[filas.length - 1];
  let sinHerbivoros = null;
  let sinCarnivoros = null;
  let huboCarnivoros = false;
  for (const f of filas) {
    if (suma(f, C) > 0) huboCarnivoros = true;
    if (f.dia < FIN_ARRANQUE) continue;
    if (sinHerbivoros === null && suma(f, H) === 0) sinHerbivoros = f.dia;
    if (huboCarnivoros && sinCarnivoros === null && suma(f, C) === 0) sinCarnivoros = f.dia;
  }
  const llega = ultima.dia >= T;
  const modalidades = H.filter((n) => ultima[`${n} n`] > 0);
  let oscPlantas = NaN;
  let oscHerb = NaN;
  if (sinHerbivoros === null && llega) {
    const tramo = filas.filter((f) => f.dia > T - ULTIMOS);
    const cv = (v) => {
      const l = v.map((x) => Math.log(x));
      const m = l.reduce((s, x) => s + x, 0) / l.length;
      const d = Math.sqrt(l.reduce((s, x) => s + (x - m) ** 2, 0) / l.length);
      return d / m;
    };
    oscPlantas = cv(tramo.map((f) => f['plantas n']));
    oscHerb = cv(tramo.map((f) => suma(f, H)));
  }
  return {
    sinHerbivoros, sinCarnivoros, huboCarnivoros, llega, modalidades,
    oscPlantas, oscHerb,
    plantas: ultima['plantas n'], herb: suma(ultima, H), carn: suma(ultima, C),
    fidH: ultima['H-her fidelidad'], fidC: ultima['C-her fidelidad'],
    fuerza: mediana(C.map((n) => ultima[`${n} fuerza`])),
    dist: ultima['plantas distancia'],
  };
}

const res = new Map();
for (const s of semillas) {
  res.set(s, { sin: medir(series.get(`${s} sin`)), con: medir(series.get(`${s} con`)) });
}

// --- Tabla por pareja
const corto = (m) => m.map((n) => n.slice(2)).join('+') || 'ninguna';
console.log('semilla\tsin: sin herbívoros (día)\tcon: sin herbívoros (día)\tcon: sin carnívoros (día)\tmodalidades H sin\tmodalidades H con\tplantas sin\tplantas con\therbívoros sin\therbívoros con\tcarnívoros con');
for (const s of semillas) {
  const { sin, con } = res.get(s);
  console.log([
    s, sin.sinHerbivoros ?? '—', con.sinHerbivoros ?? '—', con.sinCarnivoros ?? '—',
    corto(sin.modalidades), corto(con.modalidades),
    sin.plantas, con.plantas, sin.herb, con.herb, con.carn,
  ].join('\t'));
}

// --- Medida principal: McNemar exacto
const pierde = (m) => m.sinHerbivoros !== null && m.sinHerbivoros <= T;
let ambas = 0, soloSin = 0, soloCon = 0, ninguna = 0;
for (const s of semillas) {
  const { sin, con } = res.get(s);
  if (pierde(sin) && pierde(con)) ambas++;
  else if (pierde(sin)) soloSin++;
  else if (pierde(con)) soloCon++;
  else ninguna++;
}
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const n = soloSin + soloCon;
let p = 1;
if (n > 0) {
  let cola = 0;
  for (let k = 0; k <= Math.min(soloSin, soloCon); k++) cola += binom(n, k);
  p = Math.min(1, (2 * cola) / 2 ** n);
}
console.log(`\n# Parejas: ${semillas.length}`);
console.log(`# Medida principal (se quedan sin herbívoros antes de ${T / 356} años):`);
console.log(`#   las dos ramas: ${ambas} · solo sin carnívoros: ${soloSin} · solo con carnívoros: ${soloCon} · ninguna: ${ninguna}`);
console.log(`#   McNemar exacto bilateral: p = ${cifra(p)}`);
const conCarnExt = semillas.filter((s) => res.get(s).con.sinCarnivoros !== null).length;
console.log(`# Rama con carnívoros en que los carnívoros se extinguen: ${conCarnExt} de ${semillas.length}`);

// --- Secundarias
const vivas = (r) => semillas.map((s) => res.get(s)[r].modalidades.length);
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
for (const r of ['sin', 'con']) {
  const v = vivas(r);
  const cuenta = [0, 1, 2, 3, 4].map((k) => v.filter((x) => x === k).length);
  const cual = {};
  for (const s of semillas) for (const m of res.get(s)[r].modalidades) cual[m] = (cual[m] ?? 0) + 1;
  console.log(`# Rama ${r}: modalidades de herbívoros vivas al final (0/1/2/3/4): ${cuenta.join('/')} · media ${cifra(media(v))} · cuáles: ${JSON.stringify(cual)}`);
  const osP = semillas.map((s) => res.get(s)[r].oscPlantas).filter(Number.isFinite);
  const osH = semillas.map((s) => res.get(s)[r].oscHerb).filter(Number.isFinite);
  console.log(`#   oscilación (últimos 10 años, ${osH.length} ramas con herbívoros): plantas mediana ${cifra(mediana(osP))} · herbívoros mediana ${cifra(mediana(osH))}`);
  const dias = semillas.map((s) => res.get(s)[r].sinHerbivoros).filter((d) => d !== null);
  console.log(`#   día en que se quedan sin herbívoros (las que los pierden): mediana ${cifra(mediana(dias))} · ${dias.sort((a, b) => a - b).join(', ') || '—'}`);
  console.log(`#   al final: fidelidad H mediana ${cifra(mediana(semillas.map((s) => res.get(s)[r].fidH)))} · distancia semilla mediana ${cifra(mediana(semillas.map((s) => res.get(s)[r].dist)))}${r === 'con' ? ` · fidelidad C mediana ${cifra(mediana(semillas.map((s) => res.get(s).con.fidC)))} · fuerza C mediana ${cifra(mediana(semillas.map((s) => res.get(s).con.fuerza)))}` : ''}`);
}
