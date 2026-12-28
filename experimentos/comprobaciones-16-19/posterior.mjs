// Análisis POSTERIORES a los datos: no estaban en PLAN.md y no cambian ningún veredicto. Sirven para leerlos mejor.
// Solo lee; no simula nada.
//   node experimentos/comprobaciones-16-19/posterior.mjs > experimentos/comprobaciones-16-19/resultados/posterior.txt
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { media, varianza, intervalo, diferencia, proporcion, beta, tDe, convivencia, dosMontones } from './calculos.mjs';

const R = fileURLToPath(new URL('./resultados', import.meta.url));
const PUBLICADO = fileURLToPath(new URL('../19-longitud-del-cromosoma', import.meta.url));
const json = (r) => JSON.parse(readFileSync(r, 'utf8'));
const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—');
const pct = (x) => (Number.isFinite(x) ? `${f(100 * x, 0)} %` : '—');
const ic = (d, n = 1) => `${f(d.m, n)} [${f(d.min, n)}, ${f(d.max, n)}]`;
const L = ['Análisis posteriores a los datos: no estaban en PLAN.md y no cambian ningún veredicto.', ''];
const di = (...x) => L.push(...x);

// --- C1: las semillas publicadas (1 a 6) frente a las nuevas (7 a 18)
const nuevas = (s) => ['a', 'b'].flatMap((m) => json(`${R}/longitud/${s}-${m}.json`).resumenes);
const publicadas = (s, c = 'resultados') => json(`${PUBLICADO}/${c}/${s}.json`).resumenes;
const letras = (v) => v.map((x) => x.letras);
di('## C1. Letras de media en los años 20 a 40: semillas publicadas (1 a 6) y nuevas (7 a 18)');
const base1 = letras(publicadas('base')), tox1 = letras(publicadas('toxicos')), nut1 = letras(publicadas('nutrientes')), base2 = letras(nuevas('base')), tox2 = letras(nuevas('toxicos'));
di(`base: publicadas, ${ic(intervalo(base1))}; nuevas, ${ic(intervalo(base2))}; publicadas menos nuevas, ${ic(diferencia(base1, base2))}`);
di(`tóxicos: publicadas, ${ic(intervalo(tox1))}; nuevas, ${ic(intervalo(tox2))}; publicadas menos nuevas, ${ic(diferencia(tox1, tox2))}`);
di(`base publicada menos tóxicos publicados: ${ic(diferencia(base1, tox1))}. Nutrientes publicados: ${ic(intervalo(nut1))}`);
di(`las 18 juntas (incluyen las que dieron la idea): base menos tóxicos, ${ic(diferencia([...base1, ...base2], [...tox1, ...tox2]))}`);

{ // Welch: error típico, grados de libertad y la cola de la t
  const partes = (x, y) => { const a = varianza(x) / x.length, b = varianza(y) / y.length; return { e: Math.sqrt(a + b), gl: (a + b) ** 2 / (a ** 2 / (x.length - 1) + b ** 2 / (y.length - 1)) }; };
  const cola = (t, gl) => { const dos = beta(gl / 2, 0.5, gl / (gl + t * t)); return t > 0 ? dos / 2 : 1 - dos / 2; };
  const b = partes(base1, base2);
  di(`base publicada menos base nueva: p = ${f(2 * cola((media(base1) - media(base2)) / b.e, b.gl), 3)}`);
  const n = partes(base2, tox2), ve = (d) => cola(tDe(n.gl) - d / n.e, n.gl);
  di(`con la dispersión de las semillas nuevas, C1 habría confirmado una diferencia real de 17,5 letras el ${pct(ve(17.5))} de las veces, y una de 8,75, el ${pct(ve(8.75))} (aproximado)`);
  di('Las demás comparaciones publicadas del 19 con esa base (años 20 a 40; serie | base publicada menos serie | base nueva menos serie | las 18 de la base menos serie):');
  for (const s of ['coste-0.005', 'coste-0.02', 'nutrientes', 'gratis', 'mas-luz', 'poco-recambio', 'desde-20', 'desde-80', 'solo-luz']) { const v = letras(publicadas(s)); di(`${s} (${v.length} semillas) | ${ic(diferencia(base1, v))} | ${ic(diferencia(base2, v))} | ${ic(diferencia([...base1, ...base2], v))}`); }
  di(`gasto 0,005 menos gasto 0,02 (no usa la base): ${ic(diferencia(letras(publicadas('coste-0.005')), letras(publicadas('coste-0.02'))))}`);
}

