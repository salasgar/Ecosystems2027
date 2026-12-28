// Aplica a los resultados de herramientas/puerta-trasera.mjs los criterios escritos en
// experimentos/08-cromosoma-circular/replica-puerta-trasera/REPLICA.md antes de simular. No admite opciones que
// cambien los criterios.
//
//   node herramientas/puerta-trasera-analisis.mjs --entrada carpeta [--csv mundos.csv]
//
// Mientras la tanda no esté completa (ver `faltaPara`) no dice nada de lo que ha salido, y acaba con código 3.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CAMINOS, FRANJAS } from './puerta-trasera-medida.mjs';
import { leerArgumentos, numeroCsv } from './argumentos.mjs';

export const ALFA = 0.05, MINIMO_MUNDOS = 12, PREVIAS_MAX = 0.01;
export const OBJETIVO = 25, SEMILLAS = [1001, 1080]; // mundos que valen a los que se quiere llegar, o todas estas semillas
export const EXISTE = 0.10;       // C1: proporción de mundos con escape por la caza
export const LIMITE_NEGATIVO = 0.25; // los veredictos negativos piden que el límite superior del IC del 95 % quede por debajo
export const HACE_FALTA = 1 / 3;  // «hace falta»: el límite superior de los que escapan con la puerta tapiada queda por debajo
export const SIN_COMER = 0.05;    // dieta por debajo de la cual se dice que un linaje no comía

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

/** Intervalo del 95 % (Agresti y Min) para la diferencia de dos proporciones emparejadas: `si` y `no`, los cambios en cada sentido. */
export function diferenciaPareada(si, no, n) {
  const a = si + 0.5, b = no + 0.5, N = n + 2, d = (a - b) / N, e = (1.96 * Math.sqrt(a + b - ((a - b) ** 2) / N)) / N;
  return [d - e, d + e];
}
/** Qué falta para poder analizar, o null. `R`: { semilla: { empezada, raiz, caza, tapiada… } }. */
export function faltaPara(R) {
  const s = Object.keys(R).map(Number), vale = (x) => x.raiz && x.raiz.bifurca !== null && x.raiz.abiertasAntes < PREVIAS_MAX;
  const sinRaiz = s.filter((k) => !R[k].raiz).length, sinBrazos = s.filter((k) => vale(R[k]) && !(R[k].caza && R[k].tapiada)).length;
  const buenos = s.filter((k) => vale(R[k])).length, todas = s.length >= SEMILLAS[1] - SEMILLAS[0] + 1;
  if (sinRaiz || sinBrazos) return `semillas empezadas sin acabar: ${sinRaiz + sinBrazos}`;
  if (buenos < OBJETIVO && !todas) return `${buenos} mundos topados de ${OBJETIVO}, y quedan semillas`;
  return null;
}

/**
 * ¿Deja menos descendientes la etapa de cazadora que quedarse topada? Por mundo: los descendientes vivos a los diez días de esos
 * grupos (`k` = 1; con 2, solo los nacidos en esos días), divididos por los que habrían dejado siendo tan fecundos como las topadas de
 * ese mismo mundo en esos mismos días. Solo mundos con MIN_CRIAS organismos o más de esos grupos, sumando muestras.
 */
export const MIN_CRIAS = 200;
export function descendenciaRelativa(brazos, grupos, k = 1) {
  const v = [];
  for (const { descendencia } of brazos) {
    const t = [0, 1, 2, 3, 4].map((j) => grupos.reduce((x, g) => x + descendencia[g][j], 0));
    if (t[0] >= MIN_CRIAS && t[k + 2] > 0) v.push(t[k] / t[k + 2]);
  }
  const menos = v.filter((x) => x < 1).length, mas = v.filter((x) => x > 1).length;
  return { v, menos, mas, pMenos: colaBinomial(menos, menos + mas), pMas: colaBinomial(mas, menos + mas) };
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
  const c1 = porCaza / n > EXISTE, c2 = escapan.length > 0 && colaBinomial(via, escapan.length) <= ALFA, c3 = tapiada.p <= ALFA, c4 = sinataque.p <= ALFA;
  const escapanTapiada = c((m) => m.tapiada.escapa), ic = diferenciaPareada(tapiada.si, tapiada.no, n);
  const haceFalta = c3 && wilson(escapanTapiada, n)[1] < HACE_FALTA;
  let v;
  if (n < MINIMO_MUNDOS) v = 'NO CONCLUYENTE (pocos mundos)';
  else if (wilson(porCaza, n)[1] < LIMITE_NEGATIVO) v = 'NO SE CONFIRMA: anécdota';
  else if (c1 && c3) v = `SE CONFIRMA: con la puerta abierta se escapa más en 10 años; ${c2 ? 'es el camino habitual' : 'no se ha demostrado que sea el camino habitual'}${haceFalta ? ', y hace falta' : ''}`;
  else if (c1 && ic[1] < LIMITE_NEGATIVO) v = 'NO SE CONFIRMA: es un camino real, pero tapiarlo apenas cambia cuántos escapan';
  else v = 'NO CONCLUYENTE';
  return { n, porCaza, escapan: escapan.length, via, pVia: colaBinomial(via, escapan.length), tapiada, sinataque, escapanTapiada, ic, haceFalta, c1, c2, c3, c4, veredicto: v };
}

