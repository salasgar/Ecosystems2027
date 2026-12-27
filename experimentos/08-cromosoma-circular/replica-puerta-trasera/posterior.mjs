// Réplica de la «puerta trasera»: cuentas hechas DESPUÉS de ver los resultados. No deciden ningún criterio.
//   node experimentos/08-cromosoma-circular/replica-puerta-trasera/posterior.mjs [carpeta de mundos]
// Los mundos están comprimidos en resultados/mundos.tar.gz (tar -xzf mundos.tar.gz, dentro de resultados/).
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAMINOS } from '../../../herramientas/puerta-trasera-medida.mjs';
import { caminoDelMundo, colaBinomial, descendenciaRelativa, wilson } from '../../../herramientas/puerta-trasera-analisis.mjs';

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

console.log('\nAÑADIDO tras la primera pasada de la revisión independiente (28-12-2026).');
titulo('K. La etapa sin el gen, contando también al propio organismo si sigue vivo (lo que decide) y solo a los nacidos en esos diez días');
for (const [t, w] of [['los 25 mundos', S], ['los que escapan por la caza', porCaza], ['los demás', S.filter((s) => !porCaza.includes(s))]]) for (const [g, l] of [['recien', ['recien']], ['cazadoras', ['cazadoras']], ['toda la etapa', ['recien', 'cazadoras']], ['escapadas', ['escapadas']]]) {
  const b = w.map((s) => R[s].caza), v = descendenciaRelativa(b, l), h = descendenciaRelativa(b, l, 2), x = (d) => `${n(med(d.v))} (menos en ${d.menos}, más en ${d.mas}; p de menos ${n(d.pMenos, 3)}, de más ${n(d.pMas, 3)})`;
  console.log(`${t} · ${g}: vivos ${x(v)} · nacidos ${x(h)}`);
}
{ const v = M.map((m) => m.caza.descendencia.topadas).map((d) => d[1] / d[0]); console.log(`las topadas dejan por organismo entre ${n(Math.min(...v))} y ${n(Math.max(...v))} vivos a los diez días, contándose ellas`); }
titulo('L. De dónde venían las aperturas por la caza del 0,5 % o más (brazo «caza»): cómo era su última antepasada topada');
{ const a = M.flatMap((m) => m.caza.aperturasMayores.filter((x) => x.camino === 'caza').map((x) => ({ s: m.raiz.semilla, ...x }))), c = (f) => a.filter(f).length;
  console.log(`${a.length} aperturas, en ${new Set(a.map((x) => x.s)).size} mundos: dieta de topada de 1 o más, ${c((x) => x.dietaTopada >= 1)}; mediana ${n(med(a.map((x) => x.dietaTopada)))}; ataque de topada de 2 o más, ${c((x) => x.ataqueTopada >= 2)}; mediana ${n(med(a.map((x) => x.ataqueTopada)))}`);
  for (const s of porCaza) { const x = R[s].caza.aperturasMayores.filter((y) => y.camino === 'caza')[0]; console.log(`s${s}, la que más creció: dieta de topada ${n(x.dietaTopada)}, ataque de topada ${n(x.ataqueTopada, 1)}`); } }
titulo('M. Separación entre los genes: los casos que no encajan en «a 2 letras, directo; a 4 o más, por la caza»');
for (const b of ['caza', 'tapiada']) for (const s of S.filter((x) => !(b === 'tapiada' && R[x][b].copiadaDeCaza))) {
  const g = new Map();
  for (const a of R[s][b].aperturasMayores) { const d = ((a.de[0] - a.de[1]) % 30 + 30) % 30, porLaCaza = a.camino === 'caza' || a.camino === 'debil'; if ((d === 2) === porLaCaza) { const k = `${a.camino}, a ${d} letras, mueve ${a.mueve}`, q = g.get(k) ?? [0, 0, 0]; g.set(k, [q[0] + 1, Math.max(q[1], a.max), Math.max(q[2], a.maxReal)]); } }
  for (const [k, [c, m, r]] of g) console.log(`${b.padEnd(7)} s${s}: ${k}: ${c} aperturas; la mayor llega al ${pct(m, 1)} (escapadas, ${pct(r, 1)})${R[s][b].escapa ? ' · el mundo escapa' : ' · el mundo no escapa'}`);
}
{ const x = R[1038].caza; console.log(`s1038, brazo caza: máximo de abiertas ${pct(x.abiertas.max, 1)} (${CAMINOS.map((k, i) => `${k} ${pct(x.abiertas.reparto[i], 1)}`).join(', ')}); de escapadas ${pct(x.mejor.total, 1)}`); }
titulo('N. Otras comprobaciones');
console.log(`mundos en que «tapiada» es copia de «caza» porque nadie abrió por la caza: ${S.filter((s) => R[s].tapiada.copiadaDeCaza).join(', ')}`);
for (const s of S.filter((x) => R[x].caza.escapa && !R[x].tapiada.escapa)) { const f = R[s].tapiada.serie.slice(-18), c = (k) => pct(suma(f.map((x) => x[k])) / f.length); console.log(`s${s} tapiada, media de los dos últimos años: topadas ${c('topadas')}, sin defensa ${c('sinDefensa')}, cazadoras ${c('cazadoras')}, libres ${c('libres')}`); }
console.log(`escapes por la caza de menos del 20 %: ${porCaza.filter((s) => R[s].caza.mejor.total < 0.2).map((s) => `s${s} máximo ${pct(R[s].caza.mejor.total, 1)}, al final ${pct(total(R[s].caza.serie.at(-1)), 1)}`).join(' · ')}`);
for (const b of ['caza', 'tapiada']) { const a = M.flatMap((m) => m[b].aperturasMayores.filter((x) => x.camino === 'directo')), t = suma(a.map((x) => x.max)); console.log(`${b}: ${a.length} aperturas directas del 0,5 % o más; abren sin comer (dieta menor del 5 %), ponderadas por su tamaño, ${pct(suma(a.filter((x) => x.dietaAbrir < 0.05).map((x) => x.max)) / t)}`); }
for (const s of [1025, 1047]) { const x = R[s].tapiada.aperturasMayores.filter((y) => y.camino === 'directo')[0]; console.log(`s${s} tapiada, la apertura directa mayor: dieta ${n(x.dietaTopada)} de topada y ${n(x.dietaAbrir)} al abrir`); }
console.log(`0 de 8: intervalo del 95 %, de ${wilson(0, 8).map((x) => pct(x)).join(' a ')}`);
for (const s of S.filter((x) => !R[x].caza.escapa)) { const f = R[s].caza.serie.at(-1); console.log(`no escapa s${s}: al final topadas ${pct(f.topadas)}, libres ${pct(f.libres)}, sin defensa ${pct(f.sinDefensa)}, cazadoras ${pct(f.cazadoras)}, abiertas ${pct(suma(f.abiertas))}; máximo de abiertas ${pct(R[s].caza.abiertas.max, 1)}`); }
