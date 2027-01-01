// Gráficas (SVG) del experimento 23, para la ficha y la descripción que enseña la app. Salen de
// resultados/resumen.json (analizar-sexo.mjs) y resultados/laboratorio.json (cruces-laboratorio.mjs).
//
//   node herramientas/graficas-sexo.mjs
//
// Azul y naranja, que se distinguen también con daltonismo, y el control en gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/23-sexo-en-el-cromosoma/', import.meta.url));
const leer = (n) => JSON.parse(readFileSync(`${CARPETA}resultados/${n}.json`, 'utf8'));
const resumen = leer('resumen'), laboratorio = leer('laboratorio');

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

// --- Niveles en el ambiente que cambia.
{
  const lista = [['a', 'con mezcla', 'sigue-cambia-siempre'], ['b', 'sin mezcla', 'sigue-cambia-entero'], ['g', 'sin sexo', 'sigue-cambia-no']];
  const m = marco({
    titulo: 'Suma de los niveles medios de fotosíntesis y reproducción durante 20 años de ambiente que cambia: con mezcla y sin sexo van casi iguales; con pareja y sin mezcla queda por debajo',
    vertical: 'Nivel de fotosíntesis + reproducción (máximo, 28)', horizontal: 'Años con el ambiente cambiando una vez al año', derecha: 110,
    y: [0, 25, [0, 5, 10, 15, 20, 25], String], x: [0, 20, [0, 5, 10, 15, 20], String],
  });
  guardar('niveles', m, lista.map(([cl, , s]) => linea(m, cl, resumen.curvas[s].anio, resumen.curvas[s].suma)).join('')
    + nombres(m, lista.map(([cl, n, s]) => [cl, n, media(resumen.curvas[s].suma.slice(-9))])));
}

// --- Competencia.
{
  const casos = [['cualquiera-0', 'cualquiera,', 'gratis'], ['entero-0', 'dispuesta,', 'sin mezcla'], ['dispuesta-0', 'dispuesta,', 'gratis'], ['dispuesta-50', 'dispuesta,', 'coste 50'], ['dispuesta-100', 'dispuesta,', 'coste 100'], ['dispuesta-200', 'dispuesta,', 'coste 200']];
  const m = marco({
    titulo: 'Parte del gen del sexo a los 4 años menos la del control. Con cualquier vecino de pareja o con coste 100 o 200 se pierde; gratis, con coste 50 o sin mezcla, el intervalo incluye el cero en los dos ambientes',
    vertical: 'Parte del gen del sexo a los 4 años, menos la del control', horizontal: '', derecha: 110,
    y: [-0.6, 0.4, [-0.6, -0.4, -0.2, 0, 0.2, 0.4], (v) => (v > 0 ? `+${coma(v)}` : coma(v).replace('-', '−'))], x: [-0.5, 5.5, [], String],
  });
  let c = '';
  casos.forEach(([cual, uno, dos], k) => {
    c += texto(m.X(k), ALTO - ABAJO + 18, uno, 'middle', 'suave') + texto(m.X(k), ALTO - ABAJO + 33, dos, 'middle', 'suave');
    [['a', 'estable', -0.13], ['b', 'cambia', 0.13]].forEach(([cl, amb, dx]) => {
      const v = resumen.competencia[`comp-${amb}-${cual}`];
      const x = r1(m.X(k + dx)), e = 2.131 * v.error;
      c += `<line class="error ${cl}" x1="${x}" x2="${x}" y1="${r1(m.Y(v.media - e))}" y2="${r1(m.Y(v.media + e))}"/><circle class="f${cl}" cx="${x}" cy="${r1(m.Y(v.media))}" r="4.5"/>`;
    });
  });
  guardar('competencia', m, `${c}<circle class="fa" cx="${m.fin + 10}" cy="60" r="4"/>${texto(m.fin + 18, 64, 'estable')}<circle class="fb" cx="${m.fin + 10}" cy="80" r="4"/>${texto(m.fin + 18, 84, 'cambia')}`);
}

// --- Cruces con el cromosoma girado.
{
  const g = laboratorio.giros;
  const xs = g.map((_, k) => k);
  const m = marco({
    titulo: 'Crías de dos organismos con los mismos genes, según cuántas letras esté girado el cromosoma de uno: girar una sola letra ya deja un 15 % de crías inviables y más de la mitad peores que sus dos progenitores; con media vuelta son el 30 % y dos de cada tres',
    vertical: 'Crías (%)', horizontal: 'Letras que está girado el cromosoma de uno de los dos progenitores (de 75)', derecha: 150,
    y: [0, 80, [0, 20, 40, 60, 80], (v) => `${v} %`], x: [0, 74, [0, 15, 30, 45, 60, 74], String],
  });
  guardar('giros', m, linea(m, 'b', xs, g.map((x) => 100 * x.peores)) + linea(m, 'a', xs, g.map((x) => 100 * x.inviables))
    + nombres(m, [['b', 'peores que los dos', 100 * g.at(-1).peores], ['a', 'inviables', 100 * g.at(-1).inviables]]));
}

// --- Contacto.
{
  const lista = [['a', 'mismos sitios', 'contacto-mismos'], ['b', 'girado', 'contacto-girado'], ['g', 'girado, sin sexo', 'contacto-girado-sin-sexo']];
  const m = marco({
    titulo: 'Organismos que llevan la marca de la otra población, durante 8 años de contacto: algo más del 20 % con los genes en los mismos sitios, alrededor del 10 % con el cromosoma girado y del 3 % sin sexo',
    vertical: 'Organismos con la marca de la otra población (%)', horizontal: 'Años desde que se tocan las dos poblaciones', derecha: 130,
    y: [0, 30, [0, 10, 20, 30], (v) => `${v} %`], x: [0, 8, [0, 2, 4, 6, 8], String],
  });
  const valores = (s) => resumen.contacto[s].map((v) => 100 * media(v));
  guardar('contacto', m, lista.map(([cl, , s]) => linea(m, cl, [0, 1, 2, 3, 4, 5, 6, 7, 8], valores(s))).join('') + nombres(m, lista.map(([cl, n, s]) => [cl, n, valores(s).at(-1)])));
}
