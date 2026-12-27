// Análisis del experimento 26 (trueque) a partir de los JSON de herramientas/trueque.mjs.
//
//   node herramientas/trueque-analisis.mjs CARPETA_CRUDOS [CARPETA_RESULTADOS]
//
// Escribe el informe por la salida estándar y, si se da la segunda carpeta, informe.txt,
// semillas.csv (una fila por semilla), anios.csv (media de cada serie, año a año) y
// distancia.csv (lo mismo según la distancia a la frontera, en los años finales).
// Las definiciones y los criterios están en la ficha, escritos antes de la tanda.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { cifras, numeroCsv } from './argumentos.mjs';

const VENTANA = 5;        // años finales sobre los que se promedia
const DESDE_SEGUIR = 4;   // los seguimientos (pregunta 6) se suman desde este año
const MINIMO = 0.15;      // lo que tiene que subir la disposición para decir que sube
const NADA = 0.05;        // si no llega ni a esto, no sube
const MARGEN = 0.10;      // margen de los controles y de «se llega a lo mismo»
const COSTE = 0.05;       // lo que tiene que bajar para decir que ofrecer cuesta
const VENTAJA_CRIAS = 0.10; // un 10 % más de crías junto a la frontera que dentro
const MAS_POBLACION = 0.10; // un 10 % más de organismos
const NADA_TANTO = 0.03;  // por debajo de un 3 %, ni más crías ni más organismos
const VENTAJA_TRATO = 0.05; // descendientes de más en 10 días, para decir que comerciar da ventaja
const DENSIDAD = 1.25;    // dos series tienen la misma densidad si una no pasa de 1,25 veces la otra
const PARTE_SEMILLAS = 2 / 3;
const JUNTO = 2;          // «junto a la frontera»: distancias 1 y 2

const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074, 2.069, 2.064, 2.060];
const t95 = (gl) => T95[Math.max(1, Math.min(T95.length, Math.floor(gl))) - 1]; // redondeando hacia el lado prudente

/** Media e intervalo del 95 % entre semillas. */
function intervalo(v) {
  if (v.length < 2) return { m: v.length ? v[0] : NaN, a: -Infinity, b: Infinity };
  const m = media(v);
  const e = t95(v.length - 1) * Math.sqrt(varianza(v) / v.length);
  return { m, a: m - e, b: m + e };
}
/** Diferencia de medias (Welch) con su intervalo del 95 %. */
function diferencia(u, v) {
  if (u.length < 2 || v.length < 2) return { m: NaN, a: -Infinity, b: Infinity };
  const p = varianza(u) / u.length;
  const q = varianza(v) / v.length;
  const gl = p + q > 0 ? (p + q) ** 2 / (p ** 2 / (u.length - 1) + q ** 2 / (v.length - 1)) : u.length + v.length - 2;
  const m = media(u) - media(v);
  const e = t95(gl) * Math.sqrt(p + q);
  return { m, a: m - e, b: m + e };
}
const ver = (i) => `${cifras(i.m)} [${cifras(i.a)}; ${cifras(i.b)}]`;
const suma = (v) => v.reduce((a, b) => a + (b ?? 0), 0);

/** Media de `campo` entre las distancias desde..hasta, pesando por organismos, en los años V. */
function porDistancia(V, campo, desde, hasta) {
  let s = 0;
  let n = 0;
  for (const r of V) for (let z = desde - 1; z < Math.min(hasta, r.n.length); z++) if (r.n[z] > 0 && r[campo][z] !== null) { s += r[campo][z] * r.n[z]; n += r.n[z]; }
  return s / n;
}

