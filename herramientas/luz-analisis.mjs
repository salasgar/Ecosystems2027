// Análisis del experimento 27 (competencia por la luz) a partir de los JSON de herramientas/luz.mjs.
//
//   node herramientas/luz-analisis.mjs CARPETA_CRUDOS [CARPETA_RESULTADOS]
//
// Escribe el informe por la salida estándar y, si se da la segunda carpeta, informe.txt,
// semillas.csv (una fila por semilla), anios.csv (año a año) y puestos.csv (por ocupación de la zona y puesto).
// Las definiciones y los criterios están en la ficha, escritos antes de la tanda.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { cifras, numeroCsv } from './argumentos.mjs';

const GENERACIONES = 50;   // nacimientos por organismo hasta la mitad de la ventana, para que un gen haya podido moverse
const PARTE_SEMILLAS = 2 / 3;
const MINIMAS = 8;         // semillas que valgan para decidir un criterio
const NEUTRO = 0.10;       // margen del control neutro
const EFECTO = 0.05;       // diferencia de captura que cuenta como efecto
const TRAGEDIA = 0.10;     // parte de la luz que se deja de aprovechar
const MITAD = 0.5;         // de lo que le sobra al primero, lo que se tiene que llevar la altura para que haya carrera
const SIN_CARRERA = 0.15;  // y lo que no puede pasar para decir que no la hay
const AUN_SUBE = 0.05;     // lo que puede haber subido ese gasto desde la ventana anterior para darlo por parado
const PARIENTES = 0.2;     // diferencia de parentesco que tiene que haber entre criar cerca y lejos
const MUTACION = 0.10;     // margen para decir que el gasto en altura no depende del tamaño de las mutaciones
const SEMILLAS_FIJAS = 6;  // semillas de cada captura fija, sin las que no se busca la mejor
const SIN_VENTAJA = 0.2;   // lo que la altura puede pasar de su testigo sin que se diga que hay carrera

const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074, 2.069, 2.064, 2.060];
const t95 = (gl) => T95[Math.max(1, Math.min(T95.length, Math.floor(gl))) - 1]; // redondeando hacia el lado prudente

/** Media con intervalo del 95 % a partir de medias y varianzas: suma de coeficiente · media de cada grupo (Welch-Satterthwaite). */
function contraste(...pares) {
  if (pares.some(([, v]) => v.length < 2)) return { m: NaN, a: -Infinity, b: Infinity, n: 0 };
  let m = 0;
  let e2 = 0;
  let den = 0;
  for (const [c, v] of pares) {
    const q = (c * c * varianza(v)) / v.length;
    m += c * media(v);
    e2 += q;
    den += (q * q) / (v.length - 1);
  }
  const e = e2 > 0 ? t95((e2 * e2) / den) * Math.sqrt(e2) : 0;
  return { m, a: m - e, b: m + e, n: Math.min(...pares.map(([, v]) => v.length)) };
}
const intervalo = (v) => (v.length === 1 ? { m: v[0], a: -Infinity, b: Infinity, n: 1 } : contraste([1, v]));
const ver = (i) => `${cifras(i.m)} [${cifras(i.a)}; ${cifras(i.b)}]`;

