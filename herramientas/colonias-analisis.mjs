// Análisis del experimento 25 (colonias) a partir de los JSON de herramientas/colonias.mjs.
//
//   node herramientas/colonias-analisis.mjs CARPETA_CRUDOS [CARPETA_RESULTADOS]
//
// Escribe el informe por la salida estándar y, si se da la segunda carpeta, informe.txt,
// semillas.csv (una fila por semilla) y anios.csv (la media de cada serie, año a año).
// Las definiciones y los criterios están en la ficha, escritos antes de la tanda.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { cifras, numeroCsv } from './argumentos.mjs';

const VENTANA = 10;      // años finales sobre los que se promedia
const MINIMO = 0.15;     // exceso que se pide para decir que el apego sube
const MARGEN = 0.10;     // margen de los controles
const GENERACIONES = 50; // las que hacen falta para que el gen haya podido moverse
const COSTE = 0.05;      // exceso negativo que se pide para decir que estar unido cuesta
const VENTAJA = 0.10;    // descendientes de más a los 30 días para decir que nacer unido da ventaja
const PARTE_SEMILLAS = 2 / 3; // de las semillas de la serie, las que tienen que valer

const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074, 2.069, 2.064, 2.060];
const t95 = (gl) => T95[Math.max(1, Math.min(T95.length, Math.floor(gl))) - 1]; // redondeando hacia el lado prudente

/** Media e intervalo del 95 % entre semillas. */
function intervalo(v) {
  if (v.length < 2) return { m: v.length ? v[0] : NaN, a: -Infinity, b: Infinity, n: v.length };
  const m = media(v);
  const e = t95(v.length - 1) * Math.sqrt(varianza(v) / v.length);
  return { m, a: m - e, b: m + e, n: v.length };
}
/** Diferencia de medias (Welch) con su intervalo del 95 %. */
function diferencia(u, v) {
  if (u.length < 2 || v.length < 2) return { m: NaN, a: -Infinity, b: Infinity, n: 0 };
  const p = varianza(u) / u.length;
  const q = varianza(v) / v.length;
  const gl = p + q > 0 ? (p + q) ** 2 / (p ** 2 / (u.length - 1) + q ** 2 / (v.length - 1)) : u.length + v.length - 2;
  const m = media(u) - media(v);
  const e = t95(gl) * Math.sqrt(p + q);
  return { m, a: m - e, b: m + e, n: Math.min(u.length, v.length) };
}
const ver = (i) => `${cifras(i.m)} [${cifras(i.a)}; ${cifras(i.b)}]`;

