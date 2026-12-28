// Compara las series del experimento 19 (longitud del cromosoma): tabla, prueba de si hay una
// longitud a la que se llega se parta de donde se parta, y dos gráficas (SVG).
//
//   node herramientas/comparar-longitud.mjs [carpeta de resultados] [carpeta de imágenes]
//
// Lee los .json y .csv que escribe herramientas/series-longitud.sh. Vale con el lote a medias.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cifras as f } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

// El cuerpo va sin sangrar para que se lea igual que cuando era el guion entero.
export async function programa(argumentos) {
const E = fileURLToPath(new URL('../experimentos/19-longitud-del-cromosoma/', import.meta.url));
const R = argumentos[0] ?? `${E}resultados`;
const I = argumentos[1] ?? `${E}imagenes`;

const SERIES = [
  ['solo-luz', 'Solo fotosíntesis'], ['base', 'Cinco capacidades (base)'], ['toxicos', 'Con dos tóxicos'], ['nutrientes', 'Con dos nutrientes'],
  ['mas-luz', 'Doble de luz'], ['poco-recambio', 'Poca mortalidad'],
  ['gratis', 'Letras gratis'], ['coste-0.005', 'Gasto 0,005 por letra'], ['coste-0.02', 'Gasto 0,02 por letra'], ['solo-luz-gratis', 'Solo fotosíntesis, gratis'], ['solo-luz-coste-0.02', 'Solo fotosíntesis, gasto 0,02'],
  ['desde-20', 'Empezando en 20 letras'], ['desde-80', 'Empezando en 80 letras'],
];
const DISTANCIA_MAXIMA = 0.15; // criterio de la ficha

const validos = (v) => v.filter(Number.isFinite);
const media = (v) => { const w = validos(v); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN; };
const error = (v) => {
  const w = validos(v);
  if (w.length < 2) return NaN;
  const m = media(w);
  return Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / (w.length - 1) / w.length);
};
const mas = (v, n = 3) => (validos(v).length ? `${f(media(v), n)} ± ${f(error(v), 2)}` : '—').replaceAll('.', ',');

const datos = new Map();
for (const [clave] of SERIES) {
  const ruta = `${R}/${clave}.json`;
  if (existsSync(ruta)) datos.set(clave, JSON.parse(readFileSync(ruta, 'utf8')));
}
const de = (clave, g) => (datos.get(clave)?.resumenes ?? []).map((r) => { const x = g(r); return x === null ? NaN : x; });

console.log('serie | semillas vivas | letras | útiles | de más | deriva | capacidades que se tienen | muertes por depredación | ocupación');
for (const [clave, nombre] of SERIES) {
  if (!datos.has(clave)) { console.log(`${nombre} | sin terminar`); continue; }
  const todas = datos.get(clave).resumenes;
  const vivas = todas.filter((r) => Number.isFinite(r.letras)).length;
  // Capacidades por organismo: suma de las fracciones que tienen cada una (sin la que no hace nada).
  const cuantas = de(clave, (r) => Object.entries(r.con).reduce((a, [c, v]) => a + (c === 'neutra' || v === null ? 0 : v), 0));
  console.log([nombre, `${vivas} de ${todas.length}`, mas(de(clave, (r) => r.letras)), mas(de(clave, (r) => r.utiles)), mas(de(clave, (r) => r.deMas)),
    mas(de(clave, (r) => r.deriva), 2), mas(cuantas.map((x) => (x > 0 ? x : NaN))), mas(de(clave, (r) => r.depredacion), 2), mas(de(clave, (r) => r.ocupacion), 2)].join(' | '));
}

console.log('\nPor semilla, letras en el último cuarto:');
for (const [clave, nombre] of SERIES) if (datos.has(clave)) console.log(`${nombre}: ${de(clave, (r) => r.cuartos[3]).map((x) => f(x)).join(', ')}`);

