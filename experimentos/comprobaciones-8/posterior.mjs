// Cuentas hechas DESPUÉS de ver los datos: ayudan a leerlos y no cambian ningún veredicto (esos los da analiza.mjs).
//
//   node experimentos/comprobaciones-8/posterior.mjs > experimentos/comprobaciones-8/resultados/posterior.txt
//
// «Tabla 0» son las series publicadas del experimento 8 (tabla de la nota, semillas 1 a 6).

import { readFileSync } from 'node:fs';
import { media, intervalo, diferencia, clopper, leer, medirSustancias, medirCapacidades, fracasa, paraMedias, fisher, MITAD, CONVIVE } from './medidas.mjs';

const AQUI = new URL('./resultados/', import.meta.url);
const EXP8 = new URL('../08-cromosoma-circular/resultados/', import.meta.url);
const SEMILLAS = [201, 202, 203, 204, 205, 206, 207, 208];
const c2 = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',').replace('-', '−') : '—');
const ic = (i, d = 2) => `${c2(i.m, d)} [${c2(i.a, d)} a ${c2(i.b, d)}] (n = ${i.n})`;
const pct = (x) => (Number.isFinite(x) ? `${Math.round(100 * x)} %` : '—');
const deN = (k, n) => { const [a, b] = clopper(k, n); return `${k} de ${n} (IC ${pct(a)}-${pct(b)})`; };
const di = console.log;

/** Las simulaciones de una serie: [{ semilla, filas, fracasa }]. */
function serie(tabla, nombre, letras) {
  if (tabla === 0) {
    const f = leer(new URL(`${nombre}-L${letras}.csv`, EXP8));
    return [...new Set(f.map((x) => x.semilla))].map((s) => ({ semilla: s, filas: f.filter((x) => x.semilla === s), fracasa: false }));
  }
  const base = nombre.replace('sustancias-uniforme', 'sustancias-uniforme-tabla' + tabla).replace(/^(sustancias|capacidades)$/, `$1-tabla${tabla}`);
  return SEMILLAS.map((s) => ({ semilla: s, filas: leer(new URL(`${base}-L${letras}-s${s}.csv`, AQUI)), fracasa: fracasa(readFileSync(new URL(`${base}-L${letras}-s${s}.txt`, AQUI), 'utf8')) }));
}
const sus = (t, l, a = 50, b = 100) => serie(t, 'sustancias', l).map((x) => ({ ...x, m: medirSustancias(x.filas, a, b) }));
const cap = (t, l) => serie(t, 'capacidades', l).map((x) => ({ ...x, m: paraMedias({ ...medirCapacidades(x.filas, 20, 40), fracasa: x.fracasa }) }));
const poblada = ({ m }) => m.NE > MITAD || m.SO > MITAD;
const enZona = (filas, c, z, a = 50, b = 100) => {
  const w = filas.filter((f) => f.anio > a && f.anio <= b && f[`organismos_${z}`] > 0);
  return w.reduce((s, f) => s + f[`organismos_${z}`] * f[`nivel_${c}_${z}`], 0) / w.reduce((s, f) => s + f[`organismos_${z}`], 0);
};
const S = {};
for (const t of [0, 1, 2]) for (const l of [34, 75, 150]) S[`${t}-${l}`] = sus(t, l);

di('POSTERIOR A LOS DATOS. Nada de esto estaba en PLAN.md ni cambia un veredicto.');

di('\n== 1. Con 34 letras, ¿cambia algo entre la tabla de la nota y las otras? (1A)');
{
  const k = (t) => S[`${t}-34`].filter(poblada).length;
  di(`alguna zona con un tóxico poblada: tabla 0, ${deN(k(0), 6)}; tabla 1, ${deN(k(1), 8)}; tabla 2, ${deN(k(2), 8)}; tablas 1 y 2 juntas, ${deN(k(1) + k(2), 16)}`);
  di(`Fisher de dos colas: tabla 1 frente a 0, p = ${c2(fisher(k(1), 8, k(0), 6), 4)}; tabla 2 frente a 0, p = ${c2(fisher(k(2), 8, k(0), 6), 4)}; juntas frente a 0, p = ${c2(fisher(k(1) + k(2), 16, k(0), 6), 4)}`);
  for (const t of [1, 2]) di(`tabla ${t}, 34 letras, los dos especialistas más de la mitad del tiempo: ${deN(S[`${t}-34`].filter(({ m }) => m.ambos > MITAD).length, 8)}`);
}