/** Resumen de una semilla. */
function resumir(j) {
  const A = j.parametros.diasPorAnio;
  const fin = j.anios;
  const M = j.muestras;
  const u = M.at(-1);
  const vivo = u.N > 0 && u.dia / A > fin - 0.2;
  const V = M.filter((x) => x.dia / A > fin - VENTANA && x.N > 0);
  const de = (f) => { const v = V.map(f).filter(Number.isFinite); return v.length ? media(v) : NaN; };
  const paso = M.length > 1 ? M[1].dia - M[0].dia : 36;
  const r = { serie: j.serie, semilla: j.semilla, vivo, arranque: j.finArranque };
  // Generaciones hasta la mitad de la ventana: nacimientos por organismo.
  r.generaciones = M.filter((x) => x.dia / A <= fin - VENTANA / 2 && x.N > 0).reduce((s, x) => s + x.nacimientos / x.N, 0);
  r.apego = de((x) => x.apego);
  r.testigo = de((x) => x.testigoApego);
  r.exceso = r.apego - r.testigo;
  const antes = M.filter((x) => x.dia / A > fin - 2 * VENTANA && x.dia / A <= fin - VENTANA && x.N > 0);
  r.excesoAntes = antes.length ? media(antes.map((x) => x.apego - x.testigoApego)) : NaN;
  r.enColonia = de((x) => 1 - x.clases[0] / x.N);
  r.enColonia5 = de((x) => (x.clases.slice(2).reduce((a, b) => a + b, 0)) / x.N);
  r.tamano = de((x) => x.tamanoVisto);
  r.mayor = V.length ? Math.max(...V.map((x) => x.mayor)) : NaN;
  r.ocupacion = de((x) => x.N) / (j.parametros.columnas * j.parametros.filas);
  r.comidos = de((x) => ((x.muertesDepredacion / x.N) * A) / paso);
  r.nacimientos = de((x) => ((x.nacimientos / x.N) * A) / paso);
  for (const g of ['ataque', 'fotosintesis', 'defensa', 'vel', 'testigoVel']) r[g] = de((x) => x[g]);
  r.defensaUnidos = de((x) => x.unidos.defensa ?? NaN);
  r.defensaSueltos = de((x) => x.sueltos.defensa ?? NaN);
  // Unidos frente a sueltos al nacer, dentro de cada décima del apego de la madre.
  const H = j.horizontes;
  const suma = Array.from({ length: 10 }, () => [0, 1].map(() => new Array(1 + 3 * H.length).fill(0)));
  // Solo cuentan las cohortes de la ventana; las del primer año, cuando los unidos son raros, van aparte.
  const V0 = j.cohortes.filter((c) => c.dia / A > fin - VENTANA);
  for (const c of V0) c.celdas.forEach((d, q) => d.forEach((v, w) => v.forEach((x, z) => { suma[q][w][z] += x; })));
  let peso = 0;
  const vivos = H.map(() => [0, 0]);
  const desc = H.map(() => [0, 0]);
  r.nacidosUnidos = 0;
  r.nacidosSueltos = 0;
  for (const [s, un] of suma) {
    r.nacidosSueltos += s[0];
    r.nacidosUnidos += un[0];
    if (!s[0] || !un[0]) continue;
    const w = (s[0] * un[0]) / (s[0] + un[0]);
    peso += w;
    [s, un].forEach((v, k) => H.forEach((_, h) => { vivos[h][k] += (w * v[1 + 3 * h]) / v[0]; desc[h][k] += (w * v[2 + 3 * h]) / v[0]; }));
  }
  H.forEach((h, z) => {
    r[`vivosU${h}`] = vivos[z][1] / peso;
    r[`vivosS${h}`] = vivos[z][0] / peso;
    r[`descU${h}`] = desc[z][1] / peso;
    r[`descS${h}`] = desc[z][0] / peso;
  });
  r.ventaja = r.descU30 - r.descS30;
  { // Ventaja a los 30 días en las cohortes del primer año.
    const h = 2 + 3 * H.indexOf(30);
    let p = 0;
    let d = 0;
    for (let q = 0; q < 10; q++) {
      const t = [0, 1].map((w) => j.cohortes.filter((c) => c.dia <= A).reduce((a, c) => [a[0] + c.celdas[q][w][0], a[1] + c.celdas[q][w][h]], [0, 0]));
      if (!t[0][0] || !t[1][0]) continue;
      const w = (t[0][0] * t[1][0]) / (t[0][0] + t[1][0]);
      p += w;
      d += w * (t[1][1] / t[1][0] - t[0][1] / t[0][0]);
    }
    r.ventajaAnio1 = d / p;
  }
  const P = j.persistencia.filter((x) => x.dia / A > fin - VENTANA);
  const total = P.reduce((a, x) => a + x.colonias, 0);
  r.coloniasSeguidas = total;
  H.forEach((h, z) => { r[`siguen${h}`] = P.reduce((a, x) => a + x.siguen[z][0], 0) / total; r[`siguenLinaje${h}`] = P.reduce((a, x) => a + x.siguen[z][2], 0) / total; });
  // Vale para los criterios si llega viva al final y el gen ha tenido generaciones para moverse.
  r.vale = vivo && r.generaciones >= GENERACIONES;
  return r;
}

