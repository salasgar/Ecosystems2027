// Aplica los criterios de «Los cromosomas cortos» (../EXPERIMENTO.md), escritos antes de simular.
// Solo lee resultados: node experimentos/08-cromosoma-circular/cortos/analiza.mjs [--carpeta resultados] [--semillas 8]
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cocienteDeTasas, factores, intervaloProporcion, pruebaDeCruce, pruebaDeMedias, repartoConIntervalo, sumasDe } from '../../../herramientas/cruces.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const carpeta = arg('carpeta', fileURLToPath(new URL('resultados', import.meta.url)));
const NECESARIAS = Number(arg('semillas', 8)); // simulaciones terminadas que hacen falta en cada serie para dar veredicto
const VENTANA = 100;          // años en los que se comparan las cuentas de las crías: los de la tercera parte
const NADA = 1;               // cruzan 1 o menos de 8: «no»
const CASI_TODAS = 7;         // cruzan 7 o más de 8: «sí»
const DOBLE = 2;              // un alivio que no llega a doblar el ritmo se da por nulo
const SERIES = ['base-L34', 'alivio-L34', 'exigente-L34', 'base-L51', 'base-L150', 'alivio-L150'];

const es = (x, n = 2) => (Number.isFinite(x) ? String(Number(x.toPrecision(n))).replace('.', ',') : x === Infinity ? '∞' : '—');
const entre = ([a, b], n = 2) => `[${es(a, n)} a ${es(b, n)}]`;
const pct = (x) => (Number.isFinite(x) ? `${Math.round(100 * x)} %` : '—');

const series = Object.fromEntries(SERIES.map((s) => [s, []]));
for (const archivo of readdirSync(carpeta).filter((f) => f.endsWith('.json')).sort()) {
  const serie = archivo.replace(/-s\d+\.json$/, '');
  if (series[serie]) series[serie].push(JSON.parse(readFileSync(`${carpeta}/${archivo}`, 'utf8')));
}
const cruza = (x) => x.fin.motivo === 'cruza';
const datos = (s) => series[s].map((x) => ({ tiempo: x.anios, cruza: cruza(x) }));
const cruces = (s) => series[s].filter(cruza).length;
const suma = (v) => v.reduce((a, b) => a + b, 0);
const todo = (s) => series[s].map((x) => sumasDe(x));
const enVentana = (s) => series[s].map((x) => sumasDe(x, VENTANA));
const completas = (...ss) => ss.every((s) => series[s].length >= NECESARIAS);
const faltan = (...ss) => `sin veredicto todavía (terminadas: ${ss.map((s) => `${s}, ${series[s].length}`).join('; ')}; hacen falta ${NECESARIAS} de cada una)`;

console.log('¿Por qué los cromosomas cortos no pueblan las zonas con tóxico?\n');
console.log('serie | terminadas | cruzan | año del cruce | años en total | cruces por siglo | nacimientos (millones) | cruces por millón | nacidos viables nuevos | cruces por cada uno | se extinguen');
for (const s of SERIES) {
  if (!series[s].length) continue;
  const t = todo(s);
  const anios = suma(t.map((x) => x.anios)), nac = suma(t.map((x) => x.nacimientos)) / 1e6, nv = suma(t.map((x) => x.nuevosViables));
  const k = cruces(s);
  console.log([s, series[s].length, k, series[s].map((x) => (cruza(x) ? es(x.anios, 3) : `>${es(x.anios, 3)}`)).join(' '), es(anios, 3), es((100 * k) / anios), es(nac), es(k / nac), nv, es(k / nv),
    series[s].filter((x) => x.fin.motivo === 'extincion').length].join(' | '));
}

console.log(`\nCrías capaces de vivir con un tóxico que se esperan al año, hasta el año ${VENTANA} o el cruce`);
console.log('serie | por ganar el código | nacimientos al año | códigos ganados por millón | con madre de fotosíntesis bastante | y sin romperla | letras libres | fotosíntesis de las madres | madres con 13 o más | parte que viene de ganar el código | nacidos viables: contados / esperados | sin perder reproducción ni defensa | códigos ganados / dos sin efecto');
const medidas = {};
for (const s of SERIES) {
  if (!series[s].length) continue;
  const v = enVentana(s);
  const f = factores(v);
  medidas[s] = f;
  const t = (c) => suma(v.map((x) => x[c]));
  const esperados = suma(v.map((x) => (x.madres ? (x.vistos * (x.viable + x.mejora)) / x.madres : 0)));
  console.log([s, es(f.porAnio), es(f.ritmo, 3), es(1e6 * f.ensayos), pct(f.foto), pct(f.sinRomper), es(t('libres') / t('madres'), 3), es(t('foto') / t('madres'), 3), pct(t('foto13') / t('madres')),
    pct(f.parteEnsayo), `${t('nuevosViables')} / ${es(esperados)}`, pct(t('intacta') / t('viable')), es(t('codigo') / (2 * t('neutra')))].join(' | '));
}