di('\n== 2. Cómo caben en 34 letras: niveles medios en la zona del tóxico 1 (NE) y en la del 2 (SO), en las zonas pobladas');
for (const l of [34, 150]) for (const t of [1, 2]) {
  const filas = [];
  for (const { semilla, filas: f, m } of S[`${t}-${l}`]) for (const [z, n, r, o] of [['noreste', 'NE', 'toxico1', 'toxico2'], ['suroeste', 'SO', 'toxico2', 'toxico1']]) {
    if (m[n] > MITAD) filas.push({ semilla, n, F: enZona(f, 'fotosintesis', z), r: enZona(f, r, z), o: enZona(f, o, z), D: enZona(f, 'defensa', z), R: enZona(f, 'reproduccion', z) });
  }
  const v = (c) => c2(media(filas.map((x) => x[c])), 1);
  di(`tabla ${t}, ${l} letras, ${filas.length} zonas: fotosíntesis ${v('F')} · la resistencia de la zona ${v('r')} · la otra ${v('o')} · defensa ${v('D')} · reproducción ${v('R')}`);
  if (l === 34) for (const x of filas) di(`    semilla ${x.semilla}, ${x.n}: fotosíntesis ${c2(x.F, 1)}, la suya ${c2(x.r, 1)}, la otra ${c2(x.o, 1)}, defensa ${c2(x.D, 1)}, reproducción ${c2(x.R, 1)}`);
}
for (const t of [0, 1, 2]) {
  const nor = S[`${t}-34`].filter(({ m }) => m.NO > MITAD).map(({ filas: f }) => ({ F: enZona(f, 'fotosintesis', 'noroeste'), R: enZona(f, 'reproduccion', 'noroeste'), D: enZona(f, 'defensa', 'noroeste') }));
  di(`tabla ${t}, 34 letras, zona sin tóxicos: fotosíntesis ${c2(media(nor.map((x) => x.F)), 1)} · defensa ${c2(media(nor.map((x) => x.D)), 1)} · reproducción ${c2(media(nor.map((x) => x.R)), 1)}`);
}

di('\n== 3. ¿Cuánto cambia la tabla y cuánto la longitud? Número efectivo de nichos (1B)');
{
  const n = (t, l) => S[`${t}-${l}`].map(({ m }) => m.nichosEfectivos);
  for (const l of [34, 75, 150]) di(`${l} letras: tabla 0, ${ic(intervalo(n(0, l)))}; tabla 1, ${ic(intervalo(n(1, l)))}; tabla 2, ${ic(intervalo(n(2, l)))}`);
  for (const l of [34, 75, 150]) di(`${l} letras, tabla 1 menos tabla 0: ${ic(diferencia(n(1, l), n(0, l)))}; tabla 2 menos tabla 0: ${ic(diferencia(n(2, l), n(0, l)))}`);
  di(`150 menos 34 letras con la tabla 0: ${ic(diferencia(n(0, 150), n(0, 34)))}`);
  di(`34 letras y tabla 1 menos 150 letras y tabla 0 (encontrar un código es igual de fácil o más con las 34): ${ic(diferencia(n(1, 34), n(0, 150)))}`);
  di(`34 letras y tabla 2 menos 150 letras y tabla 0: ${ic(diferencia(n(2, 34), n(0, 150)))}`);
}

di('\n== 4. Zonas con un tóxico que se pueblan (más del 50 % en alguna muestra) y después bajan del 10 % (8.24; todo con ataque)');
{
  let zonas = 0, vacias = 0, sims = 0, conVacia = 0;
  for (const t of [1, 2]) for (const l of [34, 75, 150]) {
    const x = S[`${t}-${l}`].map(({ m }) => ({ z: (m.anioNE !== null) + (m.anioSO !== null), v: m.vacias }));
    const z = x.reduce((a, y) => a + y.z, 0), v = x.reduce((a, y) => a + y.v, 0), s = x.filter((y) => y.z > 0).length, q = x.filter((y) => y.v > 0).length;
    zonas += z; vacias += v; sims += s; conVacia += q;
    di(`tabla ${t}, ${l} letras: ${v} de ${z} zonas, en ${q} de ${s} simulaciones`);
  }
  di(`en total: ${vacias} de ${zonas} zonas, en ${deN(conVacia, sims)} simulaciones con alguna zona poblada`);
}

