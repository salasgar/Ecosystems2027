// Experimento 29: cuentas hechas DESPUÉS de ver los datos, para describir lo que pasó. No deciden
// ningún veredicto (los criterios, fijados antes de la tanda, están en recursos-analisis.mjs).
//
//   node herramientas/recursos-posterior.mjs
//
// Lee resultados/medidas.tar.gz y escribe en resultados/: posterior.md (todas las cifras de la ficha que
// no están en informe.md), grupos-por-anio.csv y vuelta.csv (de los dos salen las gráficas).

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { intervalo } from './recursos-analisis.mjs';

const CARPETA = fileURLToPath(new URL('../experimentos/29-recursos-que-se-agotan/', import.meta.url));

/** Los JSON que hay dentro de un .tar.gz. */
function leerTar(archivo) {
  const b = gunzipSync(readFileSync(archivo));
  const salida = [];
  for (let p = 0; p + 512 <= b.length;) {
    const nombre = b.toString('utf8', p, p + 100).replace(/\0.*$/s, '');
    if (nombre === '') break;
    const largo = parseInt(b.toString('utf8', p + 124, p + 136), 8) || 0;
    const normal = b[p + 156] === 48 || b[p + 156] === 0; // las demás entradas son datos sobre el archivo siguiente
    if (normal && /(^|\/)[^./][^/]*\.json$/.test(nombre)) salida.push(JSON.parse(b.toString('utf8', p + 512, p + 512 + largo)));
    p += 512 + Math.ceil(largo / 512) * 512;
  }
  return salida;
}

const plan = JSON.parse(readFileSync(`${CARPETA}series.json`, 'utf8')).series;
const todas = leerTar(`${CARPETA}resultados/medidas.tar.gz`);
const sims = (serie) => todas.filter((x) => x.serie === serie).sort((a, b) => a.semilla - b.semilla);
if (todas.length !== 168) throw new Error(`Hay ${todas.length} simulaciones y tendrían que ser 168`);

const media = (v) => v.reduce((a, x) => a + x, 0) / v.length;
const num = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '–');
const pct = (v, d = 0) => `${num(100 * v, d)} %`;
const grandes = (m) => m.grupos.filter((g) => g.parte >= 0.1);
const mitad = (M) => M.slice(Math.floor(M.length / 2));
const rango = (v, d = 2) => `${num(Math.min(...v), d)} a ${num(Math.max(...v), d)}`;
const ic = (v, d = 2) => { const i = intervalo(v); return `${num(i.media, d)} [${num(i.bajo, d)}; ${num(i.alto, d)}]`; };
const T = ['# Experimento 29: cuentas posteriores a los datos', '',
  'Lo escribe `herramientas/recursos-posterior.mjs` a partir de `medidas.tar.gz`. Son descripciones, elegidas **después de ver los datos**: no deciden nada. Ocho semillas por serie. «Grupo» es siempre un grupo del 10 % de la población o más.', ''];

// 1. Cuántos grupos hay, semilla a semilla.
T.push('## Grupos en cada semilla', '', 'Muestras: las de la segunda mitad, una cada medio año. Entre semillas, en el orden de las semillas.', '',
  '| Serie | Grupos al acabar | Parte de las muestras con dos grupos o más | Veces que cambia el número de grupos entre dos muestras seguidas (media) |', '|---|---|---|---|');
for (const s of plan) {
  const v = sims(s.serie);
  const cambios = v.map((x) => { const n = mitad(x.muestras).map((m) => grandes(m).length); return n.slice(1).filter((a, k) => a !== n[k]).length; });
  T.push(`| \`${s.serie}\` | ${v.map((x) => grandes(x.muestras.at(-1)).length).join(' ')} | ${v.map((x) => pct(media(mitad(x.muestras).map((m) => (grandes(m).length >= 2 ? 1 : 0))))).join(' · ')} | ${num(media(cambios), 1)} de ${mitad(v[0].muestras).length - 1} |`);
}

// 2. Reparto de los grupos.
T.push('', '## Cómo son los grupos', '', '| Serie | Parte de cada grupo en la segunda mitad (de la menor a la mayor) | Parte del mayor al acabar (media) | Aptitud principal del centro de cada grupo al acabar |', '|---|---|---|---|');
for (const n of ['completo', 'comun', 'sin-agotar', 'desde-uno', 'comun-desde-uno', 's1.25', 's2', 'radio2', 'comida-x1.5', 'comida-x2', 'radio1-s2.25']) {
  const v = sims(n);
  const partes = v.flatMap((x) => mitad(x.muestras).flatMap((m) => grandes(m).map((g) => g.parte)));
  const fin = v.map((x) => grandes(x.muestras.at(-1)));
  T.push(`| \`${n}\` | ${rango(partes)} | ${pct(media(fin.map((g) => Math.max(...g.map((q) => q.parte)))))} | ${rango(fin.flat().map((g) => Math.max(...g.centro)))} |`);
}

