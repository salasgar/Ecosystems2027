// Cuentas del experimento 24 (parásitos con un hospedador modelo): lee los JSON por semilla que deja
// herramientas/parasitos.mjs, calcula las medidas de la ficha y aplica sus criterios.
//
//   node herramientas/parasitos-analisis.mjs [carpeta de crudos] [carpeta de resultados]
//
// Escribe en la carpeta de resultados semillas.csv (una fila por corrida), anios.csv (una por corrida
// y año), y criterios.txt (lo mismo que sale por pantalla). Vale con la tanda a medias: dice qué falta.
//
// Los criterios se comitearon antes de la tanda. No se cambian después: si hace falta otra cuenta, va aparte.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const E = fileURLToPath(new URL('../experimentos/24-parasitos/', import.meta.url));
const CRUDOS = process.argv[2] ?? '/tmp/eco-cola/exp24-crudos';
const R = process.argv[3] ?? join(E, 'resultados');

const PRINCIPAL = 'u0.2';
const DISTINTA = 0.702; // probabilidad de que una letra al azar sea distinta de otra: 1 − Σ frecuencia²
// Cuantil 0,975 de la t de Student según los grados de libertad.
const T975 = [NaN, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201];

const val = (v) => v.filter((x) => Number.isFinite(x));
const suma = (v) => v.reduce((a, b) => a + b, 0);
const media = (v) => { const w = val(v); return w.length ? suma(w) / w.length : NaN; };
const geo = (v) => { const w = val(v).filter((x) => x > 0); return w.length ? Math.exp(suma(w.map(Math.log)) / w.length) : NaN; };
const cifra = (x, n = 3) => (Number.isFinite(x) ? String(Number(x.toPrecision(n))).replace('.', ',') : '');
const oNaN = (x) => (x === null || x === undefined ? NaN : x);

/** Media de v con su intervalo del 95 % (t de Student). */
function intervalo(v) {
  const w = val(v);
  const n = w.length;
  if (n < 3) return { n, media: media(w), abajo: NaN, arriba: NaN };
  const m = media(w);
  const e = Math.sqrt(suma(w.map((x) => (x - m) ** 2)) / (n - 1) / n) * T975[n - 1];
  return { n, media: m, abajo: m - e, arriba: m + e };
}
/** Letras cambiadas por letra contando las que cambiaron dos veces, a partir de la fracción distinta. */
const corregida = (d) => (d < 0.65 ? -DISTINTA * Math.log(1 - d / DISTINTA) : NaN);