console.log('\n¿Se llega a lo mismo partiendo de 20, 40 y 80 letras? (último cuarto)');
const partidas = [['desde-20', 20], ['base', 40], ['desde-80', 80]].filter(([c]) => datos.has(c));
let coinciden = partidas.length === 3;
for (let a = 0; a < partidas.length; a++) {
  for (let b = a + 1; b < partidas.length; b++) {
    const [x, y] = [partidas[a], partidas[b]].map(([c]) => de(c, (r) => r.cuartos[3]));
    const d = Math.abs(media(x) - media(y));
    const e = Math.hypot(error(x), error(y));
    const relativa = d / ((media(x) + media(y)) / 2);
    const bien = d < 2 * e && relativa < DISTANCIA_MAXIMA;
    if (!bien) coinciden = false;
    console.log(`desde ${partidas[a][1]}: ${mas(x)} · desde ${partidas[b][1]}: ${mas(y)} · diferencia ${f(d)} (${f(d / e, 2)} errores típicos, ${f(100 * relativa, 2)} %): ${bien ? 'coinciden' : 'NO coinciden'}`);
  }
}
console.log(partidas.length < 3 ? 'Faltan series.' : coinciden ? 'Veredicto: hay una longitud óptima según el criterio de la ficha.' : 'Veredicto: con el criterio de la ficha NO se ha encontrado un óptimo único.');