/** Resumen de una semilla. */
function resumir(j) {
  const p = j.parametros;
  const A = p.diasPorAnio;
  const M = j.muestras;
  const paso = M.length > 1 ? M[1].dia - M[0].dia : M[0].dia;
  const previstas = Math.floor((j.anios * A) / paso); // muestras que habría si no se hubiera extinguido
  const desde = Math.ceil(((j.anios - j.ventana) * A) / paso) * paso;
  const enVentana = previstas - desde / paso;
  const V = M.filter((x) => x.dia > desde && x.N > 0);
  const de = (f) => { const v = V.map(f).filter(Number.isFinite); return v.length ? media(v) : NaN; };
  // Lo que es de la población entera cuenta 0 desde que se extingue; así las extinguidas no se pierden.
  const total = (f) => V.reduce((s, x) => s + f(x), 0) / enVentana;
  const r = { serie: j.serie, semilla: j.semilla, vivo: M.length === previstas && M.at(-1).N > 0 };
  r.generaciones = M.filter((x) => x.dia <= desde + (j.ventana * A) / 2 && x.N > 0).reduce((s, x) => s + x.nacimientos / x.N, 0);
  for (const g of ['captura', 'testigoCaptura', 'altura', 'testigoAltura']) { r[g] = de((x) => x[g]); r[`${g}Desviacion`] = de((x) => x[`${g}Desviacion`]); }
  // Lo que le sobra por ciclo a quien aprovecha todo lo que se puede: el tope que podría gastar en altura.
  const luzZona = (p.ganancia / 2) * p.ladoZona ** 2;
  const sobra = Math.min(p.aprovechamientoLuz, luzZona) - p.mantenimiento - p.costeCapacidad * p.capacidadInicialMax;
  r.gastoAltura = (p.costeAltura * r.altura) / sobra;
  const antes = M.filter((x) => x.dia > desde - j.ventana * A && x.dia <= desde && x.N > 0);
  r.gastoAlturaAntes = antes.length ? (p.costeAltura * media(antes.map((x) => x.altura))) / sobra : NaN;
  r.capturaAntes = antes.length ? media(antes.map((x) => x.captura)) : NaN;
  r.cambioCaptura = r.captura - r.capturaAntes;
  r.seleccionCaptura = r.captura - r.testigoCaptura; // con su testigo, en el mismo mundo
  r.seleccionAltura = r.altura - r.testigoAltura;
  // Lo más que la suerte le puede sacar al primero típico de una zona, en unidades de altura.
  r.suerteEfectiva = de((x) => p.suerteAltura * (1 - x.sorteoPrimeroDeciles?.[5]));
  r.poblacion = total((x) => x.N);
  r.energia = total((x) => x.energia);
  r.aprovechada = total((x) => x.luzAprovechada / x.luzLlega);
  r.capturada = total((x) => x.luzCapturada / x.luzLlega);
  r.exceso = r.capturada - r.aprovechada;
  r.excesoDeLoCapturado = de((x) => 1 - x.luzAprovechada / x.luzCapturada);
  r.nacimientos = de((x) => ((x.nacimientos / x.N) * A) / paso);
  r.muertesAzar = de((x) => ((x.muertesAzar / x.N) * A) / paso);
  r.parentesco = de((x) => x.parentesco);
  r.enPolos = de((x) => x.enPolos) / ((2 * p.ladoZona) / p.filas); // 1 = lo que les toca por superficie
  for (const g of ['cap', 'umbral', 'reserva']) r[g] = de((x) => x[g]);
  if (j.medida) {
    const m = j.medida;
    const s = 1 / (m.poblacion * m.anios);
    ['Captura', 'Altura', 'TestigoCaptura', 'TestigoAltura'].forEach((g, e) => { r[`dentro${g}`] = m.dentro[e] * s; r[`entre${g}`] = m.entre[e] * s; });
    // Nacimientos y muertes por organismo y año del primero y del último de la zona, a igual número de
    // vecinos y con el mismo peso (cada zona con k organismos pone uno en cada puesto en cada ciclo).
    const f = { primero: [0, 0, 0, 0], segundo: [0, 0, 0, 0], ultimo: [0, 0, 0, 0], primeroDe2: [0, 0, 0, 0], segundoDe2: [0, 0, 0, 0] };
    const suma = (o, q) => { for (let z = 0; z < 4; z++) o[z] += [q[2], q[3], q[4], q[6]][z]; };
    let zonas = 0;
    let gente = 0;
    for (const q of m.puestos) {
      if (q[1] === 1) { zonas += q[2]; gente += q[2] * q[0]; }
      if (q[0] === 2) suma(q[1] === 1 ? f.primeroDe2 : f.segundoDe2, q);
      if (q[0] < 3) continue; // con tres o más, primero, segundo y último son distintos
      if (q[1] === 1) suma(f.primero, q);
      if (q[1] === 2) suma(f.segundo, q);
      if (q[1] === q[0]) suma(f.ultimo, q);
    }
    r.porZona = gente / zonas; // en las zonas con alguien
    for (const [q, v] of Object.entries(f)) {
      r[`cria_${q}`] = (v[1] / v[0]) * p.ciclosPorDia * A;
      r[`muere_${q}`] = (v[2] / v[0]) * p.ciclosPorDia * A;
      r[`luz_${q}`] = v[3] / v[0];
    }
    r.ventajaPrimero = r.cria_primero - r.cria_ultimo;
    r.ventajaNeta = r.ventajaPrimero - (r.muere_primero - r.muere_ultimo); // lo mismo, descontando las muertes
  }
  r.vale = r.vivo && r.generaciones >= GENERACIONES;
  return r;
}