/** Las medidas de la ficha para una corrida. */
function medidas(d) {
  const p = d.parametros;
  const A = p.diasPorAnio;
  const anio = (x) => x.dia / A;
  const fin = d.anios;
  const conParasitos = p.parasitosIniciales > 0;
  // Los parásitos tienen que seguir vivos al acabar; sin ellos, las medidas de «con parásitos» no existen.
  const vivos = conParasitos ? d.sinParasitos === null && d.extinta === null : d.extinta === null;
  const M = d.muestras.filter((x) => x.N > 0 && x.hosp);
  const F = d.anuales;
  const mitad = M.filter((x) => anio(x) > fin / 2);
  const tercio = (k) => M.filter((x) => x.infectados > 0 && anio(x) > (fin * k) / 3 && anio(x) <= (fin * (k + 1)) / 3 + 0.01);
  const ritmoDe = (filas, cambio, gen, mu) => {
    const v = filas.filter((x) => Number.isFinite(x[cambio]) && x[gen] > 0 && x[cambio] !== null);
    return v.length ? suma(v.map((x) => corregida(x[cambio]))) / (suma(v.map((x) => x[gen])) * mu * DISTINTA) : NaN;
  };
  const tarde = F.filter((x) => anio(x) > 10 && x.gen !== undefined);
  // Ventaja de los raros. Raro = del tercio de la población con más distancia media a los demás (existe aunque todos sean del
  // mismo tipo). En las series con parásitos, solo los años que empiezan con un 5 % de infectados o más.
  const validos = tarde.filter((x) => x.descendenciaLejos3?.every(Number.isFinite) && (!conParasitos || x.infectadosAntes >= 0.05));
  // La que decide: solo entre los organismos del nivel de fotosíntesis más frecuente, para que ser distinto no se confunda con
  // tener mejor fotosíntesis. Hacen falta 150 organismos de ese nivel y 150 descendientes
  // suyos: cuando otro nivel los sustituye quedan tres o cuatro, y la cuenta es puro azar.
  const validosNivel = validos.filter((x) => x.mismoNivel?.n >= 150 && x.mismoNivel.descendientes >= 150 && x.mismoNivel.descendencia3.every(Number.isFinite));
  // Lo mismo con raro = del tercio cuyo tipo abunda menos; solo si los tercios se distinguen.
  const validosTipo = validos.filter((x) => x.descendencia3.every(Number.isFinite) && x.abundancia3[2] - x.abundancia3[0] >= 0.1);
  const vig = [0, 0, 0], cont = [0, 0, 0];
  for (const x of M) if (x.vigilados3) for (let k = 0; k < 3; k++) { vig[k] += x.vigilados3[k]; cont[k] += x.contagiados3[k]; }
  const incidencia = (k) => (vig[k] >= 20 ? cont[k] / vig[k] : NaN);
  const roboFin = geo(tercio(2).map((x) => x.robo));
  const r = {
    vivos: vivos ? 1 : 0,
    aniosConParasitos: conParasitos && d.siembra ? (((d.sinParasitos ?? d.extinta) ?? fin * A) - d.siembra) / A : NaN,
    extinta: d.extinta === null ? 0 : 1,
    poblacion: media(mitad.map((x) => x.N)),
    infectados: conParasitos ? media(mitad.map((x) => x.infectados / x.N)) : NaN,
    nivel: media(mitad.map((x) => x.nivel)),
    nivelDesviacion: media(mitad.map((x) => oNaN(x.nivelDesviacion))),
    tipos: geo(mitad.map((x) => oNaN(x.hosp.tipos))),
    tiposAnchos: geo(mitad.map((x) => oNaN(x.hosp.tiposAnchos))),
    grupos: media(mitad.map((x) => oNaN(x.hosp.grupos))),
    distancia: media(mitad.map((x) => oNaN(x.hosp.distancia))),
    variedadInutiles: media(mitad.map((x) => oNaN(x.variedadInutiles))),
    variedadUtiles: media(mitad.map((x) => oNaN(x.variedadUtiles))),
    tiposModelos: geo(mitad.map((x) => oNaN(x.par?.tipos))),
    linajes10: media(F.filter((x) => anio(x) > fin / 2 && x.clados?.[3]).map((x) => x.clados[3][0])),
    relevos: media(tarde.filter((x) => x.clados?.[0]).map((x) => (x.clados[0][1] < 5 ? 1 : 0))),
    ritmo: ritmoDe(tarde, 'cambioInutiles', 'gen', p.mutacionLetra),
    ritmoTarde: ritmoDe(tarde.filter((x) => anio(x) > 30), 'cambioInutiles', 'gen', p.mutacionLetra),
    ...Object.fromEntries([10, 20, 30, 40].map((a) => [`ritmo${a + 1}a${a + 10}`, ritmoDe(tarde.filter((x) => anio(x) > a && anio(x) < a + 10.5), 'cambioInutiles', 'gen', p.mutacionLetra)])),
    ritmoUtiles: ritmoDe(tarde, 'cambioUtiles', 'gen', p.mutacionLetra),
    ritmoModelos: conParasitos && p.mutacionModelo > 0 ? ritmoDe(tarde, 'cambioModelo', 'genPar', p.mutacionModelo) : NaN,
    generacionesPorAnio: media(tarde.map((x) => x.gen)),
    aniosValidos: validos.length,
    ventajaRaros: validos.length >= 10 ? media(validos.map((x) => x.descendenciaLejos3[0] - x.descendenciaLejos3[2])) : NaN,
    aniosValidosNivel: validosNivel.length,
    ventajaMismoNivel: validosNivel.length >= 10 ? media(validosNivel.map((x) => x.mismoNivel.descendencia3[0] - x.mismoNivel.descendencia3[2])) : NaN,
    nivelRaros: media(validos.map((x) => oNaN(x.nivel3?.[0]))),
    nivelComunes: media(validos.map((x) => oNaN(x.nivel3?.[2]))),
    aniosValidosTipo: validosTipo.length,
    ventajaRarosTipo: validosTipo.length >= 10 ? media(validosTipo.map((x) => x.descendencia3[0] - x.descendencia3[2])) : NaN,
    encajeRaros: media(M.map((x) => oNaN(x.encaje3?.[0]))),
    encajeComunes: media(M.map((x) => oNaN(x.encaje3?.[2]))),
    prevalenciaRaros: media(mitad.map((x) => oNaN(x.prevalencia3?.[0]))),
    prevalenciaComunes: media(mitad.map((x) => oNaN(x.prevalencia3?.[2]))),
    contagioRaros: incidencia(0),
    contagioComunes: incidencia(2),
    robo: roboFin,
    testigo: geo(tercio(2).map((x) => x.testigo)),
    deriva: roboFin / geo(tercio(1).map((x) => x.robo)), // último tercio entre el del medio: 1 = parado
  };
  // Los tipos de todas las corridas que llegan al final con hospedadores, tengan parásitos o no (no deciden, se dan al lado).
  r.tiposTodas = d.extinta === null && d.cortada === null ? r.tipos : NaN;
  // Si los parásitos se han extinguido, lo demás queda en blanco: solo valen las medidas de si se mantienen.
  if (!vivos) for (const k of Object.keys(r)) if (!['vivos', 'aniosConParasitos', 'extinta', 'tiposTodas'].includes(k)) r[k] = NaN;
  return r;
}