/** Resumen de una semilla. */
function resumir(j) {
  const R = j.registros;
  const P = j.columnasEn.length;
  const V = R.filter((r) => r.anio > j.anios - VENTANA);
  const W = R.filter((r) => r.anio >= DESDE_SEGUIR);
  const u = R.at(-1);
  const r = { serie: j.serie, semilla: j.semilla, vale: u.anio === j.anios && u.N > 0 };
  if (!r.vale) return r;
  // «Dentro»: la mitad más alejada de la frontera. Con zonas de menos de 4 columnas de fondo no hay «dentro».
  const dentro = P >= 4 ? Math.floor(P / 2) + 1 : 0;
  const zonas = { F: [1, Math.min(JUNTO, P)], ...(dentro ? { D: [dentro, P] } : {}), T: [1, P] };
  for (const [q, [a, b]] of Object.entries(zonas)) {
    r[`disposicion${q}`] = porDistancia(V, 'disposicion', a, b);
    r[`testigo${q}`] = porDistancia(V, 'testigo', a, b);
    r[`exceso${q}`] = r[`disposicion${q}`] - r[`testigo${q}`];
    r[`vel${q}`] = porDistancia(V, 'vel', a, b);
    r[`excesoVel${q}`] = r[`vel${q}`] - porDistancia(V, 'testigoVel', a, b);
    r[`listos${q}`] = porDistancia(V, 'listos', a, b);
    r[`intermediarios${q}`] = porDistancia(V, 'intermediarios', a, b);
    r[`comerciantes${q}`] = porDistancia(V, 'comerciantes', a, b);
    r[`forasteros${q}`] = porDistancia(V, 'forasteros', a, b);
    const n = suma(V.map((x) => suma(x.n.slice(a - 1, b))));
    r[`crias${q}`] = suma(V.map((x) => suma(x.criasEn.slice(a - 1, b)))) / n; // crías por organismo y año
    r[`tratos${q}`] = suma(V.map((x) => suma(x.tratosEn.slice(a - 1, b)))) / n;
    r[`ocupacion${q}`] = n / V.length / (suma(j.columnasEn.slice(a - 1, b)) * j.parametros.filas);
    // Pendiente de los descendientes sobre la disposición, y sobre el testigo.
    const de = (campo) => { let s = 0; let t = 0; for (const x of W) for (let z = a - 1; z < b; z++) { s += x[campo][z][0]; t += x[campo][z][1]; } return s / t; };
    r[`pendiente${q}`] = de('pendiente');
    r[`pendienteTestigo${q}`] = de('pendienteTestigo');
    const c = [0, 0, 0, 0, 0];
    for (const x of W) for (let z = a - 1; z < b; z++) x.comercio[z].forEach((y, k) => { c[k] += y; });
    r[`criasComercian${q}`] = c[1] / c[0];
    r[`criasNoComercian${q}`] = c[2] / c[0];
    r[`ventajaComercio${q}`] = (c[1] + c[3] - c[2] - c[4]) / c[0]; // descendientes: crías y él mismo
  }
  if (dentro) {
    r.desnivel = r.excesoF - r.excesoD;
    r.criasFsobreD = r.criasF / r.criasD;
  }
  const total = (c) => suma(V.map((x) => x[c]));
  const N = suma(V.map((x) => suma(x.n)));
  r.tratos = total('tratos') / N;
  r.reventa = total('tratosReventa') / total('tratos');
  r.ofertasConTrato = total('tratos') / total('ofertas');
  r.pasaPorTrueque = (total('truequeAhaciaB') + total('truequeBhaciaA')) / 2 / V.length; // unidades al año, media de los dos
  r.pasaAPie = (total('acarreoAhaciaB') + total('acarreoBhaciaA')) / 2 / V.length;
  r.cruces = total('cruces') / V.length;
  r.poblacion = N / V.length;
  // Cota de lo que aporta el trueque: cada trato da a cada uno `lote` del mineral que menos tiene, y una cría pide `mineralPorCria` de ese.
  r.parteTrueque = j.parametros.truequeMueve === 'si' && j.parametros.tipoCambio === 'fijo'
    ? (2 * j.parametros.loteTrueque * total('tratos')) / (j.parametros.mineralPorCria * total('nacimientos')) : NaN;
  r.precio = Math.exp(porDistancia(V, 'precio', 1, P));
  r.testigoPrecio = Math.exp(porDistancia(V, 'testigoPrecio', 1, P));
  r.generaciones = suma(R.map((x) => x.nacimientos / suma(x.n)));
  // De los que vivían junto a la frontera hace 2 años descienden tantas veces más vivos de los que les tocarían.
  const O = V.filter((x) => x.origenDespues);
  const antes = O.map((x) => R.find((y) => y.anio === x.anio - 1)?.origenAntes ?? x.origenAntes);
  const parte = (v) => suma(v.slice(0, JUNTO)) / suma(v);
  r.fuente = O.length ? media(O.map((x, k) => parte(x.origenDespues) / parte(antes[k]))) : NaN;
  return r;
}

