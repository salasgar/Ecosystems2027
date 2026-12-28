// Predicción del experimento 31, hecha con la cuenta y sin simular.
//   node herramientas/tamano-prediccion.mjs [--csv archivo]
//
// Un organismo de tamaño s (luz uniforme, sin moverse):
//   gana por ciclo    P(s) = L·s^a − M·s^b            (L = ganancia/2 · parte de fotosíntesis)
//   gasta por cría    K(s) = Cf + V·s^c               (V = reserva de la cría · (1 + coste proporcional))
//   tarda en juntarlo T(s) = K(s) / P(s)
// Entre dos crías pasan T(s) ciclos juntando energía y otros 1/h buscando un hueco, y h
// (la parte de casillas libres) es la misma para todos. La muerte al azar no mira el
// tamaño. Así que quien menos T tiene cría más, haya los huecos que haya: el tamaño que
// no puede ser invadido es el que hace mínimo T(s) = K/P, y no el que hace máximo P.
//
// Además del óptimo de lápiz y papel se calculan, como correcciones:
//   sPrimera  el óptimo si se cuenta que la cría nace con parte de lo que necesita para su primera cría
//   mutación  la media geométrica de la población con mutaciones, sin espacio (ecuación de abajo)
import { realpathSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SERIES, BASE } from './tamano-series.mjs';

/** Las cinco cifras de la cuenta a partir de los parámetros del motor. */
export function cuenta(p) {
  const foto = p.capacidades === 'absolutas' ? (100 - p.ataqueInicialMin - p.defensaInicialMin) / 100 : 1;
  const L = (p.ganancia / 2) * foto;
  const M = p.mantenimiento;
  const { expCaptacion: a, expMantenimiento: b, expCria: c, costeCriaFijo: Cf } = p;
  const R = p.reservaCriaTamano;
  const V = R * (1 + p.costeCriaProporcional);
  const P = (s) => L * s ** a - M * s ** b;
  const K = (s) => Cf + V * s ** c;
  return { L, M, a, b, c, Cf, V, R, P, K, T: (s) => (P(s) > 0 ? K(s) / P(s) : Infinity) };
}

/**
 * El mayor tamaño que puede criar (posterior a los datos). En cada ciclo entra la luz, hasta
 * llenar el almacén, y luego se paga el gasto: para criar tienen que quedar K(s), o sea
 * M·s^b ≤ (almacén − 1)·K(s). Lo que haya por encima de un tamaño estéril no se mira.
 */
export function mayorFertil(p) {
  const { K, M, b } = cuenta(p);
  const cabe = (s) => M * s ** b <= (p.almacenTamano - 1) * K(s);
  let a = MIN;
  if (!cabe(Math.exp(a))) return 0;
  while (a < MAX && cabe(Math.exp(a + 0.01))) a += 0.01;
  if (a >= MAX) return Infinity;
  let c = a + 0.01;
  for (let k = 0; k < 60; k++) { const m = (a + c) / 2; if (cabe(Math.exp(m))) a = m; else c = m; }
  return Math.exp(a);
}

const MIN = Math.log(0.001);
const MAX = Math.log(1000);
/** Máximo de `f` en [0,001, 1000], en escala logarítmica. Devuelve NaN si está en un borde (no hay óptimo interior). */
function maximo(f) {
  let mejor = MIN;
  let v = -Infinity;
  const n = 20000;
  for (let k = 0; k <= n; k++) {
    const x = MIN + ((MAX - MIN) * k) / n;
    const y = f(Math.exp(x));
    if (y > v) { v = y; mejor = x; }
  }
  if (mejor <= MIN + 1e-9 || mejor >= MAX - 1e-9) return NaN;
  let a = mejor - (MAX - MIN) / n;
  let b = mejor + (MAX - MIN) / n;
  for (let k = 0; k < 80; k++) {
    const u = a + (b - a) / 3;
    const w = b - (b - a) / 3;
    if (f(Math.exp(u)) < f(Math.exp(w))) a = u; else b = w;
  }
  return Math.exp((a + b) / 2);
}

/** Ocupación de equilibrio de una población toda de tamaño s, y crías por vida de otro tamaño en ella. */
function conPrimeraCria(p) {
  const { K, P, T, R, c } = cuenta(p);
  const crias = (s, ocup) => {
    if (!(P(s) > 0)) return 0;
    const d = 8 * p.mortalidad * ocup;
    const h = 1 - ocup;
    const w = h / (h + d);
    const x1 = Math.exp((-d * (K(s) - R * s ** c)) / P(s)) * w; // llega a su primera cría
    const x2 = Math.exp(-d * T(s)) * w;                         // y de una a la siguiente
    return x1 / (1 - x2);
  };
  const equilibrio = (s) => {
    let a = 1e-6;
    let b = 1 - 1e-9;
    for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (crias(s, m) > 1) a = m; else b = m; }
    return (a + b) / 2;
  };
  // Punto fijo: el tamaño que más cría en la ocupación que él mismo deja.
  let s = maximo((z) => 1 / T(z));
  if (!Number.isFinite(s)) return { s: NaN, ocup: NaN };
  for (let k = 0; k < 30; k++) { const ocup = equilibrio(s); s = maximo((z) => crias(z, ocup)); }
  return { s, ocup: equilibrio(s) };
}

/**
 * Población sin espacio, con mutaciones y, si la hay, con caza: densidad n(x) en
 * x = ln s, dn/dt = mutación de (β·n) − d·n, con β = 1/(T + 1/h), h = 1 − Σn y
 * d = 8μ·Σn más, con caza, f·(los que le ganan). Cada presa da la mitad de media
 * reserva. Devuelve la media de x en el tiempo.
 *
 * `pared` (posterior a los datos): no crían los que, con el almacén lleno, se quedan sin lo
 * que cuesta una cría al pagar el gasto del ciclo (ver `mayorFertil`). Sin él, la cuenta de
 * antes de simular, que no lo tenía en cuenta.
 */