// --- C4: letras útiles y de más; y las 18 semillas juntas en los años 90 a 120
di('', '## C4. Letras útiles y de más, años 60 a 120, 12 semillas nuevas');
const partidas = { 20: 'desde-20', 40: 'base', 80: 'desde-80' }, n120 = (k) => nuevas(`${partidas[k]}-120`), p120 = (k) => publicadas(partidas[k], 'resultados-120');
for (const k of [20, 40, 80]) di(`desde ${k}: útiles ${ic(intervalo(n120(k).map((x) => x.utiles)))}; de más ${ic(intervalo(n120(k).map((x) => x.deMas)))}`);
for (const [a, b] of [[20, 40], [40, 80], [20, 80]]) di(`${b} menos ${a}: útiles ${ic(diferencia(n120(b).map((x) => x.utiles), n120(a).map((x) => x.utiles)))}; de más ${ic(diferencia(n120(b).map((x) => x.deMas), n120(a).map((x) => x.deMas)))}`);
di('Años 90 a 120, las 6 semillas publicadas y las 12 nuevas juntas (18 por partida):');
const final = (k) => [...p120(k), ...n120(k)].map((x) => x.cuartos[3]);
for (const k of [20, 40, 80]) di(`desde ${k}: ${ic(intervalo(final(k)))} (publicadas, ${f(media(p120(k).map((x) => x.cuartos[3])))}; nuevas, ${f(media(n120(k).map((x) => x.cuartos[3])))})`);
for (const [a, b] of [[20, 40], [40, 80], [20, 80]]) di(`${b} menos ${a}: ${ic(diferencia(final(b), final(a), 1 - 0.05 / 3))} (98,3 %)`);

di('Años 50 a 60, 80 menos 40 y 40 menos 20 (publicadas; nuevas):');
{
  const num = (t) => Number(t.replace(',', '.'));
  const a50 = (rutas) => { const g = new Map(); for (const r of rutas) for (const l of readFileSync(r, 'utf8').trim().split('\n').slice(1)) { const x = l.split(';'), a = num(x[1]); if (a > 50 && a <= 60) { if (!g.has(x[0])) g.set(x[0], []); g.get(x[0]).push(num(x[3])); } } return [...g.values()].map(media); };
  const v = (k) => a50(['a', 'b'].map((m) => `${R}/longitud/${partidas[k]}-120-${m}.csv`)), w = (k) => a50([`${PUBLICADO}/resultados-120/${partidas[k]}.csv`]);
  for (const [a, b] of [[40, 80], [20, 40]]) di(`${b} menos ${a}: ${ic(diferencia(w(b), w(a)))}; ${ic(diferencia(v(b), v(a)))}`);
}

di('¿Siguen creciendo? Años 110 a 120 menos años 80 a 90, dentro de cada semilla nueva:');
for (const k of [20, 40, 80]) {
  const g = new Map();
  for (const m of ['a', 'b']) for (const l of readFileSync(`${R}/longitud/${partidas[k]}-120-${m}.csv`, 'utf8').trim().split('\n').slice(1)) { const [q, a, , x] = l.split(';').map((t) => Number(t.replace(',', '.'))); if (!g.has(q)) g.set(q, []); g.get(q).push([a, x]); }
  const entre = (v, a, b) => media(v.filter((x) => x[0] > a && x[0] <= b).map((x) => x[1]));
  di(`desde ${k}: ${ic(intervalo([...g.values()].map((v) => entre(v, 110, 120) - entre(v, 80, 90))))}`);
}

