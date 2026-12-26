// Analiza lo que guarda herramientas/fosiles.mjs (experimento 21). Las medidas están definidas
// en experimentos/21-fosiles-de-transicion/EXPERIMENTO.md, y fijadas antes de la tanda.
//
//   node herramientas/analizar-fosiles.mjs --entrada carpeta --salida carpeta [--serie nombre]
//
// Escribe corridas.csv (una fila por simulación), ventanas.csv (una por ventana de 90 días) y,
// por la salida estándar, el resumen por serie y rama.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { leerArgumentos, cifras as f, numeroCsv } from './argumentos.mjs';
import { juntar, repartir } from './medidas-fosiles.mjs';

const VENTANA = 9;        // muestras de 10 días
const ANTES = 5;          // años antes del tóxico en que empieza el periodo de estudio
const COLA = 1;           // años del final que no se miran: mutaciones que la selección aún no ha juzgado
const RADIO = 4;          // niveles: hasta ahí, la misma forma (el de «formas de vida» del experimento 8)
const MISMA = 1;          // niveles: hasta ahí, la misma etapa que el antepasado
const CAIDA = 0.75, VUELTA = 0.9; // crisis: de bajar del 75 % de la población de antes a recuperar el 90 %

const dist = (a, b, caps) => { let m = 0; for (const k of caps) m = Math.max(m, Math.abs(a[k] - b[k])); return m; };
const suma = (a, b, caps) => { let m = 0; for (const k of caps) m += Math.abs(a[k] - b[k]); return m; };

/** El perfil que más organismos tiene a RADIO niveles o menos (los datos: Map forma → cuántos). */
function formaCentral(cuentas, formas, caps, radio) {
  const v = [...cuentas].sort((a, b) => b[1] - a[1]);
  let mejor = null, n0 = -1, total = 0;
  for (const [, n] of v) total += n;
  for (const [g] of v.slice(0, 60)) {
    let n = 0;
    for (const [h, m] of v) if (dist(formas[g], formas[h], caps) <= radio) n += m;
    if (n > n0) { n0 = n; mejor = g; }
  }
  // Dentro de ella, el perfil más abundante es quien la representa.
  const centro = v.find(([h]) => dist(formas[mejor], formas[h], caps) <= radio)[0];
  return { perfil: formas[centro], parte: n0 / total };
}

/** Junta las ventanas de `k` en `k` (las que sobren al final se dejan fuera). */
function agrupar(ventanas, k) {
  if (k === 1) return ventanas;
  const v = [];
  for (let i = 0; i + k <= ventanas.length; i += k) {
    const g = ventanas.slice(i, i + k), t = { anios: 0, N: 0, Nm: 0 };
    for (const c of ['muertes', 'Mm', 'cambio', 'genes', 'anios']) t[c] = g.reduce((s, x) => s + x[c], 0);
    for (const c of ['N', 'Nm']) t[c] = g.reduce((s, x) => s + x[c] * x.anios, 0) / t.anios;
    v.push(t);
  }
  return v;
}

