// Gráficas (SVG) del experimento 27, para la descripción que enseña la app. Salen de resultados/semillas.csv
// (luz-analisis.mjs).
//
//   node herramientas/graficas-luz.mjs
//
// El mismo estilo y los mismos colores que las de los experimentos 24 y 25: azul, naranja y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/27-competencia-por-la-luz/', import.meta.url));
const [cab, ...lineas] = readFileSync(`${CARPETA}resultados/semillas.csv`, 'utf8').trim().split('\n').map((l) => l.split(';'));
const semillas = lineas.map((f) => Object.fromEntries(cab.map((c, k) => [c, c === 'serie' ? f[k] : f[k] === '' ? NaN : Number(f[k].replace(',', '.'))])));
const de = (serie, campo) => semillas.filter((r) => r.serie === serie).map((r) => r[campo]).filter(Number.isFinite);
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .media { stroke: #1f2328; stroke-width: 2; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .g { stroke: #5d646d; stroke-dasharray: 5 4; } .fg { fill: #5d646d; }
  .punto { fill-opacity: 0.75; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; } .media { stroke: #e6e3dc; }
    .a { stroke: #338ced; } .fa { fill: #338ced; } .b { stroke: #e76624; } .fb { fill: #e76624; }
    .g { stroke: #a0a6ae; } .fg { fill: #a0a6ae; }
  }
`;
const r1 = (v) => Math.round(v * 10) / 10;
const num = (v, n = 3) => String(Number(v.toPrecision(n))).replace('.', ',').replace('-', '−');
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}>${t}</text>`;
const ANCHO = 680;
function guardar(nombre, alto, titulo, cuerpo) {
  mkdirSync(`${CARPETA}imagenes`, { recursive: true });
  writeFileSync(`${CARPETA}imagenes/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${alto}" width="${ANCHO}" height="${alto}" role="img" aria-label="${titulo}">
<title>${titulo}</title>
<style>${ESTILO}</style>
${cuerpo}
</svg>
`);
}

/** Una fila por caso y un punto por mundo. Fila: { rotulo, valores, color } o { titulo }. */
function puntos(nombre, titulo, { filas, x: [x0, x1, marcas], rotuloX, izquierda = 210, derecha = 70 }) {
  const ALTO_FILA = 27, arriba = 10;
  const base = arriba + filas.length * ALTO_FILA;
  const X = (v) => izquierda + ((v - x0) / (x1 - x0)) * (ANCHO - izquierda - derecha);
  let c = '';
  // Las rayas se cortan en los títulos, para no cruzarlos.
  for (const v of marcas) {
    filas.forEach((f, k) => { if (!f.titulo) c += `<line class="${v === x0 ? 'eje' : 'rejilla'}" x1="${r1(X(v))}" x2="${r1(X(v))}" y1="${arriba + k * ALTO_FILA}" y2="${arriba + (k + 1) * ALTO_FILA}"/>`; });
    c += texto(X(v), base + 17, num(v), 'middle', 'suave');
  }
  c += texto((izquierda + ANCHO - derecha) / 2, base + 37, rotuloX, 'middle', 'suave');
  filas.forEach((f, k) => {
    const y = arriba + (k + 0.5) * ALTO_FILA;
    if (f.titulo) { c += texto(4, y + 5, f.titulo, 'start', 'suave'); return; }
    c += texto(izquierda - 12, y + 4, f.rotulo, 'end');
    f.valores.forEach((q, i) => { c += `<circle class="punto f${f.color}" cx="${r1(X(q))}" cy="${r1(y + ((i % 3) - 1) * 4)}" r="4"/>`; });
    const m = media(f.valores);
    c += `<line class="media" x1="${r1(X(m))}" x2="${r1(X(m))}" y1="${r1(y - 10)}" y2="${r1(y + 10)}"/>${texto(ANCHO - derecha + 10, y + 4, m.toFixed(2).replace('.', ','), 'start', 'suave')}`;
  });
  guardar(nombre, base + 48, titulo, c);
}

// 1. Luz aprovechada según la captura: la misma para todos, y la que sale de la evolución.
{
  const alto = 340, izq = 44, der = 30, abajo = 46, arriba = 34;
  const X = (v) => izq + v * (ANCHO - izq - der), Y = (v) => alto - abajo - v * (alto - abajo - arriba);
  let c = texto(4, 14, 'parte de la luz que se aprovecha', 'start', 'suave');
  for (const v of [0, 0.25, 0.5, 0.75, 1]) c += `<line class="${v ? 'rejilla' : 'eje'}" x1="${izq}" x2="${ANCHO - der}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>${texto(izq - 7, Y(v) + 4, num(v), 'end', 'suave')}`;
  for (const v of [0, 0.2, 0.4, 0.6, 0.8, 1]) c += texto(X(v), alto - abajo + 17, num(v), 'middle', 'suave');
  c += texto((izq + ANCHO - der) / 2, alto - 8, 'captura: parte que toma cada uno de la luz que queda', 'middle', 'suave');
  const fijas = [0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 0.9].map((q) => [X(q), Y(media(de(`fija${q}`, 'aprovechada')))]);
  c += `<path class="linea a" d="${fijas.map((q, k) => `${k ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join('')}"/>`;
  for (const [x, y] of fijas) c += `<circle class="fa" cx="${r1(x)}" cy="${r1(y)}" r="4"/>`;
  c += texto(X(0.15) + 12, Y(0.9) - 8, 'lo mejor para todos: 0,15') + texto(X(0.42), Y(0.62), 'todos con la misma captura');
  const e = semillas.filter((r) => r.serie === 'sorteo');
  for (const r of e) c += `<circle class="punto fb" cx="${r1(X(r.captura))}" cy="${r1(Y(r.aprovechada))}" r="4"/>`;
  c += texto(X(media(de('sorteo', 'captura'))), Y(0.17), 'adonde lleva la evolución: 0,69', 'middle');
  guardar('tragedia', alto, 'Luz aprovechada según la captura. Lo mejor para todos es capturar 0,15, y se aprovecha el 90 %; la evolución lleva a 0,69, y se aprovecha el 32 %', c);
}

// 2. La captura según a quién le cae la sombra.
{
  const f = (s, rotulo, color) => ({ rotulo, color, valores: de(s, 'captura') });
  puntos('parientes', 'Captura según lo que pasa con la luz de más y dónde nacen las crías. Con las crías al lado capturan menos si se pierde; con las crías lejos, más', {
    filas: [{ titulo: 'Las crías nacen al lado: los vecinos son parientes' }, f('sorteo', 'la luz de más se pierde', 'a'), f('sorteo-vuelve', 'vuelve a la zona', 'b'),
      { titulo: 'Las crías nacen lejos: los vecinos son desconocidos' }, f('sorteo-r16', 'la luz de más se pierde', 'a'), f('sorteo-vuelve-r16', 'vuelve a la zona', 'b')],
    x: [0.6, 0.95, [0.6, 0.7, 0.8, 0.9]], rotuloX: 'captura (el eje empieza en 0,6)', izquierda: 190,
  });
}

// 3. Qué para la carrera.
{
  const f = (s, rotulo, color) => ({ rotulo, color, valores: de(s, 'gastoAltura') });
  puntos('carrera', 'Parte de lo que les sobra que gastan en altura. Cambiar el coste casi no la mueve; la suerte en el orden la baja del 99 al 7 %', {
    filas: [{ titulo: 'El más alto va siempre delante' }, f('coste0.1', 'la altura cuesta 0,1', 'a'), f('altura', 'cuesta 0,5', 'a'), f('coste5', 'cuesta 5', 'a'),
      { titulo: 'Cuesta 0,5, y la suerte también cuenta' }, f('suerte16', 'suerte 16', 'b'), f('suerte64', 'suerte 64', 'b'), f('suerte128', 'suerte 128', 'b'), f('suerte256', 'suerte 256', 'b'), f('suerte1024', 'suerte 1 024', 'b'),
      { titulo: 'La altura cuesta 0,5 y no sirve de nada' }, f('sorteo', 'orden por sorteo', 'g')],
    x: [0, 1, [0, 0.25, 0.5, 0.75, 1]], rotuloX: 'parte de lo que les sobra que gastan en altura', izquierda: 180,
  });
}
