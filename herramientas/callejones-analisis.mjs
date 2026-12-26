// Análisis del experimento 18 (callejones evolutivos): aplica los criterios de la ficha a las series
// de herramientas/callejones.mjs y dibuja las gráficas (SVG).
//
//   node herramientas/callejones-analisis.mjs [carpeta de resultados] [carpeta de imágenes]
//
// Lee los .csv que deja experimentos/18-callejones/lanza.sh. Vale con la tanda a medias.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cifras as f } from './argumentos.mjs';

const E = fileURLToPath(new URL('../experimentos/18-callejones/', import.meta.url));
const R = process.argv[2] ?? `${E}resultados`;
const I = process.argv[3] ?? `${E}imagenes`;
const LARGO = 17; // letras de un gen
const LETRAS = { azar: 68 }; // letras del cromosoma en cada bloque; en los demás, 150
const REGLAS = ['mejor', 'suma'];

const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
const error = (v) => { const m = media(v); return v.length < 2 ? NaN : Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length); };
const mas = (v) => `${f(media(v), 3)} ± ${f(error(v), 2)}`.replaceAll('.', ',');
const num = (t) => (t === '' ? NaN : Number(t.replace(',', '.')));
const siNo = (x) => (x ? 'SÍ' : 'NO');

/** Series de un bloque: { anios, semillas, serie(historia, regla, semilla) }, o null si no está. */
function leer(bloque) {
  const ruta = `${R}/${bloque}.csv`;
  if (!existsSync(ruta)) return null;
  const [cab, ...filas] = readFileSync(ruta, 'utf8').trim().split('\n').map((l) => l.split(';'));
  const series = new Map();
  for (const v of filas) {
    const m = Object.fromEntries(cab.map((c, k) => [c, k < 2 ? v[k] : num(v[k])]));
    const clave = `${m.historia}/${m.copias}/${m.semilla}`;
    if (!series.has(clave)) series.set(clave, []);
    series.get(clave).push(m);
  }
  return {
    bloque, L: LETRAS[bloque] ?? 150,
    anios: Math.max(...[...series.values()].flat().map((m) => m['año'])),
    semillas: [...new Set([...series.keys()].map((k) => Number(k.split('/')[2])))].sort((a, b) => a - b),
    serie: (h, r, s) => series.get(`${h}/${r}/${s}`) ?? [],
  };
}
/** Media de un campo en la cuarta parte `q` (1 a 4) de la simulación. */
const cuarto = (b, h, r, s, campo, q) => media(b.serie(h, r, s).filter((m) => m['año'] > ((q - 1) * b.anios) / 4 && m['año'] <= (q * b.anios) / 4 + 1e-9 && m.N > 0).map((m) => (typeof campo === 'function' ? campo(m) : m[campo])));
const hueco = (b, r, q, semillas = b.semillas) => semillas.map((s) => cuarto(b, 'libre', r, s, 'F', q) - cuarto(b, 'pegado', r, s, 'F', q));
const sePisan = (m, L) => m.separacion >= 0 && Math.min(m.separacion, L - m.separacion) < LARGO;

/** Si un linaje ha salido del callejón cambiando un gen de sitio, y desde qué año lo está sin volver a entrar. */
function salida(b, h, r, s) {
  const serie = b.serie(h, r, s);
  const fuera = (m) => m.separacion >= 0 && !sePisan(m, b.L);
  const ultima = serie.filter((m) => m['año'] > 0.75 * b.anios);
  if (!(ultima.filter(fuera).length > ultima.length / 2)) return null;
  let k = serie.length - 1;
  while (k > 0 && fuera(serie[k - 1])) k--;
  return serie[fuera(serie.at(-1)) ? k : serie.findIndex(fuera)]['año'];
}

const L = [];
const di = (...x) => L.push(x.join(''));
di('Análisis del experimento 18 con los criterios de la ficha. «Hueco»: nivel de fotosíntesis del libre menos el del pegado, por parejas de semilla.');
const bloques = Object.fromEntries(['d10', 'd12', 'd14', 'tabla-1', 'tabla-2', 'tabla-5', 'largo', 'azar'].map((n) => [n, leer(n)]));