export function analizar(d) {
  const A = d.parametros.diasPorAnio;
  const T = d.serie.length;
  const F = d.formas;
  const util = d.caps.map((_, k) => k).filter((k) => d.caps[k] !== 'neutra');
  const kF = d.caps.indexOf('fotosintesis'), kN = d.caps.indexOf('neutra'), kR = d.caps.indexOf('toxico1'), kC = d.caps.indexOf('reproduccion');
  const anio = d.serie.map((s) => s[0] / A);
  const N = d.serie.map((s) => s[1]);
  const inicio = d.inicio / A;
  const tI = d.serie.findIndex((s) => s[0] >= d.inicio);
  const muertes = d.serie.map((s, t) => (t ? s[3] + s[4] + s[5] - d.serie[t - 1][3] - d.serie[t - 1][4] - d.serie[t - 1][5] : 0));
  const viva = N[T - 1] > 0;
  const x = {
    serie: d.nombre, columnas: d.parametros.columnas, filas: d.parametros.filas, semilla: d.semilla, rama: d.rama,
    arranque: d.finArranque / A, viva: viva ? 1 : 0, extincion: viva ? NaN : anio[T - 1],
  };
  const media = (t, k) => { let s = 0, n = 0; const v = d.vivos[t]; for (let i = 0; i < v.length; i += 2) { s += v[i + 1] * F[v[i]][k]; n += v[i + 1]; } return s / n; };
  const tramo = (a, b) => { const m = new Map(); for (let t = 0; t < T; t++) if (anio[t] >= a && anio[t] < b) for (let i = 0; i < d.vivos[t].length; i += 2) m.set(d.vivos[t][i], (m.get(d.vivos[t][i]) ?? 0) + d.vivos[t][i + 1]); return m; };
  // --- Población: caída y recuperación.
  const antes = anio.map((a, t) => t).filter((t) => anio[t] >= inicio - 1 && anio[t] < inicio);
  const N0 = antes.reduce((s, t) => s + N[t], 0) / antes.length;
  let c0 = -1, c1 = -1;
  for (let t = tI; t < T; t++) { if (c0 < 0 && N[t] < CAIDA * N0) c0 = t; if (c0 >= 0 && c1 < 0 && N[t] >= VUELTA * N0) c1 = t; }
  let min = Infinity; for (let t = tI; t < T; t++) min = Math.min(min, N[t]);
  Object.assign(x, { poblacionAntes: N0, muertesAntes: antes.reduce((s, t) => s + muertes[t], 0) / (antes.length * d.muestra / A), minimo: min / N0, crisisDesde: c0 < 0 ? NaN : anio[c0], crisisAnios: c1 < 0 ? NaN : (d.serie[c1][0] - d.serie[c0 - 1][0]) / A });
  // --- Adaptación de la población: fotosíntesis y resistencia medias.
  const en = (a) => anio.findIndex((v) => v >= a - 1e-9);
  for (const [n, a] of [['0', 0], ['5', 5], ['10', 10], ['20', 20]]) { const t = en(inicio + a); x[`foto${n}`] = t < 0 || !N[t] ? NaN : media(t, kF); x[`resis${n}`] = t < 0 || !N[t] ? NaN : media(t, kR); }
  const ventanas = [];
  if (!viva) return { x, ventanas };

  // --- La línea de antepasados: cambio de forma y de letras por muestra.
  const cambio = new Float64Array(T), letras = new Float64Array(T), genes = new Float64Array(T), testigo = new Float64Array(T);
  const nMisma = new Float64Array(T), mMisma = new Float64Array(T);
  const linea = Array.from({ length: T }, () => d.caps.map(() => 0));
  for (let t = 0; t < T; t++) {
    const L = d.linea[t];
    const pesosForma = new Map();
    for (let i = 0; i < L.peso.length; i++) {
      const w = L.peso[i], a = F[L.forma[i]];
      for (let k = 0; k < a.length; k++) linea[t][k] += w * a[k];
      pesosForma.set(L.forma[i], (pesosForma.get(L.forma[i]) ?? 0) + w);
      if (t === 0 || L.padre[i] < 0) continue;
      const b = F[d.linea[t - 1].forma[L.padre[i]]];
      cambio[t] += w * suma(a, b, util);
      testigo[t] += w * Math.abs(a[kN] - b[kN]);
      letras[t] += w * L.letras[i];
      genes[t] += w * L.utiles[i];
    }
    if (anio[t] < inicio - ANTES) continue;
    for (const [g, w] of pesosForma) {
      if (w < 0.002) continue;
      const v = d.vivos[t], m = d.muertos[t];
      for (let i = 0; i < v.length; i += 2) if (dist(F[g], F[v[i]], util) <= MISMA) nMisma[t] += w * v[i + 1];
      for (let i = 0; i < m.length; i += 2) if (dist(F[g], F[m[i]], util) <= MISMA) mMisma[t] += w * m[i + 1];
    }
  }
  // --- Ventanas.
  const t0 = tI - Math.floor((ANTES * A) / d.muestra / VENTANA) * VENTANA;
  const fin = anio[T - 1] - COLA;
  for (let t = t0; t + VENTANA < T && anio[t + VENTANA] <= fin; t += VENTANA) {
    const v = { desde: anio[t], anios: (d.serie[t + VENTANA][0] - d.serie[t][0]) / A, N: 0, muertes: 0, cambio: 0, letras: 0, genes: 0, Nm: 0, Mm: 0 };
    for (let s = t + 1; s <= t + VENTANA; s++) { v.N += N[s] / VENTANA; v.muertes += muertes[s]; v.cambio += cambio[s]; v.letras += letras[s]; v.genes += genes[s]; v.Nm += nMisma[s] / VENTANA; v.Mm += mMisma[s]; }
    v.foto = media(t + VENTANA, kF); v.resis = media(t + VENTANA, kR);
    v.lineaFoto = linea[t + VENTANA][kF]; v.lineaResis = linea[t + VENTANA][kR]; v.lineaCria = kC < 0 ? NaN : linea[t + VENTANA][kC];
    ventanas.push(v);
  }
  // Medida 1. Tramos de cambio rápido (las ventanas más rápidas, hasta sumar la mitad del cambio) y quietos.
  // `junta`: cuántas ventanas seguidas forman un tramo (4 son casi un año).
  const parte = (campo, conN, conM, junta = 1) => {
    const orden = agrupar(ventanas, junta).map((v) => ({ anios: v.anios, N: v[conN], muertes: v[conM], cambio: v[campo] })).sort((a, b) => b.cambio - a.cambio);
    const total = orden.reduce((s, v) => s + v.cambio, 0);
    let s = 0, k = 0;
    while (k < orden.length && s < total / 2) s += orden[k++].cambio;
    const R = juntar(orden.slice(0, k)), Q = juntar(orden.slice(k));
    return { ...repartir(R, Q), R, Q, k };
  };
  const m1a = parte('cambio', 'N', 'muertes', 4);
  const m1 = parte('cambio', 'N', 'muertes'), m1m = parte('cambio', 'Nm', 'Mm'), m1g = parte('genes', 'N', 'muertes');
  Object.assign(x, {
    cambioTotal: ventanas.reduce((s, v) => s + v.cambio, 0), ventanas: ventanas.length, rapidas: m1.k,
    escasez: m1.escasez, pPob: m1.partes.poblacion, pMor: m1.partes.mortalidad, pDur: m1.partes.duracion,
    escasezForma: m1m.escasez, fPob: m1m.partes.poblacion, fMor: m1m.partes.mortalidad, fDur: m1m.partes.duracion,
    escasezAnio: m1a.escasez, aPob: m1a.partes.poblacion, aMor: m1a.partes.mortalidad, aDur: m1a.partes.duracion,
    escasezGenes: m1g.escasez, gPob: m1g.partes.poblacion, gMor: m1g.partes.mortalidad, gDur: m1g.partes.duracion,
  });
  // Medida 2. La crisis: lo que cambia la línea y los que mueren mientras falta población.
  if (c0 >= 0 && c1 >= 0) {
    let c = 0, g = 0, m = 0; for (let t = c0; t <= c1; t++) { c += cambio[t]; g += genes[t]; m += muertes[t]; }
    Object.assign(x, { crisisCambio: c, crisisGenes: g, crisisMuertes: m });
  } else Object.assign(x, { crisisCambio: NaN, crisisGenes: NaN, crisisMuertes: NaN });
  // Velocidad de la línea desde que aparece el tóxico, y qué estaba hecho ya ese día.
  const despues = ventanas.filter((v) => v.desde >= inicio - 1e-9);
  const S = (k) => despues.reduce((s, v) => s + v[k], 0);
  Object.assign(x, {
    vForma: S('cambio') / S('anios'), vLetras: S('letras') / S('anios'), vGenes: S('genes') / S('anios'),
    testigo: testigo.reduce((s, v, t) => s + (anio[t] >= inicio && anio[t] <= fin ? v : 0), 0) / S('anios'),
    adelanto: linea[tI][kF] - media(tI, kF), lineaFoto0: linea[tI][kF], lineaResis0: linea[tI][kR],
  });
  // Medida 3. ¿Sale una forma nueva? La de antes, la del final, y los fósiles de en medio.
  const Ag = tramo(inicio - 1, inicio), Zg = tramo(anio[T - 1] - 1, anio[T - 1] + 1);
  const a = formaCentral(Ag, F, util, RADIO).perfil, z = formaCentral(Zg, F, util, RADIO).perfil;
  const cerca = (m, c) => { let s = 0, n = 0; for (const [g, v] of m) { n += v; if (dist(F[g], c, util) <= RADIO) s += v; } return s / n; };
  const dura = [5, 4, 3, 2, 1].every((k) => cerca(tramo(anio[T - 1] - k, anio[T - 1] - k + 1), z) >= 0.5);
  Object.assign(x, { formaAntes: a.join('-'), formaFinal: z.join('-'), distancia: dist(a, z, util), dFoto: z[kF] - a[kF], dResis: z[kR] - a[kR], dura: dura ? 1 : 0 });
  const eje = util.reduce((s, k) => s + (z[k] - a[k]) ** 2, 0);
  const cuenta = [0, 0, 0, 0]; let tPaso = 0;
  if (eje > 0) {
    const cuarto = (g) => { const s = util.reduce((r, k) => r + (g[k] - a[k]) * (z[k] - a[k]), 0) / eje; return s < 0.25 ? 0 : s < 0.5 ? 1 : s < 0.75 ? 2 : 3; };
    const qs = F.map(cuarto);
    for (let t = tI - Math.round((ANTES * A) / d.muestra); t < T; t++) {
      for (let i = 0; i < d.muertos[t].length; i += 2) cuenta[qs[d.muertos[t][i]]] += d.muertos[t][i + 1];
      const q = cuarto(linea[t]); if (q === 1 || q === 2) tPaso += d.muestra / A;
    }
  }
  const total = cuenta.reduce((s, v) => s + v, 0);
  Object.assign(x, { muertosEstudio: total, enMedio: (cuenta[1] + cuenta[2]) / total, aniosEnMedio: tPaso });
  return { x, ventanas };
}