const [crudos, resultados] = process.argv.slice(2);
const series = new Map();
const previstas = new Map();
const anuales = [];
const puestos = new Map();
const parametrosDe = new Map();
try { // cuántas semillas tenía que haber y en qué orden, según lanza.sh (lo deja escrito en la carpeta)
  for (const l of readFileSync(join(crudos, 'previstas.txt'), 'utf8').split('\n')) { const [s, n] = l.split(' '); if (s) { previstas.set(s, Number(n)); series.set(s, []); } }
} catch { /* sin esa lista, se cuentan las que hay */ }
for (const a of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(crudos, a), 'utf8'));
  if (!series.has(j.serie)) series.set(j.serie, []);
  series.get(j.serie).push(resumir(j));
  parametrosDe.set(j.serie, j.parametros);
  const A = j.parametros.diasPorAnio;
  for (let y = 1; y <= Math.ceil(j.anios); y++) {
    const v = j.muestras.filter((x) => Math.ceil(x.dia / A) === y && x.N > 0);
    const e = (f) => media(v.map(f));
    if (v.length) anuales.push({ serie: j.serie, semilla: j.semilla, anio: y, poblacion: e((x) => x.N), energia: e((x) => x.energia), captura: e((x) => x.captura), testigoCaptura: e((x) => x.testigoCaptura), altura: e((x) => x.altura), testigoAltura: e((x) => x.testigoAltura), aprovechada: e((x) => x.luzAprovechada / x.luzLlega), capturada: e((x) => x.luzCapturada / x.luzLlega), parentesco: e((x) => x.parentesco ?? NaN), nacimientos: e((x) => ((x.nacimientos / x.N) * A) / 36) });
  }
  for (const [k, h, ...v] of j.medida?.puestos ?? []) {
    const c = `${j.serie};${k};${h}`;
    if (!puestos.has(c)) puestos.set(c, [0, 0, 0, 0, 0]);
    v.forEach((x, z) => { puestos.get(c)[z] += x; });
  }
}
for (const [s, v] of series) { v.sort((a, b) => a.semilla - b.semilla); if (!v.length) series.delete(s); }

const POBLACION = new Set(['poblacion', 'energia', 'aprovechada', 'capturada', 'exceso']); // valen también las extinguidas
const de = (s, campo) => (series.get(s) ?? []).filter((r) => (POBLACION.has(campo) || r.vale) && Number.isFinite(r[campo])).map((r) => r[campo]);
const bastan = (s, campo) => de(s, campo).length >= Math.max(MINIMAS, Math.ceil(PARTE_SEMILLAS * (previstas.get(s) ?? 0)));

