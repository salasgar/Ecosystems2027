// Gráficas (SVG) de la tercera parte del experimento 8 (tóxicos repartidos por el tablero),
// para la descripción que enseña la app. Las medias por longitud salen de las tablas «Por
// semilla» de los informes resultados/sustancias-*.txt, que se calculan con todas las muestras;
// la historia de una semilla, de los .csv, que llevan una muestra de cada veinte. Mismo
// aspecto que las de herramientas/graficas-cromosoma-capacidades.mjs.
//
//   node herramientas/graficas-cromosoma-sustancias.mjs [nichos] [ocupacion] [historia]
//
// Escribe en experimentos/08-cromosoma-circular/imagenes/.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/08-cromosoma-circular/', import.meta.url));
const RES = `${CARPETA}resultados/`;

// ---------------------------------------------------------------- Constantes que se pueden cambiar

const LONGITUDES = [34, 51, 75, 102, 150, 300]; // las de la orden 15 de la ficha
const ANIOS = 100;
const DESDE_ANIO = 50;                           // desde donde resumen los informes
const LETRAS_POR_CAPACIDAD = 17;
const CASILLAS_ZONA = 512;                       // un cuarto del tablero de 64 × 32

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

// ---------------------------------------------------------------- Lectura de los resultados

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

/** Tabla «Por semilla» del apartado «Sustancias y zonas» de un informe: { columna: [un valor por semilla] }. */
function porSemilla(nombre) {
  const texto = readFileSync(`${RES}sustancias-${nombre}.txt`, 'utf8');
  const lineas = texto.slice(texto.indexOf('Sustancias y zonas')).split('\n');
  const k = lineas.findIndex((l) => l.startsWith('semilla | '));
  const claves = lineas[k].split(' | ');
  const tabla = Object.fromEntries(claves.map((c) => [c, []]));
  for (let i = k + 1; lineas[i].trim() !== ''; i++) lineas[i].split(' | ').forEach((v, j) => tabla[claves[j]].push(parseFloat(v)));
  return tabla;
}

// ---------------------------------------------------------------- Ejes

function ejeLongitud(m, ancho, alto) {
  const banda = (ancho - m.izq - m.der) / LONGITUDES.length;
  const x = (k) => m.izq + (k + 0.5) * banda;
  let c = '';
  LONGITUDES.forEach((L, k) => {
    c += txt(x(k), alto - m.abajo + 16, String(L), { ancla: 'middle' });
    c += txt(x(k), alto - m.abajo + 31, `caben ${Math.floor(L / LETRAS_POR_CAPACIDAD)}`, { ancla: 'middle', clase: 'suave' });
  });
  c += txt((m.izq + ancho - m.der) / 2, alto - m.abajo + 50, 'Letras del cromosoma (cada capacidad entera ocupa 17; hay 7 útiles)', { ancla: 'middle', clase: 'suave' });
  return { x, c };
}

function rejilla(m, ancho, y, marcas, rotulo) {
  let c = '';
  for (const v of marcas) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, rotulo(v), { ancla: 'end', clase: 'suave' });
  }
  return `${c}<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(marcas[0]))}" y2="${r1(y(marcas[0]))}"/>`;
}

/** Nombres al final de las líneas, con su punto de color, separados si quedan pegados. */
function rotulosFinales(finales, xTexto) {
  let c = '';
  let previa = -Infinity;
  for (const { clase, nombre, fin } of [...finales].sort((p, q) => p.fin[1] - q.fin[1])) {
    const yy = Math.max(fin[1] + 4, previa + 15);
    c += `<circle class="f${clase}" cx="${r1(xTexto - 7)}" cy="${r1(yy - 4)}" r="4"/>${txt(xTexto, yy, nombre)}`;
    previa = yy;
  }
  return c;
}

// ---------------------------------------------------------------- Número efectivo de nichos según la longitud

