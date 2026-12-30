// Recalcula, sin simular nada, las cifras que cambiaron tras las auditorías del 26-12-2026.
// Solo lee los datos guardados en experimentos/. Salida guardada en experimentos/RECALCULO-AUDITORIA-2026-12-26.txt:
//   node herramientas/recalcula-auditoria.mjs > experimentos/RECALCULO-AUDITORIA-2026-12-26.txt
//
// Convenios: «±» es el error típico entre semillas con n − 1 en la desviación; entre corchetes, el intervalo de confianza
// del 95 % (t de Student entre semillas).

import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const R = fileURLToPath(new URL('../experimentos/', import.meta.url));

// ---------- lectura ----------
const num = (s) => (s === '' || s === undefined || s === '—' ? NaN : Number(String(s).replace(',', '.')));
function texto(ruta) {
  const b = readFileSync(R + ruta);
  return (ruta.endsWith('.gz') ? gunzipSync(b) : b).toString('utf8');
}
/** Un CSV como lista de objetos; las columnas no numéricas se quedan como texto. */
function csv(ruta) {
  const [cab, ...filas] = texto(ruta).trim().split('\n');
  const claves = cab.split(';');
  return filas.map((l) => {
    const v = l.split(';');
    return Object.fromEntries(claves.map((c, i) => [c, v[i] !== '' && Number.isNaN(num(v[i])) ? v[i] : num(v[i])]));
  });
}
const porSemilla = (filas) => {
  const m = new Map();
  for (const f of filas) (m.get(f.semilla) ?? m.set(f.semilla, []).get(f.semilla)).push(f);
  return m;
};

// ---------- estadística ----------
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const sd = (v) => { const m = media(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)); };
const mediana = (v) => { const b = [...v].sort((x, y) => x - y), k = b.length >> 1; return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2; };
function lnGamma(z) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 1.208650973866179e-3, -5.395239384953e-6];
  let y = z, s = 1.000000000190015;
  const t = z + 5.5 - (z + 0.5) * Math.log(z + 5.5);
  for (const x of c) s += x / ++y;
  return -t + Math.log(2.5066282746310005 * s / z);
}
/** Probabilidad de las dos colas de la t de Student, por Simpson. */
function pT(t, gl) {
  const c = Math.exp(lnGamma((gl + 1) / 2) - lnGamma(gl / 2)) / Math.sqrt(Math.PI);
  const a = Math.atan(Math.abs(t) / Math.sqrt(gl)), N = 2000, h = (Math.PI / 2 - a) / N;
  let s = 0;
  for (let i = 0; i <= N; i++) s += Math.max(0, Math.cos(a + i * h)) ** (gl - 1) * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2);
  return Math.min(1, 2 * c * s * h / 3);
}
function tCritica(gl) { let a = 0, b = 60; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (pT(m, gl) > 0.05) a = m; else b = m; } return a; }
function una(v) { const m = media(v), e = sd(v) / Math.sqrt(v.length), c = tCritica(v.length - 1); return { m, e, ic: [m - c * e, m + c * e] }; }
function welch(a, b) {
  const va = sd(a) ** 2 / a.length, vb = sd(b) ** 2 / b.length, e = Math.sqrt(va + vb);
  const gl = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1)), d = media(a) - media(b), c = tCritica(gl);
  return { m: d, e, ic: [d - c * e, d + c * e], p: pT(d / e, gl) };
}
const comb = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
function fisher(a, b, c, d) {
  const N = a + b + c + d, K = a + c, n1 = a + b, p = (x) => comb(K, x) * comb(N - K, n1 - x) / comb(N, n1);
  let s = 0;
  for (let x = Math.max(0, n1 - (N - K)); x <= Math.min(K, n1); x++) if (p(x) <= p(a) * (1 + 1e-9)) s += p(x);
  return s;
}
/** Intervalo exacto (Clopper-Pearson) de una proporción. */
function exacto(k, n) {
  const cola = (p, d, h) => { let s = 0; for (let i = d; i <= h; i++) s += comb(n, i) * p ** i * (1 - p) ** (n - i); return s; };
  const busca = (f) => { let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return a; };
  return [k === 0 ? 0 : busca((p) => cola(p, k, n) < 0.025), k === n ? 1 : busca((p) => cola(p, 0, k) > 0.025)];
}

// ---------- escritura ----------
const f = (x, d = 2) => x.toFixed(d).replace('.', ',').replace('-', '−');
const pm = (o, d = 2) => `${f(o.m, d)} ± ${f(o.e, d)}`;
const con = (o, d = 2) => `${pm(o, d)} [${f(o.ic[0], d)}; ${f(o.ic[1], d)}]`;
const di = (...a) => console.log(...a);
const titulo = (t) => di(`\n## ${t}\n`);
const S6 = [1, 2, 3, 4, 5, 6];

