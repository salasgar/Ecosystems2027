// Análisis de las simulaciones de comprobación (criterios fijados en PLAN.md antes de simular). Solo lee.
//   node experimentos/comprobaciones-1-a-6/analiza.mjs [carpeta de resultados]
// Una serie solo da veredicto si están todas sus semillas; a medias se enseñan sus cifras, sin veredicto.
import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const R = process.argv[2] ?? 'experimentos/comprobaciones-1-a-6/resultados';
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const S = rango(11, 22);

// --- Estadística: la semilla es la unidad; intervalos al 95 % ---
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const sd = (a) => { const m = media(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const mediana = (a) => { const b = [...a].sort((x, y) => x - y), k = b.length >> 1; return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2; };
const lnGamma = (z) => { // Lanczos
  const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 1.208650973866179e-3, -5.395239384953e-6];
  let y = z, s = 1.000000000190015; const t = z + 5.5; for (const c of g) s += c / ++y;
  return -(t - (z + 0.5) * Math.log(t)) + Math.log((2.5066282746310005 * s) / z);
};
const pT = (t, n) => { // cola bilateral de la t de Student con n grados de libertad (Simpson)
  const a = Math.atan(Math.abs(t) / Math.sqrt(n)), N = 2000, h = (Math.PI / 2 - a) / N; let s = 0;
  for (let i = 0; i <= N; i++) s += Math.max(0, Math.cos(a + i * h)) ** (n - 1) * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2);
  return Math.min(1, (2 * Math.exp(lnGamma((n + 1) / 2) - lnGamma(n / 2)) * s * h) / 3 / Math.sqrt(Math.PI));
};
const biseca = (f, a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return (a + b) / 2; };
const tCritica = (n) => biseca((t) => pT(t, n) > 0.05, 0, 100);
/** Media e intervalo de una muestra. */
const una = (a) => { const m = media(a), e = (tCritica(a.length - 1) * sd(a)) / Math.sqrt(a.length); return { m, a: m - e, b: m + e, n: a.length }; };
/** Combinación de medias de muestras independientes, Σ peso · media (Welch-Satterthwaite): [[muestra, peso], …]. */
function contraste(terminos) {
  let v = 0, g = 0, m = 0;
  for (const [x, peso] of terminos) {
    m += peso * media(x);
    const u = (peso * sd(x)) ** 2 / x.length; v += u; g += u ** 2 / (x.length - 1);
  }
  const e = v > 0 ? tCritica(v ** 2 / g) * Math.sqrt(v) : 0;
  return { m, a: m - e, b: m + e, n: Math.min(...terminos.map(([x]) => x.length)) };
}
/** Diferencia de medias. */
const dos = (x, y) => contraste([[x, 1], [y, -1]]);
const binomial = (k, n, p) => { let s = 0; for (let i = 0; i <= k; i++) s += Math.exp(lnGamma(n + 1) - lnGamma(i + 1) - lnGamma(n - i + 1) + (i ? i * Math.log(p) : 0) + (n - i ? (n - i) * Math.log(1 - p) : 0)); return s; };
/** Intervalo exacto (Clopper-Pearson) de k casos de n. */
const proporcion = (k, n) => ({ k, n,
  a: k === 0 ? 0 : biseca((p) => 1 - binomial(k - 1, n, p) < 0.025, 1e-12, 1 - 1e-12),
  b: k === n ? 1 : biseca((p) => binomial(k, n, p) > 0.025, 1e-12, 1 - 1e-12) });
const mcnemar = (b, c) => (b + c === 0 ? 1 : Math.min(1, 2 * binomial(Math.min(b, c), b + c, 0.5)));

