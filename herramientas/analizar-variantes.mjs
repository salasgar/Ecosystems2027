// Experimento 23, medida añadida después de la tanda: variantes buenas que compiten a la vez, tiempo que
// tarda una letra buena en imponerse y si la pareja es peor que quien cría. Lee lo que deja
// lanza-variantes.sh. No simula nada.
//
//   node herramientas/analizar-variantes.mjs [--crudos /tmp/eco-cola/exp23-variantes]
//        [--comprobar /tmp/eco-cola/exp23-crudos] [--salida CARPETA/resultados]
//
//   --crudos      la carpeta con los JSON o, para repetir la cuenta sin ellos, resultados/variantes-datos.json.gz
//   --comprobar  compara, campo a campo, las muestras con las de la tanda principal (los mismos mundos)
//
// Escribe variantes.txt, variantes.json y, si lee los JSON, variantes-datos.json.gz con lo que usa de ellos.

import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerArgumentos } from './argumentos.mjs';

const { opciones: o } = leerArgumentos(process.argv.slice(2), {
  crudos: '/tmp/eco-cola/exp23-variantes', comprobar: '/tmp/eco-cola/exp23-crudos',
  salida: fileURLToPath(new URL('../experimentos/23-sexo-en-el-cromosoma/resultados', import.meta.url)),
});
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const error = (v) => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length); };
const mediana = (v) => { const w = [...v].sort((a, b) => a - b); return w.length ? (w[(w.length - 1) >> 1] + w[w.length >> 1]) / 2 : NaN; };
const f = (v) => (Number.isFinite(v) ? Number(v.toPrecision(3)).toString().replace('.', ',') : '—');
const mas = (v) => `${f(media(v))} ± ${f(error(v))}`;

const series = new Map();
let muestras = 0, distintos = 0, sinPareja = 0;
const guardados = o.crudos.endsWith('.gz') ? JSON.parse(gunzipSync(readFileSync(o.crudos))) : null;
if (guardados) {
  ({ muestras, distintos, sinPareja } = guardados.comprobacion);
  for (const d of guardados.mundos) { if (!series.has(d.serie)) series.set(d.serie, []); series.get(d.serie).push(d); }
} else for (const nombre of readdirSync(o.crudos).filter((x) => x.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(join(o.crudos, nombre), 'utf8'));
  if (!series.has(d.serie)) series.set(d.serie, []);
  series.get(d.serie).push(d);
  const otro = join(o.comprobar, nombre);
  if (!existsSync(otro)) { sinPareja++; continue; }
  const b = JSON.parse(readFileSync(otro, 'utf8'));
  // La última puede caer en un día que la tanda no guardó.
  for (const m of d.muestras) {
    const n = b.muestras.find((x) => x.dia === m.dia);
    if (!n) continue;
    muestras++;
    for (const k of Object.keys(n)) if (n[k] !== m[k]) distintos++;
  }
}
for (const v of series.values()) v.sort((a, b) => a.semilla - b.semilla);

/** Días que tarda cada letra buena en pasar del 5 % o menos al 95 % o más (o a otro `corte`), y cuántas lo hacen. */
function subidas(d, corte = 0.95, desde = -1) {
  const dias = [];
  for (let k = 0; k < 26; k++) {
    let baja = null;
    for (const m of d.muestras) {
      if (m.arranque || !m.letras || m.dia <= desde) continue;
      if (m.letras[k] <= 0.05) baja = m.dia;
      else if (m.letras[k] >= corte && baja !== null) { dias.push(m.dia - baja); baja = null; }
    }
  }
  return dias;
}

