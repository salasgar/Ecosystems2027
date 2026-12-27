// Réplica de la «puerta trasera»: cuentas hechas DESPUÉS de ver los resultados. No deciden ningún criterio.
//   node experimentos/08-cromosoma-circular/replica-puerta-trasera/posterior.mjs [carpeta de mundos]
// Los mundos están comprimidos en resultados/mundos.tar.gz (tar -xzf mundos.tar.gz, dentro de resultados/).
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAMINOS } from '../../../herramientas/puerta-trasera-medida.mjs';
import { caminoDelMundo, colaBinomial, descendenciaRelativa } from '../../../herramientas/puerta-trasera-analisis.mjs';

const E = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), 'resultados/mundos'), R = {};
for (const f of readdirSync(E)) { const m = /^s(\d+)-(\w+)\.json$/.exec(f); if (m) (R[m[1]] ??= {})[m[2]] = JSON.parse(readFileSync(join(E, f), 'utf8')); }
const S = Object.keys(R).filter((s) => R[s].caza && R[s].tapiada), M = S.map((s) => R[s]);
const n = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—'), pct = (x, d = 0) => (Number.isFinite(x) ? `${n(100 * x, d)} %` : '—');
const med = (v) => { const w = [...v].sort((a, b) => a - b); return w.length ? (w[(w.length - 1) >> 1] + w[w.length >> 1]) / 2 : NaN; };
const suma = (v) => v.reduce((a, b) => a + b, 0);
const total = (f) => suma(f.reales), dela = (s) => caminoDelMundo(R[s].caza), porCaza = S.filter((s) => dela(s) === 'caza'), directos = S.filter((s) => dela(s) === 'directo');
const titulo = (t) => console.log(`\n${t}`);