di('\n== 5. El cuarto con los dos tóxicos: año en que pasa del 50 % por primera vez, y ocupación media en los años 90 a 100 (1E)');
for (const t of [1, 2]) for (const l of [75, 150]) {
  di(`tabla ${t}, ${l} letras: ${S[`${t}-${l}`].map(({ semilla, filas }) => {
    const f = filas.find((x) => x.organismos_sureste / 512 > MITAD);
    return f ? `${semilla}, año ${c2(f.anio, 0)} (${pct(media(filas.filter((x) => x.anio > 90).map((x) => x.organismos_sureste / 512)))})` : null;
  }).filter(Boolean).join(' · ') || 'nunca'}`);
}
{
  const k = (t) => S[`${t}-150`].filter(({ m }) => m.SE > MITAD).length;
  di(`con 150 letras: tabla 0, ${deN(k(0), 6)}; tablas 1 y 2, ${deN(k(1) + k(2), 16)}; Fisher, p = ${c2(fisher(k(1) + k(2), 16, k(0), 6), 3)}`);
}

di('\n== 6. Cazadores (2C): las simulaciones con más, y la única que pasa el listón año a año');
{
  const todas = [];
  for (const t of [1, 2]) for (const l of [34, 51, 150]) for (const x of cap(t, l)) {
    const v = x.filas.filter((f) => f.anio > 20 && f.anio <= 40 && f.organismos > 0);
    if (!x.fracasa) todas.push({ q: `tabla ${t}, ${l} letras, semilla ${x.semilla}`, ...x.m, max: Math.max(...v.map((f) => f.cazadores)), filas: x.filas });
  }
  todas.sort((a, b) => b.max - a.max);
  for (const x of todas.slice(0, 6)) di(`${x.q}: máximo ${pct(x.max)}, media ${c2(100 * x.cazadores, 1)} %, ${pct(x.cazan)} del tiempo con el ${pct(CONVIVE)} o más; muertes por depredación ${pct(x.depredacion)}, energía de presas ${pct(x.presas)}`);
  di(`simulaciones con un pico de cazadores del ${pct(CONVIVE)} o más en los años 20 a 40: ${todas.filter((x) => x.max >= CONVIVE).length} de ${todas.length}`);
  const g = todas.filter((x) => x.cazan > MITAD);
  for (const x of g) for (let a = 0; a < 40; a += 4) {
    const v = x.filas.filter((f) => f.anio > a && f.anio <= a + 4 && f.organismos > 0);
    const m = (c) => media(v.map((f) => f[c]));
    di(`    años ${a} a ${a + 4}: cazadores ${pct(m('cazadores'))}, mixtos ${pct(m('mixtos'))}, plantas ${pct(m('plantas'))}; organismos ${c2(m('organismos'), 0)}; fotosíntesis ${c2(m('nivel_fotosintesis'), 1)}, ataque ${c2(m('nivel_ataque'), 1)}, defensa ${c2(m('nivel_defensa'), 1)}`);
  }
}

di('\n== 7. La extinguida (tabla 2, 34 letras, semilla 208, sin tóxicos) y cuánto pesa dejarla fuera');
{
  const f = cap(2, 34).find((x) => x.semilla === 208).filas.filter((x) => x.organismos > 0);
  for (const a of [0, 0.5, 1, 1.5, 2, 5, 10, 20]) { const x = f.find((y) => y.anio >= a); if (x) di(`    año ${c2(x.anio, 1)}: ${x.organismos} organismos, fotosíntesis ${c2(x.nivel_fotosintesis, 1)}, ataque ${c2(x.nivel_ataque, 1)}, defensa ${c2(x.nivel_defensa, 1)}`); }
  di(`    última muestra con vivos: año ${c2(f[f.length - 1].anio, 1)}`);
  const con = serie(2, 'capacidades', 34).map((x) => medirCapacidades(x.filas, 20, 40)), sin = cap(2, 34).map((x) => x.m), l150 = cap(2, 150).map((x) => x.m);
  for (const [q, m] of [['fuera de las medias, como dice PLAN.md', sin], ['dentro, como estaba en el programa', con]]) {
    di(`${q}: mitad de la defensa con 150 letras menos la de 34, ${ic(diferencia(l150.map((x) => x.defensa / 2), m.map((x) => x.defensa)))}; suma con 34 letras, ${ic(intervalo(m.map((x) => x.suma)), 1)}; tipos, 150 menos 34, ${ic(diferencia(l150.map((x) => x.tipos), m.map((x) => x.tipos)))}`);
  }
}