di('Recálculo de cifras tras las auditorías del 26-12-2026 (herramientas/recalcula-auditoria.mjs). No simula: lee experimentos/.');
di('Aquí están solo las cifras que se rehacen con este guion. Otras de las corregidas ese día vienen de los guiones de los auditores (los\nintervalos de 6.8, 6.9, 6.11 y 8.4, los recuentos y ahorros de 8.1, 8.2 y 8.6, lo que se dice de 64 × 32 en el hallazgo 19 y, en 8.26 a 8.28, cuántos atacan y a cuántos pueden comerse, el máximo de cazadores,\nel nivel de los ataques y los armados del control) y no salen aquí.');
di('± = error típico entre semillas (con n − 1); [ ] = intervalo de confianza del 95 %.');

// ================= Experimentos 2 y 3 =================
titulo('Experimento 2 · hallazgo 9: puntos que pierden los errantes en cada década (6 semillas)');
{
  const D = csv('02-dos-especies/resultados/dos-especies.csv');
  const fr = (s, a) => { const x = D.find((y) => y.semilla === s && y.anio === a); return x.n_errantes / (x.n_errantes + x.n_conRumbo); };
  const logit = (s, a) => Math.log(fr(s, a) / (1 - fr(s, a)));
  for (let a = 0; a < 60; a += 10) di(`años ${a}-${a + 10}: ${f(media(S6.map((s) => 100 * (fr(s, a) - fr(s, a + 10)))), 1)} puntos`);
  di('escala logarítmica (logit), primera década menos la media de las otras cinco:',
    con(una(S6.map((s) => (logit(s, 10) - logit(s, 0)) - (logit(s, 60) - logit(s, 10)) / 5))));
}
titulo('Experimento 3 · hallazgos 17, 19, 20 y 21');
{
  const T = csv('03-herencia-del-rumbo/resultados/tres-especies.csv'), H = csv('03-herencia-del-rumbo/resultados/solo-herederos.csv');
  const P = csv('03-herencia-del-rumbo/resultados/tablero-pequeno.csv');
  const en = (D, s, a) => D.find((x) => x.semilla === s && x.anio === a);
  di('17. herederos entre los dos tipos con rumbo, año 60 (%):', con(una(S6.map((s) => { const x = en(T, s, 60); return 100 * x.n_herederos / (x.n_herederos + x.n_conRumbo); })), 1));
  di('21. fidelidad de los herederos, año 60, con las tres especies:', con(una(S6.map((s) => en(T, s, 60).fidelidad))));
  for (const [n, D] of [['solo herederos', H], ['tres especies, 128 × 64', T], ['tres especies, 64 × 32', P]]) {
    di(`20. cambio de la fidelidad en los diez primeros años, ${n}:`, con(una(S6.map((s) => en(D, s, 10).fidelidad - en(D, s, 0).fidelidad)), 3));
  }
}

// ================= Experimento 4 =================
titulo('Experimento 4 · hallazgo 4.1: ¿alguna pareja en que los herbívoros se extingan sin carnívoros y no con ellos?');
{
  const M = ['err', 'her', 'tra', 'giro'], tot = { parejas: 0, soloSin: 0 };
  for (const dir of ['calibracion', 'calibracion-arranque', 'calibracion-robustez']) {
    for (const a of readdirSync(`${R}04-depredadores/resultados/${dir}`).filter((x) => /\.csv(\.gz)?$/.test(x)).sort()) {
      const [cab, ...filas] = texto(`04-depredadores/resultados/${dir}/${a}`).trim().split('\n');
      const col = Object.fromEntries(cab.split(';').map((c, i) => [c, i])), G = {};
      for (const l of filas) {
        const v = l.split(';');
        if (v[1] === 'comun') continue;
        ((G[v[0]] ??= { sin: [], con: [] })[v[1]]).push({ d: num(v[col.dia]), H: M.reduce((z, m) => z + num(v[col[`H-${m} n`]]), 0) });
      }
      const ext = (q) => q.sort((x, y) => x.d - y.d).find((z) => z.d >= 30 && z.H === 0)?.d ?? null;
      for (const [s, g] of Object.entries(G)) {
        tot.parejas++;
        const p = ext(g.sin), q = ext(g.con);
        if (p !== null && q === null) { tot.soloSin++; di(`calibración, ${dir}/${a}, semilla ${s}: sin carnívoros se extinguen el día ${p}; con ellos quedan ${g.con.at(-1).H} el día ${g.con.at(-1).d}`); }
      }
    }
  }
  di(`calibración con datos guardados: ${tot.soloSin} de ${tot.parejas} parejas`);
}