const series = new Map(); // nombre → Map(semilla → { medidas, crudo resumido })
const filasAnio = [];
for (const archivo of readdirSync(CRUDOS).filter((a) => a.endsWith('.json')).sort()) {
  const [, serie, semilla] = archivo.match(/^(.*)-(\d+)\.json$/);
  const d = JSON.parse(readFileSync(join(CRUDOS, archivo), 'utf8'));
  if (!series.has(serie)) series.set(serie, new Map());
  series.get(serie).set(Number(semilla), medidas(d));
  const A = d.parametros.diasPorAnio;
  const anual = new Map();
  for (const x of d.muestras) anual.set(Math.ceil(x.dia / A), x); // la última de cada año
  const fotos = new Map(d.anuales.map((x) => [Math.round(x.dia / A), x]));
  for (const [a, x] of anual) {
    const f = fotos.get(a) ?? {};
    filasAnio.push([serie, semilla, a, x.N, x.infectados, x.robo, x.testigo, x.nivel, x.hosp?.tipos, x.hosp?.distancia, x.variedadInutiles, x.par?.tipos, x.alcance, f.gen, f.cambioInutiles, f.clados?.[0]?.[1], f.descendenciaLejos3?.[0], f.descendenciaLejos3?.[2], f.mismoNivel?.nivel, f.mismoNivel?.n, f.mismoNivel?.descendencia3[0], f.mismoNivel?.descendencia3[2], f.nivel3?.[0], f.nivel3?.[2], x.prevalencia3?.[0], x.prevalencia3?.[2]]);
  }
}
const de = (serie, k) => new Map([...(series.get(serie) ?? [])].map(([s, r]) => [s, r[k]]));
const lista = (serie, k) => [...de(serie, k).values()];
const vivas = (serie) => { const v = lista(serie, 'vivos'); return [suma(v), v.length]; };

const salida = [];
const di = (t = '') => { salida.push(t); console.log(t); };
const parte = ([a, b]) => `${a} de ${b}`;
const intervaloTexto = (q, exp) => { const g = exp ? Math.exp : (x) => x; return `${cifra(g(q.media))} (95 %: ${cifra(g(q.abajo))} a ${cifra(g(q.arriba))}; ${q.n} semillas)`; };
/**
 * Compara por semillas dos series: diferencia, o cociente si `cociente`. Pasa si llega a `minimo` y el intervalo deja fuera la
 * igualdad. Con menos de `parejas` semillas en las que exista la medida en las dos, no se contesta.
 */
