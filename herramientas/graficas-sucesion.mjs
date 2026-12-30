// Gráficas (SVG) del experimento 30, para la descripción que enseña la app. Salen de resultados/semillas.csv
// y resultados/franjas.csv (sucesion-analisis.mjs).
//
//   node herramientas/graficas-sucesion.mjs
//
// El mismo estilo y los mismos colores que las de los experimentos 24, 25 y 27: azul, naranja y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/30-sucesion-ecologica/', import.meta.url));
function leer(nombre) {
  const [cab, ...lineas] = readFileSync(`${CARPETA}resultados/${nombre}`, 'utf8').trim().split('\n').map((l) => l.split(';'));
  const textos = ['serie', 'ocupadas', 'relevos'];
  return lineas.map((f) => Object.fromEntries(cab.map((c, k) => [c, textos.includes(c) ? f[k] : f[k] === '' ? NaN : Number(f[k].replace(',', '.'))])));
}
const semillas = leer('semillas.csv');
const franjas = leer('franjas.csv');
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .g { stroke: #5d646d; stroke-dasharray: 5 4; } .fg { fill: #5d646d; }
  .punto { fill-opacity: 0.75; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; }
    .a { stroke: #338ced; } .fa { fill: #338ced; } .b { stroke: #e76624; } .fb { fill: #e76624; }
    .g { stroke: #a0a6ae; } .fg { fill: #a0a6ae; }
  }
`;
const r1 = (v) => Math.round(v * 10) / 10;
const num = (v, n = 3) => String(Number(v.toPrecision(n))).replace('.', ',').replace('-', '−');
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}>${t}</text>`;
const ANCHO = 680, ALTO = 320, IZQ = 48, DER = 30, ABAJO = 46, ARRIBA = 34;

/** Marco con sus ejes; devuelve las escalas y el dibujo de los ejes. */
function marco({ x: [x0, x1, marcasX], y: [y0, y1, marcasY], rotuloX, rotuloY }) {
  const X = (v) => IZQ + ((v - x0) / (x1 - x0)) * (ANCHO - IZQ - DER);
  const Y = (v) => ALTO - ABAJO - ((v - y0) / (y1 - y0)) * (ALTO - ABAJO - ARRIBA);
  let c = texto(4, 14, rotuloY, 'start', 'suave');
  for (const v of marcasY) c += `<line class="${v === y0 ? 'eje' : 'rejilla'}" x1="${IZQ}" x2="${ANCHO - DER}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>${texto(IZQ - 7, Y(v) + 4, num(v), 'end', 'suave')}`;
  for (const v of marcasX) c += texto(X(v), ALTO - ABAJO + 17, num(v), 'middle', 'suave');
  c += texto((IZQ + ANCHO - DER) / 2, ALTO - 8, rotuloX, 'middle', 'suave');
  return { X, Y, c };
}
const linea = (puntos, clase) => `<path class="linea ${clase}" d="${puntos.map((q, k) => `${k ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join('')}"/>`;
function guardar(nombre, titulo, cuerpo) {
  mkdirSync(`${CARPETA}imagenes`, { recursive: true });
  writeFileSync(`${CARPETA}imagenes/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO}" height="${ALTO}" role="img" aria-label="${titulo}">
<title>${titulo}</title>
<style>${ESTILO}</style>
${cuerpo}
</svg>
`);
}

// 1. El relevo en una franja: quién la ocupa con el tiempo.
{
  const f = franjas.filter((r) => r.serie === 'base' && r.franja === 4 && r.ciclo <= 100000);
  const { X, Y, c } = marco({ x: [0, 100, [0, 20, 40, 60, 80, 100]], y: [0, 1, [0, 0.25, 0.5, 0.75, 1]], rotuloX: 'miles de ciclos (una vida dura unos mil)', rotuloY: 'parte de las casillas de la franja, de 19 a 24 columnas de la tierra vieja' });
  const serie = (campo, clase) => linea(f.map((r) => [X(r.ciclo / 1000), Y(r[campo])]), clase);
  const rotulos = texto(X(19), Y(0.86), 'piden poco (menos de 0,2)') + texto(X(66), Y(0.8), 'piden mucho (0,4 o más)') + texto(X(35), Y(0.13), 'en medio');
  guardar('relevo', 'Quién ocupa una franja de la tierra nueva. Primero la llenan los que piden poco; hacia los 35 000 ciclos ya son mayoría los que piden mucho', c + serie('piden_poco', 'a') + serie('piden_algo', 'g') + serie('piden_mucho', 'b') + rotulos);
}

// 2. ¿Ayudan los primeros? Cuándo llegan los segundos a la franja 5.
{
  const VALORES = ['0.5', '0.7', '0.9', '1.1', '1.3'];
  const llegadas = (serie) => semillas.filter((r) => r.serie === serie).map((r) => Number(r.relevos.split(' ')[4]));
  const { X, Y, c } = marco({ x: [0.4, 1.4, VALORES.map(Number)], y: [0, 100, [0, 25, 50, 75, 100]], rotuloX: 'lo que piden los segundos', rotuloY: 'miles de ciclos que tardan en tener la mitad de la franja, a 25-30 columnas' });
  const dibujo = (tipo, clase) => linea(VALORES.map((x) => [X(Number(x)), Y(media(llegadas(`${tipo}-${x}`)))]), clase)
    + VALORES.flatMap((x) => llegadas(`${tipo}-${x}`).map((k) => `<circle class="punto f${clase}" cx="${r1(X(Number(x)))}" cy="${r1(Y(k))}" r="3.5"/>`)).join('');
  guardar('puerta', 'Cuánto tardan los segundos en llegar. Con los primeros delante, unos 45 000 ciclos pidan lo que pidan; solos, de 43 000 a 87 000 según lo que pidan', c + dibujo('solos', 'b') + dibujo('con', 'a') + texto(X(1.12), Y(80), 'solos', 'end') + texto(X(1.3), Y(33), 'con los primeros delante', 'end'));
}

// 3. Lo que dejan los muertos decide cuánto se pide al final.
{
  const casos = [['restos-0', 0], ['restos-0.5', 0.5], ['restos-0.7', 0.7], ['restos-0.8', 0.8], ['base', 0.9], ['restos-0.95', 0.95]];
  const { X, Y, c } = marco({ x: [0, 1, [0, 0.25, 0.5, 0.75, 1]], y: [0, 1.75, [0, 0.5, 1, 1.5]], rotuloX: 'parte de lo cogido que queda en el suelo al morir', rotuloY: 'suelo que piden por ciclo, al final' });
  const cuenta = Array.from({ length: 101 }, (_, k) => [k / 100, Math.min(1.65, k === 100 ? 1.65 : 0.1 / (1 - k / 100))]);
  const puntos = casos.map(([s, f]) => semillas.filter((r) => r.serie === s).map((r) => `<circle class="punto fb" cx="${r1(X(f))}" cy="${r1(Y(r.pedidoFinal))}" r="4"/>`).join('')).join('');
  guardar('restos', 'Lo que piden al final según lo que dejan los muertos: de 0,11 si no dejan nada a 1,39 si dejan el 95 %, cerca de la cuenta hecha antes de la tanda', c + linea(cuenta.map(([x, y]) => [X(x), Y(y)]), 'g') + puntos + texto(X(0.86), Y(1.25), 'la cuenta hecha antes', 'end') + texto(X(0.48), Y(0.36), 'cada punto, un mundo', 'end'));
}