// ================= Experimento 6 =================
titulo('Experimento 6 · los ± con n − 1 (los informes .txt dividen la desviación por n; con 6 semillas, el error típico sale un 9 % menor)');
{
  const dir = '06-ataque-fotosintesis-defensa/resultados/';
  const seccion = (t, n) => { const i = t.indexOf(`## ${n}`); return i < 0 ? [] : t.slice(i).split('\n## ')[0].split('\n'); };
  const filas = (L) => L.filter((l) => /^\s+\d+\s/.test(l)).map((l) => l.trim().split(/\s{2,}/));
  const tabla = (a) => {
    const t = texto(dir + a + '.txt'), o = {}, q = seccion(t, 'Reparto con las cifras añadidas');
    const cab = q.find((l) => /^semilla/.test(l)).trim().split(/\s{2,}/).slice(1);
    cab.forEach((n, i) => { o[n] = filas(q).map((x) => num(x[i + 1].split('±')[0].replace('%', '').trim())); });
    return o;
  };
  for (const a of ['neutra-g3', 'neutra-g4', 'neutra-g10', 'neutra-g20', 'neutra-sin-ataque-g4', 'azar-neutra-g4', 'dos-tipos-neutra-g4']) {
    const o = tabla(a), ne = o['sin efecto'];
    for (const n of Object.keys(o).filter((k) => /^[AD]\d$/.test(k))) di(`${a}: ${n} − sin efecto = ${con(una(o[n].map((x, i) => x - ne[i])))}`);
  }
}

// ================= Experimento 8 =================
const dir8 = '08-cromosoma-circular/resultados/';
const tramo = (v, a, b) => v.filter((x) => x.anio > a && x.anio <= b + 1e-9 && x.organismos > 0);
/** Parte de las muertes que son por depredación, de dos maneras. En el CSV, `muertes_depredacion` es la fracción entre dos muestras;
 *  las muertes entre dos muestras son los nacimientos menos lo que crece la población. */