// --- Lectura ---
const num = (s) => (s === '' || s === undefined ? NaN : Number(s.replace(',', '.')));
const texto = (serie, s) => { const f = `${R}/${serie}/s${s}.txt`; return existsSync(f) ? readFileSync(f, 'utf8') : null; };
const filas = (serie, s) => gunzipSync(readFileSync(`${R}/${serie}/s${s}.csv.gz`)).toString('utf8').trim().split('\n').map((l) => l.split(';'));
const hechas = (serie, semillas) => semillas.filter((s) => existsSync(`${R}/${serie}/s${s}.txt`));
/** CSV con la cabecera bien puesta: una lista de objetos. */
const tabla = (serie, s) => { const [c, ...l] = filas(serie, s); return l.map((v) => Object.fromEntries(c.map((n, i) => [n, n === 'rama' ? v[i] : num(v[i])]))); };
/**
 * CSV de especies.mjs, por posición: la cabecera nombra tres especies, pero desde el experimento 4 el
 * motor tiene cinco y cada fila lleva cinco cifras de n, de velocidad y de inmóviles (33 columnas).
 */
const especies = (serie, s) => filas(serie, s).slice(1).map((v) => {
  if (v.length !== 33) throw new Error(`${serie} s${s}: ${v.length} columnas, y tendrían que ser 33`);
  const x = v.map(num);
  return { anio: x[1], errantes: x[3], conRumbo: x[4], herederos: x[5], fidelidad: x[22], deciles: x.slice(23, 33) };
});
/** Ocupación (en %) de las 8 franjas en las cuatro estaciones, del informe de especies.mjs. */
const ocupacion = (serie, s) => [...texto(serie, s).matchAll(/^\s*\S+° [NS]\s+(\S+) %/gm)].map((m) => Number(m[1]));

const f = (x, n = 3) => (Number.isFinite(x) ? String(Number(x.toPrecision(n))).replace('.', ',') : '—');
const ic = (r) => `${f(r.m)} [${f(r.a)}, ${f(r.b)}] (n = ${r.n})`;
const pc = (r) => `${r.k} de ${r.n} [${f(100 * r.a)} %, ${f(100 * r.b)} %]`;
const di = (...x) => console.log(...x);
/** Enseña cada serie con las que faltan; devuelve si están todas. */
function completas(series, semillas) {
  let ok = true;
  for (const serie of series) {
    const h = hechas(serie, semillas); if (h.length < semillas.length) ok = false;
    di(`  ${serie}: ${h.length} de ${semillas.length} semillas`);
  }
  return ok;
}
const veredicto = (ok, t) => di(ok ? `  VEREDICTO: ${t}` : '  Sin veredicto: faltan semillas (las cifras de arriba son provisionales).');
const seguro = (titulo, g) => { di(`\n## ${titulo}`); try { g(); } catch (e) { di(`  No se puede analizar todavía: ${e.message}`); } };
const conDatos = (serie, semillas) => { const h = hechas(serie, semillas); if (h.length < 3) throw new Error(`${serie} tiene ${h.length} semillas`); return h; };

di('# Comprobaciones de los hallazgos 1 a 6 (criterios de PLAN.md)');
di('Entre corchetes, el intervalo al 95 % entre semillas.');