const [crudos, resultados] = process.argv.slice(2);
const series = new Map();
const anuales = [];
const previstas = new Map();
for (const a of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(crudos, a), 'utf8'));
  if (!series.has(j.serie)) series.set(j.serie, []);
  series.get(j.serie).push(resumir(j));
  const A = j.parametros.diasPorAnio;
  for (let y = 1; y <= j.anios; y++) {
    const v = j.muestras.filter((x) => Math.ceil(x.dia / A) === y && x.N > 0);
    if (v.length) anuales.push({ serie: j.serie, semilla: j.semilla, anio: y, apego: media(v.map((x) => x.apego)), testigo: media(v.map((x) => x.testigoApego)), comidos: media(v.map((x) => (x.muertesDepredacion / x.N) * (A / 36))), enColonia5: media(v.map((x) => x.clases.slice(2).reduce((p, q) => p + q, 0) / x.N)), ataque: media(v.map((x) => x.ataque)), defensa: media(v.map((x) => x.defensa)) });
  }
}
try { // cuántas semillas tenía que haber, según lanza.sh (lo deja escrito en la carpeta)
  for (const l of readFileSync(join(crudos, 'previstas.txt'), 'utf8').split('\n')) { const [s, n] = l.split(' '); if (s) previstas.set(s, Number(n)); }
} catch { /* sin esa lista, se cuentan las que hay */ }
const deSerie = (s, campo) => (series.get(s) ?? []).filter((r) => r.vale && Number.isFinite(r[campo])).map((r) => r[campo]);
const bastan = (s, campo) => deSerie(s, campo).length >= Math.max(5, Math.ceil(PARTE_SEMILLAS * (previstas.get(s) ?? (series.get(s) ?? []).length)));

const lineas = [];
const di = (t = '') => lineas.push(t);
di('# Experimento 25: colonias. ¿Evoluciona el quedarse pegado a la madre?');
di(`# Medias de los ${VENTANA} últimos años de cada semilla; entre corchetes, intervalo del 95 % entre semillas (t de Student).`);
di('# exceso = apego medio − testigo medio, en el mismo mundo. Se piden al menos ' + `${GENERACIONES} generaciones.`);
di();
di('## Series');
for (const [s, v] of series) {
  const ok = v.filter((r) => r.vale);
  const f = (c) => ver(intervalo(ok.map((r) => r[c]).filter(Number.isFinite)));
  di(`### ${s}: ${v.length} semillas${previstas.has(s) ? ` de ${previstas.get(s)}` : ''}, ${ok.length} valen (${v.filter((r) => !r.vivo).length} extinguidas o sin acabar)`);
  if (!ok.length) { di('sin semillas que valgan'); continue; }
  di(`apego ${f('apego')} · testigo ${f('testigo')} · exceso ${f('exceso')} (diez años antes ${f('excesoAntes')}) · generaciones ${f('generaciones')}`);
  di(`en colonias de 2 o más ${f('enColonia')} · de 5 o más ${f('enColonia5')} · tamaño de la colonia en que se vive ${f('tamano')} · la mayor vista ${Math.max(...ok.map((r) => r.mayor))}`);
  di(`comidos por organismo y año ${f('comidos')} · nacimientos ${f('nacimientos')} · ocupación ${f('ocupacion')}`);
  di(`ataque ${f('ataque')} · fotosíntesis ${f('fotosintesis')} · defensa ${f('defensa')} · velocidad ${f('vel')} (testigo ${f('testigoVel')})`);
  di(`nacidos seguidos: ${ok.reduce((a, r) => a + r.nacidosUnidos, 0)} unidos y ${ok.reduce((a, r) => a + r.nacidosSueltos, 0)} sueltos`);
  for (const h of [3, 10, 30, 90]) di(`  a los ${h} días: viven ${f(`vivosU${h}`)} de los unidos y ${f(`vivosS${h}`)} de los sueltos; descendientes ${f(`descU${h}`)} y ${f(`descS${h}`)}`);
  di(`  ventaja de nacer unido (descendientes a los 30 días, unidos − sueltos): ${f('ventaja')}; en el primer año, ${f('ventajaAnio1')}`);
  di(`colonias de 5 o más seguidas: ${ok.reduce((a, r) => a + r.coloniasSeguidas, 0)}; a los 3, 10, 30 y 90 días queda vivo alguno de los que estaban, en una colonia de 5 o más: ${[3, 10, 30, 90].map((h) => f(`siguen${h}`)).join(' · ')} (contando descendientes, también los que nacieron sueltos: ${[3, 10, 30, 90].map((h) => f(`siguenLinaje${h}`)).join(' · ')})`);
}

