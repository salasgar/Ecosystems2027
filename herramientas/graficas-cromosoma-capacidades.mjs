// Gráficas (SVG) de la segunda parte del experimento 8 (varias capacidades que compiten
// por el cromosoma), para la descripción que enseña la app. Salen de las series guardadas
// en experimentos/08-cromosoma-circular/resultados/capacidades-*.csv (las escribe
// herramientas/cromosoma-capacidades.mjs). Mismo aspecto que las de
// herramientas/graficas-cromosoma.mjs. Cada SVG lleva sus colores para fondo claro y oscuro.
//
//   node herramientas/graficas-cromosoma-capacidades.mjs [nombre ...]
//
// Escribe en experimentos/08-cromosoma-circular/imagenes/.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/08-cromosoma-circular/', import.meta.url));
const RES = `${CARPETA}resultados/`;

// ---------------------------------------------------------------- Constantes que se pueden cambiar

const LONGITUDES = [34, 51, 68, 102, 150, 300]; // las de la orden 10 de la ficha
const DESDE_ANIO = 20;                           // el resumen es la media de las muestras desde este año
const LETRAS_POR_CAPACIDAD = 17;

// Un color por capacidad, el mismo en todas las gráficas. Fotosíntesis, defensa y ataque llevan
// los del mapa RGB de la app (verde, azul y rojo). El orden es el que pasa la comprobación de
// daltonismo entre vecinos; la capacidad sin efecto va en gris y a trazos: es la referencia.
const CAPACIDADES = [
  { clave: 'fotosintesis', nombre: 'Fotosíntesis', clase: 'c1' },
  { clave: 'defensa', nombre: 'Defensa', clase: 'c2' },
  { clave: 'reproduccion', nombre: 'Reproducción', clase: 'c3' },
  { clave: 'movilidad', nombre: 'Movilidad', clase: 'c4' },
  { clave: 'ataque', nombre: 'Ataque', clase: 'c5' },
];

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .ref { stroke: #5d646d; stroke-width: 1.5; stroke-dasharray: 4 3; fill: none; }
  .fref { fill: #5d646d; }
  .anillo { stroke: #fbfaf7; stroke-width: 2; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .fina { fill: none; stroke-width: 1; opacity: 0.4; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .c1 { stroke: #008a17; } .fc1 { fill: #008a17; }
  .c2 { stroke: #257de0; } .fc2 { fill: #257de0; }
  .c3 { stroke: #f47230; } .fc3 { fill: #f47230; }
  .c4 { stroke: #6a4ce2; } .fc4 { fill: #6a4ce2; }
  .c5 { stroke: #ec4647; } .fc5 { fill: #ec4647; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; }
    .suave { fill: #a0a6ae; }
    .rejilla { stroke: #333941; }
    .eje { stroke: #6b7179; }
    .ref { stroke: #a0a6ae; } .fref { fill: #a0a6ae; }
    .anillo { stroke: #1d2126; }
    .a { stroke: #338ced; } .fa { fill: #338ced; }
    .b { stroke: #e76624; } .fb { fill: #e76624; }
    .c1 { stroke: #0aac23; } .fc1 { fill: #0aac23; }
    .c2 { stroke: #338ced; } .fc2 { fill: #338ced; }
    .c3 { stroke: #e76624; } .fc3 { fill: #e76624; }
    .c4 { stroke: #9887ef; } .fc4 { fill: #9887ef; }
    .c5 { stroke: #eb6263; } .fc5 { fill: #eb6263; }
  }
`;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (v) => Math.round(v * 10) / 10;
const coma = (v, d = 1) => v.toFixed(d).replace('.', ',');
const media = (v) => {
  const w = v.filter(Number.isFinite);
  return w.length ? w.reduce((a, b) => a + b, 0) / w.length : NaN;
};

function svg(ancho, alto, titulo, cuerpo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${esc(titulo)}">
<title>${esc(titulo)}</title>
<style>${ESTILO}</style>
${cuerpo}
</svg>
`;
}

function escribir(nombre, contenido) {
  mkdirSync(`${CARPETA}imagenes`, { recursive: true });
  writeFileSync(`${CARPETA}imagenes/${nombre}`, contenido);
  console.log(`08-cromosoma-circular/imagenes/${nombre}`);
}

const txt = (x, y, t, { ancla = 'start', clase = '' } = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}>${esc(t)}</text>`;
const camino = (puntos) => puntos.map(([a, b], i) => `${i ? 'L' : 'M'}${r1(a)},${r1(b)}`).join('');

// ---------------------------------------------------------------- Lectura de las series

/** CSV con «;» y coma decimal: lista de objetos (los textos, como el tipo, se quedan en texto). */
function leerCsv(ruta) {
  const [cabecera, ...filas] = readFileSync(ruta, 'utf8').trim().split('\n');
  const claves = cabecera.split(';');
  return filas.map((f) => {
    const v = f.split(';');
    return Object.fromEntries(claves.map((k, i) => {
      if (v[i] === '') return [k, NaN];
      const n = Number(v[i].replace(',', '.'));
      return [k, Number.isNaN(n) ? v[i] : n];
    }));
  });
}

const SERIES = new Map();
/** Filas de resultados/capacidades-<nombre>.csv, o null si no está. */
function serie(nombre) {
  if (!SERIES.has(nombre)) {
    const ruta = `${RES}capacidades-${nombre}.csv`;
    SERIES.set(nombre, existsSync(ruta) ? leerCsv(ruta) : null);
  }
  return SERIES.get(nombre);
}

/** Media por semilla de una columna, en las muestras desde DESDE_ANIO con organismos. Lista de valores, una por semilla. */
function porSemilla(nombre, columna) {
  const filas = serie(nombre);
  if (!filas) return [];
  const semillas = [...new Set(filas.map((f) => f.semilla))].sort((a, b) => a - b);
  return semillas.map((s) => media(filas.filter((f) => f.semilla === s && f.anio > DESDE_ANIO && f.organismos > 0).map((f) => f[columna])));
}

// ---------------------------------------------------------------- Ejes comunes: la longitud del cromosoma

/** Posición horizontal de cada longitud (una banda por longitud) y rótulos del eje. */
function ejeLongitud(m, ancho, alto) {
  const banda = (ancho - m.izq - m.der) / LONGITUDES.length;
  const x = (k) => m.izq + (k + 0.5) * banda;
  let c = '';
  LONGITUDES.forEach((L, k) => {
    c += txt(x(k), alto - m.abajo + 16, String(L), { ancla: 'middle' });
    const caben = L / LETRAS_POR_CAPACIDAD;
    c += txt(x(k), alto - m.abajo + 31, caben >= 6 ? 'caben todas' : `caben ${Math.floor(caben)}`, { ancla: 'middle', clase: 'suave' });
  });
  c += txt((m.izq + ancho - m.der) / 2, alto - m.abajo + 50, 'Letras del cromosoma (cada capacidad entera ocupa 17)', { ancla: 'middle', clase: 'suave' });
  return { x, c };
}

// ---------------------------------------------------------------- Nivel de cada capacidad según la longitud

function nivelesPorLongitud() {
  const ancho = 640, alto = 360;
  const m = { izq: 44, der: 128, arriba: 16, abajo: 84 };
  const yMax = 14;
  const y = (v) => alto - m.abajo - (v / yMax) * (alto - m.arriba - m.abajo);
  const { x, c: eje } = ejeLongitud(m, ancho, alto);
  let c = '';
  for (const v of [0, 2, 4, 6, 8, 10, 12, 14]) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, String(v), { ancla: 'end', clase: 'suave' });
  }
  c += `<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(0))}" y2="${r1(y(0))}"/>`;
  c += eje;
  const lineas = [];
  // La capacidad sin efecto, a trazos: lo que no la supere no está seleccionado.
  const todas = [...CAPACIDADES, { clave: 'neutra', nombre: 'Sin efecto', clase: 'ref' }];
  for (const cap of todas) {
    const puntos = [];
    LONGITUDES.forEach((L, k) => {
      const v = media(porSemilla(`L${L}`, `nivel_${cap.clave}`));
      if (Number.isFinite(v)) puntos.push([x(k), y(v), v]);
    });
    if (puntos.length === 0) continue;
    const esRef = cap.clave === 'neutra';
    c += `<path class="${esRef ? 'ref' : `${cap.clase} linea`}" d="${camino(puntos)}"/>`;
    for (const [a, b] of puntos) c += `<circle class="${esRef ? 'fref' : `f${cap.clase}`} anillo" cx="${r1(a)}" cy="${r1(b)}" r="4.5"/>`;
    lineas.push({ cap, fin: puntos.at(-1) });
  }
  // Rótulos al final de cada línea, separados si quedan pegados.
  lineas.sort((p, q) => p.fin[1] - q.fin[1]);
  let previa = -Infinity;
  for (const { cap, fin } of lineas) {
    const yy = Math.max(fin[1] + 4, previa + 15);
    c += txt(ancho - m.der + 6, yy, `${cap.nombre} ${coma(fin[2])}`);
    previa = yy;
  }
  c += txt(12, alto - 8, `Nivel medio (0 a 14) de los años ${DESDE_ANIO} a 40, media de seis semillas. A trazos, la capacidad que no hace nada.`, { clase: 'suave' });
  escribir('capacidades-niveles.svg', svg(ancho, alto, 'Nivel medio de cada capacidad según las letras del cromosoma', c));
}

// ---------------------------------------------------------------- Una medida según la longitud: un punto por semilla y la media

function medidaPorLongitud({ archivo, columna, por = 1, yMax, marcas, rotuloY, pie, titulo, referencia = null }) {
  const ancho = 640, alto = 358;
  const m = { izq: 52, der: 24, arriba: 44, abajo: 84 };
  const y = (v) => alto - m.abajo - ((v - (referencia?.yMin ?? 0)) / (yMax - (referencia?.yMin ?? 0))) * (alto - m.arriba - m.abajo);
  const { x, c: eje } = ejeLongitud(m, ancho, alto);
  let c = '';
  for (const v of marcas) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, rotuloY(v), { ancla: 'end', clase: 'suave' });
  }
  c += `<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(marcas[0]))}" y2="${r1(y(marcas[0]))}"/>`;
  c += eje;
  const medias = [];
  LONGITUDES.forEach((L, k) => {
    const valores = porSemilla(`L${L}`, columna).filter(Number.isFinite).map((v) => v * por);
    if (valores.length === 0) return;
    // Los puntos de una misma longitud se abren un poco a los lados para que no se tapen.
    valores.forEach((v, i) => {
      const dx = (i - (valores.length - 1) / 2) * 5;
      c += `<circle class="fa anillo" cx="${r1(x(k) + dx)}" cy="${r1(y(Math.min(v, yMax)))}" r="4.5" opacity="0.55"/>`;
    });
    medias.push([x(k), y(media(valores)), media(valores)]);
  });
  c += `<path class="a linea" d="${camino(medias)}"/>`;
  // El valor de cada media va arriba, en una fila aparte, para que no lo tapen los puntos.
  c += txt(m.izq - 6, 20, 'media', { ancla: 'end', clase: 'suave' });
  for (const [a, b, v] of medias) {
    c += `<line class="a" stroke-width="2.5" x1="${r1(a - 12)}" x2="${r1(a + 12)}" y1="${r1(b)}" y2="${r1(b)}"/>`;
    c += txt(a, 20, rotuloY(v, true), { ancla: 'middle' });
  }
  c += txt(12, alto - 8, pie, { clase: 'suave' });
  escribir(archivo, svg(ancho, alto, titulo, c));
}

function tiposPorLongitud() {
  medidaPorLongitud({
    archivo: 'capacidades-tipos.svg', columna: 'tipos_efectivos', yMax: 4, marcas: [1, 2, 3, 4], referencia: { yMin: 1 },
    rotuloY: (v, fino) => coma(v, fino ? 2 : 1),
    pie: `Número efectivo de tipos de los años ${DESDE_ANIO} a 40. Un punto por semilla; la raya es la media.`,
    titulo: 'Número efectivo de tipos de organismo según las letras del cromosoma',
  });
}

function depredacionPorLongitud() {
  medidaPorLongitud({
    archivo: 'capacidades-depredacion.svg', columna: 'muertes_depredacion', por: 100, yMax: 100, marcas: [0, 25, 50, 75, 100],
    rotuloY: (v, fino) => `${coma(v, fino ? 1 : 0)} %`,
    pie: `Parte de las muertes que son por depredación, años ${DESDE_ANIO} a 40. Un punto por semilla; la raya es la media.`,
    titulo: 'Parte de las muertes debidas a la depredación según las letras del cromosoma',
  });
}

// ---------------------------------------------------------------- Una semilla a lo largo de los años

/**
 * Una semilla año a año, en tres paneles con el mismo eje de años: cuántos
 * organismos hay, qué parte de las muertes es por depredación y el nivel medio
 * de la fotosíntesis, el ataque y la defensa. Enseña el paso de un tablero lleno
 * y en paz a otro medio vacío en el que casi todos mueren comidos, y la vuelta.
 */
function historia(nombre, semilla, archivo) {
  const filas = (serie(nombre) ?? []).filter((f) => f.semilla === semilla && f.organismos > 0);
  if (filas.length === 0) return;
  const letras = nombre.replace(/^\D+/, '');
  const ancho = 640, alto = 520;
  const m = { izq: 56, der: 118 };
  const xMax = 40;
  const x = (v) => m.izq + (v / xMax) * (ancho - m.izq - m.der);
  const casillas = Math.max(...filas.map((f) => f.organismos)) > 2048 ? 8192 : 2048;
  const paneles = [
    { arriba: 26, abajo: 146, yMax: casillas, marcas: [0, casillas / 2, casillas], rotulo: (v) => String(v), titulo: 'Organismos',
      lineas: [{ columna: 'organismos', nombre: '', clase: 'a' }] },
    { arriba: 186, abajo: 306, yMax: 1, marcas: [0, 0.5, 1], rotulo: (v) => `${Math.round(100 * v)} %`, titulo: 'Parte de las muertes que son por depredación',
      lineas: [{ columna: 'muertes_depredacion', nombre: '', clase: 'c5' }] },
    { arriba: 346, abajo: 466, yMax: 14, marcas: [0, 7, 14], rotulo: (v) => String(v), titulo: 'Nivel medio (0 a 14)',
      lineas: [
        { columna: 'nivel_fotosintesis', nombre: 'Fotosíntesis', clase: 'c1' },
        { columna: 'nivel_defensa', nombre: 'Defensa', clase: 'c2' },
        { columna: 'nivel_ataque', nombre: 'Ataque', clase: 'c5' },
      ] },
  ];
  let c = '';
  for (const p of paneles) {
    const y = (v) => p.abajo - (v / p.yMax) * (p.abajo - p.arriba);
    c += txt(m.izq, p.arriba - 10, p.titulo, { clase: 'titulo' });
    for (const v of p.marcas) {
      c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
      c += txt(m.izq - 6, y(v) + 4, p.rotulo(v), { ancla: 'end', clase: 'suave' });
    }
    c += `<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(0))}" y2="${r1(y(0))}"/>`;
    const finales = [];
    for (const l of p.lineas) {
      const puntos = filas.filter((f) => Number.isFinite(f[l.columna])).map((f) => [x(f.anio), y(Math.min(f[l.columna], p.yMax)), f[l.columna]]);
      c += `<path class="${l.clase} linea" d="${camino(puntos)}"/>`;
      finales.push({ l, fin: puntos.at(-1) });
    }
    // Con varias líneas, el nombre de cada una al final, separados si quedan pegados.
    finales.sort((p1, p2) => p1.fin[1] - p2.fin[1]);
    let previa = -Infinity;
    for (const { l, fin } of finales) {
      if (!l.nombre) continue;
      const yy = Math.max(fin[1] + 4, previa + 15);
      c += `<circle class="f${l.clase}" cx="${r1(fin[0])}" cy="${r1(fin[1])}" r="4"/>`;
      c += txt(ancho - m.der + 8, yy, l.nombre);
      previa = yy;
    }
  }
  for (let v = 0; v <= xMax; v += 5) c += txt(x(v), 466 + 16, String(v), { ancla: 'middle', clase: 'suave' });
  c += txt((m.izq + ancho - m.der) / 2, 466 + 33, 'Años simulados', { ancla: 'middle', clase: 'suave' });
  c += txt(12, alto - 6, `Cromosoma de ${letras} letras, semilla ${semilla}. Una muestra cada 20 días.`, { clase: 'suave' });
  escribir(archivo, svg(ancho, alto, `Una simulación de 40 años con un cromosoma de ${letras} letras: organismos, parte de las muertes por depredación y nivel medio de fotosíntesis, ataque y defensa`, c));
}

// ---------------------------------------------------------------- Todo

const pedidas = process.argv.slice(2);
const todas = {
  niveles: nivelesPorLongitud,
  tipos: tiposPorLongitud,
  depredacion: depredacionPorLongitud,
  // Dos historias: una con muchos años de depredación continua y otra que acaba pronto en paz.
  'historia-51': () => historia('L51', 1, 'capacidades-historia-51.svg'),
  'historia-300': () => historia('L300', 2, 'capacidades-historia-300.svg'),
};
for (const [nombre, dibujar] of Object.entries(todas)) {
  if (pedidas.length === 0 || pedidas.includes(nombre)) dibujar();
}
