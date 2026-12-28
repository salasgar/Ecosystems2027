// Gráficas (SVG) del experimento 31, para la descripción que enseña la app. Salen de resultados/ (tamano-analisis.mjs y
// tamano-posterior.mjs).
//
//   node herramientas/graficas-tamano.mjs
//
// El mismo estilo y los mismos colores que las de los experimentos 24, 25 y 27: azul, naranja y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SERIES } from './tamano-series.mjs';
import { optimo } from './tamano-prediccion.mjs';

const CARPETA = fileURLToPath(new URL('../experimentos/31-tamano-superficie-volumen/', import.meta.url));
const TEXTO = new Set(['serie', 'arranque', 'commit']);
function leer(nombre) {
  const [cab, ...lineas] = readFileSync(`${CARPETA}resultados/${nombre}`, 'utf8').trim().split('\n').map((l) => l.split(';'));
  return lineas.map((f) => Object.fromEntries(cab.map((c, k) => [c, TEXTO.has(c) ? f[k] : f[k] === '' ? NaN : Number(f[k].replace(',', '.'))])));
}
const resumen = leer('resumen.csv');
const trayectorias = leer('trayectorias.csv');
const caza = leer('posterior/caza-0.064.csv');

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
/** Ejes con el vertical logarítmico. Devuelve las dos escalas y lo dibujado. */
function ejesLog({ alto, x0, x1, marcasX, y0, y1, marcasY, rotuloX, rotuloY, izq = 48, der = 24, arriba = 30, abajo = 46, rotularX = num }) {
  const X = (v) => izq + ((v - x0) / (x1 - x0)) * (ANCHO - izq - der);
  const Y = (v) => alto - abajo - (Math.log(v / y0) / Math.log(y1 / y0)) * (alto - abajo - arriba);
  let c = texto(4, 14, rotuloY, 'start', 'suave');
  for (const v of marcasY) c += `<line class="${v === y0 ? 'eje' : 'rejilla'}" x1="${izq}" x2="${ANCHO - der}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>${texto(izq - 7, Y(v) + 4, num(v), 'end', 'suave')}`;
  for (const v of marcasX) c += texto(X(v), alto - abajo + 17, rotularX(v), 'middle', 'suave');
  return { X, Y, c: c + texto((izq + ANCHO - der) / 2, alto - 8, rotuloX, 'middle', 'suave') };
}

// 1. La base: al mismo tamaño desde los dos lados.
{
  const { X, Y, c: ejes } = ejesLog({ alto: 320, x0: 0, x1: 400, marcasX: [0, 100, 200, 300, 400], y0: 0.25, y1: 2, marcasY: [0.25, 0.5, 1, 2], rotuloX: 'días desde el principio', rotuloY: 'tamaño (media de 12 mundos; cada raya, el doble que la anterior)' });
  let c = ejes;
  for (const [ar, clase] of [['p', 'a'], ['g', 'b']]) {
    const t = trayectorias.filter((r) => r.serie === 'base' && r.arranque === ar && r.dia <= 400);
    c += linea(t.map((r) => [X(r.dia), Y(Math.exp(r.testigoLn))]), 'g') + linea(t.map((r) => [X(r.dia), Y(Math.exp(r.ln))]), clase);
  }
  c += texto(X(30), Y(1.45), 'empiezan grandes') + texto(X(88), Y(0.68), 'empiezan pequeños') + texto(X(396), Y(1.06), 'se quedan en 0,99', 'end') + texto(X(396), Y(0.335), 'gen que no hace nada', 'end', 'suave');
  guardar('base', 320, 'Tamaño medio en el tiempo. Empiecen pequeños o grandes, en menos de medio año están en 0,99 y ahí se quedan', c);
}

