// Aplica a los resultados de herramientas/puerta-trasera.mjs los criterios escritos en
// experimentos/08-cromosoma-circular/replica-puerta-trasera/REPLICA.md antes de simular. No admite opciones que
// cambien los criterios.
//
//   node herramientas/puerta-trasera-analisis.mjs --entrada carpeta [--csv mundos.csv]

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CAMINOS } from './puerta-trasera-medida.mjs';
import { leerArgumentos, numeroCsv } from './argumentos.mjs';

export const ALFA = 0.05, MINIMO_MUNDOS = 12, ANECDOTA = 0.10, IGUAL = 0.10, PREVIAS_MAX = 0.01;

/** Probabilidad de sacar `k` o más caras en `n` tiradas de una moneda equilibrada. */
export function colaBinomial(k, n) {
  let s = 0, c = 1; // c = combinaciones de n sobre j
  for (let j = 0; j <= n; j++) { if (j >= k) s += c; c = (c * (n - j)) / (j + 1); }
  return s / 2 ** n;
}
/** Intervalo del 95 % (Wilson) para una proporción. */
export function wilson(k, n) {
  if (n === 0) return [0, 1];
  const z = 1.96, q = k / n, d = 1 + (z * z) / n, m = (q + (z * z) / (2 * n)) / d, a = (z * Math.sqrt((q * (1 - q)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, m - a), Math.min(1, m + a)];
}

/** Camino de un escape logrado: el que tiene más de la mitad de las escapadas en su máximo; si ninguno, `mixto`. */
export function caminoDelMundo(b) {
  if (!b.escapa) return null;
  const v = b.mejor.reales, t = v.reduce((x, y) => x + y, 0);
  const k = v.findIndex((x) => x > t / 2);
  return k < 0 ? 'mixto' : CAMINOS[k];
}

/** El veredicto, con las reglas de la ficha. `mundos`: [{ caza, tapiada, sinataque }]; el tercero puede faltar (no decide). */
export function veredicto(mundos) {
  const n = mundos.length, c = (f) => mundos.filter(f).length;
  const porCaza = c((m) => m.caza.logroPorCamino.caza !== null);
  const escapan = mundos.filter((m) => m.caza.escapa), via = escapan.filter((m) => caminoDelMundo(m.caza) === 'caza').length;
  const par = (b) => { const w = mundos.filter((m) => m[b]), si = w.filter((m) => m.caza.escapa && !m[b].escapa).length, no = w.filter((m) => !m.caza.escapa && m[b].escapa).length; return { n: w.length, si, no, p: colaBinomial(si, si + no), diferencia: (si - no) / w.length }; };
  const tapiada = par('tapiada'), sinataque = par('sinataque');
  const c1 = porCaza / n > ANECDOTA, c2 = escapan.length > 0 && colaBinomial(via, escapan.length) <= ALFA, c3 = tapiada.p <= ALFA, c4 = sinataque.p <= ALFA;
  let v;
  if (n < MINIMO_MUNDOS) v = 'NO CONCLUYENTE (pocos mundos)';
  else if (!c1) v = 'NO SE CONFIRMA: anécdota';
  else if (c3) v = c2 ? 'SE CONFIRMA, y es el camino habitual' : 'SE CONFIRMA, pero no como camino único ni claramente mayoritario';
  else if (tapiada.diferencia <= IGUAL) v = 'NO SE CONFIRMA: es un camino real, pero no hace falta';
  else v = 'NO CONCLUYENTE';
  return { n, porCaza, escapan: escapan.length, via, pVia: colaBinomial(via, escapan.length), tapiada, sinataque, c1, c2, c3, c4, veredicto: v };
}

const pct = (x, d = 0) => `${(100 * x).toFixed(d).replace('.', ',')} %`;
const num = (x, d = 3) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—');
const mediana = (v) => { const w = v.filter(Number.isFinite).sort((a, b) => a - b); return w.length ? (w[(w.length - 1) >> 1] + w[w.length >> 1]) / 2 : NaN; };

if (process.argv[1] && import.meta.url.endsWith('/puerta-trasera-analisis.mjs') && process.argv[1].endsWith('puerta-trasera-analisis.mjs')) {
  const { opciones: o } = leerArgumentos(process.argv.slice(2), { entrada: null, csv: null });
  const R = {};
  for (const f of readdirSync(o.entrada)) { const m = /^s(\d+)-(\w+)\.json$/.exec(f); if (m) (R[m[1]] ??= {})[m[2]] = JSON.parse(readFileSync(join(o.entrada, f), 'utf8')); }
  const semillas = Object.keys(R).map(Number).sort((a, b) => a - b);
  const con = semillas.filter((s) => R[s].raiz?.bifurca != null);
  const previas = con.filter((s) => R[s].raiz.abiertasAntes >= PREVIAS_MAX);
  const enteros = con.filter((s) => !previas.includes(s) && ['caza', 'tapiada'].every((b) => R[s][b]));
  const mundos = enteros.map((s) => R[s]), L = [];
  L.push(`Semillas simuladas: ${semillas.length} (${semillas[0]} a ${semillas.at(-1)}). Llegan a tener la mitad de la población topada: ${con.length}. Descartadas por tener ya abiertas al bifurcar: ${previas.length}${previas.length ? ` (${previas.join(', ')})` : ''}. Con los brazos «caza» y «tapiada» acabados: ${enteros.length}; de ellos, con el brazo sin ataque, ${enteros.filter((s) => R[s].sinataque).length}.`, '');
  const v = veredicto(mundos);
  L.push(`VEREDICTO: ${v.veredicto}`, '');
  const ic = (k, n) => `${k} de ${n} (${pct(k / n)}; IC 95 %: ${wilson(k, n).map((x) => pct(x)).join(' a ')})`;
  L.push(`C1. Mundos en que las escapadas por la caza llegan al 5 %: ${ic(v.porCaza, v.n)} → ${v.c1 ? 'no es una anécdota' : 'anécdota'}`);
  L.push(`C2. De los mundos que escapan, por la caza: ${ic(v.via, v.escapan)}; p = ${num(v.pVia)} → ${v.c2 ? 'cumplido' : 'no cumplido'}`);
  for (const [c, b, t] of [['C3', 'tapiada', 'puerta tapiada'], ['C4', 'sinataque', 'sin ataque']]) L.push(`${c}. En ${v[b].n} mundos, escapan con caza y no con ${t}: ${v[b].si}; al revés: ${v[b].no}; p = ${num(v[b].p)} → ${v[c.toLowerCase()] ? 'cumplido' : 'no cumplido'}`);
  L.push('', 'Brazo      | escapan | por caza / débil / sin defensa / directo / mixto | años hasta el escape, mediana | abiertas (5 % o más) | defensa media al final | comidos, parte de las muertes | muertos por tapiar, mediana');
  for (const b of ['caza', 'tapiada', 'sinataque']) {
    const w = mundos.map((m) => m[b]).filter(Boolean), cu = (k) => w.filter((x) => caminoDelMundo(x) === k).length;
    const comidos = (x) => x.serie.reduce((s, f) => s + f.comidos, 0) / x.serie.reduce((s, f) => s + f.muertes, 0);
    L.push(`${b.padEnd(10)} | ${w.filter((x) => x.escapa).length} de ${w.length} | ${[...CAMINOS, 'mixto'].map(cu).join(' / ')} | ${num(mediana(w.map((x) => x.aniosHastaEscape ?? NaN)), 1)} | ${w.filter((x) => x.abiertas.max >= 0.05).length} | ${num(mediana(w.map((x) => x.serie.at(-1)?.defensa)), 1)} | ${pct(mediana(w.map(comidos)), 1)} | ${mediana(w.map((x) => x.matados))}`);
  }
  // Tasas de aparición y de éxito, por camino.
  L.push('', 'Aperturas independientes por camino, sumando mundos: nacen / llegan al 0,1 % / 1 % / 5 % de la población (escapadas)');
  for (const b of ['caza', 'tapiada', 'sinataque']) {
    const s = CAMINOS.map((k) => [0, 1, 2, 3].map((j) => mundos.reduce((x, m) => x + (m[b]?.aperturas.reales[k][j] ?? 0), 0)));
    const ex = ['topadas', 'cazadoras'].map((k) => mundos.reduce((x, m) => x + (m[b]?.expuesto[k] ?? 0), 0) * 10 / 356);
    L.push(`${b.padEnd(10)} | ${CAMINOS.map((k, i) => `${k} ${s[i].join('/')}`).join(' · ')} | por millón de años de planta topada, ${num(1e6 * (s[2][0] + s[3][0]) / ex[0], 1)} sin dejar de ser planta; por millón de años de cazadora de linaje topado, ${num(1e6 * s[0][0] / ex[1], 1)} por la caza`);
  }
  // Control: cambios de sitio de los genes en linajes sin tope, en las raíces de todas las semillas y en el brazo `caza`.
  L.push('', 'Cambios de sitio de los genes (raíces de todas las semillas y brazo «caza»): nacen / 0,1 % / 1 % / 5 %');
  for (const [k, t] of [['topadas', 'desde un linaje topado'], ['libres', 'desde un linaje sin tope']]) L.push(`${t.padEnd(25)} | ${CAMINOS.map((c) => `${c} ${[0, 1, 2, 3].map((j) => semillas.reduce((x, s) => x + (R[s].raiz?.mudanzas[k][c][j] ?? 0) + (R[s].caza?.mudanzas[k][c][j] ?? 0), 0)).join('/')}`).join(' · ')}`);
  // Mundo a mundo.
  L.push('', 'Mundo a mundo. Año de la bifurcación | por brazo: máximo de escapadas (camino; años hasta el 5 %) y, si no escapa, qué hay al final');
  const filas = [];
  for (const s of enteros) {
    const celda = (b) => { const x = R[s][b], f = x.serie.at(-1); return x.escapa ? `${pct(x.mejor.total)} (${caminoDelMundo(x)}; ${num(x.aniosHastaEscape, 1)})` : `no (${pct(x.mejor.total, 1)}) topadas ${pct(f.topadas)}, libres ${pct(f.libres)}, sin defensa ${pct(f.sinDefensa)}, abiertas antes de bifurcar ${pct(f.previas)}`; };
    L.push(`s${s} | ${num(R[s].raiz.anioBifurca, 1)} | ${['caza', 'tapiada', 'sinataque'].filter((b) => R[s][b]).map((b) => `${b}: ${celda(b)}`).join(' | ')}`);
    for (const b of ['caza', 'tapiada', 'sinataque'].filter((y) => R[s][y])) { const x = R[s][b]; filas.push([s, b, numeroCsv(x.anioBifurca), x.escapa ? 1 : 0, caminoDelMundo(x) ?? '', numeroCsv(x.aniosHastaEscape ?? NaN), numeroCsv(x.mejor.total), ...CAMINOS.map((k, i) => numeroCsv(x.mejor.reales?.[i] ?? 0)), numeroCsv(x.abiertas.max), x.matados].join(';')); }
  }
  console.log(L.join('\n'));
  if (o.csv) writeFileSync(o.csv, `semilla;brazo;anio_bifurca;escapa;camino;anios_hasta_escape;max_escapadas;${CAMINOS.map((k) => `max_${k}`).join(';')};max_abiertas;matados\n${filas.join('\n')}\n`);
}