const veredictos = [];
const decir = (n, texto) => { veredictos.push(`${n}. ${texto}`); };

// 1. ¿Basta con esperar?
for (const s of ['base-L34', 'base-L51']) {
  const nombre = `1 (tiempo, ${s.slice(6)} letras)`;
  if (!completas(s)) { decir(nombre, faltan(s)); continue; }
  const k = cruces(s), n = series[s].length;
  const texto = `cruzan ${k} de ${n} en 300 años (${entre(intervaloProporcion(k, n).map((x) => 100 * x))} %)`;
  decir(nombre, k >= CASI_TODAS ? `BASTA CON ESPERAR 300 años: ${texto}` : k <= NADA ? `NO BASTA con 300 años: ${texto}` : `no concluyente: ${texto}`);
}

// 2 y 4. Aliviar el sitio, y una zona limpia que pide más fotosíntesis.
function comparar(uno, cero) {
  const a = todo(uno), b = todo(cero);
  const k1 = cruces(uno), k0 = cruces(cero);
  return {
    k1, k0, p: pruebaDeCruce(datos(uno), datos(cero)),
    anios: cocienteDeTasas(k1, suma(a.map((x) => x.anios)), k0, suma(b.map((x) => x.anios))),
    nacimientos: cocienteDeTasas(k1, suma(a.map((x) => x.nacimientos)), k0, suma(b.map((x) => x.nacimientos)), 0.05),
  };
}
const contar = (c) => `${c.k1} frente a ${c.k0} cruces; p = ${es(c.p)}; por año, × ${es(c.anios.cociente)} ${entre([c.anios.desde, c.anios.hasta])}; por nacimiento, × ${es(c.nacimientos.cociente)} ${entre([c.nacimientos.desde, c.nacimientos.hasta])} (90 %)`;
let alivio = null;
if (completas('base-L34', 'alivio-L34')) {
  alivio = comparar('alivio-L34', 'base-L34');
  const c = alivio;
  let texto;
  if (c.p < 0.05 && c.nacimientos.desde > 1) texto = 'CON MENOS CAPACIDADES QUE LLEVAR SE CRUZA ANTES';
  else if (c.p < 0.05) texto = 'se cruza antes, pero puede ser solo porque nacen más';
  else if (c.k1 <= NADA || c.anios.hasta < DOBLE) texto = 'ALIVIAR EL SITIO NO BASTA';
  else texto = 'no concluyente';
  decir('2 (sitio: 34 letras sin ataque, movilidad ni reproducción)', `${texto}: ${contar(c)}`);
} else decir('2 (sitio)', faltan('base-L34', 'alivio-L34'));
if (completas('base-L150', 'alivio-L150')) {
  const c = comparar('alivio-L150', 'base-L150');
  decir('2, control (150 letras)', `${c.anios.desde > 1 ? 'el alivio acelera TAMBIÉN donde sobra sitio: lo de 34 letras no se puede atribuir al sitio' : c.anios.hasta < DOBLE ? 'donde sobra sitio, el alivio no llega a doblar el ritmo: lo de 34 letras sí es del sitio' : 'no se ve que acelere donde sobra sitio, pero el intervalo no descarta que lo doble'}: ${contar(c)}`);
} else decir('2, control', faltan('base-L150', 'alivio-L150'));

