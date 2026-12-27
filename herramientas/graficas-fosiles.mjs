// Gráficas (SVG) del experimento 21, para la ficha y la descripción que enseña la app. Salen de
// resultados/corridas.csv (analizar-fosiles.mjs) y resultados/curvas.json (posterior-fosiles.mjs).
//
//   node herramientas/graficas-fosiles.mjs
//
// El mismo estilo y los mismos colores que las del experimento 23: azul y naranja, y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/21-fosiles-de-transicion/', import.meta.url));
const curvas = JSON.parse(readFileSync(`${CARPETA}resultados/curvas.json`, 'utf8'));
const [cabecera, ...filas] = readFileSync(`${CARPETA}resultados/corridas.csv`, 'utf8').trim().split('\n').map((l) => l.split(';'));
const corridas = filas.map((f) => Object.fromEntries(f.map((v, k) => [cabecera[k], v])));

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .g { stroke: #5d646d; stroke-dasharray: 5 4; } .fg { fill: #5d646d; }
  .error { stroke-width: 1.5; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; }
    .suave { fill: #a0a6ae; }
    .rejilla { stroke: #333941; }
    .eje { stroke: #6b7179; }
    .a { stroke: #338ced; } .fa { fill: #338ced; }
    .b { stroke: #e76624; } .fb { fill: #e76624; }
    .g { stroke: #a0a6ae; } .fg { fill: #a0a6ae; }
  }
`;
const r1 = (v) => Math.round(v * 10) / 10;
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}>${t}</text>`;
const ANCHO = 680, ALTO = 340, IZQ = 56, ABAJO = 48, ARRIBA = 34;

/** Marco con rejilla horizontal. `eje`: [mínimo, máximo, marcas, rótulo de cada marca]. */
function marco({ titulo, vertical, horizontal, derecha = 150, y: [y0, y1, marcasY, rotuloY], x: [x0, x1, marcasX, rotuloX] }) {
  const X = (v) => IZQ + ((v - x0) / (x1 - x0)) * (ANCHO - IZQ - derecha);
  const Y = (v) => ALTO - ABAJO - ((v - y0) / (y1 - y0)) * (ALTO - ABAJO - ARRIBA);
  let c = texto(4, 16, vertical, 'start', 'suave');
  for (const v of marcasY) {
    c += `<line class="${v === (y0 < 0 ? 0 : y0) ? 'eje' : 'rejilla'}" x1="${IZQ}" x2="${ANCHO - derecha}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>`;
    c += texto(IZQ - 7, Y(v) + 4, rotuloY(v), 'end', 'suave');
  }
  for (const v of marcasX) c += texto(X(v), ALTO - ABAJO + 18, rotuloX(v), 'middle', 'suave');
  c += texto((IZQ + ANCHO - derecha) / 2, ALTO - 8, horizontal, 'middle', 'suave');
  return { X, Y, c, fin: ANCHO - derecha, titulo };
}
function guardar(nombre, m, cuerpo) {
  mkdirSync(`${CARPETA}imagenes`, { recursive: true });
  writeFileSync(`${CARPETA}imagenes/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO}" height="${ALTO}" role="img" aria-label="${m.titulo}">
<title>${m.titulo}</title>
<style>${ESTILO}</style>
${m.c}${cuerpo}
</svg>
`);
  console.log(`imagenes/${nombre}.svg`);
}
const linea = (m, clase, xs, ys) => `<path class="linea ${clase}" d="${xs.map((x, k) => [x, ys[k]]).filter(([, y]) => Number.isFinite(y)).map(([x, y], k) => `${k ? 'L' : 'M'}${r1(m.X(x))},${r1(m.Y(y))}`).join('')}"/>`;
/** Nombre de cada línea al final, con su color, separados si se tocan. */
function nombres(m, lista) {
  let previa = -Infinity, c = '';
  for (const [clase, nombre, valor] of [...lista].sort((p, q) => q[2] - p[2])) {
    const y = Math.max(m.Y(valor) + 4, previa + 16);
    c += `<circle class="f${clase}" cx="${m.fin + 10}" cy="${r1(y - 4)}" r="4"/>${texto(m.fin + 18, y, nombre)}`;
    previa = y;
  }
  return c;
}
const coma = (v) => String(v).replace('.', ',');
const media = (v) => { const w = v.filter(Number.isFinite); return w.reduce((a, b) => a + b, 0) / w.length; };

// --- Factor de la población, semilla a semilla (tablero mediano). Escala logarítmica en base 2.
{
  const ramas = [['control', 'sin tóxico'], ['lenta', 'poco a poco'], ['limite', 'poco a poco, hasta'], ['golpe', 'de golpe']];
  const m = marco({
    titulo: 'Cuántas veces menos organismos hay en los tramos de cambio rápido que en los demás, semilla a semilla. Sin tóxico, o si llega poco a poco, los mismos; si llega poco a poco hasta exigir resistencia, como mucho 1,25 veces menos; de golpe, entre 1,05 y 4,7 veces, con media de 1,77',
    vertical: 'Veces menos población en los tramos de cambio rápido', horizontal: '', derecha: 170,
    y: [-0.1, 2.5, [0, 1, 2], (v) => `×${2 ** v}`], x: [-0.5, 3.5, [], String],
  });
  let c = '';
  const umbral = (v, t) => `<line class="linea g" x1="${IZQ}" x2="${m.fin}" y1="${r1(m.Y(Math.log2(v)))}" y2="${r1(m.Y(Math.log2(v)))}" style="stroke-width:1"/>${texto(m.fin + 8, m.Y(Math.log2(v)) + 4, t, 'start', 'suave')}`;
  c += umbral(2, 'importante, desde ×2') + umbral(1.25, 'secundario, desde ×1,25');
  ramas.forEach(([rama, nombre], k) => {
    c += texto(m.X(k), ALTO - ABAJO + 18, nombre, 'middle', 'suave');
    if (rama === 'limite') c += texto(m.X(k), ALTO - ABAJO + 33, 'exigir resistencia', 'middle', 'suave');
    const v = corridas.filter((x) => x.serie === 'mediano' && x.rama === rama && x.viva === '1').map((x) => Number(x.pPob.replace(',', '.'))).sort((p, q) => p - q);
    // Los que caerían uno encima de otro, repartidos a los lados.
    const puestos = [];
    for (const w of v) {
      const y = m.Y(w / Math.LN2);
      let n = 0;
      while (puestos.some(([yy, nn]) => nn === n && Math.abs(yy - y) < 8)) n++;
      puestos.push([y, n]);
      const lado = n === 0 ? 0 : (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 8.5;
      const x = Math.max(m.X(k) - 50, Math.min(m.X(k) + 50, m.X(k) + lado));
      c += `<circle class="f${rama === 'golpe' ? 'b' : rama === 'control' ? 'g' : 'a'}" cx="${r1(x)}" cy="${r1(y)}" r="3.5"/>`;
    }
    const y = r1(m.Y(media(v) / Math.LN2));
    if (rama === 'golpe') c += `<line class="eje" x1="${r1(m.X(k) - 26)}" x2="${r1(m.X(k) + 26)}" y1="${y}" y2="${y}" style="stroke-width:2"/>${texto(m.X(k) - 32, y + 4, 'media, ×1,77', 'end', 'suave')}`;
  });
  guardar('poblacion', m, c);
}

// --- La población y los que podían pagar el tóxico, en las semillas que se salvan.
function dosCurvas(nombre, serie, [desde, hasta, marcas], corte, rotuloCorte, titulo, nombres2) {
  const d = curvas[serie];
  const k = d.anio.map((a, j) => j).filter((j) => d.anio[j] >= desde && d.anio[j] <= hasta);
  const m = marco({
    titulo, vertical: 'Porcentaje', horizontal: 'Año', derecha: 160,
    y: [0, 100, [0, 25, 50, 75, 100], (v) => `${v} %`], x: [desde, hasta, marcas, coma],
  });
  const x = r1(m.X(corte));
  const c = `<line class="linea g" x1="${x}" x2="${x}" y1="${ARRIBA}" y2="${ALTO - ABAJO}" style="stroke-width:1"/>${texto(x + 6, ALTO - ABAJO - 8, rotuloCorte, 'start', 'suave')}`
    + linea(m, 'a', k.map((j) => d.anio[j]), k.map((j) => d.poblacion[j])) + linea(m, 'b', k.map((j) => d.anio[j]), k.map((j) => d.valen[j]));
  guardar(nombre, m, c + nombres(m, [['a', nombres2[0], d.poblacion[k.at(-1)]], ['b', nombres2[1], d.valen[k.at(-1)]]]));
}
dosCurvas('golpe', 'mediano-golpe', [14, 18, [14, 15, 16, 17, 18]], 15, 'llega el tóxico',
  'El tóxico llega de golpe, media de las 10 semillas que se salvan de 12: la población cae y se rehace en menos de un año, y los que podían pagarlo pasan del 8 % a casi todos en ese mismo tiempo',
  ['casillas ocupadas', 'pueden pagarlo']);
dosCurvas('limite', 'mediano-limite', [28, 36, [28, 30, 32, 34, 36]], 31.5, 'la fotosíntesis ya no basta',
  'El tóxico sube poco a poco hasta exigir resistencia, media de las 22 semillas que se salvan de 24: la resistencia pasa del 18 % a casi todos entre los años 30,5 y 32, justo cuando la fotosíntesis deja de bastar, y la media de la población baja hasta el 83 %',
  ['casillas ocupadas', 'con resistencia']);