function nichos() {
  const ancho = 640, alto = 374;
  const m = { izq: 52, der: 24, arriba: 44, abajo: 100 };
  const yMax = 5;
  const y = (v) => alto - m.abajo - ((v - 1) / (yMax - 1)) * (alto - m.arriba - m.abajo);
  const { x, c: eje } = ejeLongitud(m, ancho, alto);
  let c = rejilla(m, ancho, y, [1, 2, 3, 4, 5], String) + eje;
  const medias = [];
  LONGITUDES.forEach((L, k) => {
    const valores = porSemilla(`L${L}`)['n.º ef. nichos'];
    valores.forEach((v, i) => {
      c += `<circle class="fa anillo" cx="${r1(x(k) + (i - (valores.length - 1) / 2) * 7)}" cy="${r1(y(v))}" r="4.5" opacity="0.6"/>`;
    });
    medias.push([x(k), y(media(valores)), media(valores)]);
  });
  c += `<path class="a linea" d="${camino(medias)}"/>`;
  c += txt(m.izq - 6, 20, 'media', { ancla: 'end', clase: 'suave' });
  for (const [a, , v] of medias) c += txt(a, 20, coma(v, 2), { ancla: 'middle' });
  // El control: los mismos tóxicos por igual en todo el tablero.
  [75, 150].forEach((L) => {
    const v = media(porSemilla(`uniforme-L${L}`)['n.º ef. nichos']);
    const a = x(LONGITUDES.indexOf(L));
    c += `<rect class="fb anillo" x="${r1(a - 5)}" y="${r1(y(v) - 5)}" width="10" height="10" transform="rotate(45 ${r1(a)} ${r1(y(v))})"/>`;
  });
  const yl = alto - 26;
  c += `<circle class="fa" cx="16" cy="${yl - 4}" r="4.5" opacity="0.6"/>${txt(26, yl, 'Tóxicos por mitades: una semilla (la línea es la media)')}`;
  c += `<rect class="fb" x="352" y="${yl - 8}" width="8" height="8" transform="rotate(45 356 ${yl - 4})"/>${txt(368, yl, 'Control: tóxicos por igual (media)')}`;
  c += txt(12, alto - 8, `Número efectivo de nichos, años ${DESDE_ANIO} a ${ANIOS}. 1: todos pueden vivir en las mismas zonas.`, { clase: 'suave' });
  escribir('sustancias-nichos.svg', svg(ancho, alto, 'Número efectivo de nichos según las letras del cromosoma', c));
}

// ---------------------------------------------------------------- Ocupación de las zonas según la longitud

function ocupacion() {
  const ancho = 640, alto = 360;
  const m = { izq: 52, der: 138, arriba: 16, abajo: 84 };
  const y = (v) => alto - m.abajo - (v / 100) * (alto - m.arriba - m.abajo);
  const { x, c: eje } = ejeLongitud(m, ancho, alto);
  let c = rejilla(m, ancho, y, [0, 25, 50, 75, 100], (v) => `${v} %`) + eje;
  const grupos = [
    { nombre: 'Sin tóxicos', clase: 'c1', zonas: ['noroeste'] },
    { nombre: 'Con un tóxico', clase: 'c2', zonas: ['noreste', 'suroeste'] },
    { nombre: 'Con los dos', clase: 'c3', zonas: ['sureste'] },
  ];
  const finales = [];
  for (const g of grupos) {
    const puntos = LONGITUDES.map((L, k) => {
      const t = porSemilla(`L${L}`);
      const v = media(Object.keys(t).filter((col) => g.zonas.some((z) => col.startsWith(`ocupación ${z} `))).flatMap((col) => t[col]));
      return [x(k), y(v), v];
    });
    c += `<path class="${g.clase} linea" d="${camino(puntos)}"/>`;
    for (const [a, b] of puntos) c += `<circle class="f${g.clase} anillo" cx="${r1(a)}" cy="${r1(b)}" r="4.5"/>`;
    finales.push({ clase: g.clase, nombre: `${g.nombre}, ${coma(puntos.at(-1)[2], 0)} %`, fin: puntos.at(-1) });
  }
  c += rotulosFinales(finales, ancho - m.der + 14);
  c += txt(12, alto - 8, `Parte de las casillas ocupadas en cada zona, años ${DESDE_ANIO} a ${ANIOS}, media de seis semillas.`, { clase: 'suave' });
  escribir('sustancias-ocupacion.svg', svg(ancho, alto, 'Parte de las casillas ocupadas en las zonas sin tóxicos, con uno y con los dos, según las letras del cromosoma', c));
}