seguro('Hallazgo 12: ¿ganan los que tienen rumbo sin una franja entera que se vacíe?', () => {
  const series = ['2-con-estaciones', '2-sin-estaciones', '2-sin-estaciones-recambio'];
  const ok = completas(series, S);
  const d = {};
  for (const serie of series) {
    const cambio = [], final = [], minimos = [];
    for (const s of conDatos(serie, S)) {
      const t = especies(serie, s);
      const en = (a) => t.find((x) => x.anio === a) ?? t.at(-1); // si ya solo queda una especie, el último año vale
      const l = (x) => Math.log((x.errantes + 0.5) / (x.conRumbo + 0.5));
      cambio.push(l(en(60)) - l(en(5))); final.push((100 * en(60).errantes) / (en(60).errantes + en(60).conRumbo));
      minimos.push(Math.min(...ocupacion(serie, s)));
    }
    d[serie] = { cambio: una(cambio), crudo: cambio, minimos };
    di(`  ${serie}: errantes en el año 60, ${ic(una(final))} %; cambio del logaritmo de la razón errantes/con rumbo, años 5 a 60: ${ic(una(cambio))}; bajan en ${cambio.filter((x) => x < 0).length} de ${cambio.length}; ocupación de la franja más vacía: de ${f(Math.min(...minimos))} a ${f(Math.max(...minimos))} %`);
  }
  const [c, q, r] = series.map((s) => d[s]);
  const mitad = c.cambio.m / 2;
  di(`  diferencia con − sin estaciones: ${ic(dos(c.crudo, q.crudo))}; con − sin, a igual recambio: ${ic(dos(c.crudo, r.crudo))}; la mitad de la pérdida con estaciones: ${f(mitad)}`);
  const premisa = c.cambio.b < 0 && Math.max(...c.minimos) < 10 && Math.min(...q.minimos, ...r.minimos) > 90;
  // «poca» y «mucha»: el intervalo de «cambio − la mitad del cambio con estaciones» queda entero a un lado o al otro de 0.
  const clase = (x) => { const k = contraste([[x.crudo, 1], [c.crudo, -0.5]]); return k.a > 0 ? (x.cambio.b < 0 ? 'poca' : 'ninguna visible') : k.b < 0 && x.cambio.b < 0 ? 'mucha' : x.cambio.b < 0 ? 'alguna, sin saber si más o menos de la mitad' : 'no se sabe'; };
  di(`  premisa (con estaciones pierden y los polos se vacían; sin ellas no se vacía nada): ${premisa ? 'sí' : 'NO'}; pérdida sin estaciones: ${clase(q)}; a igual recambio: ${clase(r)}`);
  const [a, b] = [clase(q), clase(r)], floja = (x) => x === 'poca' || x === 'ninguna visible';
  veredicto(ok, !premisa ? 'no concluyente (no se cumple la premisa)'
    : floja(a) && floja(b) ? `SE CONFIRMA${a === 'poca' || b === 'poca' ? ' en su mayor parte (sin ella pierden algo, menos de la mitad)' : ''}`
      : b === 'mucha' ? 'HAY QUE CAMBIAR LA FRASE: ganan también llenando huecos sueltos; no hace falta que se vacíe una franja entera'
        : a === 'mucha' ? 'HAY QUE CAMBIAR LA FRASE: ganan también sin estaciones' : 'no concluyente');
});

seguro('Hallazgo 14: ¿viven menos los que tienen rumbo también cuando están solos?', () => {
  const series = ['2-vida-juntos', '2-vida-solo-errantes', '2-vida-solo-con-rumbo', '2-vida-juntos-sin-estaciones'];
  const ok = completas(series.slice(0, 3), S), sinEst = hechas(series[3], S).length >= 3;
  const lee = (serie, s, titulo) => {
    const t = texto(serie, s), i = t.indexOf(`\n${titulo}:`); if (i < 0) return null;
    const u = t.slice(i);
    return { vida: Number(u.match(/vida \(días\):\s+media (\S+)/)[1]), hambre: Number(u.match(/inanición:\s+(\S+) %/)[1]) };
  };
  const cols = (serie, titulo) => conDatos(serie, S).map((s) => lee(serie, s, titulo));
  const E = 'Especie: Errantes', C = 'Especie: Con rumbo', dif = {};
  for (const m of ['vida', 'hambre']) {
    const [nombre, u] = m === 'vida' ? ['vida media', 'días'] : ['mueren de hambre', '%'];
    const juntos = (serie) => { const e = cols(serie, E), c = cols(serie, C); const k = e.map((x, i) => (x && c[i] ? c[i][m] - x[m] : null)).filter((x) => x !== null); return { k, d: una(k), e: media(e.filter(Boolean).map((x) => x[m])), c: media(c.filter(Boolean).map((x) => x[m])) }; };
    const j = juntos(series[0]), n = sinEst ? juntos(series[3]) : null;
    const e = cols(series[1], 'TODOS').map((x) => x[m]), c = cols(series[2], 'TODOS').map((x) => x[m]);
    dif[m] = { j: j.d, solos: dos(c, e), resto: contraste([[c, 1], [e, -1], [j.k, -0.5]]) };
    di(`  ${nombre} (${u}), con rumbo − errantes: juntos ${ic(j.d)} (${f(j.c)} y ${f(j.e)}); cada una sola ${ic(dif[m].solos)} (${f(media(c))} y ${f(media(e))})${n ? `; juntos sin estaciones (no decide) ${ic(n.d)} (${f(n.c)} y ${f(n.e)})` : ''}`);
  }
  const v = dif.vida, premisa = v.j.b < 0;
  di(`  vida, solas − la mitad de juntas: ${ic(v.resto)}`);
  di(`  premisa (juntos, los de rumbo viven menos): ${premisa ? 'sí' : 'NO'}`);
  veredicto(ok, !premisa ? 'no concluyente: en este tablero no se reproduce la diferencia de partida'
    : v.resto.a > 0 ? 'HAY QUE CAMBIAR LA FRASE: solas, la diferencia es menos de la mitad; aparece sobre todo cuando compiten'
      : v.solos.b < 0 && v.resto.b < 0 ? 'SE CONFIRMA que es de la especie: solos, los de rumbo también viven menos' : 'no concluyente');
});

