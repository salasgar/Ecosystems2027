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
import { balanceEn } from '../js/motor/cromosoma.js';

const VENTANA = 9;        // muestras de 10 días
const ANTES = 5;          // años antes del tóxico en que empieza el periodo de estudio
const COLA = 1;           // años del final que no se miran: mutaciones que la selección aún no ha juzgado
const MISMA = 1;          // niveles: hasta ahí, la misma etapa que el antepasado, o la misma forma
const CAIDA = 0.75, VUELTA = 0.9; // crisis: de bajar del 75 % de la población de antes a recuperar el 90 %

const dist = (a, b, caps) => { let m = 0; for (const k of caps) m = Math.max(m, Math.abs(a[k] - b[k])); return m; };
const suma = (a, b, caps) => { let m = 0; for (const k of caps) m += Math.abs(a[k] - b[k]); return m; };

/** El perfil que más organismos tiene a `radio` niveles o menos (los datos: Map forma → cuántos). */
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
    for (const c of ['muertes', 'Mm', 'cambioPob', 'cambio', 'genes', 'anios']) t[c] = g.reduce((s, x) => s + x[c], 0);
    for (const c of ['N', 'Nm']) t[c] = g.reduce((s, x) => s + x[c] * x.anios, 0) / t.anios;
    v.push(t);
  }
  return v;
}