function comparar(k, serie, control, minimo, cociente, parejas = 6) {
  const a = de(serie, k), b = de(control, k);
  const v = [];
  for (const [s, x] of a) if (b.has(s)) v.push(cociente ? Math.log(x / b.get(s)) : x - b.get(s));
  const q = intervalo(v);
  const pasa = q.n >= parejas && q.media >= (cociente ? Math.log(minimo) : minimo) && q.abajo > 0;
  const que = q.n < parejas ? `SIN SEMILLAS SUFICIENTES (${q.n} de ${parejas})` : pasa ? 'pasa' : 'NO pasa';
  di(`   ${k}, ${serie} frente a ${control}: ${cociente ? 'cociente' : 'diferencia'} ${intervaloTexto(q, cociente)} → ${que} (pide ${cifra(minimo)} o más)`);
  return q.n < parejas ? null : pasa;
}
const veredicto = (v) => (v.includes(false) ? 'NO DEMOSTRADO' : v.includes(null) ? 'SIN CONTESTAR' : 'SÍ');

di('Experimento 24, medidas y criterios de la ficha');
di(`Corridas: ${[...series.values()].reduce((a, q) => a + q.size, 0)} en ${series.size} series`);
di();
di('serie | con parásitos al final | años que duran | población | infectados | nivel | tipos | linajes a 10 años | relevos | ritmo | ventaja de los raros, mismo nivel | robo | testigo');
for (const s of series.keys()) {
  di([s, parte(vivas(s)), cifra(media(lista(s, 'aniosConParasitos'))), ...['poblacion', 'infectados', 'nivel'].map((k) => cifra(media(lista(s, k)))), cifra(geo(lista(s, 'tipos'))),
    ...['linajes10', 'relevos'].map((k) => cifra(media(lista(s, k)))), cifra(geo(lista(s, 'ritmo'))), cifra(media(lista(s, 'ventajaMismoNivel'))), cifra(geo(lista(s, 'robo'))), cifra(geo(lista(s, 'testigo')))].map((x) => x || '—').join(' | '));
}

di();
di('1. ¿Se mantienen? (parásitos vivos al final en el 75 % de las semillas o más)');
for (const s of series.keys()) {
  if (/sin/.test(s)) continue;
  const [a, b] = vivas(s);
  di(`   ${s}: ${parte([a, b])}, ${suma(lista(s, 'extinta'))} sin hospedadores → ${a / b >= 0.75 ? 'SE MANTIENEN' : 'no'}`);
}
di();
const CONTROLES = ['sin', 'todos'];
di(`2. ¿Ser raro protege? (${PRINCIPAL}; descendencia de los raros menos la de los comunes, entre los del mismo nivel de fotosíntesis)`);
di(`   → ${veredicto(CONTROLES.map((c) => comparar('ventajaMismoNivel', PRINCIPAL, c, 0.3, false)))}`);
di('   Al lado, sin separar por nivel (no decide):');
for (const c of CONTROLES) comparar('ventajaRaros', PRINCIPAL, c, 0.3, false);
di(`3. ¿Más diversidad de cromosomas? (${PRINCIPAL}; tipos efectivos, años 25 al final)`);
di(`   → ${veredicto(CONTROLES.map((c) => comparar('tipos', PRINCIPAL, c, 1.5, true)))}`);
di('   Al lado, con todas las semillas, también las que han perdido los parásitos (no decide):');
for (const s of [PRINCIPAL, 'u0.1']) for (const c of CONTROLES) if (series.has(s)) comparar('tiposTodas', s, c, 1.5, true);
di(`4. ¿Carrera? (${PRINCIPAL}; ritmo de cambio de las letras que no son de la fotosíntesis, años 11 a 50 y también 31 a 50 por separado)`);
di(`   → ${veredicto(['ritmo', 'ritmoTarde'].flatMap((k) => CONTROLES.map((c) => comparar(k, PRINCIPAL, c, 1.15, true))))}`);
di('   Ritmo por décadas (11-20, 21-30, 31-40, 41-50):');
for (const s of ['sin', 'todos', PRINCIPAL]) di(`   ${s}: ${['ritmo11a20', 'ritmo21a30', 'ritmo31a40', 'ritmo41a50'].map((k) => cifra(geo(lista(s, k))) || '—').join(' · ')}`);
di('5. ¿Valor intermedio del robo? (serie todos)');
{
  const lim = (v) => { const w = val(v); return w.length ? Math.max(...w) / Math.min(...w) : NaN; };
  const robo = geo(lista('todos', 'robo'));
  const pasos = [
    ['robo parado (último tercio entre el del medio, de 0,8 a 1,25)', geo(lista('todos', 'deriva')), (x) => x >= 0.8 && x <= 1.25],
    ['las semillas coinciden (máximo entre mínimo, menos de 1,5)', lim(lista('todos', 'robo')), (x) => x < 1.5],
    ['el testigo se dispersa (máximo entre mínimo, más de 2)', lim(lista('todos', 'testigo')), (x) => x > 2],
    ['empezando en 0,001 se acaba igual (cociente entre 0,67 y 1,5)', geo(lista('todos-poco', 'robo')) / robo, (x) => x > 1 / 1.5 && x < 1.5],
  ].map(([t, x, f]) => { const bien = f(x); di(`   ${t}: ${cifra(x)} → ${bien ? 'pasa' : 'NO pasa'}`); return bien; });
  di(`   robo final de todos: ${cifra(robo)} → ${pasos.every(Boolean) ? 'SÍ' : 'NO DEMOSTRADO'}`);
}
di('5b. ¿Más robo a más mortalidad? (todos-m4 frente a todos-m0.25; solo si el robo está parado en las dos)');
{
  for (const s of ['todos-m0.25', 'todos-m0.5', 'todos', 'todos-m2', 'todos-m4']) if (series.has(s)) di(`   ${s}: robo ${cifra(geo(lista(s, 'robo')))}, nivel ${cifra(media(lista(s, 'nivel')))}, último tercio entre el del medio ${cifra(geo(lista(s, 'deriva')))}`);
  const parado = (s) => { const x = geo(lista(s, 'deriva')); return x >= 0.8 && x <= 1.25; };
  const q = comparar('robo', 'todos-m4', 'todos-m0.25', 1.1, true, 5);
  di(`   → ${parado('todos-m4') && parado('todos-m0.25') ? veredicto([q]) : 'SIN CONTESTAR: en alguna de las dos el robo no está parado'}`);
}
di('6. ¿Más robo cuanto más lejos llega el contagio? (Boots y Sasaki; desde todos-poco, que tiene radio 1)');
for (const s of ['todos-poco-r2', 'todos-poco-r4', 'todos-poco-tablero']) if (series.has(s)) comparar('robo', s, 'todos-poco', 1.1, true, 5);