// --- C2, C2b y C3 con cada umbral por separado
di('', '## C2, C2b y C3 con cada umbral por separado (el plan decide con el de latitud; el artículo usa el del ecuador)');
{
  const niveles = (h) => Array.from({ length: 15 }, (_, k) => h[2 * k] + (h[2 * k + 1] ?? 0));
  const leer = (t, s, q) => json(`${R}/mundos/t${t}-s${s}-formas.json`).muestras.map((x) => ({ a: x.a, N: x.N, ...x[q] }));
  const grupos = { 'C2, 12 semillas nuevas': Array.from({ length: 12 }, (_, k) => [0, k + 2]), 'C3, tablas 1, 2 y 10': [1, 2, 10].flatMap((t) => [2, 3, 4, 5].map((s) => [t, s])), 'el mundo del artículo': [[0, 1]] };
  const cuenta = (k, n) => { const p = proporcion(k, n); return `${k} de ${n} (de ${pct(p.min)} a ${pct(p.max)})`; };
  for (const [q, nombre] of [['ecuador', 'ecuador'], ['fila', 'latitud']]) {
    for (const [g, lista] of Object.entries(grupos)) {
      const v = lista.map(([t, s]) => convivencia(leer(t, s, q), 0.05).parte);
      di(`umbral de ${nombre} | ${g} | cumplen ${v.length > 1 ? cuenta(v.filter((x) => x > 0.5).length, v.length) : v[0] > 0.5 ? 'sí' : 'no'} | el que más, el ${pct(Math.max(...v))} del tiempo`);
    }
    const m = grupos['C2, 12 semillas nuevas'].map(([t, s]) => leer(t, s, q).filter((x) => x.a > 10)).map((v) => ({ v, con: v.filter((x) => x.u !== null) })).filter((x) => x.con.length / x.v.length >= 0.5);
    di(`umbral de ${nombre} | C2b | dos montones más de la mitad del tiempo en ${cuenta(m.filter((x) => media(x.con.map((y) => (dosMontones(niveles(y.defensa), y.u) ? 1 : 0))) > 0.5).length, m.length)} mundos con cazadores`);
  }
}

// --- C2 y C3: quiénes son los cazadores y qué forma falta
di('', '## C2 y C3. Quiénes son los «cazadores» y qué forma falta (años 10 a 20)');
di('mundo | cazadores con el umbral por fila, parte de la población | de ellos, los que en el ecuador serían plantas | energía de los cazadores que viene de presas (clasificación del artículo; al menos) | muestras con menos del 5 %: cazadores / expuestas / protegidas (con menos de 50 cazadores no se separan las plantas, y cuentan como que faltan las dos)');
const fuera = [];
for (const [t, s] of [[0, 1], ...Array.from({ length: 12 }, (_, k) => [0, k + 2]), ...[1, 2, 10].flatMap((x) => [2, 3, 4, 5].map((y) => [x, y]))]) {
  const m = json(`${R}/mundos/t${t}-s${s}-formas.json`).muestras.filter((x) => x.a > 10 && x.N > 0), g = json(`${R}/mundos/t${t}-s${s}.json`);
  const suma = (q, k) => m.reduce((a, x) => a + x[q].c[k], 0), N = m.reduce((a, x) => a + x.N, 0);
  const parte = 1 - suma('ecuador', 0) / suma('fila', 0);
  if (!(t === 0 && s === 1)) fuera.push(parte);
  di(`t${t}-s${s} | ${f((100 * suma('fila', 0)) / N)} % | ${pct(parte)} | ${pct(g.energia?.partePresas ?? NaN)} | ${[0, 1, 2].map((k) => pct(m.filter((x) => x.fila.c[k] / x.N < 0.05).length / m.length)).join(' / ')}`);
}
fuera.sort((a, b) => a - b);
di(`Plantas fuera de sitio entre los cazadores de los 24 mundos nuevos: mediana, ${pct((fuera[11] + fuera[12]) / 2)}; de ${pct(fuera[0])} a ${pct(fuera.at(-1))}; más de la mitad en ${fuera.filter((x) => x > 0.5).length} de 24.`);