const [crudos, resultados] = process.argv.slice(2);
const series = new Map();
const anuales = [];
const distancias = [];
const previstas = new Map();
try { // cuántas semillas tenía que haber, según lanza.sh (lo deja escrito en la carpeta)
  for (const l of readFileSync(join(crudos, 'previstas.txt'), 'utf8').split('\n')) { const [s, n] = l.split(' '); if (s) { previstas.set(s, Number(n)); series.set(s, []); } }
} catch { /* sin esa lista, se cuentan las que hay */ }
for (const a of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(crudos, a), 'utf8'));
  if (!series.has(j.serie)) series.set(j.serie, []);
  series.get(j.serie).push(resumir(j));
  const P = j.columnasEn.length;
  for (const x of j.registros) {
    const f = { serie: j.serie, semilla: j.semilla, anio: x.anio, N: x.N, tratos: x.tratos / suma(x.n), nacimientos: x.nacimientos / suma(x.n) };
    for (const c of ['disposicion', 'testigo', 'vel', 'testigoVel']) {
      f[`${c}F`] = porDistancia([x], c, 1, JUNTO);
      f[`${c}D`] = P >= 4 ? porDistancia([x], c, Math.floor(P / 2) + 1, P) : NaN;
    }
    anuales.push(f);
  }
  const V = j.registros.filter((r) => r.anio > j.anios - VENTANA);
  for (let z = 0; z < P && V.length; z++) {
    const f = { serie: j.serie, semilla: j.semilla, distancia: z + 1 };
    for (const c of ['disposicion', 'testigo', 'vel', 'testigoVel', 'listos', 'comerciantes', 'intermediarios', 'forasteros']) f[c] = porDistancia(V, c, z + 1, z + 1);
    const n = suma(V.map((x) => x.n[z]));
    f.organismos = n / V.length / j.columnasEn[z] / j.parametros.filas;
    f.crias = suma(V.map((x) => x.criasEn[z])) / n;
    f.tratos = suma(V.map((x) => x.tratosEn[z])) / n;
    distancias.push(f);
  }
}
const deSerie = (s, campo) => (series.get(s) ?? []).filter((r) => r.vale && Number.isFinite(r[campo])).map((r) => r[campo]);
const bastan = (s, campo) => deSerie(s, campo).length >= Math.max(5, Math.ceil(PARTE_SEMILLAS * (previstas.get(s) ?? (series.get(s) ?? []).length)));

const lineas = [];
const di = (t = '') => lineas.push(t);
const FALTAN = 'SIN CONTESTAR (faltan datos)';
const POCO = 'SÍ, PERO SIN LLEGAR A LO PEDIDO';
const hay = (v) => v === 'SÍ' || v === POCO; // hay efecto, llegue o no al mínimo
/**
 * Veredicto de varias condiciones [intervalo, mínimo, nada]:
 *   SÍ: todas llegan a su mínimo y tienen el intervalo por encima de 0;
 *   SÍ, PERO SIN LLEGAR A LO PEDIDO: todas tienen el intervalo por encima de 0, pero alguna no llega al mínimo;
 *   NO: alguna tiene el intervalo entero por debajo de «nada»;
 *   NO CONCLUYENTE: lo demás.
 */
function veredicto(...condiciones) {
  if (condiciones.every(([i]) => i.a > 0)) return condiciones.every(([i, minimo]) => i.m >= minimo) ? 'SÍ' : POCO;
  return condiciones.some(([i, , nada]) => i.b < nada) ? 'NO' : 'NO CONCLUYENTE';
}
/** Dos medias son iguales si el intervalo de su diferencia cabe en ±margen. */
const iguales = (d, margen) => (d.a > -margen && d.b < margen ? 'SÍ' : d.a > margen || d.b < -margen ? 'NO' : 'NO CONCLUYENTE');

