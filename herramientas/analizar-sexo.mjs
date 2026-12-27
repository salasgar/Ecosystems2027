// Análisis del experimento 23 con las medidas y los criterios fijados en su ficha. Lee los JSON
// que deja sexo-cromosoma.mjs (uno por serie y semilla) y escribe el informe y los datos que
// usan las gráficas. No simula nada.
//
//   node herramientas/analizar-sexo.mjs [--crudos /tmp/eco-cola/exp23-crudos] [--salida CARPETA/resultados]
//
// Escribe en la salida: resumen.txt (también por pantalla), resumen.json y series.csv.gz.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerArgumentos, numeroCsv } from './argumentos.mjs';
import { crearAzar, entero32 } from '../js/motor/azar.js';

const TRAMOS = ['0-5 %', '5-10 %', '10-20 %', '20-30 %', '30-50 %', '>50 %'];
const { opciones: o } = leerArgumentos(process.argv.slice(2), {
  crudos: '/tmp/eco-cola/exp23-crudos', salida: fileURLToPath(new URL('../experimentos/23-sexo-en-el-cromosoma/resultados', import.meta.url)),
});

const series = new Map(); // serie → Map(semilla → datos)
for (const f of readdirSync(o.crudos).filter((x) => x.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(join(o.crudos, f), 'utf8'));
  if (!series.has(d.serie)) series.set(d.serie, new Map());
  series.get(d.serie).set(d.semilla, d);
}

const buenos = (v) => v.filter(Number.isFinite);
const media = (v) => { const w = buenos(v); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN; };
const error = (v) => { const w = buenos(v); const m = media(w); return w.length > 1 ? Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / (w.length - 1) / w.length) : NaN; };
const mediana = (v) => { const w = buenos(v).sort((a, b) => a - b); return w.length ? (w[(w.length - 1) >> 1] + w[w.length >> 1]) / 2 : NaN; };
const f = (v, n = 3) => (Number.isFinite(v) ? (Math.abs(v) < 1e-3 ? 0 : Number(v.toPrecision(n))).toString().replace('.', ',') : '—');
const mas = (v, n) => `${f(media(v), n)} ± ${f(error(v), 2)}`;
const semillas = [...new Set([...series.values()].flatMap((s) => [...s.keys()]))].sort((a, b) => a - b);
/** Un valor por semilla (NaN si falta), en el orden de `semillas`. */
const de = (serie, g) => semillas.map((s) => { const d = series.get(serie)?.get(s); const v = d ? g(d) : NaN; return v ?? NaN; });
const enDia = (d, dia) => d.muestras.reduce((a, b) => (Math.abs(b.dia - dia) < Math.abs(a.dia - dia) ? b : a));
const entre = (d, a, b, g) => media(d.muestras.filter((m) => m.dia > a * 356 && m.dia <= b * 356 && m.N > 0).map(g));

/** Diferencia por parejas y si cumple el criterio: más de `errores` errores típicos y el mismo signo en 3 de cada 4. */
function comparar(a, b, errores = 2) {
  const d = a.map((x, k) => x - b[k]);
  const w = buenos(d);
  const m = media(w), e = error(w);
  const pos = w.filter((x) => x > 0).length, neg = w.filter((x) => x < 0).length;
  const hacen = Math.ceil(0.75 * w.length);
  const signo = w.length > 2 && m > errores * e && pos >= hacen ? 1 : w.length > 2 && m < -errores * e && neg >= hacen ? -1 : 0;
  return { media: m, error: e, positivas: pos, negativas: neg, n: w.length, signo };
}
/**
 * Veredicto de la competencia: la diferencia media con la nula pasa de 2 errores típicos y la parte del
 * sexo queda por encima (o por debajo) de 0,5 en 3 de cada 4 semillas. El signo no se cuenta contra la nula
 * porque en ella un barrido puede llevar la marca hasta 0 o 1, y entonces ya no hay a quién ganar.
 */