di('\n== 8. La otra población minúscula (tabla 2, 34 letras, semilla 205, con tóxicos): no se extingue, cuenta como «no pasa» y entra en las medias de nichos');
{
  const f = S['2-34'].find((x) => x.semilla === 205).filas;
  for (const a of [0, 2, 10, 50, 99]) { const x = f.find((y) => y.anio >= a); if (x) di(`    año ${c2(x.anio, 1)}: ${x.organismos} organismos, fotosíntesis ${c2(x.nivel_fotosintesis, 1)}, ataque ${c2(x.nivel_ataque, 1)}, defensa ${c2(x.nivel_defensa, 1)}`); }
  const n = (quitar) => S['2-34'].filter((x) => x.semilla !== quitar).map(({ m }) => m.nichosEfectivos);
  di(`nichos, 150 menos 34 letras, sin ella: ${ic(diferencia(S['2-150'].map(({ m }) => m.nichosEfectivos), n(205)))}`);
}

di('\n== 9. Lo que se conserva con 34 letras, sin tóxicos: parte de la defensa y la reproducción de 150 letras (2B)');
for (const t of [0, 1, 2]) {
  const a = cap(t, 34).map((x) => x.m), b = cap(t, 150).map((x) => x.m);
  const v = (m, c) => media(m.map((x) => x[c]));
  di(`tabla ${t}: defensa ${c2(v(a, 'defensa'), 1)} de ${c2(v(b, 'defensa'), 1)} (${pct(v(a, 'defensa') / v(b, 'defensa'))}); reproducción ${c2(v(a, 'reproduccion'), 1)} de ${c2(v(b, 'reproduccion'), 1)} (${pct(v(a, 'reproduccion') / v(b, 'reproduccion'))}); con 34 letras, por semilla, defensa/reproducción: ${a.map((x) => `${c2(x.defensa, 1)}/${c2(x.reproduccion, 1)}`).join(' · ')}`);
}
for (const [c, q] of [['defensa', 'defensa'], ['reproduccion', 'reproducción']]) for (const t of [1, 2]) di(`${q} con 34 letras, tabla ${t} menos tabla 0: ${ic(diferencia(cap(t, 34).map((x) => x.m[c]), cap(0, 34).map((x) => x.m[c])))}`);

di('\n== 10. Quién lleva las dos resistencias a la vez (aunque sea con poco nivel), años 50 a 100 (8.22), y suma de los niveles con 34 letras (8.10)');
for (const l of [34, 75, 150]) di(`${l} letras: ${[0, 1, 2].map((t) => `tabla ${t}, ${c2(100 * media(S[`${t}-${l}`].map(({ m }) => m.generalistas)), 1)} %`).join('; ')}`);
for (const t of [1, 2]) di(`suma con 34 letras, tabla ${t} menos tabla 0: ${ic(diferencia(cap(t, 34).map((x) => x.m.suma), cap(0, 34).map((x) => x.m.suma)), 1)}`);
di(`suma, 150 menos 34 letras, tabla 0: ${ic(diferencia(cap(0, 150).map((x) => x.m.suma), cap(0, 34).map((x) => x.m.suma)), 1)}`);

di('\n== 11. Con 34 letras, ¿aparece el código de alguna resistencia? Parte del tiempo en que lo lleva el 5 % de la población o más, y el máximo');
di('(en las muestras guardadas desde el fin del arranque: 1 de cada 20 en la tabla 0 y 1 de cada 10 en las otras; la ficha, con todas, lo ve en las 6 de la tabla 0)');
for (const t of [0, 1, 2]) {
  const x = S[`${t}-34`].map(({ semilla, filas }) => {
    const k = filas.filter((f) => !f.arranque && f.anio <= 100).map((f) => Math.max(f.con_toxico1, f.con_toxico2));
    return { semilla, tiempo: k.filter((y) => y >= 0.05).length / k.length, max: Math.max(...k) };
  });
  di(`tabla ${t}: del ${pct(Math.min(...x.map((y) => y.tiempo)))} al ${pct(Math.max(...x.map((y) => y.tiempo)))} del tiempo; llega al 5 % en ${x.filter((y) => y.max >= 0.05).length} de ${x.length} · por semilla (tiempo / máximo): ${x.map((y) => `${pct(y.tiempo)} / ${pct(y.max)}`).join(' · ')}`);
}

di('\n== 12. Con 150 letras, simulaciones en que se puebla cada zona con un tóxico y el cuarto con los dos (8.23)');
for (const t of [1, 2]) di(`tabla ${t}: tóxico 1, ${S[`${t}-150`].filter(({ m }) => m.NE > MITAD).length} de 8; tóxico 2, ${S[`${t}-150`].filter(({ m }) => m.SO > MITAD).length} de 8; los dos, ${S[`${t}-150`].filter(({ m }) => m.SE > MITAD).length} de 8`);
