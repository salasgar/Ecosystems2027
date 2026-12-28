// Análisis del experimento 31 con los criterios de su ficha, fijados antes de simular.
//   node herramientas/tamano-analisis.mjs CRUDOS RESULTADOS
// Escribe RESULTADOS/informe.txt, resumen.csv (una fila por simulación) y trayectorias.csv.
import { mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SERIES } from './tamano-series.mjs';
import { optimo as optimoDe } from './tamano-prediccion.mjs';
import { numeroCsv } from './argumentos.mjs';

// --- Estadística: distribuciones t y F por la beta incompleta.
function lnGamma(x) {
  const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953];
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  let s = 1.000000000190015;
  g.forEach((c, k) => { s += c / (x + 1 + k); });
  return -t + Math.log((2.5066282746310005 * s) / x);
}
function beta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - beta(1 - x, b, a);
  let c = 1, d = 1 / (1 - ((a + b) * x) / (a + 1)), h = d;
  for (let k = 1; k < 300; k++) {
    let n = (k * (b - k) * x) / ((a + 2 * k - 1) * (a + 2 * k));
    d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c;
    n = (-(a + k) * (a + b + k) * x) / ((a + 2 * k) * (a + 2 * k + 1));
    d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c;
    if (Math.abs(d * c - 1) < 1e-13) break;
  }
  return (Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)) * h) / a;
}
const biseca = (f, a, b) => { for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return (a + b) / 2; };
export const cuantilT = (gl) => biseca((t) => 1 - beta(gl / (gl + t * t), gl / 2, 0.5) / 2 - 0.975, 0, 1000);
export const cuantilF = (q, g1, g2) => biseca((f) => beta((g1 * f) / (g1 * f + g2), g1 / 2, g2 / 2) - q, 0, 1e6);
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
/** Media e intervalo del 95 %. */
export function intervalo(v) {
  if (v.length < 2) return { m: v.length ? v[0] : NaN, a: NaN, b: NaN, n: v.length };
  const m = media(v);
  const e = cuantilT(v.length - 1) * Math.sqrt(varianza(v) / v.length);
  return { m, a: m - e, b: m + e, n: v.length };
}
/** Diferencia de medias u − v e intervalo del 95 %, muestras independientes con varianzas distintas (Welch). */
export function diferencia(u, v) {
  if (u.length < 2 || v.length < 2) return { m: NaN, a: NaN, b: NaN };
  const a = varianza(u) / u.length;
  const b = varianza(v) / v.length;
  const m = media(u) - media(v);
  const gl = (a + b) ** 2 / (a ** 2 / (u.length - 1) + b ** 2 / (v.length - 1));
  const e = cuantilT(gl) * Math.sqrt(a + b);
  return { m, a: m - e, b: m + e };
}
const dentro = (i, a, b) => i.a > a && i.b < b;   // el intervalo cabe en [a, b]
const fuera = (i, a, b) => i.b < a || i.a > b;    // el intervalo queda entero fuera

const SI = 'SÍ', NO = 'NO', NC = 'no concluyente';
const MINIMO = 8;

/**
 * Veredictos a partir de las simulaciones (objetos con serie, arranque, ln, ln3, ln4,
 * testigo y extinta). Es lo que dice el apartado «Criterios» de la ficha.
 */