function competir(a, nula) {
  const c = comparar(a, nula);
  const hacen = Math.ceil(0.75 * semillas.length);
  c.encima = a.filter((x) => x > 0.5).length;
  c.debajo = a.filter((x) => x < 0.5).length;
  c.signo = c.n > 2 && c.media > 2 * c.error && c.encima >= hacen ? 1 : c.n > 2 && c.media < -2 * c.error && c.debajo >= hacen ? -1 : 0;
  return c;
}
const dif = (c, n = 3) => `${c.media > 0 ? '+' : ''}${f(c.media, n)} ± ${f(c.error, 2)} (${c.positivas} de ${c.n} positivas, ${c.negativas} negativas)`;

const lineas = [];
const di = (t = '') => lineas.push(t);
const json = { semillas, competencia: {}, curvas: {}, niveles: {}, cruces: {}, contacto: {} };

di('# Experimento 23: reproducción sexual en el cromosoma');
di(`# Series: ${[...series].map(([k, v]) => `${k} (${v.size})`).sort().join(', ')}`);
const extintas = [...series].flatMap(([k, v]) => [...v.values()].filter((d) => d.extincion).map((d) => `${k}-${d.semilla} (día ${d.extincion})`));
di('# Las series comp, sigue y contacto de una misma semilla salen del mismo mundo guardado: se comparan por parejas.');
di('# Las series origen y cero empiezan por separado: entre ellas se comparan como muestras independientes.');
di(`# Extinciones: ${extintas.length ? extintas.join(', ') : 'ninguna'}`);

// --- 1 y 2. Competencia.
di('\n## 1 y 2. Competencia: parte del sexo (código del sexo / código del sexo o del que no hace nada, en la ventana)');
di('serie | al año | a los 2 | a los 4 | a los 8 | a los 4, menos la nula | semillas > 0,5 y < 0,5 a los 4 | semillas < 0,1 y > 0,9 a los 4 | veredicto | nivel del gen a los 4 | crías sexuales, años 3-4 | F+R a los 8');
const parte = (d, anio) => { const m = enDia(d, anio * 356); return m.vS + m.vN > 0 ? m.vS / (m.vS + m.vN) : NaN; };
const PALABRA = { 1: 'se selecciona', 0: 'no se distingue', '-1': 'se pierde' };
for (const amb of ['estable', 'cambia', 'rapido']) {
  for (const cual of ['nulo', 'cualquiera-0', 'dispuesta-0', 'dispuesta-50', 'dispuesta-100', 'dispuesta-200', 'entero-0']) {
    const s = `comp-${amb}-${cual}`;
    if (!series.has(s)) continue;
    const a4 = de(s, (d) => parte(d, 4));
    const c = competir(a4, de(`comp-${amb}-nulo`, (d) => parte(d, 4)));
    const sexuales = de(s, (d) => { const a = enDia(d, 712), b = enDia(d, 1424); return (b.sexuales - a.sexuales) / (b.nacimientos - a.nacimientos); });
    json.competencia[s] = { parte4: de(s, (d) => parte(d, 4)), ...c };
    di([s, ...[1, 2, 4, 8].map((a) => mas(de(s, (d) => parte(d, a)))), cual === 'nulo' ? '—' : `${c.media > 0 ? '+' : ''}${f(c.media)} ± ${f(c.error, 2)}`,
      `${c.encima} y ${c.debajo}`, `${a4.filter((x) => x < 0.1).length} y ${a4.filter((x) => x > 0.9).length}`, cual === 'nulo' ? '—' : PALABRA[c.signo],
      mas(de(s, (d) => enDia(d, 1424).sexo)), mas(sexuales, 2), mas(de(s, (d) => { const m = enDia(d, 8 * 356); return m.F + m.R; }))].join(' | '));
  }
}
di('\nAmbiente que cambia menos estable, con el mismo coste (parte del sexo a los 4 años, cada una menos su nula).');
di('Contraste principal: cambia, dispuesta-0. Los demás son exploratorios y piden 3 errores típicos.');
for (const amb of ['cambia', 'rapido']) for (const cual of ['dispuesta-0', 'cualquiera-0', 'dispuesta-50', 'dispuesta-100', 'dispuesta-200', 'entero-0']) {
  if (!series.has(`comp-${amb}-${cual}`)) continue;
  const neta = (a) => { const x = de(`comp-${a}-${cual}`, (d) => parte(d, 4)), y = de(`comp-${a}-nulo`, (d) => parte(d, 4)); return x.map((v, k) => v - y[k]); };
  const principal = amb === 'cambia' && cual === 'dispuesta-0';
  const c = comparar(neta(amb), neta('estable'), principal ? 2 : 3);
  di(`${principal ? 'PRINCIPAL ' : ''}${amb} ${cual}: ${dif(c)}${c.signo ? ' · DEPENDE' : ''}`);
}