for (const n of ['d10', 'd12', 'd14', 'tabla-1', 'tabla-2', 'tabla-5', 'largo']) {
  const b = bloques[n];
  if (!b) { di('', `== ${n}: no está`); continue; }
  const inicial = b.serie('pegado', 'mejor', b.semillas[0])[0].F;
  di('', `== ${n}: ${b.semillas.length} semillas, ${b.anios} años, nivel de partida de la fotosíntesis ${f(inicial)} (hueco máximo posible, ${f(14 - inicial)})`);
  for (const r of REGLAS) {
    di(`  hueco con «${r}» por cuartas partes: ${[1, 2, 3, 4].map((q) => mas(hueco(b, r, q))).join(' | ')}`);
    di(`    por semilla, última cuarta parte: ${hueco(b, r, 4).map((x) => f(x)).join('  ')}`);
    for (const h of ['pegado', 'libre']) {
      const de = (c) => mas(b.semillas.map((s) => cuarto(b, h, r, s, c, 4)));
      const salidas = b.semillas.map((s) => [s, salida(b, h, r, s)]).filter((x) => x[1] !== null);
      di(`    ${h}: fotosíntesis ${de('F')} · mejor copia ${de('mejorF')} · copias ${de('copiasF')} · reproducción ${de('R')} · copias ${de('copiasR')} · sin efecto ${de('sin')} · organismos ${de('N')}`);
      if (h === 'pegado') di(`    han salido cambiando un gen de sitio: ${salidas.length} de ${b.semillas.length}${salidas.length ? ` (semilla: año) ${salidas.map(([s, a]) => `${s}: ${f(a)}`).join(', ')}` : ''}`);
    }
  }
  const [m4, m2] = [hueco(b, 'mejor', 4), hueco(b, 'mejor', 2)];
  const s4 = hueco(b, 'suma', 4);
  const abre = m4.map((x, k) => x - s4[k]);
  const hay = media(m4) > 2 * error(m4);
  di(`  ¿Hay callejón? ${siNo(hay && media(m4) >= media(m2) / 2)} (hueco ${f(media(m4) / error(m4), 2)} veces su error típico; es ${f(media(m4) / media(m2), 2)} veces el de la segunda cuarta parte)`);
  di(`  ¿La suma abre la salida? ${siNo(media(abre) > 2 * error(abre))} (diferencia ${mas(abre)}). ¿Del todo? ${siNo(media(abre) > 2 * error(abre) && media(s4) < 0.5)} (hueco con la suma ${mas(s4)})`);
  for (const r of REGLAS) {
    const cambio = hueco(b, r, 4).map((x, k) => x - hueco(b, r, 3)[k]);
    di(`  ¿Sigue cambiando el hueco con «${r}»? ${siNo(Math.abs(media(cambio)) > 2 * error(cambio))} (última cuarta parte menos la tercera: ${mas(cambio)})`);
  }
}

if (bloques.d10 && bloques.d14) {
  di('', '== La distancia entre los genes (última cuarta parte, semillas 1 a 6)');
  for (const r of REGLAS) {
    for (const n of ['d10', 'd12', 'd14']) {
      const b = bloques[n];
      if (!b) continue;
      const h = hueco(b, r, 4, bloques.d14.semillas);
      di(`  «${r}», ${n.slice(1)} letras: hueco ${mas(h)} · ${f((100 * media(h)) / (14 - b.serie('pegado', r, b.semillas[0])[0].F), 2)} % del máximo posible`);
    }
    const d = hueco(bloques.d10, r, 4, bloques.d14.semillas).map((x, k) => x - hueco(bloques.d14, r, 4)[k]);
    di(`  «${r}»: el de 10 menos el de 14, ${mas(d)}. ¿Depende de la distancia? ${siNo(media(d) > 2 * error(d))}`);
  }
}