/** Día en que una rama se queda sin herbívoros, desde el final del arranque (día 30); null si no pasa. */
const sinHerbivoros = (t, rama) => {
  const claves = Object.keys(t[0]).filter((k) => /^H-\S+ n$/.test(k));
  const x = t.find((y) => y.rama === rama && y.dia >= 30 && claves.every((k) => y[k] === 0));
  return x ? x.dia : null;
};
function parejas(serie, semillas) {
  const p = conDatos(serie, semillas).map((s) => { const t = tabla(serie, s); return { s, sin: sinHerbivoros(t, 'sin'), con: sinHerbivoros(t, 'con') }; });
  const cuenta = (l) => ({ con: proporcion(l.filter((x) => x.con !== null).length, l.length), sin: proporcion(l.filter((x) => x.sin !== null).length, l.length),
    soloCon: l.filter((x) => x.con !== null && x.sin === null).length, soloSin: l.filter((x) => x.con === null && x.sin !== null).length });
  const r = cuenta(p), dias = p.map((x) => x.con).filter((x) => x !== null);
  di(`  ${serie}: se quedan sin herbívoros con carnívoros ${pc(r.con)}, sin ellos ${pc(r.sin)}; solo con, ${r.soloCon}; solo sin, ${r.soloSin}; McNemar p = ${f(mcnemar(r.soloCon, r.soloSin), 2)}; día con carnívoros: ${dias.length ? `mediana ${f(mediana(dias), 4)}, de ${Math.min(...dias)} a ${Math.max(...dias)}` : '—'}`);
  const tarde = p.filter((x) => !(x.con !== null && x.con < 356) && !(x.sin !== null && x.sin < 356));
  if (tarde.length) { const q = cuenta(tarde); di(`    sin las parejas con extinciones el primer año: con ${pc(q.con)}, sin ${pc(q.sin)}`); r.tarde = q; }
  return r;
}
seguro('Hallazgo 4.2 (a): el hundimiento con día y noche y luz 3,6, en 256 × 128 (arranque en proporción)', () => {
  const ok = completas(['4-dia-noche-256x128'], rango(281, 292));
  const r = parejas('4-dia-noche-256x128', rango(281, 292));
  const neto = proporcion(r.soloCon, r.con.n);
  veredicto(ok, neto.a > 0.5 ? 'SE CONFIRMA en un tablero cuatro veces mayor' : r.con.b < 0.5 ? 'HAY QUE CAMBIAR LA FRASE: en el tablero grande no se hunden (en 10 años)' : 'no concluyente');
});
seguro('Hallazgo 4.2 (b): con luz uniforme de 2,4, en 64 × 32 (arranque en proporción)', () => {
  const T = rango(301, 324);
  const ok = completas(['4-uniforme-64x32'], T);
  const r = parejas('4-uniforme-64x32', T), neto = proporcion(r.soloCon, r.con.n);
  const tarde = r.tarde && proporcion(r.tarde.soloCon, r.tarde.con.n);
  veredicto(ok, neto.a > 0.5 ? (tarde && tarde.a > 0.5 ? 'HAY QUE AÑADIR A LA FRASE que en 64 × 32 se hunden también con luz uniforme' : 'HAY QUE AÑADIR que en 64 × 32 con luz uniforme se hunden, pero en el arranque; de lo que pasa después no se puede decir')
    : r.con.b < 0.5 ? 'la frase vale también en 64 × 32 (25 años): con luz uniforme se hunden en menos de la mitad' : 'no concluyente: en 64 × 32 se hunden unas veces sí y otras no (dar la proporción)');
});