// 2. Lo medido y las dos cuentas, en las siete series de la gradación.
{
  const ROTULOS = { base: 'la base', 'gasto-0.125': 'vivir cuesta la cuarta parte', 'gasto-1': 'vivir cuesta el doble', 'gasto-1.5': 'vivir cuesta el triple', 'unico-b2.5': 'cría de precio único, gasto s^2,5', 'unico-b3': 'cría de precio único, gasto s³', 'unico-b4': 'cría de precio único, gasto s⁴' };
  const izq = 230, der = 30, arriba = 40, H = 32, claves = Object.keys(ROTULOS), base = arriba + claves.length * H;
  const X = (v) => izq + (Math.log(v / 0.35) / Math.log(6 / 0.35)) * (ANCHO - izq - der);
  let c = '';
  for (const v of [0.5, 1, 2, 4]) c += `<line class="rejilla" x1="${r1(X(v))}" x2="${r1(X(v))}" y1="${arriba}" y2="${base}"/>${texto(X(v), base + 17, num(v), 'middle', 'suave')}`;
  c += texto((izq + ANCHO - der) / 2, base + 37, 'tamaño', 'middle', 'suave');
  c += `<line class="media" x1="8" x2="8" y1="8" y2="24"/>${texto(16, 20, 'junta antes la energía de una cría')}<circle class="hueco" cx="236" cy="16" r="5"/>${texto(248, 20, 'más le sobra')}<circle class="fa" cx="346" cy="16" r="4"/>${texto(356, 20, 'medido, desde pequeños')}<circle class="fb" cx="516" cy="16" r="4"/>${texto(526, 20, 'desde grandes')}`;
  claves.forEach((s, k) => {
    const y = arriba + (k + 0.5) * H;
    const q = optimo(SERIES.find((z) => z.nombre === s));
    c += texto(izq - 12, y + 4, ROTULOS[s], 'end');
    c += `<circle class="hueco" cx="${r1(X(q.sobrante))}" cy="${r1(y)}" r="7"/><line class="media" x1="${r1(X(q.s))}" x2="${r1(X(q.s))}" y1="${r1(y - 12)}" y2="${r1(y + 12)}"/>`;
    for (const [ar, clase, dy] of [['p', 'fa', -4], ['g', 'fb', 4]]) {
      const v = resumen.filter((r) => r.serie === s && r.arranque === ar);
      for (const r of v) c += `<circle class="punto ${clase}" cx="${r1(X(r.tamano))}" cy="${r1(y + dy)}" r="3.5"/>`;
    }
  });
  guardar('cuenta', base + 48, 'Tamaño medido y tamaño según las dos cuentas en siete casos. En seis cae a menos de un 6 % del que antes junta la energía de una cría; en el de precio único con gasto s elevado a 2,5, no', c);
}

// 3. La caza: con pocos ataques el tamaño sube y se para; con muchos, la población se hunde.
{
  const { X, Y, c: ejes } = ejesLog({ alto: 320, x0: 0, x1: 2136, marcasX: [0, 356, 712, 1068, 1424, 1780, 2136], rotularX: (v) => num(v / 356), y0: 1, y1: 2048, marcasY: [1, 10, 100, 1000], rotuloX: 'años', rotuloY: 'organismos vivos (empiezan pequeños)', der: 40 });
  let c = ejes;
  for (let s = 1; s <= 8; s++) c += linea(caza.filter((r) => r.arranque === 'p' && r.semilla === s && r.poblacion > 0).map((r) => [X(r.dia), Y(r.poblacion)]), 'b fina');
  for (const [serie, clase] of [['caza-0', 'g'], ['caza-0.016', 'a']]) c += linea(trayectorias.filter((r) => r.serie === serie && r.arranque === 'p').map((r) => [X(r.dia), Y(r.poblacion)]), clase);
  c += texto(X(2130), Y(1660), 'sin ataques: tamaño 0,99', 'end', 'suave') + texto(X(2130), Y(500), 'ataques 0,016: tamaño 1,33', 'end') + texto(X(2130), Y(270), 'ataques 0,064, mundo a mundo: el tamaño llega a 2', 'end');
  guardar('caza', 320, 'Población con caza. Sin ataques o con 0,016 se mantiene; con 0,064 baja de unos 500 a 10 o menos en todos los mundos', c);
}