// Con la mezcla y sin ella: si recombinar no sirviera, saldría lo mismo (ficha, «Qué se vería si…»).
for (const amb of ['estable', 'cambia']) if (series.has(`comp-${amb}-entero-0`)) {
  const x = (cual) => de(`comp-${amb}-${cual}`, (d) => parte(d, 4));
  di(`${amb}: dispuesta-0 menos entero-0 (con mezcla menos sin mezcla): ${dif(comparar(x('dispuesta-0'), x('entero-0')))}`);
}
di('\nIntervalos del 95 % (t de Student, 15 grados de libertad) de la parte del sexo a los 4 años menos la nula:');
for (const [s, c] of Object.entries(json.competencia)) if (!s.endsWith('nulo')) di(`${s}: ${f(c.media - 2.131 * c.error)} a ${f(c.media + 2.131 * c.error)}${c.n < 16 ? ` (${c.n} semillas: las demás se extinguieron; intervalo aproximado)` : ''}`);
di('\nParte del sexo menos la de la nula en los demás años (el criterio mira solo el 4). Entre paréntesis, la diferencia en errores típicos y las semillas por debajo de 0,5:');
di('serie | al año | a los 2 | a los 4 | a los 8');
for (const s of Object.keys(json.competencia)) if (!s.endsWith('nulo')) {
  const nula = s.replace(/^(comp-[a-z]+)-.*/, '$1-nulo');
  json.competencia[s].porAnio = {};
  di([s, ...[1, 2, 4, 8].map((a) => {
    const x = de(s, (d) => parte(d, a));
    const c = comparar(x, de(nula, (d) => parte(d, a)));
    json.competencia[s].porAnio[a] = { media: c.media, error: c.error };
    return `${c.media > 0 ? '+' : ''}${f(c.media)} ± ${f(c.error, 2)} (${f(c.media / c.error, 5)}; ${x.filter((v) => v < 0.5).length} de ${buenos(x).length})`;
  })].join(' | '));
}
di('Nivel del gen del sexo (de 0 a 14), al empezar y a los 1, 2, 4 y 8 años (el gen se estropea solo):');
for (const s of ['comp-estable-nulo', 'comp-estable-dispuesta-0', 'comp-cambia-nulo', 'comp-cambia-dispuesta-0']) if (series.has(s)) {
  const crias = (a, b) => media(de(s, (d) => { const x = enDia(d, a * 356), y = enDia(d, b * 356); return (y.sexuales - x.sexuales) / (y.nacimientos - x.nacimientos); }));
  di(`${s}: ${[0, 1, 2, 4, 8].map((a) => f(media(de(s, (d) => enDia(d, a * 356).sexo)))).join(' · ')} | parte de crías sexuales en los años 1, 2, 3-4 y 5-8: ${[[0, 1], [1, 2], [2, 4], [4, 8]].map(([a, b]) => f(crias(a, b))).join(' · ')}`);
}