/** Las tres condiciones de «sube», de la serie `s` frente al control `c`. */
function sube(s, c, q = 'F') {
  if (!bastan(s, `exceso${q}`) || !bastan(c, `exceso${q}`)) return { veredicto: FALTAN, texto: '' };
  const e = intervalo(deSerie(s, `exceso${q}`));
  const d = diferencia(deSerie(s, `disposicion${q}`), deSerie(c, `disposicion${q}`));
  const g = intervalo(deSerie(s, `disposicion${q}`));
  const sobre = { m: g.m - 0.5, a: g.a - 0.5, b: g.b - 0.5 };
  return { veredicto: veredicto([e, MINIMO, NADA], [d, MINIMO, NADA], [sobre, 0, NADA]), texto: `exceso ${ver(e)} · frente a ${c} ${ver(d)} · disposición ${ver(g)}` };
}

/**
 * Contraste en el que el exceso pasa de negativo a positivo, uniendo con rectas las medias de cada contraste.
 * Intervalo: 2000 remuestreos de las semillas de cada serie (sorteo fijo). NaN si no cruza una vez y solo una.
 */
function cruce(puntos) {
  const corte = (medias) => {
    const v = [];
    for (let k = 1; k < medias.length; k++) {
      const [x0, y0] = medias[k - 1];
      const [x1, y1] = medias[k];
      if (y0 < 0 !== y1 < 0) v.push(x0 + ((x1 - x0) * -y0) / (y1 - y0));
    }
    return v.length === 1 && medias[0][1] < 0 ? v[0] : NaN;
  };
  let k = 26;
  const azar = (n) => { k = (k * 16807) % 2147483647; return k % n; };
  const v = [];
  for (let r = 0; r < 2000; r++) v.push(corte(puntos.map(([c, e]) => [c, media(e.map(() => e[azar(e.length)]))])));
  const bien = v.filter(Number.isFinite).sort((a, b) => a - b);
  return { m: corte(puntos.map(([c, e]) => [c, media(e)])), a: bien[Math.floor(0.025 * bien.length)], b: bien[Math.floor(0.975 * bien.length)], validos: bien.length / v.length };
}

di('EXPERIMENTO 26 · TRUEQUE');
di(`Medias de los ${VENTANA} últimos años. F: junto a la frontera (distancias 1 y ${JUNTO}). D: dentro (la mitad más alejada). Intervalos del 95 % entre semillas.`);
di();
di('serie            sem.  disp.F  test.F  exc.F   exc.D   crías F  crías D  tratos/org F  reventa  ambos F     listos F  listos D  vel−test.F  ocup.');
for (const [s, v] of [...series].filter(([, x]) => x.length)) {
  const m = (c, n = 3) => cifras(deSerie(s, c).length ? media(deSerie(s, c)) : NaN, n);
  di([s.padEnd(16), `${v.filter((r) => r.vale).length}/${previstas.get(s) ?? v.length}`.padEnd(5), m('disposicionF').padEnd(7), m('testigoF').padEnd(7), m('excesoF', 2).padEnd(7), m('excesoD', 2).padEnd(7),
    m('criasF').padEnd(8), m('criasD').padEnd(8), m('tratosF').padEnd(13), m('reventa', 2).padEnd(8), m('intermediariosF', 2).padEnd(11), m('listosF', 2).padEnd(9), m('listosD', 2).padEnd(9), m('excesoVelF', 2).padEnd(11), m('ocupacionT', 2)].join(' '));
}
di();

di('0. ¿Vale el testigo como vara de medir? (serie neutro)');
let vara = 'SIN CONTESTAR (faltan datos)';
if (bastan('neutro', 'excesoF')) {
  const e = intervalo(deSerie('neutro', 'excesoF'));
  vara = e.a > -MARGEN && e.b < MARGEN ? 'SÍ' : e.a > MARGEN || e.b < -MARGEN ? 'NO' : 'NO CONCLUYENTE';
  di(`   exceso ${ver(e)} → ${vara}`);
} else di(`   ${vara}`);
const conVara = (v) => (vara === 'NO' ? `${v} por las cuentas, pero SIN CONTESTAR porque el testigo falla (0)` : v);

di('1. ¿Sube la disposición al trueque junto a la frontera? (c0.8 frente a sin-efecto)');
const uno = sube('c0.8', 'sin-efecto');
di(`   ${uno.texto} → ${conVara(uno.veredicto)}`);
const si1 = hay(uno.veredicto) && vara !== 'NO';