const alAzar = [];
if (bloques.azar) {
  const b = bloques.azar;
  di('', `== Sembrando al azar (${b.semillas.length} semillas, ${b.L} letras). Grupos, los de azar.txt: según la separación la primera vez, acabado el arranque, que más de la mitad tiene los dos genes a la misma distancia`);
  const texto = readFileSync(`${R}/azar.txt`, 'utf8').split('\n').map((l) => l.split(' | '));
  for (const r of REGLAS) {
    const grupos = { si: [], no: [] };
    for (const s of b.semillas) {
      const fila = texto.find((v) => v.length > 8 && v[0] === r && v[1] === String(s));
      const g = fila?.[5];
      if (!grupos[g]) continue;
      const x = { s, F: cuarto(b, 'azar', r, s, 'F', 4), R: cuarto(b, 'azar', r, s, 'R', 4), sale: g === 'si' ? salida(b, 'azar', r, s) : null };
      grupos[g].push(x); alAzar.push({ r, g, ...x });
    }
    for (const g of ['si', 'no']) {
      const v = grupos[g];
      di(`  «${r}», ${g === 'si' ? 'se pisan' : 'no se pisan'}: ${v.length} semillas (${v.map((x) => x.s).join(', ')}) · fotosíntesis ${mas(v.map((x) => x.F))} · reproducción ${mas(v.map((x) => x.R))} · suma ${mas(v.map((x) => x.F + x.R))}${g === 'si' ? ` · han dejado de pisarse ${v.filter((x) => x.sale !== null).length}` : ''}`);
    }
    const [a, c] = ['si', 'no'].map((g) => grupos[g].map((x) => x.F + x.R));
    const d = media(c) - media(a); const e = Math.hypot(error(a), error(c));
    const bastan = a.length >= 4 && c.length >= 4;
    di(`    diferencia de la suma: ${f(d)} ± ${f(e, 2)}. ${r === 'mejor' ? `¿Salen solos? ${bastan ? siNo(d > 2 * e) : 'no se puede decir (menos de 4 semillas en un grupo)'}` : ''}`);
  }
}
console.log(L.join('\n').replace(/(\d)\.(\d)/g, '$1,$2'));