// ---------------------------------------------------------------- Una semilla a lo largo de los años

function historia(nombre, semilla, archivo) {
  const filas = leerCsv(`${RES}sustancias-${nombre}.csv`).filter((f) => f.semilla === semilla && f.organismos > 0);
  const letras = nombre.replace(/^\D+/, '');
  const ancho = 640, alto = 520;
  const m = { izq: 56, der: 150 };
  const x = (v) => m.izq + (v / ANIOS) * (ancho - m.izq - m.der);
  const pct = (v) => `${Math.round(v)} %`;
  const zona = (z) => (f) => (100 * f[`organismos_${z}`]) / CASILLAS_ZONA;
  const paneles = [
    { arriba: 26, abajo: 146, yMax: 100, marcas: [0, 50, 100], rotulo: pct, titulo: 'Casillas ocupadas en cada zona',
      lineas: [
        { de: zona('noroeste'), nombre: 'Sin tóxicos', clase: 'c1' },
        { de: zona('noreste'), nombre: 'Tóxico 1', clase: 'c4' },
        { de: zona('suroeste'), nombre: 'Tóxico 2', clase: 'c3' },
        { de: zona('sureste'), nombre: 'Los dos', clase: 'ref' },
      ] },
    { arriba: 186, abajo: 306, yMax: 100, marcas: [0, 50, 100], rotulo: pct, titulo: 'Parte de las muertes que son por depredación',
      lineas: [{ de: (f) => 100 * f.muertes_depredacion, nombre: '', clase: 'c5' }] },
    { arriba: 346, abajo: 466, yMax: 14, marcas: [0, 7, 14], rotulo: String, titulo: 'Nivel medio (0 a 14)',
      lineas: [
        { de: (f) => f.nivel_defensa, nombre: 'Defensa', clase: 'c2' },
        { de: (f) => f.nivel_ataque, nombre: 'Ataque', clase: 'c5' },
      ] },
  ];
  let c = '';
  for (const p of paneles) {
    const y = (v) => p.abajo - (v / p.yMax) * (p.abajo - p.arriba);
    c += txt(m.izq, p.arriba - 10, p.titulo, { clase: 'titulo' });
    c += rejilla(m, ancho, y, p.marcas, p.rotulo);
    const finales = [];
    for (const l of p.lineas) {
      const puntos = filas.filter((f) => Number.isFinite(l.de(f))).map((f) => [x(f.anio), y(Math.min(l.de(f), p.yMax))]);
      c += `<path class="${l.clase}${l.clase === 'ref' ? '' : ' linea'}" d="${camino(puntos)}"/>`;
      if (l.nombre) finales.push({ clase: l.clase === 'ref' ? 'ref' : l.clase, nombre: l.nombre, fin: puntos.at(-1) });
    }
    c += rotulosFinales(finales, ancho - m.der + 18);
  }
  for (let v = 0; v <= ANIOS; v += 10) c += txt(x(v), 466 + 16, String(v), { ancla: 'middle', clase: 'suave' });
  c += txt((m.izq + ancho - m.der) / 2, 466 + 33, 'Años simulados', { ancla: 'middle', clase: 'suave' });
  c += txt(12, alto - 6, `Cromosoma de ${letras} letras, semilla ${semilla}. Una muestra cada 400 días.`, { clase: 'suave' });
  escribir(archivo, svg(ancho, alto, `Una simulación de ${ANIOS} años con ${letras} letras: ocupación de cada zona, muertes por depredación y nivel de ataque y defensa`, c));
}

// ---------------------------------------------------------------- Todo

const pedidas = process.argv.slice(2);
const todas = { nichos, ocupacion, historia: () => historia('L75', 3, 'sustancias-historia-75.svg') };
for (const [nombre, dibujar] of Object.entries(todas)) {
  if (pedidas.length === 0 || pedidas.includes(nombre)) dibujar();
}
