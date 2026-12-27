// Gráficas (SVG) del experimento 24, para la ficha y la descripción que enseña la app. Salen de los
// CSV de resultados/ (parasitos-analisis.mjs y parasitos-posterior.mjs).
//
//   node herramientas/graficas-parasitos.mjs
//
// El mismo estilo y los mismos colores que las del experimento 21: azul, naranja y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/24-parasitos/', import.meta.url));
const leer = (n) => {
  const [cab, ...filas] = readFileSync(`${CARPETA}resultados/${n}.csv`, 'utf8').trim().split('\n').map((l) => l.split(';'));
  const valor = (t) => (t === '' ? NaN : Number.isNaN(Number(t.replace(',', '.'))) ? t : Number(t.replace(',', '.')));
  return filas.map((f) => Object.fromEntries(cab.map((c, k) => [c, valor(f[k])])));
};
const semillas = leer('semillas'), posterior = leer('posterior-semillas'), lustros = leer('posterior-lustros');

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

// 1. Cuándo se extinguen los parásitos según el umbral.
{
  const SERIES = [['u0.05', 'umbral 0,05'], ['u0.1', 'umbral 0,1'], ['u0.15', 'umbral 0,15'], ['u0.2', 'umbral 0,2 (principal)'], ['u0.3', 'umbral 0,3'],
    ['u0.2-fijo', '0,2 y el modelo no muta'], ['grande-u0.2', '0,2 en un tablero cuatro veces mayor'], ['todos', 'infectan a cualquiera']];
  puntos('duracion', 'Año en que se extinguen los parásitos en cada semilla. Con umbrales de hasta 0,2, en todas; con 0,3, en 4 de 8; los que infectan a cualquiera siguen en las 12', {
    filas: SERIES.map(([s, rotulo]) => {
      const f = semillas.filter((r) => r.serie === s), ext = f.filter((r) => r.vivos === 0);
      return { rotulo, color: s === 'todos' ? 'b' : 'a', valores: ext.map((r) => 5 + r.aniosConParasitos), nota: f.length === ext.length ? `siguen en 0 de ${f.length}` : `siguen en ${f.length - ext.length} de ${f.length}` };
    }),
    x: [5, 50, [5, 10, 20, 30, 40, 50]], rotuloX: 'año en que mueren los últimos (entran en el año 5)', izquierda: 230, derecha: 125, media: false,
  });
}

// 2. Tipos efectivos con los años.
{
  const alto = 330, izq = 40, der = 160, abajo = 46, arriba = 30, max = 10;
  const X = (v) => izq + ((v - 5) / 45) * (ANCHO - izq - der), Y = (v) => alto - abajo - (v / max) * (alto - abajo - arriba);
  let c = texto(4, 14, 'tipos efectivos de cromosoma', 'start', 'suave');
  for (const v of [0, 2, 4, 6, 8, 10]) c += `<line class="${v ? 'rejilla' : 'eje'}" x1="${izq}" x2="${ANCHO - der}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>${texto(izq - 7, Y(v) + 4, v, 'end', 'suave')}`;
  for (const v of [5, 10, 20, 30, 40, 50]) c += texto(X(v), alto - abajo + 17, v, 'middle', 'suave');
  c += texto((izq + ANCHO - der) / 2, alto - 8, 'año (los parásitos entran en el 5)', 'middle', 'suave');
  for (const [s, color, rotulo, dy] of [['sin', 'g', 'sin parásitos', 10], ['todos', 'b', 'infectan a cualquiera', 4], ['u0.2', 'a', 'umbral 0,2', -4]]) {
    const v = lustros.filter((r) => r.serie === s).map((r) => [X((r.desde + r.hasta) / 2), Y(r.tipos)]);
    c += `<path class="linea ${color}" d="${v.map((q, k) => `${k ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join('')}"/>`;
    const [x, y] = v.at(-1);
    c += `<circle class="f${color}" cx="${r1(x)}" cy="${r1(y)}" r="4"/>${texto(ANCHO - der + 2, y + dy, rotulo)}`;
  }
  guardar('tipos', alto, 'Tipos efectivos de cromosoma con los años, media de 12 semillas. Con umbral 0,2 hay más que con parásitos que infectan a cualquiera, pero no más que sin parásitos', c);
}

// 3. Cuánto roban los que infectan a cualquiera.
{
  const robo = (s) => semillas.filter((r) => r.serie === s).map((r) => 100 * r.robo);
  const fila = (s, rotulo) => ({ rotulo, color: 'b', valores: robo(s), nota: `${robo(s).filter(Number.isFinite).reduce((a, b, _, v) => a + b / v.length, 0).toFixed(2).replace('.', ',')} %` });
  puntos('robo', 'Parte de la energía que roban los parásitos en cada ciclo al final. Baja al subir la mortalidad de los hospedadores por encima de la normal y al llegar más lejos el contagio', {
    filas: [{ titulo: 'Mortalidad de los hospedadores' }, fila('todos-m0.25', '× 0,25'), fila('todos-m0.5', '× 0,5'), fila('todos', '× 1'), fila('todos-m2', '× 2'), fila('todos-m4', '× 4'),
      { titulo: 'Hasta dónde llega el contagio' }, fila('todos-poco', '1 casilla'), fila('todos-poco-r2', '2 casillas'), fila('todos-poco-r4', '4 casillas'), fila('todos-poco-tablero', 'todo el tablero')],
    x: [1.2, 1.8, [1.2, 1.4, 1.6, 1.8]], rotuloX: '% de la energía del hospedador en cada ciclo (con 1,8 ya no podría criar)', izquierda: 200,
  });
}

// 4. Ventaja de los raros mientras hay parásitos (análisis posterior).
{
  const f = (c) => posterior.filter((r) => r.serie === 'u0.2' && r.control === c);
  puntos('raros', 'Descendencia de los raros menos la de los comunes, por semillas. Con umbral 0,2, unos 0,4; en los mismos años de los dos controles, cerca de cero', {
    filas: [{ rotulo: 'umbral 0,2', color: 'a', valores: f('sin').map((r) => r.ventajaRaros) },
      { rotulo: 'sin parásitos', color: 'g', valores: f('sin').map((r) => r.ventajaRaros - r.diferenciaVentaja) },
      { rotulo: 'infectan a cualquiera', color: 'b', valores: f('todos').map((r) => r.ventajaRaros - r.diferenciaVentaja) }],
    x: [-0.4, 0.8, [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8]], rotuloX: 'descendientes de los raros menos los de los comunes, un año después (1 = la media)', izquierda: 160, derecha: 30,
  });
}