// --- Desde cero.
di('\n## El gen del sexo desde cero (años 10 a 20): nivel del sexo menos nivel de la capacidad sin efecto');
for (const s of ['cero-cualquiera', 'cero-dispuesta']) if (series.has(s)) {
  const S = de(s, (d) => entre(d, 10, 20, (m) => m.sexo)), n = de(s, (d) => entre(d, 10, 20, (m) => m.nada));
  di(`${s}: sexo ${mas(S)} · sin efecto ${mas(n)} · diferencia ${dif(comparar(S, n))} · lo tienen ${mas(de(s, (d) => entre(d, 10, 20, (m) => m.conS)))} frente a ${mas(de(s, (d) => entre(d, 10, 20, (m) => m.conN)))}`);
}

// --- 3. Adaptación.
di('\n## 3. ¿Acelera la adaptación?');
const suma = (m) => m.F + m.R;
const llega = (nivel) => (d) => { const m = d.muestras.find((x) => !x.arranque && x.N > 0 && suma(x) >= nivel); return m ? m.dia / 356 : 40; };
/**
 * Dos series frente a frente: por parejas si salen del mismo mundo guardado; si no (`origen-*`), como
 * muestras independientes. `criterio`: es la comparación que decide la pregunta 3.
 */
const enPareja = (nombre, a, b, g, n, [na, nb] = ['con sexo', 'sin sexo'], criterio = false) => {
  const x = de(a, g), y = de(b, g);
  if (!buenos(x).length || !buenos(y).length) return;
  const cabeza = `${nombre}: ${na} ${mas(x, n)} (mediana ${f(mediana(x))}) · ${nb} ${mas(y, n)} (mediana ${f(mediana(y))}) · diferencia `;
  if (a.startsWith('origen')) {
    const m = media(x) - media(y), e = Math.hypot(error(x), error(y));
    di(`${cabeza}${m > 0 ? '+' : ''}${f(m)} ± ${f(e, 2)} (independientes, ${buenos(x).length} y ${buenos(y).length} semillas)${Math.abs(m) > 2 * e ? ' · más de 2 errores típicos' : ''}`);
    return;
  }
  const c = comparar(x, y);
  di(`${cabeza}${dif(c)}${c.signo ? (criterio ? ' · CUMPLE EL CRITERIO' : ' · más de 2 errores típicos y mismo signo (no decide)') : criterio ? ' · NO CUMPLE EL CRITERIO' : ''}`);
};
if (series.has('origen-siempre')) {
  di('Desde cero, ambiente estable:');
  enPareja('día en que acaba el arranque', 'origen-siempre', 'origen-no', (d) => d.finArranque);
  for (const nivel of [10, 15, 20]) enPareja(`año en que F+R llega a ${nivel} (40 si no llega)`, 'origen-siempre', 'origen-no', llega(nivel));
  enPareja('F+R, años 30 a 40', 'origen-siempre', 'origen-no', (d) => entre(d, 30, 40, suma));
  enPareja('fotosíntesis, años 30 a 40', 'origen-siempre', 'origen-no', (d) => entre(d, 30, 40, (m) => m.F));
  enPareja('reproducción, años 30 a 40', 'origen-siempre', 'origen-no', (d) => entre(d, 30, 40, (m) => m.R));
  enPareja('distancia genética, años 30 a 40', 'origen-siempre', 'origen-no', (d) => entre(d, 30, 40, (m) => m.distancia));
  for (const s of ['origen-no', 'origen-siempre', 'origen-entero']) if (series.has(s)) {
    const r = de(s, (d) => entre(d, 30, 40, (m) => m.R));
    di(`${s}: semillas con la reproducción por debajo de 10 en los años 30 a 40: ${r.filter((x) => x < 10).length} de ${buenos(r).length} (${semillas.filter((_, k) => r[k] < 10).join(', ') || 'ninguna'}); por debajo de 10 al llegar al año 20: ${de(s, (d) => enDia(d, 20 * 356).R).filter((x) => x < 10).length} (medida puesta después de ver los datos)`);
  }
}
/** Días que tarda F+R en volver al valor que tenía justo antes de cada cambio de ambiente (el periodo, si no vuelve). */
const recuperar = (d) => {
  const P = d.parametros.aniosAmbiente * 356;
  if (!(P > 0)) return NaN;
  const v = [];
  for (let c = P; c + P <= d.anios * 356 + 1; c += P) {
    const antes = d.muestras.filter((m) => m.dia <= c).at(-1);
    const despues = d.muestras.find((m) => m.dia > c + 20 && m.dia <= c + P && suma(m) >= suma(antes));
    v.push(despues ? despues.dia - c : P);
  }
  return media(v);
};
for (const [amb, desde, hasta] of [['estable', 0, 10], ['cambia', 5, 20], ['rapido', 2, 10]]) if (series.has(`sigue-${amb}-siempre`)) {
  const [a, b] = [`sigue-${amb}-siempre`, `sigue-${amb}-no`];
  di(`Desde la población adaptada, ambiente ${amb}, años ${desde} a ${hasta}:`);
  enPareja('F+R', a, b, (d) => entre(d, desde, hasta, suma), 3, undefined, amb === 'cambia');
  const vivas = (x) => buenos(de(x, (d) => (d.extincion ? NaN : 1))).length;
  di(`semillas que llegan al final: con sexo ${vivas(a)}, sin sexo ${vivas(b)} (las que se extinguen cuentan con los años que vivieron)`);
  if (vivas(a) + vivas(b) < 32) enPareja('F+R, solo semillas que llegan al final en las dos', a, b, (d) => (series.get(a).get(d.semilla).extincion || series.get(b).get(d.semilla).extincion ? NaN : entre(d, desde, hasta, suma)));
  enPareja('fotosíntesis', a, b, (d) => entre(d, desde, hasta, (m) => m.F));
  enPareja('reproducción', a, b, (d) => entre(d, desde, hasta, (m) => m.R));
  enPareja('organismos', a, b, (d) => entre(d, desde, hasta, (m) => m.N), 4);
  enPareja('distancia genética', a, b, (d) => entre(d, desde, hasta, (m) => m.distancia));
  if (amb !== 'estable') enPareja('días en recuperarse de un cambio', a, b, recuperar);
}

