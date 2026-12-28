// Gráficas (SVG) del experimento 26, para la descripción que enseña la app. Salen de resultados/
// (semillas.csv, anios.csv y distancia.csv, de trueque-analisis.mjs).
//
//   node herramientas/graficas-trueque.mjs
//
// El mismo estilo y los mismos colores que las de los experimentos 24, 25, 27 y 31: azul, naranja y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/26-trueque/', import.meta.url));
function leer(nombre) {
  const [cab, ...lineas] = readFileSync(`${CARPETA}resultados/${nombre}`, 'utf8').trim().split('\n').map((l) => l.split(';'));
  return lineas.map((f) => Object.fromEntries(cab.map((c, k) => [c, c === 'serie' ? f[k] : Number((f[k] ?? '').replace(',', '.'))])));
}
const semillas = leer('semillas.csv');
const anios = leer('anios.csv');
const distancia = leer('distancia.csv');

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .fina { stroke-width: 1.2; stroke-opacity: 0.7; }
  .media { stroke: #1f2328; stroke-width: 2; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .g { stroke: #5d646d; stroke-dasharray: 5 4; } .fg { fill: #5d646d; }
  .hueco { fill: none; stroke: #5d646d; stroke-width: 1.5; }
  .punto { fill-opacity: 0.75; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; } .media { stroke: #e6e3dc; }
    .a { stroke: #338ced; } .fa { fill: #338ced; } .b { stroke: #e76624; } .fb { fill: #e76624; }
    .g { stroke: #a0a6ae; } .fg { fill: #a0a6ae; } .hueco { stroke: #a0a6ae; }
  }
`;
const r1 = (v) => Math.round(v * 10) / 10;
const num = (v, n = 3) => String(Number(v.toPrecision(n))).replace('.', ',').replace('-', '−');
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}>${t}</text>`;
const linea = (pts, clase) => `<path class="linea ${clase}" d="${pts.map((q, k) => `${k ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join('')}"/>`;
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
/** Ejes con el vertical de y0 a y1. Devuelve las dos escalas y lo dibujado. */
function ejes({ alto, x0, x1, marcasX, y0, y1, marcasY, rotuloX, rotuloY, izq = 48, der = 24, arriba = 30, abajo = 46 }) {
  const X = (v) => izq + ((v - x0) / (x1 - x0)) * (ANCHO - izq - der);
  const Y = (v) => alto - abajo - ((v - y0) / (y1 - y0)) * (alto - abajo - arriba);
  let c = texto(4, 14, rotuloY, 'start', 'suave');
  for (const v of marcasY) c += `<line class="${v === y0 || v === 0 ? 'eje' : 'rejilla'}" x1="${izq}" x2="${ANCHO - der}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>${texto(izq - 7, Y(v) + 4, num(v), 'end', 'suave')}`;
  for (const v of marcasX) c += texto(X(v), alto - abajo + 17, num(v), 'middle', 'suave');
  return { X, Y, c: c + texto((izq + ANCHO - der) / 2, alto - 8, rotuloX, 'middle', 'suave') };
}
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;

// 1. En el tiempo, desde 0 y desde 1, con contraste 0,8 y 0,6.
{
  const { X, Y, c: e } = ejes({ alto: 320, x0: 0, x1: 12, marcasX: [0, 2, 4, 6, 8, 10, 12], y0: 0, y1: 1, marcasY: [0, 0.25, 0.5, 0.75, 1], rotuloX: 'años', rotuloY: 'disposición al trueque junto a la frontera (media de 12 mundos)', der: 150 });
  let c = e;
  for (const [serie, inicio, clase] of [['c0.8', 0, 'a'], ['desde1-c0.8', 1, 'a'], ['c0.6', 0, 'b'], ['desde1-c0.6', 1, 'b']]) {
    c += linea([[X(0), Y(inicio)], ...anios.filter((r) => r.serie === serie).map((r) => [X(r.anio - 0.5), Y(r.disposicionF)])], clase);
  }
  const n = anios.filter((r) => r.serie === 'c0.8');
  c += linea([[X(0), Y(0)], ...n.map((r) => [X(r.anio - 0.5), Y(r.testigoF)])], 'g');
  c += texto(X(11.7), Y(0.65) + 4, 'contraste 0,8') + texto(X(11.7), Y(0.45) + 4, 'gen que no hace nada', 'start', 'suave') + texto(X(11.7), Y(0.3) + 4, 'contraste 0,6');
  guardar('tiempo', 320, 'Disposición junto a la frontera año a año. Con contraste 0,8 acaba en 0,63 a 0,66 empiece en 0 o en 1; con 0,6 acaba en 0,31 en los dos casos', c);
}

// 2. El umbral: exceso sobre el testigo según el contraste, mundo a mundo.
{
  const { X, Y, c: e } = ejes({ alto: 320, x0: -0.05, x1: 0.95, marcasX: [0, 0.2, 0.4, 0.6, 0.7, 0.8, 0.9], y0: -0.4, y1: 0.6, marcasY: [-0.4, -0.2, 0, 0.2, 0.4, 0.6], rotuloX: 'contraste entre las dos mitades (0: los dos minerales por igual en todas partes)', rotuloY: 'disposición junto a la frontera, menos la del gen que no hace nada' });
  let c = e;
  const medias = [];
  for (const [serie, x] of [['c0', 0], ['c0.4', 0.4], ['c0.6', 0.6], ['c0.7', 0.7], ['c0.8', 0.8], ['c0.9', 0.9]]) {
    const v = semillas.filter((r) => r.serie === serie).map((r) => r.excesoF);
    medias.push([X(x), Y(media(v))]);
    v.forEach((y, k) => { c += `<circle class="punto fa" cx="${r1(X(x) + (k - 5.5) * 1.6)}" cy="${r1(Y(y))}" r="3.2"/>`; });
  }
  c += linea(medias, 'media') + texto(X(0.02), Y(0.12), 'por encima de 0, el trueque compensa') + texto(X(0.02), Y(-0.33), 'por debajo, cuesta más de lo que da');
  guardar('umbral', 320, 'Disposición sobre su testigo según el contraste. Con 0,7 o menos queda por debajo de 0; con 0,8 y 0,9, por encima', c);
}

// 3. Según la distancia a la frontera, con el tablero lleno y con huecos.
{
  const { X, Y, c: e } = ejes({ alto: 320, x0: 1, x1: 16, marcasX: [1, 2, 4, 6, 8, 10, 12, 14, 16], y0: 0, y1: 1, marcasY: [0, 0.25, 0.5, 0.75, 1], rotuloX: 'columnas hasta la frontera (1: la que la toca)', rotuloY: 'disposición al trueque (media de 12 mundos)', der: 160 });
  let c = e;
  for (const [serie, campo, clase] of [['huecos', 'disposicion', 'b'], ['c0.8', 'disposicion', 'a'], ['c0.8', 'testigo', 'g'], ['sin-efecto', 'disposicion', 'media']]) {
    c += linea(distancia.filter((r) => r.serie === serie).map((r) => [X(r.distancia), Y(r[campo])]), clase);
  }
  c += texto(X(16) + 8, Y(0.79) + 4, 'con huecos') + texto(X(16) + 8, Y(0.395) + 4, 'tablero lleno') + texto(X(16) + 8, Y(0.49) + 4, 'gen que no hace nada', 'start', 'suave') + texto(X(16) + 8, Y(0.31) + 4, 'lleno, sin mover nada');
  guardar('distancia', 320, 'Disposición según la distancia a la frontera. Con el tablero lleno solo sube cerca de la frontera; con huecos, en todas partes', c);
}