function depredacion(v, a, b) {
  const c = []; let mu = 0, dep = 0;
  for (let k = 1; k < v.length; k++) {
    const x = v[k], y = v[k - 1];
    if (!(x.anio > a && x.anio <= b + 1e-9 && x.organismos > 0) || !Number.isFinite(x.muertes_depredacion)) continue;
    const m = x.nacimientos_por_dia * (x.dia - y.dia) - (x.organismos - y.organismos);
    c.push(x.muertes_depredacion);
    if (m > 0) { mu += m; dep += m * x.muertes_depredacion; }
  }
  return { cocientes: 100 * media(c), totales: 100 * dep / mu };
}
titulo('Experimento 8 · muertes por depredación (%): media de los cocientes de cada muestra → cociente de los totales');
{
  const grupo = (a, ini, fin) => {
    const S = porSemilla(csv(`${dir8}${a}.csv`)), r = [];
    for (const [s, v] of S) if (tramo(v, ini, fin).length) r.push({ s, ...depredacion(v, ini, fin) });
    const T = una(r.map((x) => x.totales)), C = una(r.map((x) => x.cocientes));
    di(`${a}, años ${ini}-${fin} (${r.length} semillas): ${pm(C, 1)} → ${pm(T, 1)}   por semilla: ${r.map((x) => `${x.s}: ${f(x.cocientes, 0)}→${f(x.totales, 0)}`).join(' · ')}`);
    return r.map((x) => x.totales);
  };
  for (const l of [34, 51, 68, 102, 150, 300]) grupo(`capacidades-L${l}`, 20, 40);
  for (const l of [51, 150]) grupo(`capacidades-azar-L${l}`, 20, 40);
  grupo('capacidades-grande-L51', 10, 20);
  for (const l of ['l8', 'l4']) {
    const [s, x, h] = ['sin', 'fijo', 'hered'].map((c) => grupo(`parentesco-${l}-${c}`, 10, 20));
    for (const [n, w] of [['fijo', x], ['heredable', h]]) { const q = welch(w, s); di(`   ${l}, ${n} − sin: ${con(q, 1)}, ${f(q.m / q.e, 1)} veces su error típico`); }
  }
  di('rachas largas:', [[34, 4, 7, 18], [51, 1, 13, 38], [68, 2, 9, 40]].map(([l, s, a, b]) => {
    const q = depredacion(porSemilla(csv(`${dir8}capacidades-L${l}.csv`)).get(s), a, b);
    return `${l} letras, semilla ${s}, años ${a}-${b}: ${f(q.cocientes, 0)}→${f(q.totales, 0)}`;
  }).join(' · '));
}
// Tipos de ataque: los CSV guardan una muestra de cada 20 (veinte días de cada cuatrocientos), así que los totales no se pueden
// rehacer. Lo más parecido es pesar el cociente de cada muestra por los nacimientos de sus días, que con el tablero lleno son casi las muertes.
titulo('Experimento 8 · varios tipos de ataque (hallazgos 8.26 a 8.30), años 50-100: ESTIMACIÓN con una muestra de cada 20');
{
  const dt = `${dir8}tipos/`, nulo = (x) => (x === null || x === undefined ? NaN : x);
  const serie = (n) => {
    const S = porSemilla(csv(`${dt}${n}.csv`)), json = JSON.parse(texto(`${dt}${n}.json`)).porSemilla, r = [];
    for (const q of json) {
      const v = tramo(S.get(q.semilla) ?? [], 50, 100).filter((x) => x.organismos > 0 && Number.isFinite(x.muertes_depredacion));
      if (!v.length) continue;
      const w = v.reduce((a, x) => a + x.nacimientos_por_dia, 0);
      r.push({ s: q.semilla, pub: 100 * nulo(q.fraccionDepredacion), sin: 100 * media(v.map((x) => x.muertes_depredacion)), con: 100 * v.reduce((a, x) => a + x.nacimientos_por_dia * x.muertes_depredacion, 0) / w });
    }
    return r;
  };
  for (const L of [150, 300]) {
    const p = [], por = {};
    for (const t of ['t1', 't2', 't3', 't4', 't4-mejor']) {
      const r = por[t] = serie(`L${L}-${t}`);
      if (t !== 't4-mejor') for (const x of r) p.push([Number(t[1]), x.con]);
      di(`${L} letras, ${t} (${r.length} semillas): publicado, media de cocientes ${pm(una(r.map((x) => x.pub)), 1)} · la misma con las muestras guardadas ${pm(una(r.map((x) => x.sin)), 1)} · pesada por nacimientos ${pm(una(r.map((x) => x.con)), 1)}   por semilla: ${r.map((x) => `${x.s}: ${f(x.pub, 0)}→${f(x.con, 0)}`).join(' · ')}`);
    }
    const mx = media(p.map((x) => x[0])), my = media(p.map((x) => x[1])), sxx = p.reduce((a, [x]) => a + (x - mx) ** 2, 0), b = p.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0) / sxx;
    const e = Math.sqrt(p.reduce((a, [x, y]) => a + (y - my - b * (x - mx)) ** 2, 0) / (p.length - 2) / sxx);
    di(`   por cada tipo más: ${f(b, 1)} ± ${f(e, 1)} puntos · «mejor» − «azar», con 4 tipos: ${con(welch(por['t4-mejor'].map((x) => x.con), por.t4.map((x) => x.con)), 1)}`);
  }
}
titulo('Experimento 8 · varios tipos de ataque: lo que acompaña a la depredación, las armas y las defensas (hallazgos 8.26 a 8.30), años 50-100');
{
  di('p = prueba exacta de permutaciones entre semillas, no prevista en el diseño ni corregida por hacer muchas. Solo las simulaciones que no se extinguen.');
  const dt = `${dir8}tipos/`, D = ['defensa', 'defensa2', 'defensa3', 'defensa4'];
  const viv = (n) => JSON.parse(texto(`${dt}${n}.json`)).porSemilla.filter((r) => r.extincion === null);
  const perm = (a, b) => {
    const z = [...a, ...b], tot = z.reduce((x, y) => x + y, 0), d0 = Math.abs(media(a) - media(b));
    let k = 0, n = 0;
    for (let m = 0; m < 1 << z.length; m++) {
      let c = 0, s = 0;
      for (let i = 0; i < z.length; i++) if (m >> i & 1) { c++; s += z[i]; }
      if (c !== a.length) continue;
      n++; if (Math.abs(s / c - (tot - s) / b.length) >= d0 - 1e-12) k++;
    }
    return k / n;
  };
  const suma = (r, t) => D.slice(0, t).reduce((a, d) => a + r[`nivel.${d}`], 0);
  const lista = (v, d) => v.map((x) => f(x, d)).join(', ');
  for (const L of [150, 300]) {
    const ctl = viv(`L${L}-control`), t1 = viv(`L${L}-t1`), t4 = viv(`L${L}-t4`);
    for (const [n, t] of [['t1', 1], ['t2', 2], ['t3', 3], ['t4', 4], ['t4-mejor', 4]]) {
      const v = viv(`L${L}-${n}`), S = porSemilla(csv(`${dt}L${L}-${n}.csv`)), com = [], otr = [], sin = [], pes = [], arm = [];
      for (const r of v) {
        const q = tramo(S.get(r.semilla), 50, 100).filter((x) => x.organismos > 0), m = q.filter((x) => Number.isFinite(x.muertes_depredacion));
        com.push(media(m.map((x) => x.nacimientos_por_dia * x.muertes_depredacion)));
        otr.push(media(m.map((x) => x.nacimientos_por_dia * (1 - x.muertes_depredacion))));
        // Energía que entra, salvo una constante: la luz (organismos × nivel de fotosíntesis) entre la parte que no viene de presas.
        const e = m.map((x) => [x.energia_presas, x.organismos * x.nivel_fotosintesis / (1 - x.energia_presas)]);
        sin.push(100 * media(e.map((x) => x[0]))); pes.push(100 * e.reduce((a, [x, w]) => a + x * w, 0) / e.reduce((a, x) => a + x[1], 0));
        arm.push(100 * q.filter((x) => x.con_arma >= 0.2).length / q.length);
      }
      const a = v.map((r) => r[`armamentosCon${t}`]), c = ctl.map((r) => r[`armamentosCon${t}`]);
      di(`${L} letras, ${n} (${v.length} semillas)`);
      di(`   al día (estimado, 1 muestra de cada 20): comidos ${pm(una(com), 1)}, las demás muertes ${pm(una(otr), 1)} · energía de presas, sin pesar ${f(media(sin))} %, pesada ${f(media(pes))} %`);
      di(`   viven de la luz ${f(100 * media(v.map((r) => r.plantas + r.mixtos)), 1)} % · conviven armas, por semilla: ${lista(v.map((r) => 100 * r[`armasConvivenCon${t}`]), 0)} % · muestras con el 20 % de la población armada o más: ${f(media(arm), 0)} %`);
      di(`   armamentos ${pm(una(a))} frente a ${pm(una(c))} en el control con los mismos tipos${t > 1 ? ` (p = ${f(perm(a, c), 3)})` : ''}`);
      di(`   suma de las defensas ${pm(una(v.map((r) => suma(r, t))), 1)} · cada una ${pm(una(v.map((r) => suma(r, t) / t)), 1)} · en quien la lleva ${pm(una(v.map((r) => media(D.slice(0, t).map((d) => r[`nivel.${d}`] / r[`con.${d}`])))), 1)} · la del tipo 1 ${pm(una(v.map((r) => suma(r, 1))), 1)}`);
    }
    const dif = (nom, a, b) => { const w = welch(a, b); di(`   ${nom}: ${pm(una(a), 1)} frente a ${pm(una(b), 1)}, diferencia ${con(w, 1)} (p = ${f(perm(a, b), 3)})`); return w; };
    di(`${L} letras, 4 tipos frente a otros:`);
    dif('tipos efectivos de organismo, 4 tipos − control', t4.map((r) => r.tiposEfectivos), ctl.map((r) => r.tiposEfectivos));
    dif('cada defensa, 4 tipos − 1', t4.map((r) => suma(r, 4) / 4), t1.map((r) => suma(r, 1)));
    dif('reproducción, 4 tipos − 1', t4.map((r) => r['nivel.reproduccion']), t1.map((r) => r['nivel.reproduccion']));
    dif('suma de todos los niveles, 4 tipos − 1', t4.map((r) => r.sumaNiveles), t1.map((r) => r.sumaNiveles));
  }
  const cada = (n, t) => viv(n).map((r) => suma(r, t) / t);
  const g = [cada('L150-t1', 1), cada('L150-t4', 4), cada('L300-t1', 1), cada('L300-t4', 4)].map(una);
  di(`bajada de cada defensa con 150 letras − bajada con 300: ${f(g[0].m - g[1].m - g[2].m + g[3].m, 1)} ± ${f(Math.hypot(...g.map((x) => x.e)), 1)} · nivel con 4 tipos, 150 frente a 300 letras: p = ${f(perm(cada('L150-t4', 4), cada('L300-t4', 4)), 3)}`);
  di(`extinciones de una población asentada: 1 de 22 con cuatro tipos (sin dos arranques fallidos), intervalo exacto ${exacto(1, 22).map((x) => f(100 * x, 1)).join(' a ')} %; frente a 0 de 36 con uno a tres tipos, Fisher p = ${f(fisher(1, 21, 0, 36))}`);
}
titulo('Experimento 8 · cuánto sube la reproducción al quitar el ataque y la defensa, años 20-40 (8.10 y 8.14)');
{
  const rep = (n) => [...porSemilla(csv(`${dir8}${n}.csv`)).values()].map((v) => tramo(v, 20, 40)).filter((v) => v.length).map((v) => media(v.map((x) => x.nivel_reproduccion)));
  const q = [51, 150].map((l) => welch(rep(`capacidades-sin-ataque-L${l}`), rep(`capacidades-L${l}`)));
  [51, 150].forEach((l, i) => di(`${l} letras, sin ataque ni defensa − con ellos: ${con(q[i], 1)}`));
  di(`subida con 51 letras − subida con 150 (cuatro grupos independientes): ${f(q[0].m - q[1].m, 1)} ± ${f(Math.hypot(q[0].e, q[1].e), 1)}`);
}
titulo('Experimento 8 · reproducción y códigos por semilla, años 20-40 (hallazgos 8.11, 8.12 y 8.15)');
for (const l of [34, 51, 68, 102, 150, 300]) {
  const S = porSemilla(csv(`${dir8}capacidades-L${l}.csv`)), vivas = [...S].filter(([, v]) => tramo(v, 20, 40).length);
  const m = (c, d = 1) => vivas.map(([, v]) => f(media(tramo(v, 20, 40).map((x) => x[c])), d)).join(' · ');
  const p = (c) => una(vivas.map(([, v]) => 100 * media(tramo(v, 20, 40).map(c))));
  di(`${l} letras: ${vivas.length} semillas (${vivas.map(([s]) => s).join(', ')}); reproducción ${m('nivel_reproduccion')}; defensa ${m('nivel_defensa')}; fotosíntesis media ${pm(una(vivas.map(([, v]) => media(tramo(v, 20, 40).map((x) => x.nivel_fotosintesis)))))}`);
  di(`     con el código de la fotosíntesis ${pm(p((x) => x.con_fotosintesis))} % · cubren gastos con la luz (plantas + mixtos) ${pm(p((x) => x.plantas + x.mixtos))} % · cazadores ${pm(p((x) => x.cazadores))} % · máximo de cazadores en una muestra tras el arranque, por semilla: ${[...S].map(([, v]) => { const x = v.filter((y) => y.organismos > 0 && y.arranque === 0).reduce((a, b) => (b.cazadores > a.cazadores ? b : a)); return `${f(100 * x.cazadores, 0)} % de ${x.organismos}`; }).join(' · ')}`);
}

