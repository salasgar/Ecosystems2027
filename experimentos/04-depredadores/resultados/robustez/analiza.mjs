// Análisis de la fase 5 (robustez) del experimento 4. Escrito antes de lanzar los lotes.
//
//   node experimentos/04-depredadores/resultados/robustez/analiza.mjs [carpeta]
//
// Cada subcarpeta es un punto de parámetros, con los CSV comprimidos de sus tandas. Por punto:
//  - Principal: si la rama pierde todos sus herbívoros antes de T = 50 años, contando desde que
//    acaba el arranque (día 30). McNemar exacto bilateral; Holm sobre los puntos.
//  - Control del arranque: la misma cuenta sin las parejas en que alguna rama pierde los
//    herbívoros antes del día 356 (año 1).
//  - Oscilación: desviación típica de ln(H) · raíz(media de H), que vale ≈1 si la población
//    solo varía por azar de recuento (Poisson). Misma ventana en las dos ramas: del día 100 a
//    100 días antes de la primera extinción de herbívoros de la pareja (o al final). Se piden
//    al menos 20 censos. Prueba de los signos, sin corregir (es secundaria).
//  - Mínimo de herbívoros en esa ventana, día de extinción, orden en que se extinguen
//    carnívoros y herbívoros, y poblaciones finales.

import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = process.argv[2] ?? dirname(fileURLToPath(import.meta.url));
const ANIO = 356;
const T = 50 * ANIO;
const FIN_ARRANQUE = 30;
const MOD = ['err', 'her', 'tra', 'giro'];

const numero = (s) => (s === '' || s === undefined ? NaN : Number(String(s).replace(',', '.')));
const cifra = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const mediana = (a) => {
  const b = a.filter(Number.isFinite).sort((x, y) => x - y);
  if (!b.length) return NaN;
  const k = b.length >> 1;
  return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2;
};
/** Binomial exacta bilateral con p = 1/2 (McNemar exacto y prueba de los signos). */
const binomial = (a, b) => {
  const n = a + b;
  if (n === 0) return 1;
  let termino = 1;
  let cola = 0;
  for (let k = 0; k <= Math.min(a, b); k++) {
    cola += termino;
    termino = (termino * (n - k)) / (k + 1);
  }
  return Math.min(1, (2 * cola) / 2 ** n);
};

function leer(carpeta) {
  const parejas = new Map();
  for (const archivo of readdirSync(carpeta).filter((a) => a.endsWith('.csv.gz')).sort()) {
    const [cab, ...lineas] = gunzipSync(readFileSync(join(carpeta, archivo))).toString('utf8').trim().split('\n');
    const col = cab.split(';');
    for (const l of lineas) {
      const c = l.split(';');
      if (c[1] === 'comun') continue; // la siembra (día 0), igual en las dos ramas
      const f = Object.fromEntries(col.map((k, i) => [k, i === 1 ? c[i] : numero(c[i])]));
      f.H = MOD.reduce((s, m) => s + f[`H-${m} n`], 0);
      f.C = MOD.reduce((s, m) => s + f[`C-${m} n`], 0);
      if (!parejas.has(f.semilla)) parejas.set(f.semilla, { sin: [], con: [] });
      parejas.get(f.semilla)[f.rama].push(f);
    }
  }
  return parejas;
}

function medir(filas) {
  filas.sort((a, b) => a.dia - b.dia);
  const primera = (cond) => filas.find((f) => f.dia >= FIN_ARRANQUE && cond(f))?.dia ?? null;
  const ultima = filas[filas.length - 1];
  const sinH = primera((f) => f.H === 0);
  return {
    filas, ultima, sinH, sinC: primera((f) => f.C === 0),
    completa: ultima.dia >= T || ultima.H + ultima.C === 0,
  };
}

function oscilacion(sin, con) {
  const fin = (m) => (m.sinH === null ? m.ultima.dia : m.sinH - 100);
  const hasta = Math.min(fin(sin), fin(con));
  const h = [sin, con].map((m) => m.filas.filter((f) => f.dia >= 100 && f.dia <= hasta).map((f) => f.H));
  if (Math.min(h[0].length, h[1].length) < 20) return null;
  const exceso = (v) => {
    const l = v.map(Math.log);
    const m = media(l);
    return Math.sqrt(media(l.map((x) => (x - m) ** 2))) * Math.sqrt(media(v));
  };
  return { sin: exceso(h[0]), con: exceso(h[1]), minSin: Math.min(...h[0]), minCon: Math.min(...h[1]) };
}