di('2. Con los recursos por igual en todo el tablero, ¿deja de subir? (c0)');
if (!si1) di('   no procede: la 1 no ha dado que sí');
else if (!bastan('c0', 'excesoF')) di('   SIN CONTESTAR (faltan datos)');
else {
  const e = intervalo(deSerie('c0', 'excesoF'));
  const d = diferencia(deSerie('c0.8', 'disposicionF'), deSerie('c0', 'disposicionF'));
  di(`   exceso en c0 ${ver(e)} · c0.8 menos c0 ${ver(d)} → ${e.b < NADA && d.a > 0 ? 'SÍ' : e.a > 0 || d.b < NADA ? 'NO' : 'NO CONCLUYENTE'}`);
}

di('3. ¿Desde qué contraste sube? (cada serie frente a sin-efecto)');
const escalera = [];
for (const c of [0.4, 0.6, 0.7, 0.8, 0.9]) {
  const r = sube(`c${c}`, 'sin-efecto');
  if (!(series.get(`c${c}`) ?? []).length) { di(`   ${c}: sin simular`); continue; }
  escalera.push([c, r.veredicto]);
  di(`   ${c}: ${r.texto} → ${r.veredicto}`);
}
for (const [que, vale] of [['algo', hay], [`lo pedido (${cifras(MINIMO)})`, (v) => v === 'SÍ']]) {
  const si = escalera.filter(([, v]) => vale(v)).map(([c]) => c);
  // Para «lo pedido», un contraste en el que sube menos cuenta como que no llega.
  const no = escalera.filter(([, v]) => v === 'NO' || (!vale(v) && v === POCO)).map(([c]) => c);
  const dudosos = escalera.length - si.length - no.length;
  if (vara === 'NO') di(`   Umbral para subir ${que}: sin contestar, porque el testigo falla (0).`);
  else if (!si.length) di(`   Umbral para subir ${que}: ${no.length === 5 ? 'ningún contraste llega.' : 'sin contestar; ninguno llega, y los hay sin datos o no concluyentes.'}`);
  else if (!no.length) di(`   Umbral para subir ${que}: no encontrado por abajo; ya sube con ${Math.min(...si)}.`);
  else if (Math.max(...no) > Math.min(...si)) di(`   Umbral para subir ${que}: los veredictos no van en orden; no se da.`);
  else di(`   Umbral para subir ${que}: entre ${Math.max(...no)} y ${Math.min(...si)}${dudosos ? ` (${dudosos} sin datos o no concluyentes)` : ''}.`);
}
{
  const puntos = [['c0', 0], ['c0.4', 0.4], ['c0.6', 0.6], ['c0.7', 0.7], ['c0.8', 0.8], ['c0.9', 0.9]].filter(([s]) => bastan(s, 'excesoF')).map(([s, c]) => [c, deSerie(s, 'excesoF')]);
  const x = puntos.length >= 3 ? cruce(puntos) : { m: NaN };
  di(`   Contraste en el que ofrecer empieza a compensar (la disposición alcanza a su testigo): ${Number.isFinite(x.m) && x.validos >= 0.95 ? `${ver(x)}, con ${puntos.length} contrastes` : 'no se da (no cruza una sola vez, o faltan datos)'}`);
}

di('4. ¿Ofrecer cuesta? (sin efecto y sin contraste: exceso en todo el tablero)');
for (const s of ['sin-efecto', 'c0']) {
  if (!bastan(s, 'excesoT')) { di(`   ${s}: SIN CONTESTAR (faltan datos)`); continue; }
  const e = intervalo(deSerie(s, 'excesoT'));
  di(`   ${s}: ${ver(e)} → ${e.a > -COSTE ? 'NO' : e.m <= -COSTE && e.b < 0 ? 'SÍ' : 'NO CONCLUYENTE'}`);
}