titulo('Experimento 8 · tercera parte (hallazgos 8.19, 8.20, 8.22 y 8.24)');
di('Los CSV guardan una de cada 20 muestras: un vaciado breve puede no verse aquí y sí en la tabla de la ficha, hecha con todas.');
{
  const nichos = (x) => [1, 2, 3].filter((k) => x[`fraccion_nicho_${k}`] >= 0.1).map((k) => x[`nicho_${k}`]);
  const cuenta = { con: [0, 0, 0, 0], sin: [0, 0, 0, 0] }, misma = [0, 0];
  const casos = ['L34', 'L51', 'L75', 'L102', 'L150', 'L300', 'uniforme-L75', 'uniforme-L150', 'sin-ataque-L75', 'sin-ataque-L150'];
  for (const c of casos) {
    const T = porSemilla(csv(`${dir8}sustancias-${c}.csv`)), res = { 1: [], 2: [] };
    let conviven = 0, ambos = 0, pobladas = 0, vacias = 0, simPob = 0, simVac = 0;
    for (const v of T.values()) {
      const w = v.filter((x) => x.anio > 50 && x.anio <= 100);
      conviven += w.filter((x) => nichos(x).length >= 2).length > w.length / 2;
      ambos += w.filter((x) => nichos(x).includes('NO+NE') && nichos(x).includes('NO+SO')).length > w.length / 2;
      const dif = (t, a, b) => { const q = w.map((x) => x[`nivel_toxico${t}_${a}`] - x[`nivel_toxico${t}_${b}`]).filter(Number.isFinite); if (q.length) res[t].push(media(q)); };
      dif(1, 'noreste', 'suroeste'); dif(2, 'suroeste', 'noreste');
      let p = 0, q = 0;
      for (const z of ['noreste', 'suroeste']) {
        const o = v.map((x) => x[`organismos_${z}`] / 512), i = o.findIndex((x) => x > 0.5);
        if (i < 0) continue;
        p++; if (o.slice(i).some((x) => x < 0.1)) q++;
      }
      pobladas += p; vacias += q; simPob += p > 0; simVac += q > 0;
    }
    di(`${c}: con más de la mitad de las muestras de los años 50-100, conviven dos nichos o más en ${conviven} semillas; los dos especialistas a la vez en ${ambos} · zonas con tóxico que se pueblan (más del 50 %) ${pobladas}, de ellas se vacían después (menos del 10 %) ${vacias}; en simulaciones: ${simVac} de ${simPob}`);
    if (res[1].length > 1) di(`     resistencia 1 en el noreste menos en el suroeste ${con(una(res[1]))} · resistencia 2 en el suroeste menos en el noreste ${con(una(res[2]))}`);
    if (!c.startsWith('uniforme')) {
      const k = cuenta[c.startsWith('sin') ? 'sin' : 'con'];
      [simVac, simPob, vacias, pobladas].forEach((x, i) => { k[i] += x; });
      if (c === 'L75' || c === 'L150') { misma[0] += simVac; misma[1] += simPob; }
    }
  }
  const { con: a, sin: b } = cuenta;
  di(`8.24 con ataque: se vacía alguna zona en ${a[0]} de ${a[1]} simulaciones (${a[2]} de ${a[3]} zonas); sin ataque, ${b[0]} de ${b[1]} (${b[2]} de ${b[3]} zonas). Por simulaciones, Fisher p = ${f(fisher(a[0], a[1] - a[0], b[0], b[1] - b[0]), 3)}`);
  di(`8.24 solo con las longitudes de los dos casos (75 y 150): ${misma[0]} de ${misma[1]} frente a ${b[0]} de ${b[1]}, p = ${f(fisher(misma[0], misma[1] - misma[0], b[0], b[1] - b[0]), 3)}`);
  const G = porSemilla(csv(`${dir8}sustancias-L300.csv`));
  di('8.22 generalistas con 300 letras (%), por cuartos de siglo:', [0, 25, 50, 75].map((i) => pm(una([...G.values()].map((v) => 100 * media(v.filter((x) => x.anio > i && x.anio <= i + 25 && Number.isFinite(x.generalistas)).map((x) => x.generalistas)))), 0)).join(' · '));
}
titulo('Proporciones con pocas semillas: intervalo exacto del 95 %');
for (const [n, k, t] of [['8.23, zona con los dos tóxicos', 2, 6], ['17.7, tres de seis semillas', 3, 6], ['4.1, cero de cuarenta', 0, 40]]) di(`${n}: ${k} de ${t} → ${exacto(k, t).map((x) => f(100 * x, 0)).join(' a ')} %`);