const lineas = [];
const di = (t = '') => lineas.push(t);
di('# Experimento 27: competencia por la luz. ¿Acaparar o dejar pasar?');
di('# Medias de la ventana final de cada semilla; entre corchetes, intervalo del 95 % entre semillas.');
di('# «gasto en altura»: parte de lo que le sobra a quien aprovecha todo lo que se puede que se va en mantener la altura.');
di('# Población, energía y luz cuentan 0 desde que un mundo se extingue; los genes, solo en los que llegan vivos y con ' + `${GENERACIONES} generaciones.`);
di();
di('## Series');
for (const [s, v] of series) {
  const f = (c) => ver(intervalo(de(s, c)));
  const muertas = v.filter((r) => !r.vivo).length;
  di(`### ${s}: ${v.length} semillas${previstas.has(s) ? ` de ${previstas.get(s)}` : ''}, ${v.filter((r) => r.vale).length} valen para los genes${muertas ? ` · ${muertas} EXTINGUIDAS` : ''}`);
  di(`captura ${f('captura')} (testigo ${f('testigoCaptura')}; una ventana antes ${f('capturaAntes')}) · desviación en la población ${f('capturaDesviacion')}`);
  di(`altura ${f('altura')} (testigo ${f('testigoAltura')}) · gasto en altura ${f('gastoAltura')} (una ventana antes ${f('gastoAlturaAntes')})`);
  di(`población ${f('poblacion')} · energía ${f('energia')} · luz aprovechada ${f('aprovechada')} · capturada de más ${f('exceso')} (de lo capturado, ${f('excesoDeLoCapturado')})`);
  di(`nacimientos por organismo y año ${f('nacimientos')} · muertes al azar ${f('muertesAzar')} · organismos por zona ocupada ${f('porZona')} · parentesco en la zona ${f('parentesco')} · en los polos, veces lo que les toca ${f('enPolos')}`);
  di(`selección por año, dentro de la zona / entre zonas: captura ${f('dentroCaptura')} / ${f('entreCaptura')} (testigo ${f('dentroTestigoCaptura')} / ${f('entreTestigoCaptura')}) · altura ${f('dentroAltura')} / ${f('entreAltura')} (testigo ${f('dentroTestigoAltura')} / ${f('entreTestigoAltura')})`);
  di(`en zonas de 3 o más, crías por organismo y año del primero, el segundo y el último: ${f('cria_primero')} · ${f('cria_segundo')} · ${f('cria_ultimo')}; muertes ${f('muere_primero')} · ${f('muere_segundo')} · ${f('muere_ultimo')}; luz ${f('luz_primero')} · ${f('luz_segundo')} · ${f('luz_ultimo')}`);
}

// --- Criterios de la ficha.
const SIN_DATOS = 'SIN CONTESTAR por falta de datos';
const DUDA = 'NO CONCLUYENTE';
const AL_REVES = 'AL REVÉS';
const mayor = (i, minimo) => (i.a > 0 && i.m >= minimo ? 'SÍ' : i.b < minimo ? 'NO' : DUDA); // ¿llega al mínimo, y con el intervalo por encima de 0?
const encima = (i, corte) => (i.a > corte ? 'SÍ' : i.b < corte ? 'NO' : DUDA);                   // ¿queda el intervalo entero por encima del corte?
const dentro = (i, margen) => (i.a > -margen && i.b < margen ? 'SÍ' : i.a > margen || i.b < -margen ? 'NO' : DUDA);
const y = (...v) => ['NO', SIN_DATOS, DUDA].find((r) => v.includes(r)) ?? 'SÍ';
/** Contraste de un campo entre series: [[1, 'a'], [-1, 'b']]. */
const C = (campo, ...pares) => contraste(...pares.map(([c, s]) => [c, de(s, campo)]));
const si = (campo, nombres, f) => (nombres.every((s) => bastan(s, campo)) ? f() : SIN_DATOS);
const linea = (t, r, i) => { di(`- ${t}: ${r}${i ? ` · ${ver(i)}` : ''}`); return r; };