di();
di('Las demás comparaciones, exploratorias (son muchas: alguna puede salir por azar)');
for (const s of [PRINCIPAL, 'u0.05', 'u0.1', 'u0.15', 'u0.3', 'u0.2-fijo', 'u0.2-r2', 'u0.1-muta', 'todos', 'grande-u0.2']) {
  const c = s.startsWith('grande') ? 'grande-sin' : 'sin';
  if (!series.has(s) || !series.has(c)) continue;
  for (const [k, minimo, coc] of [['ventajaMismoNivel', 0.3, false], ['ventajaRarosTipo', 0.3, false], ['tipos', 1.5, true], ['ritmo', 1.15, true]]) comparar(k, s, c, minimo, coc, 5);
}

if (!existsSync(R)) mkdirSync(R, { recursive: true });
const claves = Object.keys([...series.values()][0]?.values().next().value ?? {});
const csv = (cab, filas) => `${[cab.join(';'), ...filas.map((f) => f.map((x) => (typeof x === 'number' ? cifra(x, 5) : (x ?? ''))).join(';'))].join('\n')}\n`;
writeFileSync(join(R, 'semillas.csv'), csv(['serie', 'semilla', ...claves], [...series].flatMap(([s, q]) => [...q].sort((a, b) => a[0] - b[0]).map(([n, r]) => [s, n, ...claves.map((k) => r[k])]))));
writeFileSync(join(R, 'anios.csv'), csv(['serie', 'semilla', 'anio', 'poblacion', 'infectados', 'robo', 'testigo', 'nivel', 'tipos', 'distancia', 'variedadInutiles', 'tiposModelos', 'alcance', 'generaciones', 'cambioInutiles', 'antepasadosEfectivos', 'descendenciaRaros', 'descendenciaComunes', 'nivelModal', 'delNivelModal', 'mismoNivelRaros', 'mismoNivelComunes', 'nivelRaros', 'nivelComunes', 'prevalenciaRaros', 'prevalenciaComunes'], filasAnio));
writeFileSync(join(R, 'criterios.txt'), `${salida.join('\n')}\n`);
