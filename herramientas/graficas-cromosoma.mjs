// Gráficas (SVG) de la descripción del experimento 8, el cromosoma circular, que enseña la
// app. Salen de los informes guardados en experimentos/08-cromosoma-circular/resultados/.
// Mismo aspecto que las de herramientas/graficas-descripciones.mjs; va en archivo aparte
// para que el experimento no toque el de los demás. Cada SVG lleva sus colores para fondo
// claro y oscuro.
//
//   node herramientas/graficas-cromosoma.mjs
//
// Escribe en experimentos/08-cromosoma-circular/imagenes/.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  tablaDeCodigo, probabilidadDelCodigo, FRECUENCIAS, LARGO_CODIGO, LARGO_NIVEL, PRIMA_MINIMA, NIVEL_MAXIMO,
} from '../js/motor/cromosoma.js';

const CARPETA = fileURLToPath(new URL('../experimentos/08-cromosoma-circular/', import.meta.url));
const RES = `${CARPETA}resultados/`;

// ---------------------------------------------------------------- Estilo común

// Azul y naranja: las dos series sin especie de las demás descripciones. Verde: el de la
// fotosíntesis en el mapa de la app.
const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .titulo { font-size: 13px; font-weight: 600; }
  .letra { font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .ref { stroke: #5d646d; stroke-width: 1.2; stroke-dasharray: 4 3; fill: none; }
  .fref { fill: #5d646d; }
  .fondo { fill: #fbfaf7; }
  .anillo { stroke: #fbfaf7; stroke-width: 2; }
  .casilla { fill: #e2dfd6; }
  .codigo { fill: #c9c4b6; }
  .acierto { fill: #b9dcb0; }
  .fallo { fill: #f1c4b4; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .hueco { fill: #fbfaf7; stroke-width: 2; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .fina { fill: none; stroke-width: 1; opacity: 0.45; }
  .gen { stroke: #2da44e; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; }
    .suave { fill: #a0a6ae; }
    .rejilla { stroke: #333941; }
    .eje { stroke: #6b7179; }
    .ref { stroke: #a0a6ae; } .fref { fill: #a0a6ae; }
    .fondo { fill: #1d2126; }
    .anillo { stroke: #1d2126; }
    .casilla { fill: #2a2f36; }
    .codigo { fill: #454c56; }
    .acierto { fill: #2f5a36; }
    .fallo { fill: #6e3a2c; }
    .a { stroke: #338ced; } .fa { fill: #338ced; }
    .b { stroke: #e76624; } .fb { fill: #e76624; }
    .hueco { fill: #1d2126; }
    .gen { stroke: #3fb65f; }
  }
`;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (v) => Math.round(v * 10) / 10;
const coma = (v, d = 2) => v.toFixed(d).replace('.', ',');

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

const txt = (x, y, t, { ancla = 'start', clase = '', extra = '' } = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}${extra ? ` ${extra}` : ''}>${esc(t)}</text>`;

// ---------------------------------------------------------------- Lectura de los informes

/** Tabla «Por semilla» de un informe de herramientas/cromosoma.mjs. */
function porSemilla(nombre) {
  const lineas = readFileSync(`${RES}${nombre}.txt`, 'utf8').split('\n');
  const desde = lineas.indexOf('## Por semilla');
  const filas = [];
  for (let k = desde + 3; k < lineas.length && lineas[k].trim() !== ''; k++) {
    const t = lineas[k].trim().split(/\s+/);
    const numero = (v) => (v === '—' ? NaN : Number(v));
    filas.push({
      semilla: numero(t[0]), primerNacimiento: numero(t[1]), creados: numero(t[2]), finArranque: numero(t[3]),
      alAzar: numero(t[4]), clones: numero(t[5]),
    });
  }
  return filas;
}

/** CSV con «;» y coma decimal: lista de objetos. */
function leerCsv(ruta) {
  const [cabecera, ...filas] = readFileSync(ruta, 'utf8').trim().split('\n');
  const claves = cabecera.split(';');
  return filas.map((f) => {
    const v = f.split(';');
    return Object.fromEntries(claves.map((k, i) => [k, v[i] === '' ? NaN : Number(v[i].replace(',', '.'))]));
  });
}

const mediana = (v) => {
  const o = [...v].sort((a, b) => a - b);
  const k = o.length >> 1;
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
};

// ---------------------------------------------------------------- Cómo se lee un gen

// El ejemplo de la nota «Código genético multifunción»: dos letras falladas, nivel 6,25.
function comoSeLee() {
  const secuencia = '10241023100201103';
  const leido = '10241043100101103';
  const ancho = 640, alto = 262;
  const x0 = 150, paso = 27, lado = 23;
  const xDe = (k) => x0 + k * paso + (k >= LARGO_CODIGO ? 12 : 0);
  let c = '';
  const fila = (y, letras, clase) => {
    let s = '';
    for (let k = 0; k < letras.length; k++) {
      s += `<rect class="${clase(k)}" x="${xDe(k)}" y="${y}" width="${lado}" height="${lado}" rx="4"/>`;
      s += txt(xDe(k) + lado / 2, y + 17, letras[k], { ancla: 'middle', clase: 'letra' });
    }
    return s;
  };
  c += txt(xDe(0), 18, 'código', { clase: 'suave' });
  c += txt(xDe(LARGO_CODIGO), 18, '13 letras que dan el nivel', { clase: 'suave' });
  c += txt(x0 - 12, 45, 'La secuencia de la', { ancla: 'end' });
  c += txt(x0 - 12, 60, 'fotosíntesis', { ancla: 'end' });
  c += fila(32, secuencia, (k) => (k < LARGO_CODIGO ? 'codigo' : 'casilla'));
  c += txt(x0 - 12, 99, 'Un trozo de', { ancla: 'end' });
  c += txt(x0 - 12, 114, 'cromosoma', { ancla: 'end' });
  c += fila(86, leido, (k) => (k < LARGO_CODIGO ? 'codigo' : leido[k] === secuencia[k] ? 'acierto' : 'fallo'));
  // Puntos de cada letra.
  let prima = 1, total = 1;
  c += txt(x0 - 12, 140, 'Puntos', { ancla: 'end' });
  c += txt((xDe(0) + xDe(LARGO_CODIGO - 1) + lado) / 2, 140, '1', { ancla: 'middle' });
  const fraccion = (v) => (v === 1 ? '1' : v === 0.5 ? '½' : v === 0.25 ? '¼' : coma(v));
  for (let k = LARGO_CODIGO; k < secuencia.length; k++) {
    const acierta = leido[k] === secuencia[k];
    if (acierta) total += prima; else prima /= 2;
    c += txt(xDe(k) + lado / 2, 140, acierta ? `+${fraccion(prima)}` : 'falla', { ancla: 'middle', clase: acierta ? '' : 'suave' });
  }
  c += txt(x0 - 12, 162, 'Vale cada acierto', { ancla: 'end', clase: 'suave' });
  prima = 1;
  let desde = LARGO_CODIGO;
  const tramo = (a, b, valor) => {
    const xa = xDe(a) + 1, xb = xDe(b) + lado - 1;
    return `<line class="eje" x1="${xa}" x2="${xb}" y1="152" y2="152"/>` + txt((xa + xb) / 2, 166, valor, { ancla: 'middle', clase: 'suave' });
  };
  for (let k = LARGO_CODIGO; k <= secuencia.length; k++) {
    if (k === secuencia.length || leido[k] !== secuencia[k]) {
      if (k > desde) c += tramo(desde, k - 1, fraccion(prima));
      prima /= 2;
      desde = k + 1;
    }
  }
  c += txt(ancho / 2, 200, `Nivel de fotosíntesis de este gen: 1 + 2 + 4 × ½ + 5 × ¼ = ${coma(total)} de ${NIVEL_MAXIMO}`, { ancla: 'middle', clase: 'titulo' });
  c += `<rect class="codigo" x="96" y="222" width="12" height="12" rx="2"/>` + txt(114, 232, 'las cuatro letras del código: sin ellas, nivel 0', { clase: 'suave' });
  c += `<rect class="acierto" x="96" y="242" width="12" height="12" rx="2"/>` + txt(114, 252, 'acierto', { clase: 'suave' });
  c += `<rect class="fallo" x="176" y="242" width="12" height="12" rx="2"/>` + txt(194, 252, 'fallo: desde aquí cada acierto vale la mitad', { clase: 'suave' });
  escribir('como-se-lee.svg', svg(ancho, alto, 'Cómo se lee el nivel de un gen: el código vale 1 punto, cada acierto suma y cada fallo deja en la mitad lo que valen los siguientes', c));
}

// ---------------------------------------------------------------- Cuántos organismos hicieron falta

/** Uno de cada cuántos cromosomas al azar llega al nivel necesario (ver herramientas/cromosoma-al-azar.mjs). */
function unoDeCada(luz, largo = 150, gasto = 1 + 0.00002 * 500) {
  const secuencia = tablaDeCodigo(0).fotosintesis;
  const umbral = (gasto * NIVEL_MAXIMO) / (luz / 2);
  let probGen = 0;
  for (let caso = 0; caso < 1 << LARGO_NIVEL; caso++) {
    let prob = 1, nivel = 1, prima = 1;
    for (let k = 0; k < LARGO_NIVEL; k++) {
      const frecuencia = FRECUENCIAS[secuencia[LARGO_CODIGO + k]];
      const acierta = (caso >> k) & 1;
      prob *= acierta ? frecuencia : 1 - frecuencia;
      if (prima >= PRIMA_MINIMA) { if (acierta) nivel += prima; else prima /= 2; }
    }
    if (nivel > umbral) probGen += prob;
  }
  return 1 / (1 - (1 - probabilidadDelCodigo(secuencia) * probGen) ** largo);
}

function creadosPorLuz() {
  const luces = [20, 10, 6, 4, 3, 2.4, 2.1];
  const sinClones = [20, 10, 6, 4];
  const ancho = 640, alto = 380;
  const m = { izq: 96, der: 172, arriba: 16, abajo: 62 };
  const yMin = 1, yMax = 10;   // potencias de 10
  const banda = (ancho - m.izq - m.der) / luces.length;
  const x = (k) => m.izq + (k + 0.5) * banda;
  const y = (v) => alto - m.abajo - ((Math.log10(v) - yMin) / (yMax - yMin)) * (alto - m.arriba - m.abajo);
  const rotulos = { 1: '10', 2: '100', 3: 'mil', 4: '10 mil', 5: '100 mil', 6: '1 millón', 7: '10 millones', 8: '100 millones', 9: 'mil millones', 10: '' };
  let c = '';
  for (let e = yMin; e <= yMax; e++) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(10 ** e))}" y2="${r1(y(10 ** e))}"/>`;
    c += txt(m.izq - 6, y(10 ** e) + 4, rotulos[e], { ancla: 'end', clase: 'suave' });
  }
  c += `<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(10))}" y2="${r1(y(10))}"/>`;
  luces.forEach((luz, k) => { c += txt(x(k), alto - m.abajo + 16, coma(luz, luz % 1 ? 1 : 0), { ancla: 'middle' }); });
  c += txt((m.izq + ancho - m.der) / 2, alto - m.abajo + 33, 'Energía por ciclo de luz (hacia la derecha, menos luz: hace falta más nivel)', { ancla: 'middle', clase: 'suave' });
  // Referencia: lo que haría falta sorteando cromosomas hasta dar con uno que valga.
  const ref = luces.map((luz, k) => [x(k), y(unoDeCada(luz))]);
  c += `<path class="ref" d="${ref.map(([a, b], i) => `${i ? 'L' : 'M'}${r1(a)},${r1(b)}`).join('')}"/>`;
  for (const [a, b] of ref) c += `<rect class="fref anillo" x="${r1(a - 4)}" y="${r1(b - 4)}" width="8" height="8"/>`;
  // Series: un punto por semilla y una raya en la mediana.
  const serie = (nombres, clase) => {
    let s = '';
    let ultima = null;
    nombres.forEach(([k, nombre, desplazamiento]) => {
      const filas = porSemilla(nombre);
      const con = filas.filter((f) => Number.isFinite(f.primerNacimiento));
      const sin = filas.filter((f) => !Number.isFinite(f.primerNacimiento));
      const cx = x(k) + desplazamiento;
      for (const f of con) s += `<circle class="f${clase} anillo" cx="${r1(cx)}" cy="${r1(y(f.creados))}" r="4.5"/>`;
      for (const f of sin) s += `<circle class="${clase} hueco" cx="${r1(cx)}" cy="${r1(y(f.alAzar + f.clones))}" r="4"/>`;
      if (con.length > 0) {
        const med = y(mediana(con.map((f) => f.creados)));
        s += `<line class="${clase}" stroke-width="2.5" x1="${r1(cx - 10)}" x2="${r1(cx + 10)}" y1="${r1(med)}" y2="${r1(med)}"/>`;
        ultima = [cx, med];
      }
    });
    return { s, ultima };
  };
  const conClones = serie(luces.map((luz, k) => [k, `luz-g${luz}`, sinClones.includes(luz) ? -8 : 0]), 'a');
  const soloAzar = serie(sinClones.map((luz) => [luces.indexOf(luz), `sin-clones-g${luz}`, 8]), 'b');
  c += soloAzar.s + conClones.s;
  // Leyenda, a la derecha.
  const lx = ancho - m.der + 14;
  c += `<rect class="fref" x="${lx}" y="${m.arriba + 4}" width="8" height="8"/>` + txt(lx + 14, m.arriba + 12, 'Sorteando sin más:');
  c += txt(lx + 14, m.arriba + 27, 'uno de cada tantos', { clase: 'suave' });
  c += txt(lx + 14, m.arriba + 41, 'cromosomas al azar', { clase: 'suave' });
  c += txt(lx + 14, m.arriba + 55, 'llega al nivel', { clase: 'suave' });
  c += `<circle class="fa" cx="${lx + 4}" cy="${m.arriba + 84}" r="4.5"/>` + txt(lx + 14, m.arriba + 88, 'Con herencia y clones');
  c += txt(lx + 14, m.arriba + 103, '(la base)', { clase: 'suave' });
  c += `<circle class="fb" cx="${lx + 4}" cy="${m.arriba + 128}" r="4.5"/>` + txt(lx + 14, m.arriba + 132, 'Con herencia,');
  c += txt(lx + 14, m.arriba + 147, 'sin clones');
  c += `<line class="a" stroke-width="2.5" x1="${lx - 4}" x2="${lx + 12}" y1="${m.arriba + 172}" y2="${m.arriba + 172}"/>` + txt(lx + 18, m.arriba + 176, 'mediana', { clase: 'suave' });
  c += `<circle class="a hueco" cx="${lx + 4}" cy="${m.arriba + 196}" r="4"/>` + txt(lx + 14, m.arriba + 200, 'sin encender', { clase: 'suave' });
  c += txt(lx + 14, m.arriba + 214, 'en 20 años', { clase: 'suave' });
  c += txt(12, alto - 8, 'Organismos creados hasta que nace el primero. Un punto por semilla; tablero de 64 × 32.', { clase: 'suave' });
  escribir('creados-por-luz.svg', svg(ancho, alto, 'Organismos que hubo que crear hasta el primer nacimiento, según la luz, frente a los cromosomas al azar que harían falta para dar con uno que valga', c));
}

// ---------------------------------------------------------------- El nivel a lo largo de los años

function nivelPorAnios() {
  const series = [['largo-g4', 'a', 'Mortalidad de la base'], ['largo-recambio-g4', 'b', 'Diez veces más mortalidad']];
  const ancho = 640, alto = 320;
  const m = { izq: 44, der: 170, arriba: 16, abajo: 62 };
  const xMax = 40, yMin = 0, yMax = 14;
  const x = (v) => m.izq + (v / xMax) * (ancho - m.izq - m.der);
  const y = (v) => alto - m.abajo - ((v - yMin) / (yMax - yMin)) * (alto - m.arriba - m.abajo);
  let c = '';
  for (const v of [0, 2, 4, 6, 8, 10, 12, 14]) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, String(v), { ancla: 'end', clase: 'suave' });
  }
  c += `<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(0))}" y2="${r1(y(0))}"/>`;
  for (const v of [0, 10, 20, 30, 40]) c += txt(x(v), alto - m.abajo + 16, String(v), { ancla: 'middle', clase: 'suave' });
  c += txt((m.izq + ancho - m.der) / 2, alto - m.abajo + 33, 'Años simulados', { ancla: 'middle', clase: 'suave' });
  const necesario = ((1 + 0.00002 * 500) * NIVEL_MAXIMO) / 2;
  c += `<line class="ref" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(necesario))}" y2="${r1(y(necesario))}"/>`;
  c += txt(ancho - m.der + 8, y(necesario) + 4, `nivel necesario (${coma(necesario)})`, { clase: 'suave' });
  c += txt(ancho - m.der + 8, y(14) + 4, 'máximo posible (14)', { clase: 'suave' });
  const finales = [];
  for (const [nombre, clase, rotulo] of series) {
    const filas = leerCsv(`${RES}${nombre}.csv`);
    const semillas = [...new Set(filas.map((f) => f.semilla))];
    const porAnio = new Map();   // medio año → una media por semilla
    for (const s of semillas) {
      const suyas = filas.filter((f) => f.semilla === s && f.arranque === 0 && f.N > 0);
      c += `<path class="${clase} fina" d="${suyas.map((f, i) => `${i ? 'L' : 'M'}${r1(x(f.anio))},${r1(y(f.nivelF))}`).join('')}"/>`;
      const tramos = new Map();
      for (const f of suyas) {
        const a = Math.round(f.anio * 2) / 2;
        if (!tramos.has(a)) tramos.set(a, []);
        tramos.get(a).push(f.nivelF);
      }
      for (const [a, v] of tramos) {
        if (!porAnio.has(a)) porAnio.set(a, []);
        porAnio.get(a).push(v.reduce((p, q) => p + q, 0) / v.length);
      }
    }
    // Media entre semillas, de medio año en medio año y solo donde están todas encendidas.
    const medias = [...porAnio.entries()].sort((p, q) => p[0] - q[0])
      .filter(([, v]) => v.length === semillas.length)
      .map(([a, v]) => [a, v.reduce((p, q) => p + q, 0) / v.length]);
    c += `<path class="${clase} linea" d="${medias.map(([a, v], i) => `${i ? 'L' : 'M'}${r1(x(a))},${r1(y(v))}`).join('')}"/>`;
    finales.push({ clase, rotulo, valor: medias.at(-1)[1] });
  }
  // Rótulos al final de cada línea, separados si quedan pegados.
  finales.sort((p, q) => q.valor - p.valor);
  let previa = -Infinity;
  for (const fin of finales) {
    const yy = Math.max(y(fin.valor) + 4, previa + 30);
    c += `<circle class="f${fin.clase}" cx="${r1(x(xMax))}" cy="${r1(y(fin.valor))}" r="4"/>`;
    c += txt(ancho - m.der + 8, yy, fin.rotulo);
    c += txt(ancho - m.der + 8, yy + 14, `nivel ${coma(fin.valor, 1)} al final`, { clase: 'suave' });
    previa = yy;
  }
  c += txt(12, alto - 8, 'Nivel medio de fotosíntesis con luz 4. Línea gruesa: media de cuatro semillas; finas: cada semilla.', { clase: 'suave' });
  escribir('nivel-por-anios.svg', svg(ancho, alto, 'Nivel medio de fotosíntesis a lo largo de 40 años, con la mortalidad de la base y con diez veces más', c));
}

// ---------------------------------------------------------------- Todo

const pedidas = process.argv.slice(2);
const todas = { 'como-se-lee': comoSeLee, 'creados-por-luz': creadosPorLuz, 'nivel-por-anios': nivelPorAnios };
for (const [nombre, dibujar] of Object.entries(todas)) {
  if (pedidas.length === 0 || pedidas.includes(nombre)) dibujar();
}