export function veredictos(sims) {
  const de = (nombre, ar) => sims.filter((s) => s.serie === nombre && (!ar || s.arranque === ar) && !s.extinta && Number.isFinite(s.ln));
  const completa = (nombre) => de(nombre, 'p').length >= MINIMO && de(nombre, 'g').length >= MINIMO;
  const ln = (nombre, ar) => intervalo(de(nombre, ar).map((s) => s.ln));
  const quieta = (nombre, ar) => intervalo(de(nombre, ar).map((s) => s.ln4 - s.ln3));
  const optimo = Object.fromEntries(SERIES.map((s) => [s.nombre, optimoDe(s)]));
  const r = { optimo };

  // (a)
  const L = Math.log;
  const dif = diferencia(de('base', 'p').map((s) => s.ln), de('base', 'g').map((s) => s.ln));
  const [bp, bg] = [ln('base', 'p'), ln('base', 'g')];
  const quietas = ['p', 'g'].map((ar) => quieta('base', ar));
  let cociente = { m: NaN, a: NaN };
  if (completa('base')) {
    const interna = (campo) => {
      let s = 0, gl = 0;
      for (const ar of ['p', 'g']) { const v = de('base', ar).map((x) => x[campo]); s += varianza(v) * (v.length - 1); gl += v.length - 1; }
      return { v: s / gl, gl };
    };
    const t = interna('testigo');
    const x = interna('ln');
    cociente = { m: t.v / x.v, a: t.v / x.v / cuantilF(0.975, t.gl, x.gl) };
  }
  const puntos = {
    mismo: dentro(dif, -0.1, 0.1),
    intermedio: bp.a > L(0.36) && bg.b < L(1.5),
    quieto: quietas.every((q) => dentro(q, -0.05, 0.05)),
    noDeriva: cociente.a > 4,
  };
  const negado = fuera(dif, -0.1, 0.1) || bp.b < L(0.36) || bg.a > L(1.5);
  r.a = { dif, bp, bg, quietas, cociente, puntos, veredicto: !completa('base') ? NC : Object.values(puntos).every(Boolean) ? SI : negado ? NO : NC };

  // (b)
  const [cp, cg] = [ln('todo-al-cubo', 'p'), ln('todo-al-cubo', 'g')];
  const cq = ['p', 'g'].map((ar) => quieta('todo-al-cubo', ar));
  const abajo = [cp, cg].some((i, k) => i.b < L(2) && dentro(cq[k], -0.05, 0.05));
  r.b = { cp, cg, quietas: cq, veredicto: !completa('todo-al-cubo') ? NC : cp.a > L(2) && cg.a > L(2) ? SI : abajo ? NO : NC };
  r.superficieVolumen = r.a.veredicto === SI && r.b.veredicto === SI ? SI : r.a.veredicto === NO || r.b.veredicto === NO ? NO : NC;

  // (c) y apoyo
  const contra = (nombre) => {
    const i = intervalo(de(nombre).map((s) => s.ln - L(optimo[nombre].s)));
    // Cada arranque por separado: la cuenta dice que los dos llegan al mismo tamaño.
    const porArranque = ['p', 'g'].map((ar) => intervalo(de(nombre, ar).map((s) => s.ln - L(optimo[nombre].s))));
    const d = diferencia(de(nombre, 'p').map((s) => s.ln), de(nombre, 'g').map((s) => s.ln));
    const v = !completa(nombre) ? NC
      : porArranque.every((x) => dentro(x, L(0.9), L(1.1))) ? 'acierta'
        : porArranque.some((x) => fuera(x, L(0.9), L(1.1))) || fuera(d, -0.1, 0.1) ? 'FALLA' : NC;
    return { nombre, s: optimo[nombre].s, razon: i, porArranque, dif: d, veredicto: v };
  };
  const gradacion = SERIES.filter((s) => s.papel === 'decide' && Number.isFinite(optimo[s.nombre].s)).map((s) => contra(s.nombre));
  const puntosRecta = gradacion.filter((g) => completa(g.nombre)).map((g) => [L(g.s), g.razon.m + L(g.s)]);
  let pendiente = { m: NaN, a: NaN, b: NaN };
  if (puntosRecta.length >= 4) {
    const mx = media(puntosRecta.map((q) => q[0]));
    const my = media(puntosRecta.map((q) => q[1]));
    const sxx = puntosRecta.reduce((u, q) => u + (q[0] - mx) ** 2, 0);
    const m = puntosRecta.reduce((u, q) => u + (q[0] - mx) * (q[1] - my), 0) / sxx;
    const res = puntosRecta.reduce((u, q) => u + (q[1] - my - m * (q[0] - mx)) ** 2, 0) / (puntosRecta.length - 2);
    const e = cuantilT(puntosRecta.length - 2) * Math.sqrt(res / sxx);
    pendiente = { m, a: m - e, b: m + e };
  }
  const aciertan = gradacion.filter((g) => g.veredicto === 'acierta').length;
  const fallan = gradacion.filter((g) => g.veredicto === 'FALLA').length;
  // La cuenta rival (máximo sobrante), solo en las dos series en que dice otra cosa. Un intervalo ancho no decide.
  const DISTINGUEN = ['base', 'gasto-0.125'];
  const rivales = DISTINGUEN.map((nombre) => {
    const [i, tope] = [ln(nombre), L(0.9 * optimo[nombre].sobrante)];
    return !completa(nombre) ? NC : i.b < tope ? SI : i.a > tope ? NO : NC;
  });
  const rivalDescartada = rivales.every((v) => v === SI) ? SI : rivales.includes(NO) ? NO : NC;
  const enLasDos = gradacion.filter((g) => DISTINGUEN.includes(g.nombre)).map((g) => g.veredicto);
  const principal = enLasDos.includes('FALLA') ? NO : enLasDos.every((v) => v === 'acierta') && rivalDescartada === SI ? SI : NC;
  r.c = {
    gradacion, pendiente, aciertan, fallan, principal, rivales, rivalDescartada,
    veredicto: fallan >= 3 ? 'NO VALE'
      : principal === SI && aciertan >= 6 && fallan === 0 && dentro(pendiente, 0.9, 1.1) ? 'VALE'
        : aciertan > 0 && fallan > 0 ? 'vale en parte' : NC,
  };
  r.apoyo = ['muerte-0.0005', 'muerte-0.006', 'almacen-10', 'todo-al-cuadrado'].map(contra);
  const desp = ln('despensa');
  r.despensa = { i: desp, veredicto: !completa('despensa') ? NC : desp.a > L(1.05) ? SI : desp.b < L(1.05) ? NO : NC };
  const sf = [ln('sin-coste-fijo', 'p'), ln('sin-coste-fijo', 'g')];
  r.sinFijo = { i: sf, veredicto: !completa('sin-coste-fijo') ? NC : sf.every((i) => i.b < L(0.3)) ? SI : sf.some((i) => i.a > L(0.3)) ? NO : NC };

  // (d)
  const caza = (a, b) => {
    const d = diferencia(de(a).map((s) => s.ln), de(b).map((s) => s.ln));
    return { a, b, d, veredicto: !completa(a) || !completa(b) ? NC : d.a > 0.05 ? 'sube' : d.b < -0.05 ? 'baja' : dentro(d, -0.05, 0.05) ? 'no se mueve' : NC };
  };
  r.d = [caza('caza-0.004', 'caza-0'), caza('caza-0.016', 'caza-0'), caza('caza-0.064', 'caza-0'), caza('caza-ciega-0.016', 'caza-0'), caza('caza-0.016', 'caza-ciega-0.016')];
  return r;
}