// El control sin mezcla separa la recombinación de lo demás que trae tener pareja.
const ENTERO = ['con sexo', 'sin mezcla (entero)'];
const SIN = ['sin mezcla (entero)', 'sin sexo'];
if (series.has('sigue-cambia-entero')) {
  di('Lo que se debe a la recombinación (con sexo frente a la cría que lleva entero el cromosoma de uno de los dos):');
  const g = (d) => entre(d, 5, 20, suma);
  enPareja('F+R, ambiente que cambia, años 5 a 20', 'sigue-cambia-siempre', 'sigue-cambia-entero', g, 3, ENTERO, true);
  enPareja('F+R, ambiente que cambia, años 5 a 20', 'sigue-cambia-entero', 'sigue-cambia-no', g, 3, SIN);
}
if (series.has('origen-entero')) {
  for (const [nombre, g] of [['F+R desde cero, años 30 a 40', (d) => entre(d, 30, 40, suma)], ['año en que F+R llega a 15 (40 si no llega)', llega(15)]]) {
    enPareja(nombre, 'origen-siempre', 'origen-entero', g, 3, ENTERO);
    enPareja(nombre, 'origen-entero', 'origen-no', g, 3, SIN);
  }
}

// --- 4. Cruces y contacto.
di('\n## 4. Cruces entre progenitores viables, antes de mutar (después del arranque; todas las semillas juntas)');
di('serie | genes | distancia entre los progenitores | cruces | inviables | peores que los dos | mejores que los dos');
const pct = (a, n) => (n ? `${f((100 * a) / n, 3)} %` : '—');
for (const s of ['origen-siempre', 'sigue-cambia-siempre', 'contacto-mismos', 'contacto-girado']) if (series.has(s)) {
  json.cruces[s] = {};
  for (const [g, nombre] of [['mismos', 'los dos en los mismos sitios'], ['otraR', 'solo la reproducción en otro sitio'], ['otraF', 'la fotosíntesis en otro sitio']]) {
    const filas = TRAMOS.map((_, q) => {
      const t = { n: 0, inviables: 0, peores: 0, mejores: 0 };
      for (const d of series.get(s).values()) for (const k of Object.keys(t)) t[k] += d.cruces.despues[g][q][k];
      return t;
    });
    json.cruces[s][g] = filas;
    const todo = filas.reduce((a, b) => ({ n: a.n + b.n, inviables: a.inviables + b.inviables, peores: a.peores + b.peores, mejores: a.mejores + b.mejores }));
    [...filas, todo].forEach((t, q) => { if (t.n) di([s, nombre, TRAMOS[q] ?? 'todas', t.n, pct(t.inviables, t.n), pct(t.peores, t.n), pct(t.mejores, t.n)].join(' | ')); });
    const porSemilla = (k) => semillas.map((x) => { const c = series.get(s).get(x)?.cruces.despues[g]; const n = c?.reduce((a, b) => a + b.n, 0); return n >= 100 ? (100 * c.reduce((a, b) => a + b[k], 0)) / n : NaN; });
    di(`  por semillas (${buenos(porSemilla('peores')).length} con 100 cruces o más): inviables ${mas(porSemilla('inviables'))} %, peores ${mas(porSemilla('peores'))} %, mejores ${mas(porSemilla('mejores'))} %`);
  }
}
if (series.has('contacto-girado')) {
  di('\nContacto de dos mitades: flujo (organismos que llevan la marca del lado contrario al de su línea de progenitores, lleven o no la suya)');
  di('serie | flujo al año | a los 2 | a los 4 | a los 8 | línea del este a los 8, de mínimo a máximo | marcas a los 8: solo este / solo oeste / ambas / ninguna | organismos a los 8');
  const flujo = (d, a) => enDia(d, a * 356).flujo;
  for (const s of ['contacto-mismos', 'contacto-girado', 'contacto-girado-sin-sexo']) if (series.has(s)) {
    const este = buenos(de(s, (d) => enDia(d, 8 * 356).este));
    di([s, ...[1, 2, 4, 8].map((a) => mas(de(s, (d) => flujo(d, a)))), `${f(Math.min(...este), 2)} a ${f(Math.max(...este), 2)}`,
      ['soloEste', 'soloOeste', 'ambas', 'ninguna'].map((k) => f(media(de(s, (d) => enDia(d, 8 * 356)[k])), 2)).join(' / '), mas(de(s, (d) => enDia(d, 8 * 356).N), 4)].join(' | '));
    json.contacto[s] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((a) => de(s, (d) => flujo(d, a)));
  }
  const a = de('contacto-girado', (d) => flujo(d, 8)), b = de('contacto-mismos', (d) => flujo(d, 8));
  // Intervalo del cociente, sorteando semillas con reposición (después de ver los datos).
  const azar = crearAzar(23);
  const cociente = (x, y) => { const v = Array.from({ length: 10000 }, () => { let p = 0, q = 0; for (let k = 0; k < x.length; k++) { const i = Math.floor((entero32(azar) / 4294967296) * x.length); p += x[i]; q += y[i]; } return p / q; }).sort((m, n) => m - n); return `${f(media(x) / media(y))} (intervalo del 95 %: ${f(v[250])} a ${f(v[9749])})`; };
  for (const anio of [1, 2, 4, 8]) di(`Cociente girado / mismos sitios al año ${anio}: ${cociente(de('contacto-girado', (d) => flujo(d, anio)), de('contacto-mismos', (d) => flujo(d, anio)))}`);
  // La marca (10 letras de 17 en su sitio) da falsos positivos: letras que ya estaban ahí antes de cruzarse nadie.
  if (series.has('contacto-girado-sin-sexo')) {
    di('Suelo de la medida (después de ver los datos, a propuesta de la revisión):');
    for (const s of ['contacto-mismos', 'contacto-girado', 'contacto-girado-sin-sexo']) di(`  flujo el día 0, ${s}, semilla a semilla: ${de(s, (d) => d.muestras[0].flujo).map((v) => String(Number(v.toPrecision(2))).replace('.', ',')).join(' ')}`);
    const suelo = de('contacto-girado', (d) => d.muestras[0].flujo);
    const limpias = (v) => v.filter((_, k) => suelo[k] === 0);
    di(`  semillas limpias (0 el día 0): ${semillas.filter((_, k) => suelo[k] === 0).join(', ')}`);
    for (const anio of [1, 2, 4, 8]) {
      const [g, n, m] = ['contacto-girado', 'contacto-girado-sin-sexo', 'contacto-mismos'].map((s) => de(s, (d) => flujo(d, anio)));
      di(`  cociente al año ${anio}: restando la serie sin sexo, ${cociente(g.map((v, k) => v - n[k]), m)} · solo las semillas limpias, ${cociente(limpias(g), limpias(m))}`);
    }
    const q = (s) => limpias(de(s, (d) => { const m = enDia(d, 8 * 356); return m.flujo / (1 - m.ninguna); }));
    di(`  a los 8 años, semillas limpias, solo entre los que conservan alguna marca: ${cociente(q('contacto-girado'), q('contacto-mismos'))}`);
  }
  const marcados = (d) => { const m = enDia(d, 8 * 356); return m.flujo / (1 - m.ninguna); };
  di(`Lo mismo a los 8 años, solo entre los que conservan alguna marca: ${cociente(de('contacto-girado', marcados), de('contacto-mismos', marcados))} (medida puesta después de ver los datos)`);
  di(`Cociente de las medias a los 8 años: ${f(media(a) / media(b))} (hay barrera si es menor que 0,5) · diferencia ${dif(comparar(a, b))}`);
}