di('5. ¿Se llega a lo mismo empezando con todos dispuestos?');
for (const [a, b] of [['desde1-c0.8', 'c0.8'], ['desde1-c0.6', 'c0.6']]) {
  if (!bastan(a, 'disposicionF') || !bastan(b, 'disposicionF')) { di(`   ${a}: SIN CONTESTAR (faltan datos)`); continue; }
  const d = diferencia(deSerie(a, 'disposicionF'), deSerie(b, 'disposicionF'));
  di(`   ${a} menos ${b}: ${ver(d)} → ${iguales(d, MARGEN)}`);
}

di('   ¿Se mantiene si ya está extendido? (lo mismo que se pide para que suba, empezando en 1; su testigo también empieza en 1)');
for (const [a, b] of [['desde1-c0.8', 'c0.8'], ['desde1-c0.6', 'c0.6']]) {
  const r = sube(a, 'sin-efecto');
  di(`   ${a}: ${r.texto} → se mantiene: ${conVara(r.veredicto)} · aparece desde 0 (${b}): ${conVara(sube(b, 'sin-efecto').veredicto)}`);
}

di('6. En el mismo mundo, columna, edad y momento, ¿deja más descendientes el más dispuesto? (junto a la frontera)');
for (const s of ['c0.8', 'sin-efecto']) {
  if (!bastan(s, 'pendienteF')) { di(`   ${s}: SIN CONTESTAR (faltan datos)`); continue; }
  const e = intervalo(deSerie(s, 'pendienteF'));
  const d = intervalo((series.get(s) ?? []).filter((r) => r.vale).map((r) => r.pendienteF - r.pendienteTestigoF));
  const v = e.a > 0 && d.a > 0 ? 'SÍ' : e.b < 0 ? 'NO, deja menos' : 'NO CONCLUYENTE';
  di(`   ${s}: descendientes a los 10 días por unidad de disposición ${ver(e)} · menos la del testigo ${ver(d)} → ${v}`);
}
di('   Quien comercia frente a quien no (descendientes a los 10 días). En sin-efecto comerciar no sirve de nada: lo que salga ahí es sesgo.');
for (const s of ['c0.8', 'sin-efecto']) di(`   ${s}: ${ver(intervalo(deSerie(s, 'ventajaComercioF')))}`);
if (bastan('c0.8', 'ventajaComercioF') && bastan('sin-efecto', 'ventajaComercioF')) {
  const d = diferencia(deSerie('c0.8', 'ventajaComercioF'), deSerie('sin-efecto', 'ventajaComercioF'));
  di(`   c0.8 menos sin-efecto: ${ver(d)} → ${d.b < 0 ? 'NO, da desventaja' : veredicto([d, VENTAJA_TRATO, VENTAJA_TRATO / 2])} (indicio: el sesgo que se resta no tiene por qué ser igual en las dos series)`);
}

di('7. ¿Se cría más junto a la frontera que dentro?');
if (bastan('c0.8', 'criasFsobreD') && bastan('sin-efecto', 'criasFsobreD')) {
  const e = intervalo(deSerie('c0.8', 'criasFsobreD').map((x) => x - 1));
  const d = diferencia(deSerie('c0.8', 'criasFsobreD'), deSerie('sin-efecto', 'criasFsobreD'));
  di(`   crías por organismo, F sobre D, menos 1: ${ver(e)} · menos la de sin-efecto ${ver(d)} → ${veredicto([e, VENTAJA_CRIAS, NADA_TANTO], [d, VENTAJA_CRIAS, NADA_TANTO])}`);
} else di('   SIN CONTESTAR (faltan datos)');

di('8. En un mundo con huecos (se muere ocho veces más), ¿sube la disposición en todo el tablero? (frente a huecos-nada; ofrecer casi no cuesta)');
const ocho = sube('huecos', 'huecos-nada', 'T');
di(`   contraste 0,8: ${ocho.texto} → ${conVara(ocho.veredicto)}`);
const ochoB = sube('huecos-c0.4', 'huecos-nada', 'T');
di(`   contraste 0,4: ${ochoB.texto} → ${conVara(ochoB.veredicto)}`);

