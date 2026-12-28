// Gráficas (SVG) del experimento 25, para la ficha y la descripción que enseña la app. Salen de los
// CSV de resultados/ (colonias-analisis.mjs).
//
//   node herramientas/graficas-colonias.mjs
//
// El mismo estilo y los mismos colores que las del experimento 24: azul, naranja y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/25-colonias/', import.meta.url));
const leer = (n) => {
  const [cab, ...filas] = readFileSync(`${CARPETA}resultados/${n}.csv`, 'utf8').trim().split('\n').map((l) => l.split(';'));
  const valor = (t) => (t === '' ? NaN : Number.isNaN(Number(t.replace(',', '.'))) ? t : Number(t.replace(',', '.')));
  return filas.map((f) => Object.fromEntries(cab.map((c, k) => [c, valor(f[k])])));
};
const semillas = leer('semillas'), anios = leer('anios');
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
  .hueco { fill: none; stroke-width: 2; }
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

/** Una fila por caso y un punto por semilla. Fila: { rotulo, valores, color, huecos (valores que son «al menos»), nota } o { titulo }. */
function puntos(nombre, titulo, { filas, x: [x0, x1, marcas], rotuloX, izquierda = 210, derecha = 100, media: conMedia = true, marca = (v) => num(v) }) {
  const ALTO_FILA = 27, arriba = 10;
  const base = arriba + filas.length * ALTO_FILA;
  const X = (v) => izquierda + ((v - x0) / (x1 - x0)) * (ANCHO - izquierda - derecha);
  let c = '';
  for (const v of marcas) c += `<line class="${v === x0 || v === 0 ? 'eje' : 'rejilla'}" x1="${r1(X(v))}" x2="${r1(X(v))}" y1="${arriba}" y2="${base}"/>${texto(X(v), base + 17, marca(v), 'middle', 'suave')}`;
  c += texto((izquierda + ANCHO - derecha) / 2, base + 37, rotuloX, 'middle', 'suave');
  filas.forEach((f, k) => {
    const y = arriba + (k + 0.5) * ALTO_FILA;
    if (f.titulo) { c += texto(4, y + 5, f.titulo, 'start', 'suave'); return; }
    c += texto(izquierda - 12, y + 4, f.rotulo, 'end');
    const v = f.valores.filter(Number.isFinite);
    v.forEach((q, i) => { c += `<circle class="punto f${f.color}" cx="${r1(X(q))}" cy="${r1(y + ((i % 3) - 1) * 4)}" r="4"/>`; });
    if (conMedia && v.length) { const m = v.reduce((s, q) => s + q, 0) / v.length; c += `<line class="media" x1="${r1(X(m))}" x2="${r1(X(m))}" y1="${r1(y - 10)}" y2="${r1(y + 10)}"/>`; }
    if (f.nota) c += texto(ANCHO - derecha + 10, y + 4, f.nota, 'start', 'suave');
  });
  guardar(nombre, base + 48, titulo, c);
}

// 1. El apego con los años.
{
  const alto = 330, izq = 40, der = 190, abajo = 46, arriba = 30;
  const X = (v) => izq + (v / 30) * (ANCHO - izq - der), Y = (v) => alto - abajo - v * (alto - abajo - arriba);
  let c = texto(4, 14, 'apego medio (0, todas las hijas nacen sueltas; 1, todas unidas)', 'start', 'suave');
  for (const v of [0, 0.25, 0.5, 0.75, 1]) c += `<line class="${v ? 'rejilla' : 'eje'}" x1="${izq}" x2="${ANCHO - der}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>${texto(izq - 7, Y(v) + 4, num(v), 'end', 'suave')}`;
  for (const v of [0, 5, 10, 20, 30]) c += texto(X(v), alto - abajo + 17, v, 'middle', 'suave');
  c += texto((izq + ANCHO - der) / 2, alto - 8, 'año', 'middle', 'suave');
  for (const [s, campo, color, rotulo, dy] of [['lejos-defensa', 'apego', 'a', 'los unidos se defienden', 4], ['lejos-ancla', 'testigo', 'g', 'gen que no hace nada', 0], ['lejos-ancla', 'apego', 'b', 'no se defienden', 10]]) {
    const v = Array.from({ length: 30 }, (_, k) => [X(k + 0.5), Y(media(anios.filter((r) => r.serie === s && r.anio === k + 1).map((r) => r[campo])))]);
    c += `<path class="linea ${color}" d="${v.map((q, k) => `${k ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join('')}"/>`;
    const [x, y] = v.at(-1);
    c += `<circle class="f${color}" cx="${r1(x)}" cy="${r1(y)}" r="4"/>${texto(ANCHO - der + 4, y + dy, rotulo)}`;
  }
  guardar('apego', alto, 'Apego con los años, media de 12 semillas. Si los unidos se defienden, sube hasta 0,89 en los primeros años; si no, se queda en 0,43, por debajo de un gen que no hace nada', c);
}

const excesos = (s) => semillas.filter((r) => r.serie === s).map((r) => r.exceso);
const fila = (s, rotulo, color) => ({ rotulo, color, valores: excesos(s), nota: num(media(excesos(s)), 2) });
const X = [-0.2, 0.7, [-0.2, 0, 0.2, 0.4, 0.6]];
const ROTULO_X = 'apego menos el gen que no hace nada (años 21 a 30)';

// 2. Hasta dónde aguanta la ventaja.
puntos('umbral', 'Exceso de apego según cuántas veces defiende cada unido. Cuanto más defienden, más sube, sin un salto: sin defensa es negativo; con el 3 % de las veces, cerca de cero, y con el 10 %, 0,17', {
  filas: [fila('lejos-ancla', 'nunca', 'b'), fila('lejos-def0.03', 'el 3 % de las veces', 'a'), fila('lejos-def0.1', 'el 10 %', 'a'), fila('lejos-def0.3', 'el 30 %', 'a'), fila('lejos-defensa', 'siempre', 'a')],
  x: X, rotuloX: ROTULO_X, izquierda: 170, derecha: 70,
});

// 3. Los controles.
puntos('controles', 'Exceso de apego en los controles. Sin defensa o sin ataques no sube, salvo si las hijas sueltas nacen a ocho casillas o menos', {
  filas: [{ titulo: 'Los unidos se defienden' }, fila('lejos-defensa', 'sueltas a 3 o menos', 'a'), fila('cerca-defensa', 'sueltas al lado', 'a'), fila('r8-defensa', 'sueltas a 8 o menos', 'a'),
    { titulo: 'Se defienden, pero nadie ataca' }, fila('lejos-sin-ataque', 'sueltas a 3 o menos', 'g'), fila('cerca-sin-ataque', 'sueltas al lado', 'g'),
    { titulo: 'No se defienden' }, fila('lejos-ancla', 'sueltas a 3 o menos', 'b'), fila('cerca-ancla', 'sueltas al lado', 'b'), fila('r8-ancla', 'sueltas a 8 o menos', 'b'),
    { titulo: 'La unión no hace nada (control neutro)' }, fila('cerca-neutro', 'sueltas al lado', 'b')],
  x: X, rotuloX: ROTULO_X, izquierda: 170, derecha: 70,
});