// --- Criterios de la ficha.
const SIN_DATOS = 'SIN CONTESTAR por falta de datos';
/** ¿Llega el valor al mínimo? Tres respuestas, y ninguna sale de no tener datos. */
function llega(i, minimo) {
  if (i.a > 0 && i.m >= minimo) return 'SÍ';
  if (i.b < minimo) return 'NO';
  return 'NO CONCLUYENTE';
}
const dentro = (i, margen) => (i.a > -margen && i.b < margen ? 'SÍ' : i.a > margen || i.b < -margen ? 'NO' : 'NO CONCLUYENTE');
// Que falle una condición basta para el no; si no falla ninguna pero alguna no se puede contestar, tampoco hay sí.
const y = (...v) => ['NO', SIN_DATOS, 'NO CONCLUYENTE'].find((r) => v.includes(r)) ?? 'SÍ';
// Si el testigo no vale como vara de medir, no hay respuesta, ni en un sentido ni en el otro.
const siVale = (r) => (valido === 'SÍ' ? r : `SIN CONTESTAR: el control neutro no pasa (${valido})`);
const una = (s, campo, f) => (bastan(s, campo) ? f(intervalo(deSerie(s, campo))) : SIN_DATOS);
const dos = (s, t, campo, f) => (bastan(s, campo) && bastan(t, campo) ? f(diferencia(deSerie(s, campo), deSerie(t, campo))) : SIN_DATOS);
const linea = (t, r, i) => { di(`- ${t}: ${r}${i ? ` · ${ver(i)}` : ''}`); return r; };
const I = (s, c = 'exceso') => intervalo(deSerie(s, c));
const Df = (s, t, c = 'exceso') => diferencia(deSerie(s, c), deSerie(t, c));