// --- Datos para las gráficas: la media de las semillas, muestra a muestra.
const CAMPOS = { parte: (m) => (m.vS + m.vN > 0 ? m.vS / (m.vS + m.vN) : NaN), suma, F: (m) => m.F, R: (m) => m.R, sexo: (m) => m.sexo };
for (const [s, porSemilla] of series) {
  const largo = Math.max(...[...porSemilla.values()].map((d) => d.muestras.length));
  const c = { anio: [] };
  for (const k of Object.keys(CAMPOS)) c[k] = [];
  const cada = Math.max(1, Math.round(largo / 160));
  for (let q = 0; q < largo; q += cada) {
    const ms = [...porSemilla.values()].map((d) => d.muestras[q]).filter((m) => m && m.N > 0);
    if (!ms.length) continue;
    c.anio.push(Number((ms[0].dia / 356).toFixed(3)));
    for (const [k, g] of Object.entries(CAMPOS)) { const v = media(ms.map(g)); c[k].push(Number.isFinite(v) ? Number(v.toPrecision(4)) : null); }
  }
  json.curvas[s] = c;
}

mkdirSync(o.salida, { recursive: true });
writeFileSync(join(o.salida, 'resumen.txt'), `${lineas.join('\n')}\n`);
writeFileSync(join(o.salida, 'resumen.json'), `${JSON.stringify(json, (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toPrecision(5)) : v))}\n`);
const COLS = ['N', 'F', 'R', 'nada', 'sexo', 'conS', 'conN', 'vS', 'vN', 'distancia', 'nacimientos', 'sexuales', 'hambre', 'azar', 'este', 'flujo', 'soloEste', 'soloOeste', 'ambas', 'ninguna', 'arranque'];
const csv = [['serie', 'semilla', 'dia', ...COLS].join(';')];
for (const s of [...series.keys()].sort()) for (const [semilla, d] of [...series.get(s)].sort((a, b) => a[0] - b[0])) {
  d.muestras.forEach((m, q) => { if (q % 5 === 0 || q === d.muestras.length - 1) csv.push([s, semilla, m.dia, ...COLS.map((c) => numeroCsv(m[c] ?? NaN))].join(';')); });
}
writeFileSync(join(o.salida, 'series.csv.gz'), gzipSync(`${csv.join('\n')}\n`, { level: 9 }));
console.log(lineas.join('\n'));