// 3. De qué está hecha la diferencia entre 150 y 34 letras.
if (completas('base-L34', 'base-L150')) {
  const r = repartoConIntervalo(enVentana('base-L150'), enVentana('base-L34'));
  const i = r.intervalo;
  const partes = ['sitio', 'foto', 'ritmo'].map((c) => `${c} ${es(r[c])} ${entre(i[c])}`).join(' · ');
  const sirve = Math.min(medidas['base-L34'].parteEnsayo, medidas['base-L150'].parteEnsayo) >= 0.5;
  let texto;
  if (!(i.veces[0] > DOBLE)) texto = 'no concluyente: no está claro que con 150 letras salgan más crías capaces';
  else if (!sirve) texto = 'no concluyente: la mayoría de las crías capaces no vienen de ganar el código sino de mejorar uno que ya había';
  else if (i.sitio[0] > 0.5) texto = 'SOBRE TODO EL SITIO';
  else if (i.foto[0] > 0.5) texto = 'SOBRE TODO LA FOTOSÍNTESIS';
  else if (i.ritmo[0] > 0.5) texto = 'SOBRE TODO QUE NACEN MENOS';
  else if (i.sitio[0] > 0.1 && i.foto[0] > 0.1) texto = 'LAS DOS COSAS, el sitio y la fotosíntesis';
  else texto = 'no concluyente';
  decir('3 (qué falta: 150 frente a 34 letras)', `${texto}: × ${es(r.veces)} ${entre(i.veces)}; de esa diferencia, ${partes}. Por separado: nacimientos × ${es(r.vecesDe.ritmo)}, códigos ganados × ${es(r.vecesDe.ensayos)}, madre con fotosíntesis × ${es(r.vecesDe.foto)}, sin romper × ${es(r.vecesDe.sinRomper)}`);
} else decir('3 (qué falta)', faltan('base-L34', 'base-L150'));

// 3 bis. Si les falta fotosíntesis, ¿es porque compite por el sitio?
if (completas('base-L34', 'alivio-L34')) {
  const altas = (s) => enVentana(s).map((x) => (x.madres ? x.foto13 / x.madres : 0));
  const a = altas('alivio-L34'), b = altas('base-L34');
  const p = pruebaDeMedias(a, b);
  decir('3 bis (madres con fotosíntesis de 13 o más, 34 letras)', `${p < 0.05 ? 'LA FOTOSÍNTESIS SUBE CUANDO NO COMPITE con otras capacidades' : 'no concluyente'}: ${pct(suma(a) / a.length)} con el alivio y ${pct(suma(b) / b.length)} sin él; p = ${es(p)}. Por simulación: ${a.map(pct).join(' ')} frente a ${b.map(pct).join(' ')}`);
} else decir('3 bis', faltan('base-L34', 'alivio-L34'));

if (completas('base-L34', 'exigente-L34')) {
  const c = comparar('exigente-L34', 'base-L34');
  const foto = (s) => { const v = enVentana(s); return suma(v.map((x) => x.foto)) / suma(v.map((x) => x.madres)); };
  const sube = foto('exigente-L34') - foto('base-L34');
  let texto;
  if (sube < 1) texto = `la prueba no vale: la fotosíntesis de las madres solo cambia ${es(sube)}`;
  else if (c.p < 0.05 && c.nacimientos.desde > 1) texto = `CON MÁS FOTOSÍNTESIS (+${es(sube)}) SE CRUZA ANTES`;
  else if (c.k1 <= NADA) texto = `más fotosíntesis (+${es(sube)}) no basta, con una frontera algo más dura`;
  else texto = `no concluyente (fotosíntesis +${es(sube)})`;
  decir('4 (fotosíntesis: zona limpia más exigente)', `${texto}: ${contar(c)}`);
} else decir('4 (fotosíntesis)', faltan('base-L34', 'exigente-L34'));

// 5. ¿Nacen y no prosperan?
if (completas('base-L34', 'base-L150')) {
  const nv = (s) => suma(todo(s).map((x) => x.nuevosViables));
  const n34 = nv('base-L34'), n150 = nv('base-L150');
  const c = n34 && n150 ? cocienteDeTasas(cruces('base-L34'), n34, cruces('base-L150'), n150) : { cociente: NaN, desde: 0, hasta: Infinity };
  decir('5 (¿nacen y no prosperan?)', `${n34 < 20 ? 'no se puede decir: nacen menos de 20 crías capaces con 34 letras' : c.hasta < 1 ? 'NACEN Y PROSPERAN MENOS con 34 letras' : c.desde > 0.5 ? 'prosperan igual o más' : 'no concluyente'}: ${n34} nacidos capaces con 34 letras y ${n150} con 150; cruces por cada uno, × ${es(c.cociente)} ${entre([c.desde, c.hasta])}`);
}
console.log(`\nVeredictos (criterios fijados antes de simular)\n${veredictos.join('\n')}`);