di();
di('## Criterios (fijados antes de la tanda)');
di('0. ¿Vale el testigo como vara de medir?');
const valido = linea(`exceso de cerca-neutro entre −${MARGEN} y ${MARGEN}`, una('cerca-neutro', 'exceso', (i) => dentro(i, MARGEN)), I('cerca-neutro'));
for (const [d, coste, sin] of [['lejos-defensa', 'lejos-ancla', 'lejos-sin-ataque'], ['cerca-defensa', 'cerca-ancla', 'cerca-sin-ataque']]) {
  const lejos = d.startsWith('lejos');
  di(`${lejos ? '1' : '1b'}. ¿Evoluciona el quedarse pegado? (${d}${lejos ? ', la que decide' : ', sin coste'})`);
  const a = linea(`el exceso llega a ${MINIMO}`, una(d, 'exceso', (i) => llega(i, MINIMO)), I(d));
  const b = linea(`y es ${MINIMO} mayor que en ${coste}`, dos(d, coste, 'exceso', (i) => llega(i, MINIMO)), Df(d, coste));
  // Un gen sin efecto que empieza en 0 tiende a 0,5 y no pasa de ahí: esto no depende de cuántas generaciones lleve el testigo.
  const z = linea('y el apego medio pasa de 0,5, el techo de un gen sin efecto', una(d, 'apego', (i) => (i.a > 0.5 ? 'SÍ' : i.b < 0.5 ? 'NO' : 'NO CONCLUYENTE')), I(d, 'apego'));
  const evoluciona = siVale(y(a, b, z));
  di(`  => ${evoluciona}`);
  di(`${lejos ? '2' : '2b'}. ¿Hace falta que haya quien ataque?`);
  const c = linea(`en ${sin} el exceso no llega a ${MINIMO}`, una(sin, 'exceso', (i) => (i.b < MINIMO ? 'SÍ' : i.a > 0 && i.m >= MINIMO ? 'NO' : 'NO CONCLUYENTE')), I(sin));
  const e = linea(`y ${d} lo supera en ${MINIMO}`, dos(d, sin, 'exceso', (i) => llega(i, MINIMO)), Df(d, sin));
  // Sin evolución no hay nada de lo que decir si hacía falta quien ataque.
  di(`  => ${evoluciona === 'SÍ' ? siVale(y(c, e)) : `NO PROCEDE: la pregunta ${lejos ? '1' : '1b'} no ha dado SÍ`}`);
}
di('3. ¿Cuesta algo nacer unido (nacer al lado y no poder moverse), si no da defensa?');
for (const s of ['cerca-ancla', 'lejos-ancla', 'r8-ancla']) {
  linea(s, una(s, 'exceso', (i) => (i.b < 0 && i.m <= -COSTE ? 'SÍ' : i.a > -COSTE ? 'NO' : 'NO CONCLUYENTE')), I(s));
}
di('4. ¿Le va mejor al que nace unido que al que nace suelto, en el mismo mundo y momento?');
linea(`cerca-neutro, donde no puede haber ventaja: entre −${VENTAJA} y ${VENTAJA}`, una('cerca-neutro', 'ventaja', (i) => dentro(i, VENTAJA)), I('cerca-neutro', 'ventaja'));
for (const s of ['lejos-defensa', 'cerca-defensa', 'lejos-ancla', 'lejos-sin-ataque']) linea(`${s}: la ventaja llega a ${VENTAJA}`, una(s, 'ventaja', (i) => llega(i, VENTAJA)), I(s, 'ventaja'));
di('5. ¿Se llega a lo mismo empezando todos unidos?');
linea(`apego de lejos-desde1 menos el de lejos-defensa, entre −${MARGEN} y ${MARGEN}`, dos('lejos-desde1', 'lejos-defensa', 'apego', (i) => dentro(i, MARGEN)), Df('lejos-desde1', 'lejos-defensa', 'apego'));
di('6. ¿Hasta dónde aguanta? Cada unido defiende solo con probabilidad q; las tres condiciones de la 1, frente a lejos-ancla');
{
  const casos = [['lejos-def0.03', '0,03'], ['lejos-def0.1', '0,1'], ['lejos-def0.3', '0,3'], ['lejos-defensa', '1']].map(([s, q]) => {
    const r = siVale(y(una(s, 'exceso', (i) => llega(i, MINIMO)), dos(s, 'lejos-ancla', 'exceso', (i) => llega(i, MINIMO)),
      una(s, 'apego', (i) => (i.a > 0.5 ? 'SÍ' : i.b < 0.5 ? 'NO' : 'NO CONCLUYENTE'))));
    di(`- q = ${q}: ${r} · apego ${ver(I(s, 'apego'))} · exceso ${ver(I(s))} · más que lejos-ancla en ${ver(Df(s, 'lejos-ancla'))}`);
    return { q, r };
  });
  const no = casos.filter((c) => c.r === 'NO').at(-1);
  const si = casos.find((c) => c.r === 'SÍ');
  di(`  => ${si ? `la menor q con SÍ es ${si.q}` : 'ninguna q da SÍ'}; ${no ? `la mayor con NO es ${no.q}` : 'ninguna da NO, así que no se ha encontrado el umbral'}`);
}
di('7. Exploratorio, sin veredicto: el exceso con otros valores');
for (const s of ['lejos-ataque-bajo', 'lejos-ataque-alto', 'lejos-sin-ancla', 'r8-defensa']) if (series.has(s)) di(`- ${s}: ${ver(I(s))}, con ${deSerie(s, 'exceso').length} semillas`);

const informe = lineas.join('\n') + '\n';
process.stdout.write(informe);
if (resultados) {
  mkdirSync(resultados, { recursive: true });
  writeFileSync(join(resultados, 'informe.txt'), informe);
  const todas = [...series.values()].flat();
  const valor = (v) => (typeof v === 'number' ? numeroCsv(v) : v === true ? 'si' : v === false ? 'no' : v ?? '');
  const campos = Object.keys(todas[0]);
  writeFileSync(join(resultados, 'semillas.csv'), [campos.join(';'), ...todas.map((r) => campos.map((c) => valor(r[c])).join(';'))].join('\n') + '\n');
  const porAnio = Object.keys(anuales[0]);
  writeFileSync(join(resultados, 'anios.csv'), [porAnio.join(';'), ...anuales.map((r) => porAnio.map((c) => valor(r[c])).join(';'))].join('\n') + '\n');
}