di();
di('## Criterios (fijados antes de la tanda)');
di('0. ¿Se quedan quietos los genes que no hacen nada?');
{
  const c = contraste([1, de('neutro', 'captura').map((x) => x - 0.5)]);
  const h = contraste([1, de('neutro', 'altura')], [-1, de('neutro', 'testigoAltura')]);
  const a = linea(`en neutro, captura media a menos de ${NEUTRO} de 0,5`, si('captura', ['neutro'], () => dentro(c, NEUTRO)), c);
  const b = linea('y la altura a menos de 0,5 de su testigo', si('altura', ['neutro'], () => dentro(h, 0.5)), h);
  di(`  => ${y(a, b)}`);
}
di('1. ¿Se acaba capturando más de lo que conviene a todos? (sorteo, frente a la mejor captura fija)');
{
  const fijas = [...series.keys()].filter((s) => /^fija/.test(s) && de(s, 'aprovechada').length > 0);
  for (const s of fijas) di(`  captura fija ${s.slice(4).replace('.', ',')}: luz aprovechada ${ver(intervalo(de(s, 'aprovechada')))} · población ${ver(intervalo(de(s, 'poblacion')))} · energía ${ver(intervalo(de(s, 'energia')))}`);
  const completas = fijas.length > 0 && [...new Set([...fijas, ...previstas.keys()])].filter((s) => /^fija/.test(s)).every((s) => de(s, 'aprovechada').length >= SEMILLAS_FIJAS);
  const mejor = fijas.map((s) => [media(de(s, 'aprovechada')), s]).sort((a, b) => b[0] - a[0])[0]?.[1];
  if (!mejor) linea('luz perdida', SIN_DATOS);
  else {
    const c = contraste([1, de('sorteo', 'captura').map((x) => x - Number(mejor.slice(4)))]);
    const l = C('aprovechada', [1, mejor], [-1, 'sorteo']);
    const a = linea(`la captura evolucionada pasa de la mejor fija (${mejor.slice(4).replace('.', ',')})`, completas ? si('captura', ['sorteo'], () => encima(c, 0)) : SIN_DATOS, c);
    const b = linea(`y se pierde más de un ${TRAGEDIA * 100} % de la luz que se podría aprovechar`, completas ? si('aprovechada', ['sorteo'], () => encima(l, TRAGEDIA)) : SIN_DATOS, l);
    // Un gen que no hace nada se queda hacia 0,5, ya muy por encima de la mejor fija: hace falta que la selección lo haya subido.
    const g = intervalo(de('sorteo', 'seleccionCaptura'));
    const h = linea('y la captura pasa de la de su testigo, en el mismo mundo', si('seleccionCaptura', ['sorteo'], () => encima(g, 0)), g);
    di(`  => ${y(a, b, h)}`);
    if (series.has('fija0.5')) linea('luz aprovechada con todos en 0,5, donde la dejaría el azar, menos la de sorteo (informativo)', '', C('aprovechada', [1, 'fija0.5'], [-1, 'sorteo']));
  }
}
di('2. ¿Se captura más o menos cuando el exceso se pierde que cuando vuelve a la zona? (sola no dice por qué)');
/** Las series en las que la captura puede estar cambiando todavía. */
const seMueven = (nombres) => nombres.filter((s) => dentro(intervalo(de(s, 'cambioCaptura')), EFECTO) !== 'SÍ');
const sombra = {};
for (const [r, a, b] of [['cerca', 'sorteo', 'sorteo-vuelve'], ['lejos', 'sorteo-r16', 'sorteo-vuelve-r16']]) {
  const i = C('captura', [1, a], [-1, b]);
  const mueven = seMueven([a, b]);
  sombra[r] = si('captura', [a, b], () => (mueven.length ? DUDA : i.a > 0 && i.m >= EFECTO ? 'CAPTURAN MÁS' : i.b < 0 && i.m <= -EFECTO ? 'CAPTURAN MENOS' : dentro(i, EFECTO) === 'SÍ' ? 'LO MISMO' : DUDA));
  linea(`crías ${r === 'cerca' ? 'al lado (radio 1)' : 'lejos (radio 16)'}`, sombra[r], i);
  if (sombra[r] === DUDA && mueven.length) di(`  la captura puede estar cambiando todavía en: ${mueven.join(', ')}`);
}
di('3. ¿Depende de que los vecinos sean parientes? Solo esta permite hablar de acaparar o de dejar pasar');
{
  const pr = C('parentesco', [1, 'sorteo'], [-1, 'sorteo-r16']);
  const d = C('captura', [1, 'sorteo-r16'], [-1, 'sorteo'], [-1, 'sorteo-vuelve-r16'], [1, 'sorteo-vuelve']);
  const a = linea(`premisa: el parentesco en la zona es ${PARIENTES} mayor con las crías al lado`, si('parentesco', ['sorteo', 'sorteo-r16'], () => encima(pr, PARIENTES)), pr);
  const cuatro = ['sorteo', 'sorteo-r16', 'sorteo-vuelve', 'sorteo-vuelve-r16'];
  const mueven = seMueven(cuatro);
  const b = linea(`el efecto de que el exceso se pierda es ${EFECTO} mayor con las crías lejos que al lado`, si('captura', cuatro, () => (mueven.length ? DUDA : d.b < 0 && d.m <= -EFECTO ? AL_REVES : mayor(d, EFECTO))), d);
  if (b === DUDA && mueven.length) di(`  la captura puede estar cambiando todavía en: ${mueven.join(', ')}`);
  linea('captura con crías lejos menos captura con crías al lado (informativo)', '', C('captura', [1, 'sorteo-r16'], [-1, 'sorteo']));
  di(`  => ${a === 'SÍ' ? b : `NO PROCEDE: la premisa ha dado ${a}`}`);
  const fin = a !== 'SÍ' ? 'NO PROCEDE'
    : b === AL_REVES ? (sombra.cerca === 'CAPTURAN MÁS' ? 'ACAPARAN MÁS ENTRE PARIENTES' : 'NO DEJAN PASAR: entre parientes se contienen menos')
      : b === 'SÍ' && sombra.cerca === 'CAPTURAN MENOS' ? 'DEJAN PASAR LUZ A LOS PARIENTES'
        : b === 'SÍ' && sombra.lejos === 'CAPTURAN MÁS' ? 'SE CONTIENEN MÁS ENTRE PARIENTES; entre desconocidos capturan más con sombra, quizá por puro interés propio'
          : b === 'SÍ' ? 'SE CONTIENEN MÁS ENTRE PARIENTES (no se puede decir más)'
            : b === 'NO' ? 'NI LO UNO NI LO OTRO' : b;
  di(`  => ¿acaparan o dejan pasar?: ${fin}`);
}
di('4. ¿Hay carrera por ser el primero aunque cueste? (altura frente a sorteo: mismo coste, y en sorteo la altura no sirve)');
const carrera = (s) => {
  const g = intervalo(de(s, 'gastoAltura'));
  // Si todavía sube, no se puede decir que se haya quedado corta.
  const sube = contraste([1, (series.get(s) ?? []).filter((r) => r.vale && Number.isFinite(r.gastoAlturaAntes)).map((r) => r.gastoAltura - r.gastoAlturaAntes)]);
  const quieta = (r) => (sube.b < AUN_SUBE ? r : `${DUDA} (el gasto puede estar subiendo todavía)`);
  return [si('gastoAltura', [s], () => (g.a > MITAD ? 'HAY CARRERA' : g.b < SIN_CARRERA ? quieta('NO LA HAY') : g.b < MITAD ? quieta('SE QUEDA A MEDIAS') : DUDA)), g];
};
let hayCarrera;
{
  const d = C('gastoAltura', [1, 'altura'], [-1, 'sorteo']);
  const [r, g] = carrera('altura');
  linea(`la altura se lleva más de la mitad de lo que le sobra al primero`, r, g);
  const b = linea('y más que en sorteo', si('gastoAltura', ['altura', 'sorteo'], () => encima(d, 0.25)), d);
  hayCarrera = r === 'HAY CARRERA' ? b : r === DUDA || r === SIN_DATOS ? r : 'NO';
  di(`  => ${hayCarrera}`);
  const v = series.get('altura') ?? [];
  di(`  (informativo) mundos de altura extinguidos, que no entran en el gasto: ${v.filter((r) => !r.vivo).length} de ${v.length}`);
  linea('altura menos la de su testigo, en el mismo mundo (informativo)', '', intervalo(de('altura', 'seleccionAltura')));
}
di('4b. ¿Depende del tamaño de las mutaciones? Gasto en altura con coste 0,1 y 5 (equivalen a coste 0,5 con mutaciones 5 veces menores y 10 veces mayores), menos el de 0,5');
for (const s of ['coste0.1', 'coste5']) { const i = C('gastoAltura', [1, s], [-1, 'altura']); linea(s, si('gastoAltura', [s, 'altura'], () => ({ 'SÍ': 'EL GASTO NO DEPENDE', NO: 'EL GASTO DEPENDE' }[dentro(i, MUTACION)] ?? DUDA)), i); di(`  una ventana antes: ${ver(intervalo(de(s, 'gastoAlturaAntes')))}`); }
di('4c. ¿Cuánta suerte hace falta para pararla?');
if (hayCarrera !== 'SÍ') di(`  NO PROCEDE: la 4 ha dado ${hayCarrera}`);
else {
  const casos = [16, 64, 128, 256, 1024].map((w) => { const [r, i] = carrera(`suerte${w}`); linea(`suerte ${w} (una ventana antes, ${ver(intervalo(de(`suerte${w}`, 'gastoAlturaAntes')))})`, r, i); linea('  suerte efectiva, en unidades de altura (informativo)', '', intervalo(de(`suerte${w}`, 'suerteEfectiva'))); linea('  gasto menos el de sorteo (informativo)', '', C('gastoAltura', [1, `suerte${w}`], [-1, 'sorteo'])); return { w, r }; });
  const con = casos.filter((c) => c.r === 'HAY CARRERA').at(-1);
  const sin = casos.find((c) => c.r === 'NO LA HAY' || c.r === 'SE QUEDA A MEDIAS');
  const efectiva = (c) => (c ? `${c.w} (efectiva, ${cifras(intervalo(de(`suerte${c.w}`, 'suerteEfectiva')).m)})` : null);
  di(`  => mayor suerte con carrera: ${efectiva(con) ?? 'ninguna'}; menor suerte en la que no llega a la mitad: ${efectiva(sin) ?? 'ninguna, así que no se ha encontrado dónde para'}`);
}
di('5. ¿Sale cara a todos la carrera? (luz aprovechada con altura gratis menos con altura que cuesta; el orden es el mismo)');
{
  const l = C('aprovechada', [1, 'altura-gratis'], [-1, 'altura']);
  const n = C('poblacion', [1, 'altura-gratis'], [-1, 'altura']);
  const r = si('aprovechada', ['altura', 'altura-gratis'], () => encima(l, TRAGEDIA));
  linea(`se deja de aprovechar más de un ${TRAGEDIA * 100} % de la luz que llega`, r, l);
  linea('población (informativo)', '', n);
  di(`  => ${hayCarrera === 'SÍ' ? r : `NO PROCEDE: la 4 ha dado ${hayCarrera}`}`);
}
di('6. Sin nadie con quien competir en la zona (una casilla por zona): altura menos la de su testigo, en el mismo mundo');
{ const i = intervalo(de('lado1', 'seleccionAltura')); linea(`¿pasa de ${SIN_VENTAJA}?`, si('seleccionAltura', ['lado1'], () => (i.b < SIN_VENTAJA ? 'NO HAY CARRERA' : i.a > SIN_VENTAJA ? 'HAY CARRERA' : DUDA)), i); linea('gasto en altura (informativo; aquí llega menos luz y no se puede comparar con las demás)', '', intervalo(de('lado1', 'gastoAltura'))); }
di('7. ¿Cría más el primero que el último, a igual número de vecinos, en el mismo mundo, zona y momento?');
for (const s of ['altura', 'sorteo', 'edad']) { const i = intervalo(de(s, 'ventajaPrimero')); linea(s, si('ventajaPrimero', [s], () => encima(i, 0)), i); di(`  (informativo) crías menos muertes, el primero menos el último: ${ver(intervalo(de(s, 'ventajaNeta')))}`); di(`  (informativo) en zonas de 2, crías por año del primero ${ver(intervalo(de(s, 'cria_primeroDe2')))} y del segundo ${ver(intervalo(de(s, 'cria_segundoDe2')))}`); }
di('8. ¿Acaparar gana dentro de la zona y pierde entre zonas? (selección de la captura, menos la de su testigo)');
for (const s of ['sorteo', 'sorteo-r16', 'altura']) {
  const resta = (c) => contraste([1, (series.get(s) ?? []).filter((r) => r.vale && Number.isFinite(r[`${c}Captura`])).map((r) => r[`${c}Captura`] - r[`${c}TestigoCaptura`])]);
  const a = resta('dentro');
  const b = resta('entre');
  const r1 = linea(`${s}, dentro de la zona es positiva`, si('dentroCaptura', [s], () => encima(a, 0)), a);
  const r2 = linea(`${s}, entre zonas es negativa`, si('entreCaptura', [s], () => (b.b < 0 ? 'SÍ' : b.a > 0 ? 'NO' : DUDA)), b);
  di(`  => ${s}: ${y(r1, r2)}`);
}
di('9. Exploratorio, sin veredicto');
for (const s of ['edad', 'altura-r16', 'altura-vuelve', 'altura-fija', 'sorteo-r2', 'sorteo-r4', 'sorteo-desde0', 'sorteo-desde1', 'lado2', 'lado8', 'sorteo-lado2', 'sorteo-lado8', 'coste-captura', 'coste-captura-vuelve', 'altura-libres', 'sorteo-libres']) {
  if (series.has(s)) di(`- ${s}: captura ${ver(intervalo(de(s, 'captura')))} · gasto en altura ${ver(intervalo(de(s, 'gastoAltura')))} · aprovechada ${ver(intervalo(de(s, 'aprovechada')))} · extinguidas ${series.get(s).filter((r) => !r.vivo).length} de ${series.get(s).length}`);
}