di('9. Con huecos, ¿se corre más si hay minerales que ir a buscar? (frente a huecos-ralo: sin contraste y con los mismos organismos)');
if (bastan('huecos', 'excesoVelT') && bastan('huecos-ralo', 'excesoVelT')) {
  const razon = media(deSerie('huecos', 'poblacion')) / media(deSerie('huecos-ralo', 'poblacion'));
  const e = intervalo(deSerie('huecos', 'excesoVelT'));
  const d = diferencia(deSerie('huecos', 'velT'), deSerie('huecos-ralo', 'velT'));
  const v = razon > DENSIDAD || razon < 1 / DENSIDAD ? 'SIN CONTESTAR (el control no tiene la misma densidad)' : veredicto([e, MINIMO, NADA], [d, MINIMO, NADA]);
  di(`   velocidad menos testigo ${ver(e)} · huecos menos huecos-ralo ${ver(d)} · organismos, huecos entre huecos-ralo ${cifras(razon)} → ${v}`);
} else di(`   ${FALTAN}`);
di('   ¿Y se corre lo mismo si los tratos no mueven nada? (huecos menos huecos-nada; un sí dice que no se corre por el trueque)');
if (bastan('huecos', 'velT') && bastan('huecos-nada', 'velT')) {
  const d = diferencia(deSerie('huecos', 'velT'), deSerie('huecos-nada', 'velT'));
  di(`   ${ver(d)} → ${iguales(d, MARGEN)}`);
} else di(`   ${FALTAN}`);

di('10. ¿Caben más organismos gracias al trueque? (huecos frente a huecos-nada, en tanto por uno)');
if (!hay(ocho.veredicto)) di('   no procede: la 8 no ha dado que sí');
else {
  const base = media(deSerie('huecos-nada', 'poblacion'));
  const d = diferencia(deSerie('huecos', 'poblacion').map((x) => x / base), deSerie('huecos-nada', 'poblacion').map((x) => x / base));
  di(`   ${ver(d)} → ${veredicto([d, MAS_POBLACION, NADA_TANTO])}`);
}

di();
di('Sin criterio (se dan las cifras):');
for (const [s, v] of [...series].filter(([, x]) => x.length)) {
  if (!v.some((r) => r.vale)) continue;
  const i = (c) => ver(intervalo(deSerie(s, c)));
  di(`   ${s}: pasa al año por trueque ${i('pasaPorTrueque')} y a pie ${i('pasaAPie')} · nacidos en la otra zona, F ${i('forasterosF')} · reventa ${i('reventa')} · parte del mineral escaso de las crías que puede venir del trueque, como mucho ${i('parteTrueque')} · organismos ${i('poblacion')} · descendencia de los de la frontera ×${i('fuente')} · velocidad menos testigo, F ${i('excesoVelF')} y D ${i('excesoVelD')} · generaciones ${i('generaciones')}${s.startsWith('precio') ? ` · precio ${i('precio')} (testigo ${i('testigoPrecio')})` : ''}`);
}
console.log(lineas.join('\n'));

if (resultados) {
  mkdirSync(resultados, { recursive: true });
  writeFileSync(join(resultados, 'informe.txt'), `${lineas.join('\n')}\n`);
  const csv = (nombre, filas) => {
    if (!filas.length) return;
    const claves = [...new Set(filas.flatMap((f) => Object.keys(f)))];
    const celda = (v) => (typeof v === 'number' ? numeroCsv(v) : v === undefined || v === null ? '' : v === true ? 'sí' : v === false ? 'no' : v);
    writeFileSync(join(resultados, nombre), `${[claves.join(';'), ...filas.map((f) => claves.map((k) => celda(f[k])).join(';'))].join('\n')}\n`);
  };
  const agrupar = (filas, por) => { // media entre semillas
    const g = new Map();
    for (const f of filas) { const k = `${f.serie}|${f[por]}`; if (!g.has(k)) g.set(k, []); g.get(k).push(f); }
    return [...g.values()].map((v) => {
      const s = { serie: v[0].serie, [por]: v[0][por], semillas: v.length };
      for (const c of Object.keys(v[0])) if (!(c in s) && c !== 'semilla') { const w = v.map((f) => f[c]).filter(Number.isFinite); s[c] = w.length ? media(w) : NaN; }
      return s;
    });
  };
  csv('semillas.csv', [...series.values()].flat());
  csv('anios.csv', agrupar(anuales, 'anio'));
  csv('distancia.csv', agrupar(distancias, 'distancia'));
}