seguro('Hallazgo 6.11: ¿está seleccionado el umbral de parentesco?', () => {
  const series = (g) => [`6-con-ataque-g${g}`, `6-sin-ataque-g${g}`], todas = [...series(10), ...series(4)];
  const amplia = todas.every((x) => hechas(x, rango(11, 28)).length === 18), semillas = amplia ? rango(11, 28) : S;
  di(`  semillas del análisis: ${semillas[0]} a ${semillas.at(-1)}${amplia ? ' (con la ampliación completa)' : ''}`);
  const ok = completas(todas, semillas), pares = [];
  const lee = (serie) => conDatos(serie, semillas).map((s) => {
    const t = tabla(serie, s), u = t.at(-1).anio, v = t.filter((x) => x.anio > u - 10 && x.N > 0);
    const nadie = texto(serie, s).match(/^\s*\[20;33\]\s+\d+\s+(\S+) %/m);
    return { umbral: media(v.map((x) => x.umbral_parentesco_medio)), comestibles: 100 * media(v.map((x) => x.parejas_comestibles)), nadie: nadie ? Number(nadie[1]) : NaN };
  });
  const paz = {};
  for (const g of [10, 4]) {
    const [c, s] = series(g).map(lee), k = (l, q) => l.map((x) => x[q]);
    pares.push([k(c, 'umbral'), k(s, 'umbral')]);
    di(`  luz ${g}: umbral medio con ataque ${ic(una(k(c, 'umbral')))}, sin ataque ${ic(una(k(s, 'umbral')))}; diferencia ${ic(dos(k(c, 'umbral'), k(s, 'umbral')))}`);
    di(`    no atacan a nadie (umbral de 20 o más): ${ic(una(k(c, 'nadie')))} % y ${ic(una(k(s, 'nadie')))} %`);
    const muchas = c.filter((x) => x.comestibles > 0.009).length;
    di(`    parejas comestibles con ataque: mediana ${f(mediana(k(c, 'comestibles')))} %, de ${f(Math.min(...k(c, 'comestibles')))} a ${f(Math.max(...k(c, 'comestibles')))} %; por encima del 0,009 % (el máximo sin el gen, del experimento original) en ${muchas} de ${c.length}`);
    paz[g] = proporcion(muchas, c.length).a > 0.5;
  }
  const t = contraste(pares.flatMap(([c, x]) => [[c, 0.5], [x, -0.5]]));
  di(`  las dos luces juntas, con − sin ataque: ${ic(t)}`);
  veredicto(ok, `umbral: ${t.b < 0 ? 'SE CONFIRMA que los ataques lo bajan' : t.a > 0 ? 'HAY QUE CAMBIAR LA FRASE: los ataques lo suben' : t.a > -3 ? 'HAY QUE CAMBIAR LA FRASE: no se distingue de cuando nadie ataca, y se descarta una bajada de 3 (la que estimó la auditoría)' : 'no concluyente (dar la diferencia con su intervalo; no decir «no hay selección»)'}`);
  veredicto(ok, `paz por no querer: ${[4, 10].map((g) => `con luz ${g}, ${paz[g] ? 'SE CONFIRMA' : 'no queda confirmada'}`).join('; ')}`);
});