console.log('POSTERIOR: todo lo de este archivo se ha mirado después de ver los datos.');
titulo('A. Otros listones que el 5 % (máximo de escapadas en cada brazo, y por la caza en el brazo «caza»)');
for (const u of [0.01, 0.02, 0.05, 0.1, 0.2, 0.4]) {
  const a = (b) => b.mejor.total >= u, si = M.filter((m) => a(m.caza) && !a(m.tapiada)).length, no = M.filter((m) => !a(m.caza) && a(m.tapiada)).length;
  console.log(`${pct(u).padStart(5)} | escapan con caza ${M.filter((m) => a(m.caza)).length}, de ellos la mayoría por la caza ${S.filter((s) => a(R[s].caza) && R[s].caza.mejor.reales[0] > R[s].caza.mejor.total / 2).length}; tapiada ${M.filter((m) => a(m.tapiada)).length}; solo con caza ${si}, solo tapiada ${no}, p = ${n(colaBinomial(si, si + no), 3)}`);
}
titulo('B. ¿Se queda? Escapadas al acabar el brazo (los que escapan siguen dos años y paran, o hasta el año 10)');
for (const b of ['caza', 'tapiada']) { const w = M.filter((m) => m[b].escapa), f = w.map((m) => total(m[b].serie.at(-1))); console.log(`${b}: escaparon ${w.length}; al final siguen en el 5 % o más ${f.filter((x) => x >= 0.05).length}, en el 20 % o más ${f.filter((x) => x >= 0.2).length}`); }
titulo('C. Cuándo: años desde la bifurcación hasta el 5 %');
for (const [t, w] of [['por la caza', porCaza], ['directo', directos]]) console.log(`${t}: ${w.map((s) => n(R[s].caza.aniosHastaEscape, 1)).join(' · ')} (mediana ${n(med(w.map((s) => R[s].caza.aniosHastaEscape)), 1)})`);
titulo('D. Qué gen se mueve, en la apertura que más creció de cada mundo que escapa, y de dónde a dónde (fotosíntesis-defensa)');
for (const b of ['caza', 'tapiada']) for (const s of S.filter((x) => R[x][b].escapa)) {
  const x = R[s][b], k = caminoDelMundo(x), a = x.aperturasMayores.filter((y) => y.camino === k)[0], d = ((a.de[0] - a.de[1]) % 30 + 30) % 30;
  console.log(`${b.padEnd(7)} s${s} ${k.padEnd(10)} mueve ${a.mueve.padEnd(2)} ${a.de.join('-')} → ${a.a.join('-')} · separación ${d} · techo ${n(a.ref)} → ${n(a.techo)} · máximo ${pct(x.mejor.total)}${k === 'caza' ? ` · ${n(a.sinGen * 10 / 356, 1)} años seguidos sin el gen` : ''}${x.copiadaDeCaza ? ' (copia de caza)' : ''}`);
}
titulo('E. Aperturas del 0,5 % o más por camino y gen que se mueve, brazo «caza»');
{ const t = {}; for (const m of M) for (const a of m.caza.aperturasMayores) t[`${a.camino} ${a.mueve}`] = (t[`${a.camino} ${a.mueve}`] ?? 0) + 1; console.log(Object.entries(t).map(([k, v]) => `${k}: ${v}`).join(' · ')); }
{ const v = porCaza.flatMap((s) => R[s].caza.aperturasMayores.filter((a) => a.camino === 'caza').map((a) => a.sinGen * 10 / 356)); console.log(`años seguidos sin el gen de la fotosíntesis en las ${v.length} aperturas por la caza de los mundos que escapan por ella: de ${n(Math.min(...v))} a ${n(Math.max(...v))}, mediana ${n(med(v))}`); }
titulo('F. Dieta: ¿comen más las que abren sin dejar de ser plantas que las topadas en general? (brazo «caza», topadas de toda la serie)');
for (const [t, w] of [['mundos que escapan directo', directos], ['mundos que escapan por la caza', porCaza], ['mundos que no escapan', S.filter((s) => !R[s].caza.escapa)]]) {
  const q = w.map((s) => { const p = R[s].caza.serie.map((f) => f.perfil.topadas).filter(Boolean), N = suma(p.map((x) => x[0])); return [1, 2, 3].map((j) => suma(p.map((x) => x[0] * x[j])) / N); });
  console.log(`${t} (${w.length}): ataque medio de las topadas ${n(med(q.map((x) => x[0])))}, con algo de ataque ${pct(med(q.map((x) => x[1])))}, dieta ${n(med(q.map((x) => x[2])))} (medianas de los mundos)`);
}
titulo('G. Descendencia (como en el informe) en los mundos que escapan por la caza y en los demás');
for (const [t, w] of [['escapan por la caza', porCaza], ['los demás', S.filter((s) => !porCaza.includes(s))]]) for (const [g, l] of [['recien', ['recien']], ['cazadoras', ['cazadoras']], ['toda la etapa', ['recien', 'cazadoras']]]) { const d = descendenciaRelativa(w.map((s) => R[s].caza), l); console.log(`${t} · ${g}: ${d.v.map((x) => n(x)).sort().join(' ')} · mediana ${n(med(d.v))} · menos en ${d.menos}, más en ${d.mas}`); }
{ const v = M.map((m) => m.caza.descendencia).filter((d) => d.recien[0] + d.cazadoras[0] >= 200).map((d) => d.recien[0] / (d.recien[0] + d.cazadoras[0])); console.log(`parte de la etapa que es «recién perdido»: mediana ${pct(med(v), 1)} (de ${pct(Math.min(...v), 1)} a ${pct(Math.max(...v), 1)})`); }
titulo('H. Cazadoras (parte de la población, media de los dos últimos años de cada brazo) en los mundos que solo escapan con la puerta abierta');
for (const s of S.filter((x) => R[x].caza.escapa && !R[x].tapiada.escapa)) console.log(`s${s}: ${['caza', 'tapiada'].map((b) => { const f = R[s][b].serie.slice(-18); return `${b} ${pct(suma(f.map((x) => x.cazadoras)) / f.length)}`; }).join(' · ')} · muertos por tapiar ${R[s].tapiada.matados}, ${pct(R[s].tapiada.matados / suma(R[s].tapiada.serie.map((f) => f.muertes)), 3)} de las muertes`);
titulo('I. Aperturas por la caza y sin dejar de ser planta: cuántas nacen y qué parte prospera (brazo «caza»; las de un mundo no son independientes)');
for (const k of [0, 3]) { const t = [0, 1, 2, 3].map((j) => suma(M.map((m) => m.caza.aperturas.reales[CAMINOS[k]][j]))); console.log(`${CAMINOS[k]}: ${t[0]}; llegan al 0,1 % ${pct(t[1] / t[0], 1)}, al 1 % ${pct(t[2] / t[0], 1)}, al 5 % ${pct(t[3] / t[0], 1)}`); }
titulo('J. Predicciones: raíces');
{ const r = Object.values(R).map((x) => x.raiz); console.log(`llegan a la mitad topada ${r.filter((x) => x.bifurca !== null).length} de ${r.length} (${pct(r.filter((x) => x.bifurca !== null).length / r.length)})`); }
{ const w = S.filter((s) => R[s].sinataque); console.log(`sin ataque (${w.length}): máximo de abiertas ${pct(Math.max(...w.map((s) => R[s].sinataque.abiertas.max)), 2)}, de escapadas ${pct(Math.max(...w.map((s) => R[s].sinataque.mejor.total)), 2)}; aperturas que llegan al 1 %, contando las que no se defienden: ${suma(w.map((s) => suma(CAMINOS.map((k) => R[s].sinataque.aperturas.abiertas[k][2]))))}`); }
