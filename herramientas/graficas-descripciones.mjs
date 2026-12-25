// Gráficas e infografías (SVG) de las descripciones de los experimentos que enseña la app.
// Las gráficas salen de los resultados guardados en experimentos/*/resultados/ o, donde
// no hay archivo de datos, de las tablas de cada EXPERIMENTO.md (se dice en cada una).
// Cada SVG lleva sus colores para fondo claro y oscuro.
//
//   node herramientas/graficas-descripciones.mjs
//
// Escribe en experimentos/<carpeta>/imagenes/.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const EXP = `${RAIZ}experimentos/`;

// ---------------------------------------------------------------- Estilo común

// Especies con los colores del mapa de la app (Okabe-Ito); el azul de los errantes,
// algo más oscuro sobre fondo oscuro para no salirse de la banda de luminosidad.
// Dos series sin especie: azul y naranja de la paleta categórica de la app.
const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .ref { stroke: #5d646d; stroke-width: 1.2; stroke-dasharray: 4 3; fill: none; }
  .tinta { fill: #1f2328; } .tinta-trazo { stroke: #1f2328; }
  .fondo { fill: #fbfaf7; } .fondo-trazo { stroke: #fbfaf7; }
  .casilla { fill: #e2dfd6; stroke: #fbfaf7; stroke-width: 2; }
  .planta { fill: #b9d4a6; }
  .sol { fill: #e0b000; }
  .e0 { stroke: #56B4E9; } .f0 { fill: #56B4E9; }
  .e1 { stroke: #D55E00; } .f1 { fill: #D55E00; }
  .e2 { stroke: #009E73; } .f2 { fill: #009E73; }
  .e3 { stroke: #0072B2; } .f3 { fill: #0072B2; }
  .e4 { stroke: #6A3D9A; } .f4 { fill: #6A3D9A; }
  .eCar { stroke: #D55E00; } .fCar { fill: #D55E00; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .gris { stroke: #8f949b; } .fgris { fill: #8f949b; }
  .fA { fill: #d1495b; } .fF { fill: #4caf50; } .fD { fill: #2f6fdb; }
  .eA { stroke: #d1495b; } .eD { stroke: #2f6fdb; }
  .sobre { fill: #ffffff; font-weight: 600; }
  @media (prefers-color-scheme: dark) {
    text, .tinta { fill: #e6e3dc; } .tinta-trazo { stroke: #e6e3dc; }
    .suave { fill: #a0a6ae; }
    .rejilla { stroke: #333941; }
    .eje { stroke: #6b7179; }
    .ref { stroke: #a0a6ae; }
    .fondo { fill: #1d2126; } .fondo-trazo { stroke: #1d2126; }
    .casilla { fill: #2a2f36; stroke: #1d2126; }
    .planta { fill: #4f6b45; }
    .e0 { stroke: #3F9FD8; } .f0 { fill: #3F9FD8; }
    .e3 { stroke: #3a8fd0; } .f3 { fill: #3a8fd0; }
    .e4 { stroke: #a585d6; } .f4 { fill: #a585d6; }
    .a { stroke: #338ced; } .fa { fill: #338ced; }
    .b { stroke: #e76624; } .fb { fill: #e76624; }
    .fD { fill: #3f7fe6; } .eD { stroke: #3f7fe6; }
  }
`;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (v, d = 2) => v.toFixed(d).replace('.', ',');
const r1 = (v) => Math.round(v * 10) / 10;

function svg(ancho, alto, titulo, cuerpo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${esc(titulo)}">
<title>${esc(titulo)}</title>
<style>${ESTILO}</style>
${cuerpo}
</svg>
`;
}

function escribir(carpeta, nombre, contenido) {
  mkdirSync(`${EXP}${carpeta}/imagenes`, { recursive: true });
  writeFileSync(`${EXP}${carpeta}/imagenes/${nombre}`, contenido);
  console.log(`${carpeta}/imagenes/${nombre}`);
}

/** Texto con anclaje y clase. */
const txt = (x, y, t, { ancla = 'start', clase = '', extra = '' } = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}${extra ? ` ${extra}` : ''}>${esc(t)}</text>`;

/** Lee un CSV con «;» y coma decimal: lista de objetos. */
function leerCsv(ruta) {
  const [cabecera, ...filas] = readFileSync(ruta, 'utf8').trim().split('\n');
  const claves = cabecera.split(';');
  return filas.map((f) => {
    const v = f.split(';');
    return Object.fromEntries(claves.map((k, i) => [k, v[i] === '' ? NaN : Number(v[i].replace(',', '.'))]));
  });
}

/**
 * Marco de una gráfica de líneas: devuelve { x, y, cuerpo } con las escalas y la rejilla.
 * marcasY: valores con línea de rejilla; formatoY: texto de cada marca.
 */
function marco({ ancho, alto, m, xMin, xMax, yMin, yMax, marcasX, marcasY, formatoX = String, formatoY = String, rotuloX }) {
  const x = (v) => m.izq + ((v - xMin) / (xMax - xMin)) * (ancho - m.izq - m.der);
  const y = (v) => alto - m.abajo - ((v - yMin) / (yMax - yMin)) * (alto - m.arriba - m.abajo);
  let c = '';
  for (const v of marcasY) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, formatoY(v), { ancla: 'end', clase: 'suave' });
  }
  c += `<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(yMin))}" y2="${r1(y(yMin))}"/>`;
  for (const v of marcasX) c += txt(x(v), alto - m.abajo + 16, formatoX(v), { ancla: 'middle', clase: 'suave' });
  if (rotuloX) c += txt((m.izq + ancho - m.der) / 2, alto - 4, rotuloX, { ancla: 'middle', clase: 'suave' });
  return { x, y, cuerpo: c };
}

const camino = (puntos, x, y) => puntos
  .filter(([, v]) => Number.isFinite(v))
  .map(([a, v], i) => `${i ? 'L' : 'M'}${r1(x(a))},${r1(y(v))}`).join('');

/** Agrupa filas por semilla: Map semilla → filas ordenadas por año. */
function porSemilla(filas) {
  const g = new Map();
  for (const f of filas) {
    if (!g.has(f.semilla)) g.set(f.semilla, []);
    g.get(f.semilla).push(f);
  }
  for (const l of g.values()) l.sort((a, b) => a.anio - b.anio);
  return g;
}

/** Media entre semillas, año a año: [[anio, media], …]. */
function mediaPorAnio(grupos, valor) {
  const suma = new Map();
  for (const filas of grupos.values()) {
    for (const f of filas) {
      const v = valor(f);
      if (!Number.isFinite(v)) continue;
      const s = suma.get(f.anio) ?? [0, 0];
      suma.set(f.anio, [s[0] + v, s[1] + 1]);
    }
  }
  return [...suma.entries()].sort((a, b) => a[0] - b[0]).map(([a, [s, n]]) => [a, s / n]);
}

// ---------------------------------------------------------------- Infografía: cómo se mueven

// Trayectorias dibujadas a mano sobre una rejilla de casillas (no son simulación).
function aleatorio(semilla) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
function normal(azar) {
  return Math.sqrt(-2 * Math.log(azar() + 1e-12)) * Math.cos(2 * Math.PI * azar());
}

const MODALIDADES = {
  errante: {
    nombre: 'Errante', clase: 0,
    lineas: ['Salta a ciegas: cada ciclo,', 'un paso al azar en cada eje.'],
    tray() {
      // Paseo al azar que no se sale de la rejilla dibujada (7 × 5 casillas).
      const azar = aleatorio(11);
      const p = [[-0.4, 0.3]];
      for (let i = 0; i < 30; i++) {
        const [a, b] = p[p.length - 1];
        const na = a + 0.45 * normal(azar);
        const nb = b + 0.45 * normal(azar);
        if (Math.abs(na) < 3.1 && Math.abs(nb) < 2.1) p.push([na, nb]);
      }
      return p;
    },
  },
  conRumbo: {
    nombre: 'Con rumbo', clase: 1,
    lineas: ['Nace con una dirección al azar', 'y avanza siempre en línea recta.'],
    tray: () => [[-2.6, 1.6], [2.8, -1.7]],
  },
  heredero: {
    nombre: 'Heredero', clase: 2,
    lineas: ['En línea recta; su cría sigue', 'su rumbo con probabilidad', '«fidelidad» (un gen).'],
    tray: () => [[-3, 1.4], [0.2, -0.2]],
    cria: () => [[0.6, 0.6], [3.2, -0.7]],
  },
  tramos: {
    nombre: 'Por tramos', clase: 3,
    lineas: ['Recto, pero cada «tramo»', 'ciclos sortea otro rumbo.'],
    tray: () => [[-3, 1.5], [-1.4, -0.5], [0.8, 0.4], [1.6, -1.8], [3.2, -0.6]],
  },
  giro: {
    nombre: 'Con giro', clase: 4,
    lineas: ['Su rumbo gira un poco al azar', 'en cada ciclo: va en curva.'],
    tray() {
      const p = [];
      let a = -0.3, x = -3, y = 1.2;
      for (let i = 0; i <= 60; i++) {
        p.push([x, y]);
        a += 0.09 * Math.sin(i / 9) - 0.035;
        x += 0.11 * Math.cos(a);
        y -= 0.11 * Math.sin(a);
      }
      return p;
    },
  },
};

function infografiaMovimiento(claves) {
  const col = 210;
  const ancho = col * claves.length;
  const alto = 230;
  const L = 22; // píxeles por casilla
  let c = '';
  claves.forEach((clave, k) => {
    const mod = MODALIDADES[clave];
    const cx = col * k + col / 2;
    const cy = 82;
    // Rejilla de 7 × 5 casillas
    for (let i = -3; i <= 3; i++) {
      for (let j = -2; j <= 2; j++) {
        c += `<rect class="casilla" x="${cx + i * L - L / 2}" y="${cy + j * L - L / 2}" width="${L}" height="${L}" rx="3"/>`;
      }
    }
    const pt = ([a, b]) => `${r1(cx + a * L)},${r1(cy + b * L)}`;
    const tray = mod.tray();
    const d = tray.map((p, i) => `${i ? 'L' : 'M'}${pt(p)}`).join('');
    c += `<path d="${d}" fill="none" class="e${mod.clase}" stroke-width="${mod.clase === 0 ? 1.5 : 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const fin = tray[tray.length - 1];
    const prev = tray[tray.length - 2];
    c += flecha(cx + prev[0] * L, cy + prev[1] * L, cx + fin[0] * L, cy + fin[1] * L, `f${mod.clase}`);
    c += `<circle cx="${r1(cx + tray[0][0] * L)}" cy="${r1(cy + tray[0][1] * L)}" r="5" class="f${mod.clase} fondo-trazo" stroke-width="2"/>`;
    if (mod.cria) {
      const cr = mod.cria();
      c += `<path d="M${pt(cr[0])}L${pt(cr[1])}" fill="none" class="e${mod.clase}" stroke-width="2" stroke-dasharray="5 3" stroke-linecap="round"/>`;
      c += flecha(cx + cr[0][0] * L, cy + cr[0][1] * L, cx + cr[1][0] * L, cy + cr[1][1] * L, `f${mod.clase}`);
      c += `<circle cx="${r1(cx + cr[0][0] * L)}" cy="${r1(cy + cr[0][1] * L)}" r="4" class="f${mod.clase} fondo-trazo" stroke-width="2"/>`;
      c += txt(cx + cr[0][0] * L + 4, cy + cr[0][1] * L + 20, 'cría', { ancla: 'middle', clase: 'suave' });
    }
    c += txt(cx, 166, mod.nombre, { ancla: 'middle', clase: 'titulo' });
    mod.lineas.forEach((l, i) => { c += txt(cx, 184 + i * 15, l, { ancla: 'middle', clase: 'suave' }); });
  });
  return svg(ancho, alto, `Cómo se mueve cada especie: ${claves.map((k) => MODALIDADES[k].nombre).join(', ')}`, c);
}

function flecha(x0, y0, x1, y1, clase) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const l = 9, w = 5;
  const p = [
    [x1, y1],
    [x1 - l * Math.cos(a) + w * Math.sin(a), y1 - l * Math.sin(a) - w * Math.cos(a)],
    [x1 - l * Math.cos(a) - w * Math.sin(a), y1 - l * Math.sin(a) + w * Math.cos(a)],
  ];
  return `<polygon class="${clase}" points="${p.map(([u, v]) => `${r1(u)},${r1(v)}`).join(' ')}"/>`;
}

// ---------------------------------------------------------------- Experimento 1

// Tabla «La velocidad frente al gen testigo» de 01-coste-de-moverse/EXPERIMENTO.md (medias de
// las tres semillas).
function velocidadTestigo() {
  const media = (l) => l.reduce((s, v) => s + v, 0) / l.length;
  const filas = [
    ['Coste por defecto', media([0.061, 0.057, 0.057]), media([0.270, 0.302, 0.262])],
    ['Salto casi gratis', media([0.144, 0.147, 0.146]), media([0.247, 0.247, 0.262])],
    ['Control: nadie salta', media([0.300, 0.231, 0.236]), media([0.302, 0.288, 0.278])],
  ];
  const ancho = 640, alto = 250;
  const m = { izq: 150, der: 60, arriba: 40, abajo: 34 };
  const x = (v) => m.izq + (v / 0.35) * (ancho - m.izq - m.der);
  const fila = (alto - m.arriba - m.abajo) / filas.length;
  const grueso = 16;
  let c = '';
  for (const v of [0, 0.1, 0.2, 0.3]) {
    c += `<line class="rejilla" x1="${r1(x(v))}" x2="${r1(x(v))}" y1="${m.arriba - 6}" y2="${alto - m.abajo}"/>`;
    c += txt(x(v), alto - m.abajo + 16, num(v, 1), { ancla: 'middle', clase: 'suave' });
  }
  c += txt((m.izq + ancho - m.der) / 2, alto - 2, 'Valor medio del gen en la población (años 41-50 o 21-25)', { ancla: 'middle', clase: 'suave' });
  // Leyenda
  c += `<rect class="fa" x="${m.izq}" y="8" width="12" height="12" rx="2"/>` + txt(m.izq + 18, 18, 'Velocidad');
  c += `<rect class="fgris" x="${m.izq + 100}" y="8" width="12" height="12" rx="2"/>` + txt(m.izq + 118, 18, 'Gen testigo (no hace nada)');
  filas.forEach(([nombre, vel, tes], i) => {
    const y0 = m.arriba + i * fila + (fila - 2 * grueso - 2) / 2;
    c += txt(m.izq - 10, y0 + grueso + 5, nombre, { ancla: 'end' });
    c += `<rect class="fa" x="${x(0)}" y="${r1(y0)}" width="${r1(x(vel) - x(0))}" height="${grueso}" rx="3"/>`;
    c += txt(x(vel) + 6, y0 + 12, num(vel, 3), { clase: 'tinta' });
    c += `<rect class="fgris" x="${x(0)}" y="${r1(y0 + grueso + 2)}" width="${r1(x(tes) - x(0))}" height="${grueso}" rx="3"/>`;
    c += txt(x(tes) + 6, y0 + grueso + 14, num(tes, 3), { clase: 'suave' });
  });
  escribir('01-coste-de-moverse', 'velocidad-testigo.svg',
    svg(ancho, alto, 'Velocidad media frente al gen testigo, en tres variantes del experimento 1', c));
}

// ---------------------------------------------------------------- Experimento 2

function errantesPorAnio() {
  const base = porSemilla(leerCsv(`${EXP}02-dos-especies/resultados/dos-especies.csv`));
  const control = porSemilla(leerCsv(`${EXP}02-dos-especies/resultados/control-inmoviles.csv`));
  const pct = (f) => (100 * f.n_errantes) / (f.n_errantes + f.n_conRumbo);
  const ancho = 640, alto = 300;
  const m = { izq: 44, der: 150, arriba: 16, abajo: 38 };
  const { x, y, cuerpo } = marco({
    ancho, alto, m, xMin: 0, xMax: 60, yMin: 0, yMax: 100,
    marcasX: [0, 10, 20, 30, 40, 50, 60], marcasY: [0, 25, 50, 75, 100],
    formatoY: (v) => `${v} %`, rotuloX: 'Años',
  });
  let c = cuerpo;
  for (const [grupos, clase] of [[control, 'b'], [base, 'a']]) {
    for (const filas of grupos.values()) {
      c += `<path d="${camino(filas.map((f) => [f.anio, pct(f)]), x, y)}" fill="none" class="${clase}" stroke-width="1" stroke-opacity="0.35"/>`;
    }
    c += `<path d="${camino(mediaPorAnio(grupos, pct), x, y)}" fill="none" class="${clase}" stroke-width="2.5"/>`;
  }
  const fb = mediaPorAnio(base, pct).at(-1)[1];
  const fc = mediaPorAnio(control, pct).at(-1)[1];
  c += txt(x(60) + 8, y(fc) - 2, 'Control: nadie', { clase: 'tinta' }) + txt(x(60) + 8, y(fc) + 13, `se mueve (${Math.round(fc)} %)`, { clase: 'suave' });
  c += txt(x(60) + 8, y(fb) - 2, 'Experimento 2', { clase: 'tinta' }) + txt(x(60) + 8, y(fb) + 13, `(${Math.round(fb)} %)`, { clase: 'suave' });
  c += txt(m.izq + 8, m.arriba + 12, 'Errantes sobre el total. Línea fina: cada semilla; gruesa: la media de las seis.', { clase: 'suave' });
  escribir('02-dos-especies', 'errantes-por-anio.svg',
    svg(ancho, alto, 'Porcentaje de errantes a lo largo de 60 años, en el experimento 2 y en el control', c));
}

// Tabla «Dónde vive cada especie» de 02-dos-especies/EXPERIMENTO.md.
function errantesPorLatitud() {
  const franjas = ['67,5–90° N', '45–67,5° N', '22,5–45° N', '0–22,5° N', '0–22,5° S', '22,5–45° S', '45–67,5° S', '67,5–90° S'];
  const errantes = [0.5, 6.5, 6.9, 11.5, 17.6, 13.8, 13.2, 1.7];
  const invierno = [0.04, 2.0, 90, 100, 100, 91, 2.2, 0.03];
  const ancho = 640, alto = 290;
  const m = { izq: 92, der: 20, arriba: 46, abajo: 30 };
  const fila = (alto - m.arriba - m.abajo) / franjas.length;
  const mitad = (ancho - m.izq - m.der - 30) / 2;
  const x1 = (v) => m.izq + (v / 100) * mitad;
  const x2 = (v) => m.izq + mitad + 30 + (v / 20) * mitad;
  let c = '';
  c += txt(m.izq, 14, 'Ocupación en su invierno', { clase: 'titulo' }) + txt(m.izq, 30, '(en verano, todo lleno)', { clase: 'suave' });
  c += txt(m.izq + mitad + 30, 14, 'Errantes entre los habitantes', { clase: 'titulo' }) + txt(m.izq + mitad + 30, 30, 'en su verano', { clase: 'suave' });
  for (const v of [0, 50, 100]) {
    c += `<line class="rejilla" x1="${r1(x1(v))}" x2="${r1(x1(v))}" y1="${m.arriba - 4}" y2="${alto - m.abajo}"/>`;
    c += txt(x1(v), alto - m.abajo + 15, `${v} %`, { ancla: 'middle', clase: 'suave' });
  }
  for (const v of [0, 10, 20]) {
    c += `<line class="rejilla" x1="${r1(x2(v))}" x2="${r1(x2(v))}" y1="${m.arriba - 4}" y2="${alto - m.abajo}"/>`;
    c += txt(x2(v), alto - m.abajo + 15, `${v} %`, { ancla: 'middle', clase: 'suave' });
  }
  franjas.forEach((nombre, i) => {
    const y0 = m.arriba + i * fila + 4;
    const h = fila - 8;
    c += txt(m.izq - 8, y0 + h / 2 + 4, nombre, { ancla: 'end' });
    c += `<rect class="fgris" x="${x1(0)}" y="${r1(y0)}" width="${r1(Math.max(1.5, x1(invierno[i]) - x1(0)))}" height="${r1(h)}" rx="3"/>`;
    c += txt(x1(invierno[i]) + 5, y0 + h / 2 + 4, `${invierno[i] < 1 ? '< 1' : Math.round(invierno[i])} %`, { clase: 'suave' });
    c += `<rect class="f0" x="${x2(0)}" y="${r1(y0)}" width="${r1(Math.max(1.5, x2(errantes[i]) - x2(0)))}" height="${r1(h)}" rx="3"/>`;
    c += txt(x2(errantes[i]) + 5, y0 + h / 2 + 4, `${num(errantes[i], 1)} %`, { clase: 'suave' });
  });
  escribir('02-dos-especies', 'errantes-por-latitud.svg',
    svg(ancho, alto, 'Por franjas de latitud: ocupación en invierno y proporción de errantes en verano (años 56 a 60)', c));
}

// ---------------------------------------------------------------- Experimento 3

// Tabla «Hasta que queda una sola» de 03-herencia-del-rumbo/EXPERIMENTO.md (tablero de 64 × 32).
function extincionesTableroPequeno() {
  const errantes = [57, 117, 104, 50, 30, 113];
  const conRumbo = [370, 325, 255, 297, 297, 358];
  const ancho = 640, alto = 270;
  const m = { izq: 78, der: 30, arriba: 44, abajo: 38 };
  const x = (v) => m.izq + (v / 400) * (ancho - m.izq - m.der);
  const fila = (alto - m.arriba - m.abajo) / 6;
  let c = '';
  for (const v of [0, 100, 200, 300, 400]) {
    c += `<line class="rejilla" x1="${r1(x(v))}" x2="${r1(x(v))}" y1="${m.arriba - 6}" y2="${alto - m.abajo}"/>`;
    c += txt(x(v), alto - m.abajo + 16, String(v), { ancla: 'middle', clase: 'suave' });
  }
  c += txt((m.izq + ancho - m.der) / 2, alto - 4, 'Año en que se extingue', { ancla: 'middle', clase: 'suave' });
  c += `<circle class="f0" cx="${m.izq + 6}" cy="14" r="6"/>` + txt(m.izq + 18, 18, 'Errantes');
  c += `<circle class="f1" cx="${m.izq + 100}" cy="14" r="6"/>` + txt(m.izq + 112, 18, 'Con rumbo');
  c += `<rect class="f2" x="${m.izq + 200}" y="11" width="20" height="6" rx="2"/>` + txt(m.izq + 226, 18, 'Herederos: línea fina, conviven; gruesa, ya solos');
  for (let i = 0; i < 6; i++) {
    const yc = m.arriba + i * fila + fila / 2;
    c += txt(m.izq - 10, yc + 4, `Semilla ${i + 1}`, { ancla: 'end', clase: 'suave' });
    c += `<rect class="f2" x="${r1(x(conRumbo[i]))}" y="${r1(yc - 3)}" width="${r1(x(400) - x(conRumbo[i]))}" height="6" rx="2"/>`;
    c += `<line class="e2" stroke-opacity="0.45" x1="${r1(x(0))}" x2="${r1(x(conRumbo[i]))}" y1="${r1(yc)}" y2="${r1(yc)}" stroke-width="2"/>`;
    c += `<circle class="f0 fondo-trazo" stroke-width="2" cx="${r1(x(errantes[i]))}" cy="${r1(yc)}" r="7"/>`;
    c += `<circle class="f1 fondo-trazo" stroke-width="2" cx="${r1(x(conRumbo[i]))}" cy="${r1(yc)}" r="7"/>`;
  }
  escribir('03-herencia-del-rumbo', 'extinciones.svg',
    svg(ancho, alto, 'Experimento 3 en un tablero de 64 × 32: año en que se extinguen los errantes y los que tienen rumbo, por semilla', c));
}

function fidelidad200() {
  const grupos = porSemilla(leerCsv(`${EXP}03-herencia-del-rumbo/resultados/solo-herederos.csv`));
  const ancho = 640, alto = 290;
  const m = { izq: 44, der: 110, arriba: 16, abajo: 38 };
  const { x, y, cuerpo } = marco({
    ancho, alto, m, xMin: 0, xMax: 200, yMin: 0.3, yMax: 0.8,
    marcasX: [0, 50, 100, 150, 200], marcasY: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
    formatoY: (v) => num(v, 1), rotuloX: 'Años',
  });
  let c = cuerpo;
  c += `<line class="ref" x1="${x(0)}" x2="${x(200)}" y1="${y(0.5)}" y2="${y(0.5)}"/>`;
  c += txt(x(200) + 8, y(0.5) + 4, 'Sin selección', { clase: 'suave' });
  for (const filas of grupos.values()) {
    c += `<path d="${camino(filas.map((f) => [f.anio, f.fidelidad]), x, y)}" fill="none" class="e2" stroke-width="1" stroke-opacity="0.35"/>`;
  }
  const media = mediaPorAnio(grupos, (f) => f.fidelidad);
  c += `<path d="${camino(media, x, y)}" fill="none" class="e2" stroke-width="2.5"/>`;
  const fin = media.at(-1)[1];
  c += txt(x(200) + 8, y(fin) + 4, `Media: ${num(fin, 3)}`, { clase: 'tinta' });
  c += txt(m.izq + 8, m.arriba + 12, 'Fidelidad media de los herederos. Línea fina: cada semilla; gruesa: la media de las seis.', { clase: 'suave' });
  escribir('03-herencia-del-rumbo', 'fidelidad-200-anios.svg',
    svg(ancho, alto, 'Fidelidad media en 200 años con solo herederos, seis semillas', c));
}

// Tabla «La fidelidad por latitud, con y sin estaciones» de 03-herencia-del-rumbo/EXPERIMENTO.md.
function fidelidadLatitud() {
  const franjas = ['67,5–90 N', '45–67,5 N', '22,5–45 N', '0–22,5 N', '0–22,5 S', '22,5–45 S', '45–67,5 S', '67,5–90 S'];
  const con = [0.54, 0.63, 0.69, 0.69, 0.72, 0.75, 0.74, 0.68];
  const sin = [0.39, 0.38, 0.40, 0.42, 0.40, 0.40, 0.40, 0.40];
  const ancho = 640, alto = 280;
  const m = { izq: 40, der: 10, arriba: 34, abajo: 44 };
  const y = (v) => alto - m.abajo - (v / 0.8) * (alto - m.arriba - m.abajo);
  const grupo = (ancho - m.izq - m.der) / franjas.length;
  const barra = 22;
  let c = '';
  for (const v of [0, 0.2, 0.4, 0.6, 0.8]) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, num(v, 1), { ancla: 'end', clase: 'suave' });
  }
  c += `<line class="ref" x1="${m.izq}" x2="${ancho - m.der}" y1="${y(0.5)}" y2="${y(0.5)}"/>`;
  c += `<rect class="fa" x="${m.izq}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 18, 16, 'Con estaciones');
  c += `<rect class="fb" x="${m.izq + 130}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 148, 16, 'Sin estaciones');
  c += `<line class="ref" x1="${m.izq + 270}" x2="${m.izq + 294}" y1="12" y2="12"/>` + txt(m.izq + 300, 16, '0,5: sin selección', { clase: 'suave' });
  franjas.forEach((nombre, i) => {
    const x0 = m.izq + i * grupo + (grupo - 2 * barra - 2) / 2;
    c += `<rect class="fa" x="${r1(x0)}" y="${r1(y(con[i]))}" width="${barra}" height="${r1(y(0) - y(con[i]))}" rx="3"/>`;
    c += `<rect class="fb" x="${r1(x0 + barra + 2)}" y="${r1(y(sin[i]))}" width="${barra}" height="${r1(y(0) - y(sin[i]))}" rx="3"/>`;
    c += txt(x0 + barra / 2, y(con[i]) - 4, num(con[i], 2), { ancla: 'middle', clase: 'suave', extra: 'font-size="10"' });
    c += txt(m.izq + i * grupo + grupo / 2, alto - m.abajo + 16, nombre, { ancla: 'middle', clase: 'suave', extra: 'font-size="11"' });
  });
  c += txt((m.izq + ancho - m.der) / 2, alto - 6, 'Franja de latitud (grados)', { ancla: 'middle', clase: 'suave' });
  escribir('03-herencia-del-rumbo', 'fidelidad-latitud.svg',
    svg(ancho, alto, 'Fidelidad media en el año 199 por franja de latitud, con y sin estaciones (tablero de 64 × 32)', c));
}

// ---------------------------------------------------------------- Experimento 4

function cadenaTrofica() {
  const ancho = 640, alto = 250;
  let c = '';
  // Dos capas en perspectiva: arriba animales, abajo plantas.
  const capa = (y0, nombre, sub) => {
    const pts = [[60, y0 + 40], [240, y0 + 40], [300, y0], [120, y0]];
    let s = `<polygon class="casilla" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
    for (let k = 1; k < 6; k++) {
      const t = k / 6;
      s += `<line class="fondo-trazo" stroke-width="1.5" x1="${60 + 180 * t}" y1="${y0 + 40}" x2="${120 + 180 * t}" y2="${y0}"/>`;
    }
    for (let k = 1; k < 3; k++) {
      const t = k / 3;
      s += `<line class="fondo-trazo" stroke-width="1.5" x1="${60 + 60 * t}" y1="${y0 + 40 - 40 * t}" x2="${240 + 60 * t}" y2="${y0 + 40 - 40 * t}"/>`;
    }
    s += txt(310, y0 + 18, nombre, { clase: 'titulo' }) + txt(310, y0 + 34, sub, { clase: 'suave' });
    return s;
  };
  c += capa(40, 'Capa animal', 'un herbívoro o un carnívoro por casilla');
  c += capa(150, 'Capa vegetal', 'una planta por casilla');
  // Plantas (abajo), herbívoro y carnívoro (arriba)
  c += `<circle class="planta" cx="150" cy="170" r="8"/><circle class="planta" cx="210" cy="176" r="8"/><circle class="planta" cx="176" cy="160" r="7"/>`;
  c += `<circle class="f3" cx="152" cy="62" r="8"/>`;
  c += `<circle class="fCar" cx="216" cy="62" r="9"/>`;
  c += `<line class="ref" x1="152" y1="72" x2="150" y2="160"/>`;
  c += txt(18, 66, 'herbívoro', { clase: 'suave' });
  c += txt(232, 32, 'carnívoro', { clase: 'suave' });
  // Flechas de la cadena, a la derecha
  const cajas = [
    ['Luz', 'da energía a las plantas'],
    ['Plantas', 'echan semillas a distancia d'],
    ['Herbívoros', 'se comen la planta entera'],
    ['Carnívoros', 'cazan a un vecino: éxito F/(1+F)'],
  ];
  cajas.forEach(([nombre, sub], i) => {
    const y0 = 100 + i * 36;
    c += txt(430, y0, nombre, { clase: 'titulo' }) + txt(430, y0 + 14, sub, { clase: 'suave', extra: 'font-size="11"' });
    if (i < cajas.length - 1) c += `<line class="eje" x1="420" y1="${y0 + 4}" x2="420" y2="${y0 + 28}"/>` + flecha(420, y0 + 20, 420, y0 + 30, 'fgris');
  });
  c += `<circle class="sol" cx="420" cy="96" r="5"/>`;
  c += `<circle class="planta" cx="420" cy="132" r="5"/>`;
  c += `<circle class="f3" cx="420" cy="168" r="5"/>`;
  c += `<circle class="fCar" cx="420" cy="204" r="5"/>`;
  escribir('04-depredadores', 'cadena-trofica.svg',
    svg(ancho, alto, 'Dos capas en cada casilla y la cadena luz, plantas, herbívoros y carnívoros', c));
}

// Lista «qué modalidad gana» de 04-depredadores/EXPERIMENTO.md (40 parejas).
function modalidadGanadora() {
  const filas = [['Con giro', 17, 14], ['Por tramos', 15, 13], ['Heredera', 8, 13], ['Errante', 0, 0]];
  const ancho = 640, alto = 220;
  const m = { izq: 100, der: 40, arriba: 36, abajo: 34 };
  const x = (v) => m.izq + (v / 20) * (ancho - m.izq - m.der);
  const fila = (alto - m.arriba - m.abajo) / filas.length;
  const g = 13;
  let c = '';
  for (const v of [0, 5, 10, 15, 20]) {
    c += `<line class="rejilla" x1="${r1(x(v))}" x2="${r1(x(v))}" y1="${m.arriba - 4}" y2="${alto - m.abajo}"/>`;
    c += txt(x(v), alto - m.abajo + 16, String(v), { ancla: 'middle', clase: 'suave' });
  }
  c += txt((m.izq + ancho - m.der) / 2, alto - 2, 'Ramas (de 40) en que es la única modalidad de herbívoros que queda', { ancla: 'middle', clase: 'suave' });
  c += `<rect class="fa" x="${m.izq}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 18, 16, 'Sin carnívoros');
  c += `<rect class="fb" x="${m.izq + 130}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 148, 16, 'Con carnívoros');
  filas.forEach(([nombre, sin, con], i) => {
    const y0 = m.arriba + i * fila + (fila - 2 * g - 2) / 2;
    c += txt(m.izq - 10, y0 + g + 5, nombre, { ancla: 'end' });
    c += `<rect class="fa" x="${x(0)}" y="${r1(y0)}" width="${r1(Math.max(1.5, x(sin) - x(0)))}" height="${g}" rx="3"/>`;
    c += txt(x(sin) + 5, y0 + 11, String(sin), { clase: 'suave' });
    c += `<rect class="fb" x="${x(0)}" y="${r1(y0 + g + 2)}" width="${r1(Math.max(1.5, x(con) - x(0)))}" height="${g}" rx="3"/>`;
    c += txt(x(con) + 5, y0 + g + 13, String(con), { clase: 'suave' });
  });
  escribir('04-depredadores', 'modalidad-ganadora.svg',
    svg(ancho, alto, 'Experimento 4: qué modalidad de herbívoros queda, con y sin carnívoros (40 parejas)', c));
}


// ---------------------------------------------------------------- Experimento 6

// Rojo, verde y azul como en el mapa RGB de la app, ajustados para que se distingan con
// daltonismo; cada tramo va rotulado.
const E6 = '06-ataque-fotosintesis-defensa';

/** Barra apilada A | F | D de 100 unidades, con un hueco de 2 px y la cifra dentro si cabe. */
function barraAFD(x0, y0, ancho, alto, [a, f, d], { rotulos = true } = {}) {
  let c = '';
  let x = x0;
  [[a, 'fA', 'A'], [f, 'fF', 'F'], [d, 'fD', 'D']].forEach(([v, clase, letra]) => {
    const w = (v / 100) * ancho;
    if (w > 0.5) c += `<rect class="${clase}" x="${r1(x)}" y="${r1(y0)}" width="${r1(Math.max(0, w - 2))}" height="${alto}" rx="3"/>`;
    if (rotulos && w > 34) c += txt(x + w / 2 - 1, y0 + alto / 2 + 4, `${letra} ${num(v, v < 10 ? 1 : 0)}`, { ancla: 'middle', clase: 'sobre' });
    else if (rotulos && w > 17) c += txt(x + w / 2 - 1, y0 + alto / 2 + 3, num(v, v < 10 ? 1 : 0), { ancla: 'middle', clase: 'sobre', extra: 'font-size="9"' });
    x += w;
  });
  return c;
}

function repartoYRegla() {
  const ancho = 640, alto = 250;
  const tipos = [
    ['Planta pura', [0, 100, 0], 'toda la luz, sin armas'],
    ['Cazador', [45, 30, 25], 'ataca fuerte, poca luz'],
    ['Acorazado', [5, 35, 60], 'casi nadie puede comérselo'],
  ];
  let c = txt(20, 20, 'Cada organismo reparte 100 unidades entre ataque, fotosíntesis y defensa', { clase: 'titulo' });
  tipos.forEach(([nombre, afd, sub], i) => {
    const y0 = 40 + i * 40;
    c += txt(20, y0 + 14, nombre) + txt(20, y0 + 29, sub, { clase: 'suave', extra: 'font-size="11"' });
    c += barraAFD(190, y0 + 2, 250, 24, afd);
  });
  c += txt(460, 52, 'Se lo come si', { clase: 'titulo' });
  c += txt(460, 70, 'su ataque > la defensa', { clase: 'suave' }) + txt(460, 86, 'del otro', { clase: 'suave' });
  c += txt(460, 116, 'Cazador → planta', { clase: 'tinta' }) + txt(460, 132, '45 > 0: se la come', { clase: 'suave' });
  c += txt(460, 156, 'Cazador → acorazado', { clase: 'tinta' }) + txt(460, 172, '45 < 60: no puede', { clase: 'suave' });
  c += txt(20, 186, 'La luz rinde en proporción a la fotosíntesis: una planta pura recibe', { clase: 'suave' });
  c += txt(20, 202, 'el 100 %; el cazador de arriba, el 30 %. Lo que se pone en armas', { clase: 'suave' });
  c += txt(20, 218, 'o en coraza se quita de la luz.', { clase: 'suave' });
  c += `<rect class="fA" x="460" y="190" width="12" height="12" rx="2"/>` + txt(478, 200, 'Ataque');
  c += `<rect class="fF" x="460" y="208" width="12" height="12" rx="2"/>` + txt(478, 218, 'Fotosíntesis');
  c += `<rect class="fD" x="460" y="226" width="12" height="12" rx="2"/>` + txt(478, 236, 'Defensa');
  escribir(E6, 'reparto.svg', svg(ancho, alto, 'Reparto de 100 unidades entre ataque, fotosíntesis y defensa, y la regla para comerse a otro', c));
}

// Tabla «La luz» de 06-ataque-fotosintesis-defensa/EXPERIMENTO.md (base sin ciclos de luz;
// resultados/luz-gG.txt).
function repartoPorLuz() {
  const filas = [['3', [4.4, 75.6, 20.0]], ['4', [6.42, 63.8, 29.7]], ['6', [8.06, 50.5, 41.4]], ['10', [10.1, 41.4, 48.5]], ['20', [12.4, 32.8, 54.8]]];
  const ancho = 640, alto = 260;
  const m = { izq: 70, der: 20, arriba: 34, abajo: 34 };
  const fila = (alto - m.arriba - m.abajo) / filas.length;
  let c = '';
  c += `<rect class="fA" x="${m.izq}" y="8" width="12" height="12" rx="2"/>` + txt(m.izq + 18, 18, 'Ataque (A)');
  c += `<rect class="fF" x="${m.izq + 110}" y="8" width="12" height="12" rx="2"/>` + txt(m.izq + 128, 18, 'Fotosíntesis (F)');
  c += `<rect class="fD" x="${m.izq + 250}" y="8" width="12" height="12" rx="2"/>` + txt(m.izq + 268, 18, 'Defensa (D)');
  c += txt(m.izq - 10, m.arriba - 6, 'Luz', { ancla: 'end', clase: 'suave' });
  filas.forEach(([luz, afd], i) => {
    const y0 = m.arriba + i * fila + 4;
    c += txt(m.izq - 10, y0 + fila / 2 + 1, luz, { ancla: 'end' });
    c += barraAFD(m.izq, y0, ancho - m.izq - m.der, fila - 8, afd);
  });
  c += txt((m.izq + ancho - m.der) / 2, alto - 10, 'Reparto medio de las 100 unidades (años 31-40, seis semillas, tablero de 64 × 32)', { ancla: 'middle', clase: 'suave' });
  escribir(E6, 'reparto-por-luz.svg', svg(ancho, alto, 'Reparto medio de ataque, fotosíntesis y defensa según la energía por ciclo de luz', c));
}

// Base sin ciclos de luz: resultados/tablero-grande-g4.csv. Escala logarítmica, para que se vean
// a la vez las más de 100 000 muertes del primer año y los brotes de unas pocas miles de después.
function depredacionTableroGrande() {
  const filas = leerCsv(`${EXP}${E6}/resultados/tablero-grande-g4.csv`);
  const D = 356;
  const porSem = new Map();
  for (const f of filas) {
    const anio = Math.floor((f.dia - 1) / D) + 1;
    if (!porSem.has(f.semilla)) porSem.set(f.semilla, new Map());
    const t = porSem.get(f.semilla);
    t.set(anio, (t.get(anio) ?? 0) + f.muertes_depredacion);
  }
  const ancho = 640, alto = 360;
  const m = { izq: 58, der: 16, arriba: 26, abajo: 36 };
  const semillas = [...porSem.keys()].sort((a, b) => a - b);
  const panel = (alto - m.arriba - m.abajo) / semillas.length;
  const x = (a) => m.izq + ((a - 1) / 39) * (ancho - m.izq - m.der);
  let c = txt(m.izq, 14, 'Muertes por depredación al año (tablero de 128 × 64, 8 192 organismos, luz 4; escala logarítmica)', { clase: 'suave' });
  semillas.forEach((sem, i) => {
    const y0 = m.arriba + i * panel;
    const y = (v) => y0 + panel - 6 - ((Math.log10(Math.max(v, 10)) - 1) / 5) * (panel - 12);
    c += `<line class="eje" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(10))}" y2="${r1(y(10))}"/>`;
    for (const [v, rot] of [[1000, '1 000'], [100000, '100 000']]) {
      c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
      c += txt(m.izq - 6, y(v) + 4, rot, { ancla: 'end', clase: 'suave', extra: 'font-size="10"' });
    }
    c += txt(m.izq + 8, y0 + 12, `Semilla ${sem}`, { clase: 'tinta', extra: 'font-size="11"' });
    const t = porSem.get(sem);
    const puntos = [...t.entries()].filter(([a]) => a >= 1 && a <= 40).sort((a, b) => a[0] - b[0]);
    c += `<path d="${camino(puntos, x, y)}" fill="none" class="eA" stroke-width="2" stroke-linejoin="round"/>`;
  });
  for (const a of [1, 10, 20, 30, 40]) c += txt(x(a), alto - m.abajo + 16, String(a), { ancla: 'middle', clase: 'suave' });
  c += txt((m.izq + ancho - m.der) / 2, alto - 4, 'Año', { ancla: 'middle', clase: 'suave' });
  escribir(E6, 'depredacion-tablero-grande.svg', svg(ancho, alto, 'Muertes por depredación al año en el tablero de 128 × 64, cuatro semillas', c));
}

// Tabla «¿Sirve el ataque? La característica sin efecto» de 06-ataque-fotosintesis-defensa/EXPERIMENTO.md
// (resultados/neutra-gG.txt y azar-neutra-g4.txt).
function ataqueFrenteNeutra() {
  const casos = [['Luz 3', 3.66, 3.72], ['Luz 4', 5.18, 5.03], ['Luz 10', 8.29, 6.95], ['Luz 20', 14.0, 8.38], ['Luz 4,\ncombate al azar', 3.84, 2.66]];
  const ancho = 640, alto = 270;
  const m = { izq: 44, der: 10, arriba: 34, abajo: 50 };
  const y = (v) => alto - m.abajo - (v / 16) * (alto - m.arriba - m.abajo);
  const grupo = (ancho - m.izq - m.der) / casos.length;
  const barra = 36;
  let c = '';
  for (const v of [0, 5, 10, 15]) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, String(v), { ancla: 'end', clase: 'suave' });
  }
  c += `<rect class="fA" x="${m.izq}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 18, 16, 'Ataque medio');
  c += `<rect class="fgris" x="${m.izq + 130}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 148, 16, 'Característica sin efecto (lo que pone la mutación sola)');
  casos.forEach(([nombre, a, ne], i) => {
    const x0 = m.izq + i * grupo + (grupo - 2 * barra - 2) / 2;
    c += `<rect class="fA" x="${r1(x0)}" y="${r1(y(a))}" width="${barra}" height="${r1(y(0) - y(a))}" rx="3"/>`;
    c += `<rect class="fgris" x="${r1(x0 + barra + 2)}" y="${r1(y(ne))}" width="${barra}" height="${r1(y(0) - y(ne))}" rx="3"/>`;
    c += txt(x0 + barra / 2, y(a) - 4, num(a, 1), { ancla: 'middle', clase: 'tinta', extra: 'font-size="11"' });
    c += txt(x0 + barra * 1.5 + 2, y(ne) - 4, num(ne, 1), { ancla: 'middle', clase: 'suave', extra: 'font-size="11"' });
    nombre.split('\n').forEach((l, k) => { c += txt(m.izq + i * grupo + grupo / 2, alto - m.abajo + 16 + 14 * k, l, { ancla: 'middle', clase: k ? 'suave' : '', extra: 'font-size="11"' }); });
  });
  c += txt((m.izq + ancho - m.der) / 2, alto - 4, 'Media de seis semillas, años 31-40, tablero de 64 × 32', { ancla: 'middle', clase: 'suave' });
  escribir(E6, 'ataque-frente-neutra.svg', svg(ancho, alto, 'Ataque medio frente a la característica sin efecto, según la luz', c));
}

// resultados/luz-baja-20a2.csv y luz-sube-3a20.csv (media de las semillas con población, por
// años, desde el año 15) y tabla «La luz» de la ficha (los puntos).
function luzQueCambia() {
  const serie = (archivo) => {
    const filas = leerCsv(`${EXP}${E6}/resultados/${archivo}`).filter((f) => f.N > 0 && f.anio >= 15);
    const porAnio = new Map();
    for (const f of filas) {
      const k = Math.floor(f.anio);
      const s = porAnio.get(k) ?? [0, 0, 0];
      porAnio.set(k, [s[0] + f.luz, s[1] + f.F_media, s[2] + 1]);
    }
    return [...porAnio.entries()].sort((a, b) => a[0] - b[0]).map(([, [l, fm, n]]) => [l / n, fm / n]);
  };
  const baja = serie('luz-baja-20a2.csv'), sube = serie('luz-sube-3a20.csv');
  const fija = [[3, 75.6], [4, 63.8], [6, 50.5], [10, 41.4], [20, 32.8]];
  const ancho = 640, alto = 330;
  const m = { izq: 44, der: 16, arriba: 46, abajo: 40 };
  const { x, y, cuerpo } = marco({ ancho, alto, m, xMin: 0, xMax: 21, yMin: 0, yMax: 100, marcasX: [2, 4, 6, 10, 15, 20],
    marcasY: [0, 25, 50, 75, 100], formatoX: (v) => String(v), rotuloX: 'Energía por ciclo de luz' });
  let c = cuerpo;
  const limite = [];
  for (let l = 2; l <= 20.001; l += 0.25) limite.push([l, 200 / l]);
  c += `<path d="${camino(limite, x, y)}" class="ref"/>`;
  c += txt(x(2.4) + 6, y(100) + 12, 'Mínimo para vivir de la luz (F = 200 / luz)', { clase: 'suave', extra: 'font-size="11"' });
  c += `<path d="${camino(baja, x, y)}" fill="none" class="a" stroke-width="2.5" stroke-linejoin="round"/>`;
  c += `<path d="${camino(sube, x, y)}" fill="none" class="b" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const [l, fv] of fija) c += `<circle class="tinta" cx="${r1(x(l))}" cy="${r1(y(fv))}" r="4.5"/>`;
  c += `<line class="a" x1="${m.izq + 10}" x2="${m.izq + 32}" y1="12" y2="12" stroke-width="3"/>` + txt(m.izq + 38, 16, 'La luz baja de 20 a 2');
  c += `<line class="b" x1="${m.izq + 190}" x2="${m.izq + 212}" y1="12" y2="12" stroke-width="3"/>` + txt(m.izq + 218, 16, 'La luz sube de 3 a 20');
  c += `<circle class="tinta" cx="${m.izq + 382}" cy="12" r="4.5"/>` + txt(m.izq + 392, 16, 'Luz fija, desde el azar');
  c += txt(m.izq - 34, m.arriba - 12, 'Fotosíntesis media', { clase: 'suave' });
  escribir(E6, 'luz-que-cambia.svg', svg(ancho, alto, 'Fotosíntesis media cuando la luz baja y cuando sube, frente a la que se alcanza con luz fija', c));
}

// Tabla «Variante 2: gen de parentesco» de 06-ataque-fotosintesis-defensa/EXPERIMENTO.md.
function parentesco() {
  const tramos = ['Menos de 2,5:\nataca a sus hermanos', 'De 2,5 a 8', 'De 8 a 20', '20 o más:\nno ataca a nadie'];
  const luz4 = [3.7, 19.3, 47.4, 29.6]; // base sin ciclos de luz: resultados/parentesco-g4.txt
  const sinSel = [7.6, 16.7, 36.4, 39.4];
  const ancho = 640, alto = 280;
  const m = { izq: 44, der: 10, arriba: 34, abajo: 56 };
  const y = (v) => alto - m.abajo - (v / 70) * (alto - m.arriba - m.abajo);
  const grupo = (ancho - m.izq - m.der) / tramos.length;
  const barra = 40;
  let c = '';
  for (const v of [0, 20, 40, 60]) {
    c += `<line class="rejilla" x1="${m.izq}" x2="${ancho - m.der}" y1="${r1(y(v))}" y2="${r1(y(v))}"/>`;
    c += txt(m.izq - 6, y(v) + 4, `${v} %`, { ancla: 'end', clase: 'suave' });
  }
  c += `<rect class="fa" x="${m.izq}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 18, 16, 'Con el gen, luz 4');
  c += `<rect class="fgris" x="${m.izq + 150}" y="6" width="12" height="12" rx="2"/>` + txt(m.izq + 168, 16, 'Lo que habría sin selección');
  tramos.forEach((nombre, i) => {
    const x0 = m.izq + i * grupo + (grupo - 2 * barra - 2) / 2;
    c += `<rect class="fa" x="${r1(x0)}" y="${r1(y(luz4[i]))}" width="${barra}" height="${r1(y(0) - y(luz4[i]))}" rx="3"/>`;
    c += `<rect class="fgris" x="${r1(x0 + barra + 2)}" y="${r1(y(sinSel[i]))}" width="${barra}" height="${r1(y(0) - y(sinSel[i]))}" rx="3"/>`;
    c += txt(x0 + barra / 2, y(luz4[i]) - 4, `${num(luz4[i], 1)} %`, { ancla: 'middle', clase: 'tinta', extra: 'font-size="11"' });
    c += txt(x0 + barra * 1.5 + 2, y(sinSel[i]) - 4, `${num(sinSel[i], 1)} %`, { ancla: 'middle', clase: 'suave', extra: 'font-size="11"' });
    nombre.split('\n').forEach((l, k) => { c += txt(m.izq + i * grupo + grupo / 2, alto - m.abajo + 16 + 14 * k, l, { ancla: 'middle', clase: k ? 'suave' : '', extra: 'font-size="11"' }); });
  });
  c += txt((m.izq + ancho - m.der) / 2, alto - 6, 'Umbral de parentesco: no ataca a quien difiera de él en menos bits', { ancla: 'middle', clase: 'suave' });
  escribir(E6, 'parentesco.svg', svg(ancho, alto, 'Reparto del umbral de parentesco con luz 4, frente a lo que habría sin selección', c));
}

// ---------------------------------------------------------------- Todo

escribir('01-coste-de-moverse', 'movimiento.svg', infografiaMovimiento(['errante']));
escribir('02-dos-especies', 'movimiento.svg', infografiaMovimiento(['errante', 'conRumbo']));
escribir('03-herencia-del-rumbo', 'movimiento.svg', infografiaMovimiento(['errante', 'conRumbo', 'heredero']));
escribir('04-depredadores', 'movimiento.svg', infografiaMovimiento(['errante', 'heredero', 'tramos', 'giro']));
velocidadTestigo();
errantesPorAnio();
errantesPorLatitud();
extincionesTableroPequeno();
fidelidad200();
fidelidadLatitud();
cadenaTrofica();
modalidadGanadora();
repartoYRegla();
repartoPorLuz();
depredacionTableroGrande();
parentesco();
ataqueFrenteNeutra();
luzQueCambia();