const informe = `${lineas.join('\n')}\n`;
process.stdout.write(informe);
if (resultados) {
  mkdirSync(resultados, { recursive: true });
  const valor = (v) => (typeof v === 'number' ? numeroCsv(v) : v === true ? 'si' : v === false ? 'no' : v ?? '');
  const csv = (nombre, filas) => { const c = [...new Set(filas.flatMap((r) => Object.keys(r)))]; writeFileSync(join(resultados, nombre), `${[c.join(';'), ...filas.map((r) => c.map((k) => valor(r[k])).join(';'))].join('\n')}\n`); };
  writeFileSync(join(resultados, 'informe.txt'), informe);
  csv('semillas.csv', [...series.values()].flat());
  csv('anios.csv', anuales);
  csv('puestos.csv', [...puestos].map(([c, v]) => { const [serie, enZona, puesto] = c.split(';'); const A = parametrosDe.get(serie).ciclosPorDia * parametrosDe.get(serie).diasPorAnio; return { serie, enZona, puesto, organismosAnio: v[0] / A, criasPorAnio: (v[1] / v[0]) * A, muertesPorAnio: (v[2] / v[0]) * A, capturadaPorCiclo: v[3] / v[0], aprovechadaPorCiclo: v[4] / v[0] }; }));
}