// --- C5: cuánto dura una vuelta
for (const [gamma, nombre] of [['1', '1'], ['1.5', '1,5']]) {
  di('', `## C5. γ = ${nombre}: ¿hay una vuelta de duración fija? ¿Qué retraso lleva el arma respecto al talón (últimos 30 de 40 años)`);
  const porSemilla = new Map();
  for (const m of ['a', 'b']) for (const l of readFileSync(`${R}/armas/g${gamma}-${m}.csv`, 'utf8').trim().split('\n').slice(1)) {
    const x = l.split(';').map((q) => Number(q.replace(',', '.')));
    if (x[1] <= 3560 || x[1] % 10 || !(x[2] > 0)) continue;
    if (!porSemilla.has(x[0])) porSemilla.set(x[0], []);
    porSemilla.get(x[0]).push(x);
  }
  const partes = (v, i) => v.map((x) => { const q = x.slice(i, i + 3), s = q[0] + q[1] + q[2]; return q.map((y) => (s > 0 ? y / s : 0)); });
  const corr = (x, y) => { const a = media(x), b = media(y); let p = 0; for (let i = 0; i < x.length; i++) p += (x[i] - a) * (y[i] - b); return p / (x.length - 1) / Math.sqrt(varianza(x) * varianza(y)); };
  const retrasos = Array.from({ length: 73 }, (_, k) => k);
  const curva = (i, j, v) => { const A = partes(v, i), B = partes(v, j); return retrasos.map((r) => media([0, 1, 2].map((a) => corr(A.slice(0, A.length - r).map((x) => x[a]), B.slice(r).map((x) => x[a]))))); };
  const s = [...porSemilla.values()].map((v) => {
    const auto = curva(3, 3, v), persigue = curva(6, 3, v);
    let valle = 1; while (valle < 71 && auto[valle + 1] < auto[valle]) valle++;
    let pico = valle; for (let r = valle; r < 73; r++) if (auto[r] > auto[pico]) pico = r;
    return { vuelta: 10 * pico, alto: auto[pico], retraso: 10 * persigue.indexOf(Math.max(...persigue.slice(0, 37))), maximo: Math.max(...persigue.slice(0, 37)) };
  });
  di(`${s.length} semillas. Vuelta más marcada (segundo máximo de la autocorrelación): ${ic(intervalo(s.map((x) => x.vuelta)), 0)} días; por semillas, ${s.map((x) => x.vuelta).join(' ')}. La correlación en ella es de solo ${ic(intervalo(s.map((x) => x.alto)), 2)}: no hay una duración fija.`);
  di(`Mejor retraso del arma tras el talón: ${ic(intervalo(s.map((x) => x.retraso)), 0)} días (correlación, ${ic(intervalo(s.map((x) => x.maximo)), 2)}).`);
}

// --- El 16 con las mismas simulaciones: ¿están presentes los dos grupos? ¿A los cazadores se los comen más que a los demás?
for (const [gamma, nombre] of [['1', '1'], ['1.5', '1,5']]) {
  di('', `## Experimento 16, γ = ${nombre}, semillas 7 a 18: especialistas, generalistas y niveles tróficos (de los informes g${gamma}-a.txt y g${gamma}-b.txt)`);
  const filas = (titulo, n) => ['a', 'b'].flatMap((m) => {
    const l = readFileSync(`${R}/armas/g${gamma}-${m}.txt`, 'utf8').split('\n'), i = l.findIndex((x) => x.startsWith(titulo));
    return l.slice(i).filter((x) => /^\s+\d+\s/.test(x)).slice(0, 6).map((x) => x.match(/\d+(?:\.\d+)?/g).map(Number)).map((x) => x.slice(0, n));
  });
  // Tras «por muestra»: especialistas (testigo) intermedios (testigo) generalistas (testigo)
  const g = filas('## 2. ', 8), c = filas('## 1. ', 5).map((x) => x[4]), t = filas('## 5. ', 3).map((x) => x[2]);
  const de = (k) => g.map((x) => x[k]);
  di(`Especialistas, ${ic(intervalo(de(2)))} % de los cazadores (testigo, ${f(media(de(3)))}); generalistas, ${ic(intervalo(de(6)))} % (testigo, ${f(media(de(7)))}). Los dos pasan del 10 % en ${g.filter((x) => x[2] >= 10 && x[6] >= 10).length} de ${g.length} semillas; los dos superan a su testigo en ${g.filter((x) => x[2] > x[3] && x[6] > x[7]).length}.`);
  di(`Cazadores en la población, ${ic(intervalo(c))} %; de las presas, eran cazadores ${ic(intervalo(t))} %. Razón, ${ic(intervalo(t.map((x, i) => x / c[i])), 2)}.`);
}
console.log(L.join('\n'));