// ================= Experimentos 17 y 19 =================
titulo('Experimento 17 · organismos creados hasta el primer nacimiento, frente a la mediana sorteando');
{
  // Intervalo por remuestreo, con un generador propio de semilla fija para que salga siempre lo mismo.
  let g = 1;
  const azar = () => { g = (g * 48271) % 2147483647; return g / 2147483647; };
  const remuestreo = (v) => { const r = Array.from({ length: 20000 }, () => mediana(v.map(() => v[Math.floor(azar() * v.length)]))).sort((a, b) => a - b); return [r[500], r[19500]]; };
  const F = { 4: 1 / 38780, 7: 1 / 20754, 14: 1 / 15512, 88: 1 / 18572 }, por = {};
  let t = null;
  for (const l of texto('17-rutas-metabolicas/resultados/corridas.txt').split('\n')) {
    const m = l.match(/^## Tabla (\d+)/);
    if (m) t = m[1];
    if (/^\d+;\d+;/.test(l) && l.split(';').length > 16) (por[t] ??= []).push(l.trim().split(';'));
  }
  for (const [k, filas] of Object.entries(por)) {
    const s = Math.log(2) / F[k], todos = filas.map((x) => (x[3] === '—' ? Infinity : num(x[3])));
    const q = (v) => { const w = v.filter(Number.isFinite); return `${f(mediana(w) / s, 3)} [${remuestreo(w).map((x) => f(x / s, 2)).join('; ')}]`; };
    di(`tabla ${k}: ${filas.length} semillas; cociente ${q(todos)}; con las seis primeras ${q(todos.slice(0, 6))}; por debajo de la mediana sorteando ${todos.filter((x) => x < s).length} de ${filas.length}; manera 1 en ${filas.filter((x) => x[9] === 'fin' && x[13] === 'M1').length} de las ${filas.filter((x) => x[9] === 'fin').length} que se encienden`);
  }
  for (const g2 of [12, 10, 6, 5, 4]) { // el archivo lleva la ganancia; la luz por ciclo es la mitad
    const luz = f(g2 / 2, g2 % 2), t2 = texto(`17-rutas-metabolicas/resultados/luz-g${g2}.txt`), s = num(t2.match(/Sorteando har.a falta crear ([\d \u00a0\u202f]+)/)[1].replace(/\D/g, ''));
    const v = t2.split('\n').filter((l) => /^\d+;\d+;/.test(l) && l.split(';').length > 16).map((l) => num(l.split(';')[3]));
    di(`tabla 88, luz ${luz}: creados por semilla ${v.map((x) => (Number.isFinite(x) ? x : 'ninguno')).join(', ')}; ahorro (mediana de las que se encendieron) ${f(s / mediana(v.filter(Number.isFinite)), 0)} veces [${remuestreo(v.filter(Number.isFinite)).reverse().map((x) => f(s / x, 0)).join('; ')}]`);
  }
  let p = 0;
  for (const k of [11, 12]) p += comb(12, k) * 0.546 ** k * 0.454 ** (12 - k);
  const sc = texto('17-rutas-metabolicas/resultados/sin-clones.txt').split('\n').filter((l) => /^\d+;\d+;/.test(l) && l.split(';').length > 16).map((l) => l.split(';')).filter((x) => x[9] === 'fin');
  di(`sin clones, las cuatro tablas juntas: manera 1 en ${sc.filter((x) => x[13] === 'M1').length} de ${sc.length}`);
  di('tabla 88: probabilidad de 11 o 12 veces la manera 1 si cada vez sale con 0,546 (lo que da el azar):', f(p, 4));
}
titulo('Experimento 19 · letras por organismo (media por semilla)');
{
  const l = (d, n, a, b) => [...porSemilla(csv(`19-longitud-del-cromosoma/${d}/${n}.csv`)).values()].map((v) => media(v.filter((x) => x.anio > a && x.anio <= b + 1e-6).map((x) => x.letras)));
  const r = (n) => l('resultados', n, 30, 40), z = (n, a, b) => l('resultados-120', n, a, b);
  for (const [a, b] of [['base', 'toxicos'], ['base', 'nutrientes'], ['nutrientes', 'toxicos'], ['base', 'coste-0.005'], ['base', 'coste-0.02'], ['coste-0.005', 'coste-0.02'], ['gratis', 'base'], ['gratis', 'coste-0.02'], ['solo-luz-gratis', 'solo-luz'], ['solo-luz', 'solo-luz-coste-0.02']]) di(`años 30-40, ${a} − ${b}: ${con(welch(r(a), r(b)), 1)}`);
  for (const [a, b] of [['base', 'toxicos'], ['base', 'nutrientes'], ['nutrientes', 'toxicos']]) di(`años 20-40, ${a} − ${b}: ${con(welch(l('resultados', a, 20, 40), l('resultados', b, 20, 40)), 1)}`);
  for (const [a, b] of [[20, 40], [50, 60], [60, 120], [90, 120], [110, 120]]) {
    for (const [x, y] of [['base', 'desde-20'], ['desde-80', 'base']]) di(`años ${a}-${b}, ${x} − ${y}: ${con(welch(z(x, a, b), z(y, a, b)), 1)}`);
  }
  // Generaciones: nacimientos entre dos muestras, divididos entre la población media de las dos.
  const reloj = (n) => [...porSemilla(csv(`19-longitud-del-cromosoma/resultados/${n}.csv`)).values()].map((v) => { let g = 0; return v.map((x, i) => { if (i) g += (x.nacimientos - v[i - 1].nacimientos) / ((x.N + v[i - 1].N) / 2); return { g, letras: x.letras }; }); });
  const b = reloj('base'), p = reloj('poco-recambio'), fin = (v) => v[v.length - 1].g;
  di('generaciones en 40 años, por semilla: base', b.map((v) => f(fin(v), 0)).join(', '), '· poca mortalidad', p.map((v) => f(fin(v), 0)).join(', '));
  const g0 = media(p.map((v) => v[Math.floor(v.length * 0.75)].g)), g1 = media(p.map(fin));
  di(`entre las generaciones ${f(g0, 0)} y ${f(g1, 0)} (años 30-40 con poca mortalidad), base − poca mortalidad: ${con(welch(b.map((v) => media(v.filter((x) => x.g >= g0 && x.g <= g1).map((x) => x.letras))), r('poco-recambio')), 1)}`);
}