// 3. Descendientes que pasan de un grupo a otro (sin contar los sueltos), con los dos grupos separados.
T.push('', '## ¿Cambian de grupo los linajes?', '', 'De los descendientes de cada grupo un año después, cuántos están en un grupo cuyo recurso principal es otro. No cuentan los que quedan sueltos ni los grupos de menos del 5 %, ni de origen ni de destino. Segunda mitad de cada simulación, salvo donde dice «entera». Los grupos se apuntan por primera vez al acabar el año 1: lo que pasa antes no se ve aquí.', '',
  '| Serie | Cambian al año | Años en que pasa alguno | Semillas en que pasa alguno |', '|---|---|---|---|');
const principal = (c) => c.indexOf(Math.max(...c));
for (const [n, entera] of [['completo'], ['completo', true], ['comun'], ['s1.25'], ['radio2'], ['s2'], ['desde-uno'], ['desde-uno', true], ['comida-x1.5'], ['comida-x2']]) {
  let hijos = 0, otros = 0, anios = 0, con = 0, semillas = 0;
  for (const x of sims(n)) {
    let alguno = 0;
    for (const a of x.anuales.slice(entera ? 0 : Math.floor(x.anuales.length / 2))) {
      if (a.antes.length < 2) continue;
      let este = 0;
      a.centrosAntes.forEach((c, q) => {
        if (a.antes[q] < 0.05 * a.N0) return;
        a.centros.forEach((d, r) => { if (a.tabla.reduce((s, f) => s + f[r], 0) < 0.05 * a.N) return; hijos += a.tabla[q][r]; if (principal(c) !== principal(d)) este += a.tabla[q][r]; });
      });
      otros += este; anios++; if (este > 0) { con++; alguno = 1; }
    }
    semillas += alguno;
  }
  T.push(`| \`${n}\`${entera ? ', entera' : ''} | ${otros} de ${hijos} (${pct(otros / hijos, 3)}) | ${con} de ${anios} | ${semillas} de 8 |`);
}

// 4. La vuelta: parte del grupo enrarecido, cuarto a cuarto, y la media en vez del que menos.
T.push('', '## La vuelta, cuarto de año a cuarto de año', '', '| Serie | Ramas | Parte antes | Parte al enrarecerlo | Un cuarto de año después | Dos años después | Un cuarto de año después, en cada rama | Recuperación media de los grupos de cada mundo, en vez de la del que menos |', '|---|---|---|---|---|---|---|---|');
const vuelta = ['serie;anio;parte;menor;mayor'];
for (const s of plan) {
  const v = sims(s.serie);
  const R = v.flatMap((x) => x.ramas.filter((r) => r.tipo === 'enrarecido').map((r) => ({ semilla: x.semilla, original: r.original, f: r.partes.map((p) => p[r.grupo]) })));
  if (!R.length) continue;
  const en = (k) => R.map((r) => r.f[k]);
  const rec = (r) => (media(r.f.slice(-4)) - r.f[0]) / (r.original - r.f[0]);
  const porMundo = v.map((x) => R.filter((r) => r.semilla === x.semilla).map(rec)).filter((q) => q.length).map(media);
  T.push(`| \`${s.serie}\` | ${R.length} | ${num(media(R.map((r) => r.original)), 3)} | ${num(media(en(0)), 3)} | ${num(media(en(1)), 3)} | ${num(media(en(8)), 3)} | ${rango(en(1), 3)} | ${ic(porMundo)}, ${porMundo.length} semillas |`);
  for (let k = 0; k < 9; k++) vuelta.push([s.serie, k / 4, media(en(k)), Math.min(...en(k)), Math.max(...en(k))].map((q) => String(q).replace('.', ',')).join(';').replace(/^([^;]*)/, s.serie));
}

// 5. Sin mutación.
const sin = sims('completo').map((x) => x.ramas.find((r) => r.tipo === 'sinMutacion').grupos.at(-1).filter((g) => g.parte >= 0.1));
T.push('', '## Diez años sin mutación, desde el final de `completo`', '', `Grupos en cada semilla: ${sin.map((g) => g.length).join(' ')}. Parte de cada grupo: ${rango(sin.flat().map((g) => g.parte))}.`);

// 6. Dieta: el grupo peor de cada serie.
T.push('', '## De qué comen los grupos de `completo` al acabar', '');
const dietas = sims('completo').flatMap((x) => { const u = x.muestras.at(-1); return grandes(u).map((g) => { const c = g.centro.map((a, q) => a ** x.parametros.exponenteRecursos * u.existencias[q]); return Math.max(...c) / c.reduce((a, b) => a + b, 0); }); });
T.push(`Calculada con el reparto medio de cada grupo y las existencias medias: parte de la comida que sale del recurso principal, en los ${dietas.length} grupos: ${rango(dietas, 3)}.`);

// Grupos por fecha, para la gráfica.
const filas = ['serie;anio;semilla;grupos'];
for (const n of ['completo', 'comun', 'sin-agotar']) for (const x of sims(n)) for (const m of x.muestras) filas.push([n, String(m.anio).replace('.', ','), x.semilla, grandes(m).length].join(';'));

writeFileSync(`${CARPETA}resultados/posterior.md`, `${T.join('\n')}\n`);
writeFileSync(`${CARPETA}resultados/grupos-por-anio.csv`, `${filas.join('\n')}\n`);
writeFileSync(`${CARPETA}resultados/vuelta.csv`, `${vuelta.join('\n')}\n`);
console.log(T.join('\n'));