function informe(sims) {
  const r = veredictos(sims);
  const n = (v, c = 3) => (Number.isFinite(v) ? v.toFixed(c).replace('.', ',') : '—');
  const ex = (i) => `${n(Math.exp(i.m))} [${n(Math.exp(i.a))}; ${n(Math.exp(i.b))}]`;
  const ab = (i) => `${n(i.m)} [${n(i.a)}; ${n(i.b)}]`;
  const s = [];
  const faltan = SERIES.flatMap((x) => ['p', 'g'].map((ar) => [x, ar, sims.filter((y) => y.serie === x.nombre && y.arranque === ar).length])).filter(([x, , k]) => k < x.semillas);
  s.push('Experimento 31: tamaño, superficie y volumen. Tamaños: medias geométricas de la segunda mitad; intervalos del 95 % entre semillas.');
  s.push(faltan.length ? `TANDA INCOMPLETA: faltan ${faltan.map(([x, ar, k]) => `${x.nombre}/${ar} (${k} de ${x.semillas})`).join(', ')}` : 'Tanda completa.');
  s.push(`Extinguidas: ${sims.filter((x) => x.extinta).length} de ${sims.length}`, '');
  s.push('SERIE | predicho (mín T) | máx sobrante | desde pequeños | desde grandes | diferencia ln | cambio ln 3.º→4.º cuarto (peq.; gr.) | desv. ln | ocupación | testigo: desv. entre semillas | polos − interior (ln) | recién nacidos − vivos (ln)');
  for (const x of SERIES) {
    const g = (ar) => sims.filter((y) => y.serie === x.nombre && y.arranque === ar && !y.extinta);
    const todas = [...g('p'), ...g('g')];
    if (!todas.length) continue;
    const de = (v, f) => intervalo(v.map(f).filter(Number.isFinite));
    s.push([x.nombre, n(r.optimo[x.nombre].s), n(r.optimo[x.nombre].sobrante), ex(de(g('p'), (y) => y.ln)), ex(de(g('g'), (y) => y.ln)), ab(diferencia(g('p').map((y) => y.ln), g('g').map((y) => y.ln))),
      `${ab(de(g('p'), (y) => y.ln4 - y.ln3))}; ${ab(de(g('g'), (y) => y.ln4 - y.ln3))}`, n(de(todas, (y) => y.desv).m), n(de(todas, (y) => y.ocupacion).m),
      todas.length > 1 ? n(Math.sqrt(varianza(todas.map((y) => y.testigo)))) : '—', ab(de(todas, (y) => y.polos.ln - y.interior.ln)), ab(de(todas, (y) => y.recien.ln - y.vivos.ln))].join(' | '));
  }
  s.push('', '(a) ¿Hay un tamaño intermedio estable en la base?');
  s.push(`  1. mismo desde los dos lados: diferencia ${ab(r.a.dif)} → ${r.a.puntos.mismo}`, `  2. intermedio: ${ex(r.a.bp)} y ${ex(r.a.bg)} → ${r.a.puntos.intermedio}`,
    `  3. quieto: ${r.a.quietas.map(ab).join(' y ')} → ${r.a.puntos.quieto}`, `  4. no es deriva: varianza del testigo / del tamaño ${n(r.a.cociente.m, 1)}, límite inferior ${n(r.a.cociente.a, 1)} → ${r.a.puntos.noDeriva}`, `  VEREDICTO: ${r.a.veredicto}`);
  s.push('(b) ¿Desaparece el óptimo si todo crece igual?', `  ${ex(r.b.cp)} y ${ex(r.b.cg)}; cambio ${r.b.quietas.map(ab).join(' y ')}`, `  VEREDICTO: ${r.b.veredicto}`, `  testigo (ln, media): ${['p', 'g'].map((ar) => ab(intervalo(sims.filter((y) => y.serie === 'todo-al-cubo' && y.arranque === ar && !y.extinta).map((y) => y.testigo)))).join(' y ')}`,
    `  El óptimo se debe a que lo que se gana crece menos que lo que se gasta, junto con un coste fijo por cría: ${r.superficieVolumen}`);
  s.push('(c) ¿Acierta la cuenta? (tamaño medido / predicho; acierta si el intervalo de cada arranque cabe en 0,90-1,10)');
  for (const g of r.c.gradacion) s.push(`  ${g.nombre}: predicho ${n(g.s)}, razón ${ex(g.razon)}, peq. ${ex(g.porArranque[0])}, gr. ${ex(g.porArranque[1])}, peq. − gr. ${ab(g.dif)} → ${g.veredicto}`);
  s.push(`  pendiente ${ab(r.c.pendiente)}; aciertan ${r.c.aciertan}, fallan ${r.c.fallan}`, `  PRINCIPAL (base y gasto-0.125, las dos que distinguen entre cuentas): gana quien antes junta la energía de una cría: ${r.c.principal}; máximo sobrante descartado: ${r.c.rivalDescartada} (${r.c.rivales.join(' y ')})`, `  EN CONJUNTO (las siete): ${r.c.veredicto}`);
  s.push('Apoyo');
  for (const g of r.apoyo) s.push(`  ${g.nombre}: predicho ${n(g.s)}, razón ${ex(g.razon)} → ${g.veredicto}`);
  s.push(`  despensa: ${ex(r.despensa.i)}; se desplaza hacia arriba: ${r.despensa.veredicto}`, `  sin-coste-fijo: ${r.sinFijo.i.map(ex).join(' y ')}; baja hasta donde deja el ciclo: ${r.sinFijo.veredicto}`);
  s.push('(d) Depredación (exploratoria): diferencia de ln');
  for (const c of r.d) s.push(`  ${c.a} − ${c.b}: ${ab(c.d)} → ${c.veredicto}`);
  return `${s.join('\n')}\n`;
}