const contar = (lista) => {
  const r = { ambas: 0, soloSin: 0, soloCon: 0, ninguna: 0 };
  for (const { sin, con } of lista) {
    const a = sin.sinH !== null;
    const b = con.sinH !== null;
    r[a && b ? 'ambas' : a ? 'soloSin' : b ? 'soloCon' : 'ninguna']++;
  }
  return { ...r, p: binomial(r.soloSin, r.soloCon) };
};
const texto = (r) => `las dos ${r.ambas} · solo sin carnívoros ${r.soloSin} · solo con carnívoros ${r.soloCon} · ninguna ${r.ninguna}`;

const puntos = readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const principales = [];
for (const punto of puntos) {
  const parejas = leer(join(DIR, punto));
  if (!parejas.size) continue;
  const todas = [...parejas].sort((a, b) => a[0] - b[0])
    .map(([semilla, r]) => ({ semilla, sin: medir(r.sin), con: medir(r.con) }));
  const lista = todas.filter((x) => x.sin.completa && x.con.completa);
  console.log(`\n## ${punto}: ${lista.length} parejas`);
  if (lista.length < todas.length) console.log(`   ATENCIÓN: ${todas.length - lista.length} parejas incompletas, fuera de la cuenta`);
  if (!lista.length) continue;

  const r = contar(lista);
  principales.push({ punto, ...r });
  console.log(`Principal (sin herbívoros antes de ${T / ANIO} años): ${texto(r)} · McNemar p = ${cifra(r.p)}`);
  const tardias = lista.filter(({ sin, con }) => ![sin, con].some((m) => m.sinH !== null && m.sinH < ANIO));
  const rt = contar(tardias);
  console.log(`Control del arranque (${tardias.length} parejas sin extinciones el primer año): ${texto(rt)} · p = ${cifra(rt.p)}`);

  for (const rama of ['sin', 'con']) {
    const dias = lista.map((x) => x[rama].sinH).filter((d) => d !== null).sort((a, b) => a - b);
    const vivas = lista.filter((x) => x[rama].sinH === null).map((x) => x[rama].ultima);
    console.log(`Rama ${rama}: día de extinción de los herbívoros, mediana ${cifra(mediana(dias), 5)} (${dias.join(', ') || '—'})`);
    console.log(`   al final, en las ${vivas.length} ramas con herbívoros: herbívoros ${cifra(mediana(vivas.map((f) => f.H)))} · plantas ${cifra(mediana(vivas.map((f) => f['plantas n'])), 4)}${rama === 'con' ? ` · carnívoros ${cifra(mediana(vivas.map((f) => f.C)))}` : ''}`);
  }
  const orden = { 'viven los dos': 0, 'solo mueren los carnívoros': 0, 'carnívoros antes': 0, 'el mismo censo': 0, 'herbívoros antes': 0 };
  for (const { con } of lista) {
    if (con.sinH === null) orden[con.sinC === null ? 'viven los dos' : 'solo mueren los carnívoros']++;
    else if (con.sinC === null || con.sinC > con.sinH) orden['herbívoros antes']++;
    else orden[con.sinC < con.sinH ? 'carnívoros antes' : 'el mismo censo']++;
  }
  console.log(`Rama con, quién se extingue: ${Object.entries(orden).map(([k, v]) => `${k} ${v}`).join(' · ')}`);

  const osc = lista.map(({ sin, con }) => oscilacion(sin, con)).filter(Boolean);
  const mas = osc.filter((o) => o.con > o.sin).length;
  const menos = osc.filter((o) => o.con < o.sin).length;
  console.log(`Oscilación (${osc.length} parejas con ventana suficiente; 1 = solo azar): sin ${cifra(mediana(osc.map((o) => o.sin)))} · con ${cifra(mediana(osc.map((o) => o.con)))} · más con carnívoros en ${mas}, menos en ${menos} · signos p = ${cifra(binomial(mas, menos))}`);
  console.log(`Mínimo de herbívoros en esa ventana (mediana): sin ${cifra(mediana(osc.map((o) => o.minSin)))} · con ${cifra(mediana(osc.map((o) => o.minCon)))}`);
}

// Holm sobre las medidas principales.
console.log(`\n## Medida principal con la corrección de Holm (${principales.length} puntos)`);
let previo = 0;
[...principales].sort((a, b) => a.p - b.p).forEach((x, i, v) => {
  previo = Math.max(previo, Math.min(1, x.p * (v.length - i)));
  const lectura = previo >= 0.05 ? 'no concluyente' : x.soloSin > x.soloCon ? 'a favor de la hipótesis' : 'en contra de la hipótesis';
  console.log(`${x.punto}: p corregida = ${cifra(previo)} → ${lectura}`);
});