const { opciones: o } = leerArgumentos(process.argv.slice(2), { entrada: null, salida: null, serie: null });
const archivos = readdirSync(o.entrada).filter((n) => n.endsWith('.json.gz') && (!o.serie || o.serie.split(',').some((s) => n.startsWith(`${s}-`)))).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
const corridas = [], filasV = [];
for (const n of archivos) {
  const { x, ventanas } = analizar(JSON.parse(gunzipSync(readFileSync(join(o.entrada, n)))));
  corridas.push(x);
  for (const v of ventanas) filasV.push({ serie: x.serie, semilla: x.semilla, rama: x.rama, ...v });
}
const csv = (filas) => { const c = Object.keys(filas.reduce((m, r) => (Object.keys(r).length > Object.keys(m).length ? r : m), {})); return `${c.join(';')}\n${filas.map((r) => c.map((k) => (typeof r[k] === 'string' ? r[k] : r[k] === undefined ? '' : numeroCsv(r[k]))).join(';')).join('\n')}\n`; };
mkdirSync(o.salida, { recursive: true });
writeFileSync(join(o.salida, 'corridas.csv'), csv(corridas));
writeFileSync(join(o.salida, 'ventanas.csv'), csv(filasV));

// --- Resumen: media ± error típico de las semillas que viven al final.
const bueno = (v) => v.filter(Number.isFinite);
const me = (v0, c = 3) => { const v = bueno(v0); if (!v.length) return '—'; const m = v.reduce((a, b) => a + b, 0) / v.length; const e = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1) / v.length); return `${f(m, c)} ± ${f(e, 2)}`; };
const grupos = [...new Set(corridas.map((x) => `${x.serie}|${x.rama}`))];
for (const g of grupos) {
  const [serie, rama] = g.split('|');
  const todas = corridas.filter((x) => x.serie === serie && x.rama === rama);
  const v = todas.filter((x) => x.viva);
  const col = (k) => v.map((x) => x[k]);
  const control = (x) => corridas.find((y) => y.serie === serie && y.semilla === x.semilla && y.rama === 'control');
  console.log(`\n=== ${serie} · ${rama} · ${todas[0].columnas} × ${todas[0].filas} · viven ${v.length} de ${todas.length}${todas.length > v.length ? ` (se extinguen en los años ${todas.filter((x) => !x.viva).map((x) => f(x.extincion, 3)).join(', ')})` : ''}`);
  if (!v.length) continue;
  const cr = v.filter((x) => Number.isFinite(x.crisisAnios));
  console.log(`Población: antes ${me(col('poblacionAntes'), 4)} · mínimo después, ${me(col('minimo').map((y) => 100 * y))} % · con crisis ${v.filter((x) => Number.isFinite(x.crisisDesde)).length}, que duran ${me(col('crisisAnios'))} años`);
  console.log(`Fotosíntesis media: año 0 ${me(col('foto0'))} · +5 ${me(col('foto5'))} · +10 ${me(col('foto10'))} · +20 ${me(col('foto20'))}. Resistencia: ${me(col('resis0'))} · ${me(col('resis5'))} · ${me(col('resis10'))} · ${me(col('resis20'))}`);
  const linea1 = (n, e, a, b, c) => {
    const tot = v.map((x) => x[a] + x[b] + x[c]);
    const m = (w) => bueno(w).reduce((s, y) => s + y, 0) / bueno(w).length;
    console.log(`${n}: escasez ×${f(Math.exp(m(col(e).map(Math.log))))} (media geométrica) · logaritmos: población ${me(col(a))}, mortalidad ${me(col(b))}, duración ${me(col(c))} · parte de la población ${f((100 * m(col(a))) / m(tot))} %${rama === 'control' ? '' : ` · población mayor que en su control: ${v.filter((x) => control(x) && x[a] > control(x)[a]).length} de ${v.filter(control).length}`}`);
  };
  linea1('1. Especie entera', 'escasez', 'pPob', 'pMor', 'pDur');
  linea1('   Por años', 'escasezAnio', 'aPob', 'aMor', 'aDur');
  linea1('   Letras de genes', 'escasezGenes', 'gPob', 'gMor', 'gDur');
  linea1('   Misma etapa', 'escasezForma', 'fPob', 'fMor', 'fDur');
  if (cr.length) {
    const s = (k) => cr.reduce((a, x) => a + x[k], 0);
    const base = cr.filter(control);
    const vc = base.reduce((a, x) => a + control(x).vForma * x.crisisAnios, 0), gc = base.reduce((a, x) => a + control(x).vGenes * x.crisisAnios, 0);
    console.log(`2. En las crisis (${f(s('crisisAnios'))} años en total): cambio de forma ${f(s('crisisCambio'))} niveles (al ritmo de su control serían ${f(vc)}); letras de genes ${f(s('crisisGenes'))} (${f(gc)}); muertes ${s('crisisMuertes')} (en el mismo tiempo antes del tóxico, ${f(cr.reduce((a, x) => a + x.muertesAntes * x.crisisAnios, 0))})`);
  }
  console.log(`3. Forma nueva (más de ${RADIO} niveles): ${v.filter((x) => x.distancia > RADIO).length} de ${v.length}, y dura: ${v.filter((x) => x.distancia > RADIO && x.dura).length}. Cambio de fotosíntesis ${me(col('dFoto'))}, de resistencia ${me(col('dResis'))} · muertos en medio del camino: ${me(col('enMedio').map((y) => 100 * y))} % · años de la línea en medio: ${me(col('aniosEnMedio'))}`);
  console.log(`   Con resistencia (nivel 1 o más) al final: ${v.filter((x) => x.dResis >= 1).length} de ${v.length}`);
  console.log(`4. Velocidad de la línea desde el tóxico, por año: forma ${me(col('vForma'))} niveles · testigo ${me(col('testigo'))} · letras ${me(col('vLetras'))}, de genes ${me(col('vGenes'))}`);
  console.log(`5. El día del tóxico, el antepasado tenía ${me(col('adelanto'))} niveles de fotosíntesis más que la media (${me(col('lineaFoto0'))}) y resistencia ${me(col('lineaResis0'))}`);
}