const pct = (x, d = 0) => (Number.isNaN(x) ? '—' : `${(100 * x).toFixed(d).replace('.', ',')} %`);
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
  const falta = faltaPara(R);
  if (falta) { console.log(`TANDA INCOMPLETA: ${falta}. No se analiza hasta que acabe.`); process.exit(3); }
  const mundos = enteros.map((s) => R[s]), L = [];
  L.push(`Semillas simuladas: ${semillas.length} (${semillas[0]} a ${semillas.at(-1)}). Llegan a tener la mitad de la población topada: ${con.length}. Descartadas por tener ya abiertas al bifurcar: ${previas.length}${previas.length ? ` (${previas.join(', ')})` : ''}. Con los brazos «caza» y «tapiada» acabados: ${enteros.length}; de ellos, con el brazo sin ataque, ${enteros.filter((s) => R[s].sinataque).length}.`, '');
  const v = veredicto(mundos);
  const ic = (k, n) => `${k} de ${n} (${pct(k / n)}; IC 95 %: ${wilson(k, n).map((x) => pct(x)).join(' a ')})`;
  L.push(`VEREDICTO: ${v.veredicto}`, `Con la puerta tapiada escapan ${ic(v.escapanTapiada, v.n)}; con ella abierta, ${ic(v.escapan, v.n)}. Diferencia: ${pct(v.tapiada.diferencia)} (IC 95 %: ${v.ic.map((x) => pct(x)).join(' a ')}).`, '');
  L.push(`C1. Mundos en que las escapadas por la caza llegan al 5 %: ${ic(v.porCaza, v.n)} → ${v.c1 ? 'cumplido' : 'no cumplido'}`);
  L.push(`C2. De los mundos que escapan, por la caza: ${ic(v.via, v.escapan)}; p = ${num(v.pVia)} → ${v.c2 ? 'cumplido' : 'no cumplido'}`);
  for (const [c, b, t] of [['C3', 'tapiada', 'puerta tapiada'], ['C4', 'sinataque', 'sin ataque']]) L.push(`${c}. En ${v[b].n} mundos, escapan con caza y no con ${t}: ${v[b].si}; al revés: ${v[b].no}; p = ${num(v[b].p)} → ${v[c.toLowerCase()] ? 'cumplido' : 'no cumplido'}`);
  L.push('', 'Brazo      | escapan | por caza / débil / sin defensa / directo / latitud / mixto | años hasta el escape, mediana | abiertas (5 % o más) | defensa media al final | comidos, parte de las muertes | muertos por tapiar, mediana');
  for (const b of ['caza', 'tapiada', 'sinataque']) {
    const w = mundos.map((m) => m[b]).filter(Boolean), cu = (k) => w.filter((x) => caminoDelMundo(x) === k).length;
    const comidos = (x) => x.serie.reduce((s, f) => s + f.comidos, 0) / x.serie.reduce((s, f) => s + f.muertes, 0);
    L.push(`${b.padEnd(10)} | ${w.filter((x) => x.escapa).length} de ${w.length} | ${[...CAMINOS, 'mixto'].map(cu).join(' / ')} | ${num(mediana(w.map((x) => x.aniosHastaEscape ?? NaN)), 1)} | ${w.filter((x) => x.abiertas.max >= 0.05).length} | ${num(mediana(w.map((x) => x.serie.at(-1)?.defensa)), 1)} | ${pct(mediana(w.map(comidos)), 1)} | ${mediana(w.map((x) => x.matados))}`);
  }
  // Lo que no decide, pero hay que mirar.
  const libresAntes = (m) => m.raiz.serie.at(-1).libres, sub = mundos.filter((m) => libresAntes(m) < 0.1);
  if (sub.length) { const w = veredicto(sub); L.push('', `Solo mundos con menos del 10 % de plantas sin tope al bifurcar (${w.n}): por la caza, ${ic(w.porCaza, w.n)}; escapan con caza y no tapiada ${w.tapiada.si}, al revés ${w.tapiada.no}, p = ${num(w.tapiada.p)}.`); }
  const bajo = (b, k) => mundos.filter((m) => m[b].logroTechoBajo[k] !== null).length;
  L.push(`Solo escapadas que partían de un techo de 5 o menos, mundos en que llegan al 5 %: con caza, por la caza ${bajo('caza', 'caza')} y directo ${bajo('caza', 'directo')}; tapiada, directo ${bajo('tapiada', 'directo')}.`);
  L.push(`Muertos por tapiar, en total: ${mundos.reduce((s, m) => s + m.tapiada.matados, 0)}; de ellos, del camino débil: ${mundos.reduce((s, m) => s + m.tapiada.matadosDebil, 0)}.`);
  L.push('', 'Ataque y dieta (parte de su gasto que cubrió el linaje con presas en los últimos cien días) de las aperturas que llegaron al 0,5 % de la población, brazo «caza», ponderado por lo que llegó a ser cada una:');
  for (const k of CAMINOS) {
    const a = mundos.flatMap((m) => m.caza.aperturasMayores.filter((x) => x.camino === k)), t = a.reduce((s, x) => s + x.max, 0), md = (q) => num(a.reduce((s, x) => s + x.max * x[q], 0) / t, 2);
    if (a.length) L.push(`${k.padEnd(10)} | ${a.length} aperturas · ataque ${md('ataqueTopada')} de topada, ${md('ataqueAbrir')} al abrir · dieta ${md('dietaTopada')} de topada, ${md('dietaAbrir')} al abrir · abren sin comer (dieta menor del 5 %): ${pct(a.filter((x) => x.dietaAbrir < SIN_COMER).reduce((s, x) => s + x.max, 0) / t)}`);
  }
  // ¿Otro oficio o un valle?
  L.push('', 'Descendientes vivos a los diez días, por cada uno que dejan las plantas topadas del mismo mundo en los mismos días (brazo «caza»; mediana de los mundos y extremos):');
  for (const [t, gs] of [['sin el gen de la fotosíntesis, menos de 3 muestras', ['recien']], ['sin él, 3 muestras o más (cazadoras)', ['cazadoras']], ['toda la etapa sin él', ['recien', 'cazadoras']], ['con un gen que no da para vivir', ['debiles']], ['plantas que nunca estuvieron topadas', ['libres']], ['escapadas', ['escapadas']]]) {
    const w = mundos.map((m) => m.caza), d = descendenciaRelativa(w, gs), h = descendenciaRelativa(w, gs, 2);
    if (d.v.length) L.push(`${t} | ${num(mediana(d.v), 2)} (${num(Math.min(...d.v), 2)} a ${num(Math.max(...d.v), 2)}); contando solo los nacidos, ${num(mediana(h.v), 2)} | dejan menos en ${d.menos} mundos (p = ${num(d.pMenos)}) y más en ${d.mas} (p = ${num(d.pMas)})`);
  }
  // Latitud.
  L.push('', 'Latitud, brazo «caza», sumando mundos y muestras: parte de cada grupo en cada franja de 15°, del ecuador a los polos, y en las dos filas del borde:');
  for (const k of ['todos', 'topadas', 'cazadoras', ...CAMINOS]) {
    const t = new Array(FRANJAS + 1).fill(0);
    for (const m of mundos) for (const f of m.caza.serie) f.franjas[k]?.forEach((x, j) => { t[j] += x; });
    const n = t.slice(0, FRANJAS).reduce((a, b) => a + b, 0);
    if (n) L.push(`${k.padEnd(10)} | ${t.slice(0, FRANJAS).map((x) => pct(x / n)).join(' · ')} | borde ${pct(t[FRANJAS] / n, 2)}`);
  }
  const fuera = [0, 0, 0, 0];
  for (const m of mundos) for (const f of m.caza.serie) { fuera[0] += f.soloLatitud[0]; fuera[1] += f.soloLatitud[1]; fuera[2] += f.N; fuera[3] += f.cazadoras * f.N; }
  L.push(`No cubren gastos en su fila, aunque sí en la de más luz (con un umbral único contarían como plantas): ${pct(fuera[0] / fuera[2], 1)} de la población; las que atacan son el ${pct(fuera[1] / fuera[3])} de las cazadoras.`);
  // Tasas de aparición y de éxito, por camino.
  L.push('', 'Aperturas independientes por camino, sumando mundos: nacen / llegan al 0,1 % / 1 % / 5 % de la población (escapadas)');
  for (const b of ['caza', 'tapiada', 'sinataque']) {
    const s = CAMINOS.map((k) => [0, 1, 2, 3].map((j) => mundos.reduce((x, m) => x + (m[b]?.aperturas.reales[k][j] ?? 0), 0)));
    const ex = ['topadas', 'cazadoras'].map((k) => mundos.reduce((x, m) => x + (m[b]?.expuesto[k] ?? 0), 0) * 10 / 356);
    L.push(`${b.padEnd(10)} | ${CAMINOS.map((k, i) => `${k} ${s[i].join('/')}`).join(' · ')} | por millón de años de planta topada, ${num(1e6 * (s[2][0] + s[3][0] + s[4][0]) / ex[0], 1)} sin perder un nivel que da para vivir en la fila con más luz; por millón de años de cazadora de linaje topado, ${num(1e6 * s[0][0] / ex[1], 1)} por la caza`);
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