// ---------------------------------------------------------------- Gráficas

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; } .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; } .error { stroke: #1f2328; stroke-width: 1.5; }
  .linea { fill: none; stroke-width: 2.2; stroke-linejoin: round; } .fina { fill: none; stroke-width: 1; opacity: 0.3; }
  .libre { stroke: #257de0; } .pegado { stroke: #f47230; } .flibre { fill: #257de0; } .fpegado { fill: #f47230; }
  .fmejor { fill: #6b4fb3; } .fsuma { fill: #008a17; } .fondo { fill: #ece9e1; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .error { stroke: #e6e3dc; }
    .libre { stroke: #338ced; } .pegado { stroke: #e76624; } .flibre { fill: #338ced; } .fpegado { fill: #e76624; }
    .fmejor { fill: #a68bea; } .fsuma { fill: #0aac23; } .fondo { fill: #2a2f36; }
  }`;
const r1 = (v) => Math.round(v * 10) / 10;
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}" class="${clase}">${t}</text>`;
const guardar = (nombre, w, h, titulo, cuerpo) => {
  mkdirSync(I, { recursive: true });
  writeFileSync(`${I}/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${titulo}">\n<title>${titulo}</title>\n<style>${ESTILO}</style>\n${cuerpo}\n</svg>\n`);
};
const NOMBRE = { mejor: 'Cuenta solo la mejor copia', suma: 'Las copias se suman' };

// 1. El nivel de fotosíntesis con los años, con las dos reglas.
function historia(bloque, nombre) {
  const b = bloques[bloque];
  if (!b) return;
  const w = 720, h = 330, ancho = 290, arriba = 62, abajo = 46;
  const y = (v) => h - abajo - ((v - 6) / 8) * (h - arriba - abajo);
  let s = texto(10, 20, 'Nivel medio de fotosíntesis con los años (una línea fina por semilla)', 'start', 'titulo');
  REGLAS.forEach((r, k) => {
    const x0 = 36 + k * (ancho + 26);
    const x = (v) => x0 + (v / b.anios) * ancho;
    s += texto(x0, 46, NOMBRE[r], 'start', 'suave');
    for (let v = 6; v <= 14; v += 2) s += `<line x1="${x0}" x2="${x0 + ancho}" y1="${r1(y(v))}" y2="${r1(y(v))}" class="rejilla"/>${k === 0 ? texto(x0 - 6, y(v) + 4, v, 'end', 'suave') : ''}`;
    for (let v = 0; v <= b.anios; v += b.anios / 4) s += texto(x(v), h - abajo + 16, v, 'middle', 'suave');
    s += texto(x0 + ancho / 2, h - 10, 'años', 'middle', 'suave');
    const camino = (q) => q.map(([a, v], i) => `${i ? 'L' : 'M'}${r1(x(a))},${r1(y(v))}`).join('');
    for (const his of ['libre', 'pegado']) {
      const lineas = b.semillas.map((sem) => b.serie(his, r, sem).filter((m) => m.N > 0).map((m) => [m['año'], m.F]));
      for (const l of lineas) s += `<path d="${camino(l)}" class="fina ${his}"/>`;
      const n = Math.min(...lineas.map((l) => l.length));
      const m = Array.from({ length: n }, (_, i) => [lineas[0][i][0], media(lineas.map((l) => l[i][1]))]);
      s += `<path d="${camino(m)}" class="linea ${his}"/>`;
      if (k === 1) s += texto(x0 + ancho + 5, y(m[n - 1][1]) + (his === 'libre' ? -2 : 10), his);
    }
  });
  guardar(nombre, w, h, 'Nivel de fotosíntesis con los años del linaje pegado y del libre, con las dos reglas', s);
}
historia('d10', 'historia');
if (bloques.largo) historia('largo', 'historia-larga');

// 2. El hueco según la distancia.
if (bloques.d10 && bloques.d12 && bloques.d14) {
  const w = 620, h = 300, izq = 48, abajo = 48, arriba = 58;
  const grupos = ['d10', 'd12', 'd14'].map((n) => [n, REGLAS.map((r) => hueco(bloques[n], r, 4, bloques.d14.semillas))]);
  const valores = grupos.flatMap((g) => g[1].flat());
  const tope = Math.ceil(Math.max(...valores)), suelo = Math.floor(Math.min(0, ...valores));
  const y = (v) => h - abajo - ((v - suelo) / (tope - suelo)) * (h - arriba - abajo);
  let s = texto(10, 20, 'Hueco entre el libre y el pegado, en niveles de fotosíntesis (última cuarta parte)', 'start', 'titulo');
  s += `<circle cx="${izq + 6}" cy="38" r="5" class="fmejor"/>${texto(izq + 16, 42, NOMBRE.mejor)}<circle cx="${izq + 206}" cy="38" r="5" class="fsuma"/>${texto(izq + 216, 42, NOMBRE.suma)}`;
  for (let v = suelo; v <= tope; v++) s += `<line x1="${izq}" x2="${w - 16}" y1="${r1(y(v))}" y2="${r1(y(v))}" class="rejilla"/>${texto(izq - 6, y(v) + 4, v, 'end', 'suave')}`;
  grupos.forEach(([n, dos], k) => {
    const cx = izq + ((k + 0.5) * (w - 16 - izq)) / 3;
    s += texto(cx, h - abajo + 18, `${n.slice(1)} letras`, 'middle');
    dos.forEach((v, j) => {
      const x = cx + (j ? 28 : -28); const c = j ? 'fsuma' : 'fmejor';
      v.forEach((q, i) => { s += `<circle cx="${r1(x - 10 + i * 4)}" cy="${r1(y(q))}" r="2.5" class="${c}" opacity="0.45"/>`; });
      s += `<line x1="${x + 18}" x2="${x + 18}" y1="${r1(y(media(v) - error(v)))}" y2="${r1(y(media(v) + error(v)))}" class="error"/><circle cx="${x + 18}" cy="${r1(y(media(v)))}" r="5" class="${c}"/>`;
    });
  });
  s += texto((izq + w - 16) / 2, h - 10, 'de un gen a otro (con 17 no se pisan)', 'middle', 'suave');
  guardar('distancia', w, h, 'Hueco según la distancia entre los dos genes, con las dos reglas', s);
}

// 3. Las dos partidas, dibujadas.
{
  const w = 720, h = 150, x = (v) => 90 + v * 4, d = 10;
  let s = texto(10, 20, 'Los dos cromosomas de partida (150 letras, que en realidad se cierran en círculo)', 'start', 'titulo');
  [['pegado', 44, d], ['libre', 88, 75]].forEach(([nombre, y, rep]) => {
    s += texto(80, y + 15, nombre, 'end') + `<rect x="${x(0)}" y="${y}" width="600" height="20" class="fondo"/>`;
    s += `<rect x="${x(0)}" y="${y}" width="${4 * d}" height="20" class="flibre"/><rect x="${x(rep)}" y="${y}" width="${4 * LARGO}" height="20" class="fpegado"/>`;
    if (nombre === 'libre') s += `<rect x="${x(d)}" y="${y + 1}" width="${4 * (LARGO - d)}" height="18" fill="none" stroke-dasharray="3 3" class="libre"/>`;
  });
  s += `<rect x="90" y="124" width="11" height="11" class="flibre"/>${texto(106, 134, 'fotosíntesis (10 letras de 17)')}<rect x="300" y="124" width="11" height="11" class="fpegado"/>${texto(316, 134, 'reproducción (entera)')}<rect x="470" y="124" width="11" height="11" fill="none" stroke-dasharray="3 3" class="libre"/>${texto(486, 134, 'sitio para las 7 que faltan')}`;
  guardar('partidas', w, h, 'Cromosomas de partida: en el pegado, la reproducción ocupa el sitio de las siete letras que le faltan a la fotosíntesis; en el libre está lejos', s);
}