export function conMutacion(p, inicio, ciclos, paso = 4, pared = false) {
  const q = cuenta(p);
  const dx = 0.02;
  const x0 = Math.log(0.02);
  const n = Math.round((Math.log(60) - x0) / dx) + 1;
  const x = Float64Array.from({ length: n }, (_, k) => x0 + k * dx);
  const s = x.map(Math.exp);
  const P = Float64Array.from(s, q.P);
  const K = Float64Array.from(s, q.K);
  const f = p.capacidades === 'absolutas' ? p.frecuenciaAtaque : 0;
  const ciega = p.expFuerza === 0 && p.ataqueInicialMin > p.defensaInicialMin;
  const radio = Math.ceil((4 * p.sigmaTamano) / dx);
  const nucleo = Array.from({ length: 2 * radio + 1 }, (_, k) => Math.exp(-0.5 * (((k - radio) * dx) / p.sigmaTamano) ** 2));
  const total = nucleo.reduce((u, v) => u + v, 0);
  const tope = pared ? mayorFertil(p) : Infinity;
  const esteril = Array.from(s, (v) => v > tope);
  let d = new Float64Array(n);
  for (let k = 0; k < n; k++) if (Math.abs(x[k] - Math.log(inicio)) < 0.05) d[k] = 1;
  const suma0 = d.reduce((u, v) => u + v, 0);
  d = d.map((v) => (0.3 * v) / suma0);
  const medias = [];
  for (let t = 0; t <= ciclos; t += paso) {
    let ocup = 0;
    let mx = 0;
    for (let k = 0; k < n; k++) { ocup += d[k]; mx += d[k] * x[k]; }
    if (Math.round(t / paso) % 250 === 0) medias.push([t, mx / ocup, ocup]);
    const nacen = new Float64Array(n);
    let menores = 0; // los que son más pequeños que k, y la energía que dan
    let energiaMenores = 0;
    let energiaTotal = 0;
    for (let k = 0; k < n; k++) energiaTotal += d[k] * K[k] * 0.5;
    const muerte = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      const gana = ciega ? energiaTotal : energiaMenores + d[k] * K[k] * 0.25;
      const lePueden = ciega ? ocup : ocup - menores - d[k] / 2;
      menores += d[k];
      energiaMenores += d[k] * K[k] * 0.5;
      const neto = P[k] + (f > 0 ? f * p.aprovechamientoPresa * gana : 0);
      muerte[k] = 8 * p.mortalidad * ocup + f * lePueden;
      if (!(neto > 0) || d[k] === 0) { if (!(neto > 0)) muerte[k] += 0.05; continue; }
      if (esteril[k]) continue;
      const b = (d[k] / (K[k] / neto + 1 / Math.max(1e-6, 1 - ocup))) / total;
      for (let j = -radio; j <= radio; j++) { const l = k + j; if (l >= 0 && l < n) nacen[l] += b * nucleo[j + radio]; }
    }
    for (let k = 0; k < n; k++) d[k] = Math.max(0, d[k] + paso * (nacen[k] - muerte[k] * d[k]));
  }
  return medias;
}

/** Lo que sale con lápiz y papel: el óptimo (mínimo de T) y el de máximo sobrante. NaN si no hay óptimo interior. */
export function optimo(serie) {
  const q = cuenta({ ...BASE, ...serie.cambios });
  return { s: maximo((z) => 1 / q.T(z)), sobrante: maximo(q.P) };
}

/** Predicción de una serie, con las dos correcciones. */
export function predecir(serie, ciclos = 213600) {
  const p = { ...BASE, ...serie.cambios };
  const q = cuenta(p);
  const { s, sobrante } = optimo(serie);
  const primera = conPrimeraCria(p);
  const salida = { nombre: serie.nombre, s, sobrante, limite: q.b > q.a ? (q.L / q.M) ** (1 / (q.b - q.a)) : Infinity, T: q.T(s), sPrimera: primera.s, ocup: primera.ocup };
  for (const ar of ['p', 'g']) {
    const m = conMutacion(p, serie[ar], ciclos);
    const fin = m[m.length - 1][1];
    const llega = m.find(([, x], k) => m.slice(k).every(([, y]) => Math.abs(y - fin) < 0.05));
    salida[ar] = Math.exp(fin);
    salida[`${ar}Llega`] = llega[0];
    salida[`${ar}Ocup`] = m[m.length - 1][2];
  }
  return salida;
}

if (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const cif = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
  const filas = SERIES.map((s) => predecir(s));
  const cab = ['serie', 'óptimo (mín T)', 'máx sobrante', 'límite de vida', 'T en el óptimo', 'óptimo con 1.ª cría', 'ocupación', 'con mutación (de peq.)', 'con mutación (de gr.)', 'llega (peq.)', 'llega (gr.)'];
  const celdas = filas.map((f) => [f.nombre, cif(f.s), cif(f.sobrante), cif(f.limite), cif(f.T), cif(f.sPrimera), cif(f.ocup, 2), cif(f.p), cif(f.g), String(f.pLlega), String(f.gLlega)]);
  for (const fila of [cab, ...celdas]) console.log(`| ${fila.join(' | ')} |`);
  const k = process.argv.indexOf('--csv');
  if (k > 0) writeFileSync(process.argv[k + 1], [cab, ...celdas].map((f) => f.join(';')).join('\n') + '\n');
}