/** `costes`: valores de costeToxico con los que se mira si la forma final cubre gastos y la de antes no. */
export function analizar(d, costes = [1.5, 2.4]) {
  const A = d.parametros.diasPorAnio;
  const T = d.serie.length;
  const F = d.formas;
  const kF = d.caps.indexOf('fotosintesis'), kN = d.caps.indexOf('neutra'), kR = d.caps.indexOf('toxico1'), kC = d.caps.indexOf('reproduccion');
  const util = [kF, kR]; // solo lo que pide el tóxico: lo demás cambia también sin él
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
  // Año en que la mitad de los vivos tiene la resistencia (se extingan después o no).
  const conResistencia = (t) => { let c = 0; const v = d.vivos[t]; for (let i = 0; i < v.length; i += 2) if (F[v[i]][kR] >= 1) c += v[i + 1]; return N[t] ? c / N[t] : 0; };
  { let t = tI; while (t < T && conResistencia(t) < 0.5) t++; x.anioResistencia = t < T ? anio[t] : NaN; }
  // --- Adaptación de la población: fotosíntesis y resistencia medias.
  const en = (a) => anio.findIndex((v) => v >= a - 1e-9);
  for (const [n, a] of [['0', 0], ['5', 5], ['10', 10], ['20', 20]]) { const t = en(inicio + a); x[`foto${n}`] = t < 0 || !N[t] ? NaN : media(t, kF); x[`resis${n}`] = t < 0 || !N[t] ? NaN : media(t, kR); }
  const ventanas = [];
  const mF = d.vivos.map((v, t) => (N[t] ? media(t, kF) : NaN)), mR = d.vivos.map((v, t) => (N[t] ? media(t, kR) : NaN));
  const salto = (s, t) => Math.abs(mF[t] - mF[s]) + Math.abs(mR[t] - mR[s]); // cambio neto de la población entre dos muestras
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
    const v = { desde: anio[t], anios: (d.serie[t + VENTANA][0] - d.serie[t][0]) / A, N: 0, muertes: 0, cambioPob: salto(t, t + VENTANA), cambio: 0, letras: 0, genes: 0, Nm: 0, Mm: 0 };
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
  const m1a = parte('cambioPob', 'N', 'muertes', 4);
  const m1 = parte('cambioPob', 'N', 'muertes'), m1l = parte('cambio', 'N', 'muertes'), m1m = parte('cambio', 'Nm', 'Mm'), m1g = parte('genes', 'N', 'muertes');
  Object.assign(x, {
    cambioTotal: ventanas.reduce((s, v) => s + v.cambioPob, 0), ventanas: ventanas.length, rapidas: m1.k,
    escasez: m1.escasez, pPob: m1.partes.poblacion, pMor: m1.partes.mortalidad, pDur: m1.partes.duracion,
    escasezLinea: m1l.escasez, lPob: m1l.partes.poblacion, lMor: m1l.partes.mortalidad, lDur: m1l.partes.duracion,
    escasezForma: m1m.escasez, fPob: m1m.partes.poblacion, fMor: m1m.partes.mortalidad, fDur: m1m.partes.duracion,
    escasezAnio: m1a.escasez, aPob: m1a.partes.poblacion, aMor: m1a.partes.mortalidad, aDur: m1a.partes.duracion,
    escasezGenes: m1g.escasez, gPob: m1g.partes.poblacion, gMor: m1g.partes.mortalidad, gDur: m1g.partes.duracion,
  });
  // Medida 2. La crisis: cuánto cambia la población mientras falta gente, por año y por generación
  // (nacimientos por organismo), frente al resto de la misma rama y frente al control.
  const nac = (a, b) => { let q = 0; for (let t = a + 1; t <= b; t++) q += N[t]; return (d.serie[b][2] - d.serie[a][2]) / (q / (b - a)); };
  const ritmos = (largo, fuera) => { // cambio neto medio en tramos de ese largo, desde el tóxico, sin tocar [fuera]
    let c = 0, g = 0, k = 0;
    for (let t = tI; t + largo < T && anio[t + largo] <= fin; t++) {
      if (fuera && t + largo > fuera[0] && t < fuera[1]) continue;
      c += salto(t, t + largo); g += nac(t, t + largo); k++;
    }
    return { cambio: c / k, generaciones: g / k };
  };
  x.crisisSinAcabar = c0 >= 0 && c1 < 0 ? 1 : 0;
  if (c0 >= 0 && c1 >= 0) {
    const a = c0 - 1, largo = c1 - a;
    let m = 0; for (let t = c0; t <= c1; t++) m += muertes[t];
    const resto = ritmos(largo, [a, c1]);
    Object.assign(x, { crisisMuestras: largo, crisisCambio: salto(a, c1), crisisGeneraciones: nac(a, c1), crisisMuertes: m, restoCambio: resto.cambio, restoGeneraciones: resto.generaciones });
  }
  x.ritmos = ritmos; // para el control de las crisis de las otras ramas (no va al CSV)
  // Velocidad de la línea desde que aparece el tóxico, y qué estaba hecho ya ese día.
  const despues = ventanas.filter((v) => v.desde >= inicio - 1e-9);
  const S = (k) => despues.reduce((s, v) => s + v[k], 0);
  Object.assign(x, {
    vForma: S('cambio') / S('anios'), vLetras: S('letras') / S('anios'), vGenes: S('genes') / S('anios'),
    testigo: testigo.reduce((s, v, t) => s + (anio[t] >= inicio && anio[t] <= fin ? v : 0), 0) / S('anios'),
    adelanto: linea[tI][kF] - media(tI, kF), lineaFoto0: linea[tI][kF], lineaResis0: linea[tI][kR],
  });
  // Medida 3. ¿Sale una forma nueva? La forma es la pareja (fotosíntesis, resistencia) más común.
  const comun = (de, a) => formaCentral(tramo(de, a), F, util, MISMA).perfil;
  const a = comun(inicio - 1, inicio), z = comun(anio[T - 1] - 1, anio[T - 1] + 1);
  const cubre = (g, coste) => balanceEn({ ...d.parametros, costeToxico: coste }, { fotosintesis: g[kF], toxico1: g[kR] }, d.parametros.capacidadInicialMax, { toxico1: 0.5, toxico2: 0, nutriente1: 0, nutriente2: 0 }) > 0;
  Object.assign(x, { formaAntes: `${a[kF]}/${a[kR]}`, formaFinal: `${z[kF]}/${z[kR]}`, dFoto: z[kF] - a[kF], dResis: z[kR] - a[kR], dTestigo: Math.abs(z[kN] - a[kN]) });
  for (const c of costes) {
    const dura = [5, 4, 3, 2, 1].every((k) => cubre(comun(anio[T - 1] - k, anio[T - 1] - k + 1), c));
    x[`nueva${c}`] = !cubre(a, c) && cubre(z, c) && dura ? 1 : 0;
  }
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
const csv = (filas) => { const c = [...new Set(filas.flatMap((r) => Object.keys(r)))].filter((k) => k !== 'ritmos'); return `${c.join(';')}\n${filas.map((r) => c.map((k) => (typeof r[k] === 'string' ? r[k] : r[k] === undefined ? '' : numeroCsv(r[k]))).join(';')).join('\n')}\n`; };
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
  const conCrisis = v.filter((x) => Number.isFinite(x.crisisMuestras));
  console.log(`Población: antes ${me(col('poblacionAntes'), 4)} · mínimo después, ${me(col('minimo').map((y) => 100 * y))} %`);
  console.log(`Fotosíntesis media: año 0 ${me(col('foto0'))} · +5 ${me(col('foto5'))} · +10 ${me(col('foto10'))} · +20 ${me(col('foto20'))}. Resistencia: ${me(col('resis0'))} · ${me(col('resis5'))} · ${me(col('resis10'))} · ${me(col('resis20'))}`);
  const media = (w) => bueno(w).reduce((s, y) => s + y, 0) / bueno(w).length;
  const factor = (n, e, a, b, c) => {
    const pares = v.filter(control).map((x) => x[a] - control(x)[a]);
    const frente = rama === 'control' ? '' : ` · población frente a su control: mayor en ${pares.filter((y) => y > 0).length} de ${pares.length}, diferencia ${me(pares)}`;
    console.log(`${n}: factor de la población ×${f(Math.exp(media(col(a))))} · mortalidad ×${f(Math.exp(media(col(b))))} · duración ×${f(Math.exp(media(col(c))))} · escasez ×${f(Math.exp(media(col(e).map(Math.log))))} · logaritmo de la población ${me(col(a))}${frente}`);
  };
  factor('1. Población, 90 días', 'escasez', 'pPob', 'pMor', 'pDur');
  factor('   Población, un año', 'escasezAnio', 'aPob', 'aMor', 'aDur');
  factor('   Línea', 'escasezLinea', 'lPob', 'lMor', 'lDur');
  factor('   Línea, letras de genes', 'escasezGenes', 'gPob', 'gMor', 'gDur');
  factor('   Línea, misma etapa', 'escasezForma', 'fPob', 'fMor', 'fDur');
  console.log(`2. Crisis acabadas: ${conCrisis.length}; sin acabar (excluidas): ${v.filter((x) => x.crisisSinAcabar).length}; en semillas extinguidas: ${todas.length - v.length}`);
  const r = [];
  for (const x of conCrisis) {
    const c = control(x)?.ritmos(x.crisisMuestras);
    const dias = x.crisisMuestras * 10;
    const q = {
      anioResto: x.crisisCambio / x.restoCambio, genResto: (x.crisisCambio / x.crisisGeneraciones) / (x.restoCambio / x.restoGeneraciones),
      anioControl: c ? x.crisisCambio / c.cambio : NaN, genControl: c ? (x.crisisCambio / x.crisisGeneraciones) / (c.cambio / c.generaciones) : NaN,
      muertes: x.crisisMuertes / (x.muertesAntes * dias / 356),
    };
    r.push(q);
    console.log(`   semilla ${x.semilla}: año ${f(x.crisisDesde, 4)}, ${dias} días, mínimo ${f(100 * x.minimo)} % · cambio ${f(x.crisisCambio)} niveles, ×${f(q.anioResto)} el resto de la rama y ×${f(q.anioControl)} el control (por generación, ×${f(q.genResto)} y ×${f(q.genControl)}) · muertes ×${f(q.muertes)} las de antes`);
  }
  if (r.length) console.log(`   Doble o más por generación que el resto: ${r.filter((q) => q.genResto >= 2).length} de ${r.length}; que el control: ${r.filter((q) => q.genControl >= 2).length} de ${r.length}. Medias geométricas: ×${f(Math.exp(media(r.map((q) => Math.log(q.genResto)))))} y ×${f(Math.exp(media(r.map((q) => Math.log(q.genControl)))))} · muertes ×${f(Math.exp(media(r.map((q) => Math.log(q.muertes)))))}`);
  console.log(`3. Forma nueva y que dura: con coste 1,5, ${v.filter((x) => x['nueva1.5']).length} de ${v.length}; con coste 2,4, ${v.filter((x) => x['nueva2.4']).length} de ${v.length}. Cambio de fotosíntesis ${me(col('dFoto'))}, de resistencia ${me(col('dResis'))}, del testigo ${me(col('dTestigo'))} · formas: ${v.map((x) => `${x.formaAntes}→${x.formaFinal}`).join(', ')}`);
  console.log(`   Muertos a medio camino: ${me(col('enMedio').map((y) => 100 * y))} %`);
  const res = todas.map((x) => x.anioResistencia);
  console.log(`4. La mitad llega a tener resistencia en ${bueno(res).length} de ${todas.length}, en el año ${me(res, 4)} · se salvan ${v.length} de ${todas.length}`);
  console.log(`   Línea desde el tóxico, por año: fotosíntesis y resistencia ${me(col('vForma'))} niveles · testigo ${me(col('testigo'))} · letras ${me(col('vLetras'))}, de genes ${me(col('vGenes'))}`);
  const ad = v.filter(control).map((x) => x.adelanto - control(x).adelanto);
  console.log(`5. El día del tóxico, el antepasado tenía ${me(col('adelanto'))} niveles de fotosíntesis más que la media${rama === 'control' ? '' : ` (${me(ad)} más que en su control)`} y resistencia ${me(col('lineaResis0'))}`);
}