// ---------------------------------------------------------------- Gráficas

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; } .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; } .eje { stroke: #8f949b; } .error { stroke: #1f2328; stroke-width: 1.5; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; } .fina { fill: none; stroke-width: 1; opacity: 0.35; }
  .util { fill: #257de0; } .mas { fill: #b9bec5; }
  .p0 { stroke: #257de0; } .p1 { stroke: #f47230; } .p2 { stroke: #008a17; } .f0 { fill: #257de0; } .f1 { fill: #f47230; } .f2 { fill: #008a17; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; } .error { stroke: #e6e3dc; }
    .util { fill: #338ced; } .mas { fill: #5b626b; }
    .p0 { stroke: #338ced; } .p1 { stroke: #e76624; } .p2 { stroke: #0aac23; } .f0 { fill: #338ced; } .f1 { fill: #e76624; } .f2 { fill: #0aac23; }
  }`;
const r1 = (v) => Math.round(v * 10) / 10;
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}" class="${clase}">${t}</text>`;
const guardar = (nombre, w, h, titulo, cuerpo) => {
  mkdirSync(I, { recursive: true });
  writeFileSync(`${I}/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${titulo}">\n<title>${titulo}</title>\n<style>${ESTILO}</style>\n${cuerpo}\n</svg>\n`);
};
/** Paso redondo para que salgan unas seis marcas. */
const pasoDe = (maximo) => [5, 10, 20, 25, 50, 100, 200].find((p) => maximo / p <= 7) ?? 500;

// 1. Letras útiles y de más en cada ecosistema.
{
  const filas = SERIES.filter(([c]) => datos.has(c) && !c.startsWith('desde') && validos(de(c, (r) => r.letras)).length > 0);
  const w = 720, izq = 200, der = 60, alto = 28, h = 62 + filas.length * alto + 40;
  const tope = Math.max(...filas.map(([c]) => media(de(c, (r) => r.letras)) + (error(de(c, (r) => r.letras)) || 0))) * 1.08;
  const x = (v) => izq + (v / tope) * (w - izq - der);
  const anios = datos.get(filas[0][0]).anios;
  let s = texto(10, 20, `Letras del cromosoma en cada ecosistema (años ${anios / 2} a ${anios})`, 'start', 'titulo');
  s += `<rect x="${izq}" y="32" width="11" height="11" class="util"/>${texto(izq + 16, 42, 'útiles')}<rect x="${izq + 70}" y="32" width="11" height="11" class="mas"/>${texto(izq + 86, 42, 'de más')}`;
  const p = pasoDe(tope), base = 56 + filas.length * alto;
  for (let v = 0; v <= tope; v += p) s += `<line x1="${r1(x(v))}" x2="${r1(x(v))}" y1="52" y2="${base}" class="rejilla"/>${texto(x(v), base + 16, v, 'middle', 'suave')}`;
  filas.forEach(([c, nombre], k) => {
    const y = 56 + k * alto;
    const L = media(de(c, (r) => r.letras)), u = media(de(c, (r) => r.utiles)), e = error(de(c, (r) => r.letras)) || 0;
    s += texto(izq - 8, y + 16, nombre, 'end');
    s += `<rect x="${izq}" y="${y + 3}" width="${r1(x(u) - izq)}" height="18" class="util"/><rect x="${r1(x(u) + 1)}" y="${y + 3}" width="${r1(Math.max(0, x(L) - x(u) - 1))}" height="18" class="mas"/>`;
    s += `<line x1="${r1(x(L - e))}" x2="${r1(x(L + e))}" y1="${y + 12}" y2="${y + 12}" class="error"/>${texto(x(L + e) + 6, y + 16, f(L, 3).replace('.', ','))}`;
  });
  s += texto((izq + w - der) / 2, base + 33, 'letras', 'middle', 'suave');
  guardar('ecosistemas', w, h, 'Letras útiles y de más del cromosoma en cada ecosistema', s);
}

// 2. La longitud con los años según la de partida.
if (partidas.length > 0) {
  const w = 720, h = 340, m = { a: 48, b: 40, i: 48, d: 110 };
  const series = partidas.map(([c, L]) => {
    const [cab, ...filas] = readFileSync(`${R}/${c}.csv`, 'utf8').trim().split('\n').map((l) => l.split(';'));
    const col = (n) => cab.indexOf(n);
    const num = (t) => Number(t.replace(',', '.'));
    const porSemilla = new Map();
    for (const v of filas) {
      if (v[col('letras')] === '') continue;
      if (!porSemilla.has(v[0])) porSemilla.set(v[0], []);
      porSemilla.get(v[0]).push([num(v[col('anio')]), num(v[col('letras')])]);
    }
    return { L, lineas: [...porSemilla.values()] };
  });
  const puntos = series.flatMap((q) => q.lineas.flat());
  const X = Math.max(...puntos.map((q) => q[0])), Y = Math.max(...puntos.map((q) => q[1])) * 1.05;
  const x = (v) => m.i + (v / X) * (w - m.i - m.d), y = (v) => h - m.b - (v / Y) * (h - m.a - m.b);
  let s = texto(10, 20, 'Longitud media del cromosoma según las letras del principio (base; una línea fina por semilla)', 'start', 'titulo');
  const p = pasoDe(Y);
  for (let v = 0; v <= Y; v += p) s += `<line x1="${m.i}" x2="${w - m.d}" y1="${r1(y(v))}" y2="${r1(y(v))}" class="rejilla"/>${texto(m.i - 6, y(v) + 4, v, 'end', 'suave')}`;
  for (let v = 0; v <= X + 0.01; v += 10) s += texto(x(v), h - m.b + 16, v, 'middle', 'suave');
  s += texto((m.i + w - m.d) / 2, h - 8, 'años', 'middle', 'suave') + texto(10, 38, 'letras', 'start', 'suave');
  const finales = [];
  series.forEach(({ L, lineas }, k) => {
    const camino = (q) => q.map(([a, b], i) => `${i ? 'L' : 'M'}${r1(x(a))},${r1(y(b))}`).join('');
    for (const l of lineas) s += `<path d="${camino(l)}" class="fina p${k}"/>`;
    const n = Math.min(...lineas.map((l) => l.length));
    const mediaL = Array.from({ length: n }, (_, i) => [lineas[0][i][0], media(lineas.map((l) => l[i][1]))]);
    s += `<path d="${camino(mediaL)}" class="linea p${k}"/>`;
    finales.push({ k, L, y: y(mediaL[n - 1][1]) });
  });
  finales.sort((a, b) => a.y - b.y).forEach((q, i, v) => { if (i > 0) q.y = Math.max(q.y, v[i - 1].y + 15); });
  for (const q of finales) s += `<circle cx="${w - m.d + 10}" cy="${r1(q.y)}" r="4" class="f${q.k}"/>${texto(w - m.d + 18, q.y + 4, `desde ${q.L}`)}`;
  guardar('partidas', w, h, 'Longitud media del cromosoma con los años, según la longitud de partida', s);
}
}

if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