seguro('Hallazgo 19: dónde se detiene la fidelidad, desde arriba (64 × 32)', () => {
  const serie = '3-fidelidad-desde-arriba', ok = completas([serie], S);
  const t = conDatos(serie, S).map((s) => especies(serie, s));
  const tramo = (a, b, g) => t.map((x) => media(x.filter((y) => y.anio > a && y.anio <= b).map(g)));
  const fin = tramo(130, 150, (y) => y.fidelidad), antes = tramo(80, 100, (y) => y.fidelidad);
  const m = una(fin), ritmo = una(fin.map((x, i) => (x - antes[i]) * 2)), alta = una(tramo(130, 150, (y) => 100 * y.deciles[9]));
  di(`  años 131-150: ${ic(m)}; cambio por siglo desde los años 81-100: ${ic(ritmo)}`);
  di(`  reparto por décimas, de menor a mayor (%): ${rango(0, 9).map((k) => f(100 * media(tramo(130, 150, (y) => y.deciles[k])))).join(' · ')}; en la más alta, ${ic(alta)}`);
  // Solo con la mutación, desde 0,95, la media rondaría 0,54 en el año 140 (0,64 si fuera la mitad de rápida): ver PLAN.md.
  veredicto(ok, `nivel: ${m.b < 0.85 ? 'baja hasta un valor intermedio' : m.a > 0.9 ? 'empezando arriba se queda arriba' : 'no concluyente'}`);
  veredicto(ok, `¿se detiene?: ${ritmo.a > -0.1 && ritmo.b < 0.1 ? 'sí (cambia menos de 0,1 por siglo)' : ritmo.a > 0 || ritmo.b < 0 ? 'no: a los 150 años aún cambia' : 'no concluyente; no decir «se detiene»'}`);
  veredicto(ok, `frente a la mutación sola: ${m.a > 0.64 ? 'queda por encima: la selección la sostiene' : m.b < 0.54 ? 'no queda por encima' : 'no concluyente'}${alta.a > 16 ? '; la décima más alta tiene más del 16 %: lo favorecido sigue siendo heredar casi siempre' : ''}`);
});

seguro('Hallazgo 19: y desde abajo (64 × 32)', () => {
  const series = ['3-fidelidad-desde-arriba', '3-fidelidad-desde-abajo'], ok = completas(series, S);
  const [arriba, abajo] = series.map((serie) => conDatos(serie, S).map((s) => media(especies(serie, s).filter((x) => x.anio > 130 && x.anio <= 150).map((x) => x.fidelidad))));
  const m = una(abajo), d = dos(arriba, abajo);
  di(`  años 131-150, desde abajo: ${ic(m)}; desde arriba − desde abajo: ${ic(d)}`);
  veredicto(ok, `¿se juntan?: ${d.a > -0.1 && d.b < 0.1 ? 'un solo punto de llegada' : d.a > 0.1 ? 'a los 150 años no se han juntado' : 'no concluyente'}`);
  veredicto(ok, `¿sube por selección?: ${m.a > 0.5 ? 'la selección la sube también desde abajo' : m.b < 0.36 ? 'desde abajo la selección no la sube' : 'no concluyente'}`);
});

seguro('Hallazgo 20: ¿baja la fidelidad los primeros 10 años? (128 × 64)', () => {
  const serie = '3-bajada-inicial', ok = completas([serie], S);
  const d = conDatos(serie, S).map((s) => { const t = especies(serie, s); return t.find((x) => x.anio === 10).fidelidad - t[0].fidelidad; }), r = una(d);
  di(`  cambio de la fidelidad media entre los años 0 y 10: ${ic(r)}; baja en ${d.filter((x) => x < 0).length} de ${d.length}`);
  veredicto(ok, r.b < 0 ? `SE CONFIRMA${r.b < -0.03 ? '' : ' que baja, pero la caída puede ser menor de 0,03'}` : r.a > -0.03 ? 'HAY QUE CAMBIAR LA FRASE: no baja, o baja menos de 0,03' : 'no concluyente');
});