if (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const [crudos, destino] = process.argv.slice(2);
  const sims = readdirSync(crudos).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${crudos}/${f}`, 'utf8')))
    .sort((a, b) => a.serie.localeCompare(b.serie) || a.arranque.localeCompare(b.arranque) || a.semilla - b.semilla);
  mkdirSync(destino, { recursive: true });
  const texto = informe(sims);
  writeFileSync(`${destino}/informe.txt`, texto);
  const cab = ['serie', 'arranque', 'semilla', 'extinta', 'tamano', 'ln', 'ln3', 'ln4', 'testigoLn', 'desvLn', 'ocupacion', 'lnRecien', 'lnMuertosAzar', 'lnMuertosHambre', 'lnComidos', 'muertesAzar', 'muertesHambre', 'comidos', 'lnInterior', 'lnPolos', 'segundos', 'commit'];
  writeFileSync(`${destino}/resumen.csv`, [cab.join(';'), ...sims.map((s) => [s.serie, s.arranque, s.semilla, s.extinta ? 1 : 0,
    ...[s.ln === null ? null : Math.exp(s.ln), s.ln, s.ln3, s.ln4, s.testigo, s.desv, s.ocupacion, s.recien.ln, s.muertos.azar.ln, s.muertos.hambre.ln, s.muertos.comidos.ln, s.muertos.azar.n, s.muertos.hambre.n, s.muertos.comidos.n, s.interior.ln, s.polos.ln, s.segundos].map(numeroCsv), s.commit].join(';'))].join('\n') + '\n');
  // Trayectorias: una de cada cuatro muestras (40 días), media de las semillas.
  const filas = ['serie;arranque;dia;semillas;ln;lnMin;lnMax;testigoLn;poblacion'];
  for (const x of SERIES) for (const ar of ['p', 'g']) {
    const g = sims.filter((s) => s.serie === x.nombre && s.arranque === ar);
    if (!g.length) continue;
    for (let k = 0; k < Math.max(...g.map((s) => s.muestras.length)); k += 4) {
      const v = g.map((s) => s.muestras[k]).filter((q) => q && q.N > 0);
      if (v.length) filas.push([x.nombre, ar, v[0].dia, v.length, ...[media(v.map((q) => q.ln)), Math.min(...v.map((q) => q.ln)), Math.max(...v.map((q) => q.ln)), media(v.map((q) => q.testigo)), media(v.map((q) => q.N))].map(numeroCsv)].join(';'));
    }
  }
  writeFileSync(`${destino}/trayectorias.csv`, filas.join('\n') + '\n');
  console.log(texto);
}
