// Gráficas (SVG) de la descripción del experimento 5, a partir de resultados/tanda-1 y tanda-2.
//
//   node experimentos/05-barreras-geograficas/analisis/graficas.mjs
//
// Escribe imagenes/estrategias.svg e imagenes/separacion.svg. Cada línea es la media de las seis
// semillas. Los colores son los de herramientas/graficas-descripciones.mjs, para fondo claro y oscuro.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../', import.meta.url));
const ANIOS = 40;

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .sin { stroke-dasharray: 5 4; }
  .a { stroke: #257de0; } .b { stroke: #f47230; } .gris { stroke: #5d646d; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; }
    .rejilla { stroke: #333941; } .eje { stroke: #6b7179; }
    .a { stroke: #338ced; } .b { stroke: #e76624; } .gris { stroke: #a0a6ae; }
  }
`;

const r1 = (v) => Math.round(v * 10) / 10;
const texto = (x, y, t, clase = '', ancla = 'start') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}" class="${clase}">${t}</text>`;

function leer(tanda, nombre) {
  const base = `${CARPETA}resultados/tanda-${tanda}/${nombre}.csv`;
  const crudo = existsSync(base) ? readFileSync(base) : gunzipSync(readFileSync(`${base}.gz`));
  const [cab, ...filas] = crudo.toString('utf8').trim().split('\n');
  const claves = cab.split(';');
  return filas.map((l) => {
    const c = l.split(';');
    return Object.fromEntries(claves.map((k, i) => [k, k === 'barreras' ? c[i] : Number(c[i].replace(',', '.'))]));
  });
}

const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;

/** Media de cada año (todas las muestras y semillas): puntos en mitad del año. */
const porAnios = (filas, columna) => Array.from({ length: ANIOS }, (_, a) => [
  a + 0.5, media(filas.filter((f) => f.anio > a + 1e-9 && f.anio <= a + 1 + 1e-9).map((f) => f[columna])),
]);
/** Valor al final de cada año, media de las semillas. */
const finDeAnio = (filas, columna) => Array.from({ length: ANIOS }, (_, a) => [
  a + 1, media(filas.filter((f) => Math.abs(f.anio - a - 1) < 1e-6).map((f) => f[columna])),
]);

/** Dos paneles con el mismo eje: `paneles` = [{ titulo, series: [{ clase, puntos }] }]. */
function dosPaneles({ archivo, descripcion, rotuloY, yMax, marcasY, leyenda, paneles }) {
  const ancho = 680;
  const altoLeyenda = 18 * leyenda.length;
  const arriba = altoLeyenda + 52;
  const altoPanel = 190;
  const alto = arriba + altoPanel + 40;
  const anchoPanel = 290;
  let c = '';
  leyenda.forEach(({ clase, nombre }, i) => {
    const y = 12 + 18 * i;
    c += `<line class="linea ${clase}" x1="30" x2="56" y1="${y}" y2="${y}"/>${texto(64, y + 4, nombre)}`;
  });
  c += texto(30, altoLeyenda + 18, rotuloY, 'suave');
  paneles.forEach(({ titulo, series }, k) => {
    const x0 = 30 + k * (anchoPanel + 50);
    const x = (v) => x0 + (v / ANIOS) * anchoPanel;
    const y = (v) => arriba + altoPanel - (v / yMax) * altoPanel;
    c += texto(x0, arriba - 14, titulo, 'titulo');
    for (const v of marcasY) {
      c += `<line class="${v === 0 ? 'eje' : 'rejilla'}" x1="${x0}" x2="${x0 + anchoPanel}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
      c += texto(x0 - 6, y(v) + 4, String(v).replace('.', ','), 'suave', 'end');
    }
    for (const v of [0, 10, 20, 30, 40]) c += texto(x(v), arriba + altoPanel + 16, v, 'suave', 'middle');
    c += texto(x0 + anchoPanel / 2, arriba + altoPanel + 34, 'Años', 'suave', 'middle');
    for (const { clase, puntos } of series) {
      c += `<path class="linea ${clase}" d="${puntos.map(([a, v], i) => `${i ? 'L' : 'M'}${r1(x(a))},${r1(y(v))}`).join('')}"/>`;
    }
  });
  mkdirSync(`${CARPETA}imagenes`, { recursive: true });
  writeFileSync(`${CARPETA}imagenes/${archivo}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${descripcion}">
<title>${descripcion}</title>
<style>${ESTILO}</style>
${c}
</svg>
`);
  console.log(`imagenes/${archivo}`);
}

const TITULOS = { 1: 'Mundo sin estaciones', 2: 'Mundo con estaciones' };
const datos = [1, 2].map((t) => ({ titulo: TITULOS[t], control: leer(t, 'control'), r08: leer(t, 'r08-h08'), r16: leer(t, 'r16-h04') }));
const deLado = (filas, lado) => filas.filter((f) => f.lado === lado);

dosPaneles({
  archivo: 'estrategias.svg',
  descripcion: 'Número de estrategias en todo el tablero, año a año. Sin estaciones, algo más con las barreras de regiones de 8. Con estaciones, sin barreras sube de 6 a 8 y con barreras baja a 5',
  rotuloY: 'Estrategias que conviven en todo el tablero (número efectivo)',
  yMax: 10, marcasY: [0, 2, 4, 6, 8, 10],
  leyenda: [
    { clase: 'gris', nombre: 'Sin barreras' },
    { clase: 'a', nombre: 'Regiones de 8 × 8, con un 8 % de huecos en las paredes' },
    { clase: 'b', nombre: 'Regiones de 16 × 16, con un 4 % de huecos' },
  ],
  paneles: datos.map(({ titulo, control, r08, r16 }) => ({ titulo, series: [
    { clase: 'gris', puntos: porAnios(deLado(control, 16), 'estrategiasTablero') },
    { clase: 'a', puntos: porAnios(r08, 'estrategiasTablero') },
    { clase: 'b', puntos: porAnios(r16, 'estrategiasTablero') },
  ] })),
});

dosPaneles({
  archivo: 'separacion.svg',
  descripcion: 'Separación entre regiones en los genes que no hacen nada, del año 1 al 40. Con barreras es siempre mayor. Sin estaciones baja con los años; con estaciones se queda cerca de 0,9',
  rotuloY: 'Separación entre regiones en los genes que no hacen nada (0: iguales; 1: del todo distintas)',
  yMax: 1, marcasY: [0, 0.2, 0.4, 0.6, 0.8, 1],
  leyenda: [
    { clase: 'a', nombre: 'Regiones de 8 × 8, con barreras' },
    { clase: 'a sin', nombre: 'Las mismas regiones, sin barreras' },
    { clase: 'b', nombre: 'Regiones de 16 × 16, con barreras' },
    { clase: 'b sin', nombre: 'Las mismas regiones, sin barreras' },
  ],
  paneles: datos.map(({ titulo, control, r08, r16 }) => ({ titulo, series: [
    { clase: 'a sin', puntos: finDeAnio(deLado(control, 8), 'sep_testMedia') },
    { clase: 'b sin', puntos: finDeAnio(deLado(control, 16), 'sep_testMedia') },
    { clase: 'a', puntos: finDeAnio(r08, 'sep_testMedia') },
    { clase: 'b', puntos: finDeAnio(r16, 'sep_testMedia') },
  ] })),
});