const lineas = [];
const di = (t = '') => lineas.push(t);
const json = {};
di('# Experimento 23: variantes buenas a la vez (medida añadida después de la tanda principal)');
di(`# Mundos repetidos de la tanda: ${muestras} muestras comparadas, ${distintos} campos distintos${sinPareja ? `, ${sinPareja} sin pareja` : ''}`);
di('# Una media por semilla; después, media de las semillas ± error típico. Sin las muestras del arranque ni las del primer año, salvo las letras que se imponen y las parejas, que cuentan toda la simulación.');
di('\nserie | semillas | letras buenas en juego (las tiene del 5 al 95 %) | parejas de letras buenas que compiten | muestras con alguna pareja que compite | variantes mejores que la media | letras que se imponen por año | días que tardan (mediana)');
for (const [s, v] of [...series].filter(([k]) => !k.startsWith('comp'))) {
  const g = (h) => v.map((d) => media(d.muestras.filter((m) => m.dia > 356 && !m.arranque && m.letras).map(h)));
  const dias = v.flatMap((d) => subidas(d));
  const porAnio = v.map((d) => subidas(d).length / d.anios);
  json[s] = { enJuego: g((m) => m.enJuego), compiten: g((m) => m.compiten), conPareja: g((m) => (m.compiten > 0 ? 1 : 0)), mejores: g((m) => m.mejores), porAnio, medianaPorSemilla: v.map((d) => mediana(subidas(d))), dias };
  di([s, v.length, mas(json[s].enJuego), mas(json[s].compiten), mas(json[s].conPareja), mas(json[s].mejores), mas(porAnio), `${f(mediana(dias))} (${dias.length})`].join(' | '));
}
// Los tres criterios escritos en la ficha antes de abrir los resultados.
const signos = (v) => `${v.filter((x) => x > 0).length} positivas y ${v.filter((x) => x < 0).length} negativas de ${v.length}`;
di('\nCriterios (ficha, «Cuántas variantes buenas compiten a la vez»):');
for (const s of ['sigue-cambia-no', 'origen-no']) if (json[s]) {
  const parte = media(json[s].conPareja), una = json[s].compiten.filter((x) => x >= 1).length;
  const que = parte < 0.1 ? 'DICE POCO' : parte >= 0.5 && una >= Math.ceil(0.75 * json[s].compiten.length) ? 'DICE ALGO' : 'A MEDIAS';
  di(`1. ${s}: alguna pareja compite en el ${f(100 * parte)} % de las muestras; una o más de media en ${una} de ${json[s].compiten.length} semillas · ${que}${s.startsWith('origen') ? ' (apoyo)' : ''}`);
}
for (const base of ['sigue-cambia', 'origen']) for (const [a, b] of [['siempre', 'entero'], ['siempre', 'no'], ['entero', 'no']]) {
  const [x, y] = [json[`${base}-${a}`], json[`${base}-${b}`]];
  if (!x || !y) continue;
  for (const [k, nombre] of [['porAnio', 'letras que se imponen por año'], ['compiten', 'parejas que compiten'], ['mejores', 'variantes mejores que la media']]) {
    const d = x[k].map((v, i) => v - y[k][i]);
    const pareado = base === 'sigue-cambia';
    const m = media(x[k]) - media(y[k]), e = pareado ? error(d) : Math.hypot(error(x[k]), error(y[k]));
    const hacen = Math.ceil(0.75 * d.length);
    const cumple = m > 2 * e && (!pareado || d.filter((v) => v > 0).length >= hacen) ? 1 : m < -2 * e && (!pareado || d.filter((v) => v < 0).length >= hacen) ? -1 : 0;
    const decide = pareado && a === 'siempre' && b === 'entero' && k === 'porAnio';
    di(`${decide ? '2. CRITERIO ' : '   '}${base}, ${nombre}, ${a} menos ${b}: ${m > 1e-9 ? '+' : ''}${f(Math.abs(m) < 1e-9 ? 0 : m)} ± ${f(e)} (${pareado ? signos(d.map((v) => (Math.abs(v) < 1e-9 ? 0 : v))) : 'independientes'})${cumple ? ` · más de 2 errores típicos, ${cumple > 0 ? 'más' : 'menos'}` : ''}`);
  }
}
// Después de ver los datos, a propuesta de la revisión: lo mismo con otros cortes y sin el primer año.
if (['siempre', 'entero', 'no'].every((x) => series.has(`sigue-cambia-${x}`))) {
  di('\nLetras que se imponen por año en sigue-cambia, según el corte (posterior): corte | siempre menos entero | siempre menos no | entero menos no');
  const fila = (nombre, corte, desde, anios) => di([nombre, ...[['siempre', 'entero'], ['siempre', 'no'], ['entero', 'no']].map(([a, b]) => {
    const g = (x) => series.get(`sigue-cambia-${x}`).map((d) => subidas(d, corte, desde).length / anios);
    const y = g(b), d = g(a).map((v, k) => v - y[k]);
    return `${media(d) > 0 ? '+' : ''}${f(media(d))} ± ${f(error(d))} (${signos(d.map((v) => (Math.abs(v) < 1e-9 ? 0 : v)))})`;
  })].join(' | '));
  for (const corte of [0.95, 0.9, 0.8, 0.7, 0.5]) fila(`${100 * corte} %`, corte, -1, 8);
  fila('95 %, sin el primer año', 0.95, 356, 7);
  di('');
}
if (series.has('sigue-cambia-siempre')) for (const s of ['sigue-cambia-siempre', 'sigue-cambia-entero', 'origen-siempre']) if (series.has(s)) {
  const d = series.get(s).map((x) => x.donantes.diferencia / x.donantes.n);
  di(`3. ${s}: nivel de la pareja menos el de quien cría: ${mas(d)} (${signos(d)})${media(d) < -2 * error(d) && d.filter((v) => v < 0).length >= Math.ceil(0.75 * d.length) ? ' · LA PAREJA ES PEOR' : ''}`);
}
di('\nParejas, respecto a quien cría: serie | cruces | la pareja es mejor | es peor | diferencia media de nivel (fotosíntesis + reproducción) | la pareja tiene el gen del sexo | la cría se queda sin él');
for (const [s, v] of series) {
  if (!v[0].donantes?.n) continue;
  const g = (k) => v.map((d) => d.donantes[k] / d.donantes.n);
  const gen = s.startsWith('comp');
  json[`parejas ${s}`] = { mejor: g('mejor'), peor: g('peor'), diferencia: g('diferencia'), parejaConGen: g('parejaConGen'), criaSinGen: g('criaSinGen') };
  di([s, v.reduce((a, d) => a + d.donantes.n, 0), mas(g('mejor')), mas(g('peor')), mas(g('diferencia')), gen ? mas(g('parejaConGen')) : '—', gen ? mas(g('criaSinGen')) : '—'].join(' | '));
}
mkdirSync(o.salida, { recursive: true });
writeFileSync(join(o.salida, 'variantes.txt'), `${lineas.join('\n')}\n`);
writeFileSync(join(o.salida, 'variantes.json'), `${JSON.stringify(json, (k, v) => (typeof v === 'number' ? Number(v.toPrecision(5)) : v))}\n`);
if (!guardados) {
  const mundos = [...series.values()].flat().map(({ serie, semilla, anios, donantes, muestras: v }) => ({
    serie, semilla, anios, donantes, muestras: v.map(({ dia, arranque, letras, enJuego, compiten, mejores }) => ({ dia, arranque, letras, enJuego, compiten, mejores })),
  }));
  writeFileSync(join(o.salida, 'variantes-datos.json.gz'), gzipSync(JSON.stringify({ comprobacion: { muestras, distintos, sinPareja }, mundos }), { level: 9 }));
}
console.log(lineas.join('\n'));
