// Gráficas (SVG) del experimento 28, para la descripción que enseña la app. Salen de resultados/repartos.csv y
// resultados/anios.csv (los hace carrona-analisis.mjs).
//
//   node herramientas/graficas-carrona.mjs
//
// El mismo estilo y los mismos colores que las de los experimentos 24, 25, 27, 30 y 31.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/28-carrona/', import.meta.url));
function leer(nombre) {
  const [cab, ...lineas] = readFileSync(`${CARPETA}resultados/${nombre}`, 'utf8').trim().split('\n').map((l) => l.split(';'));
  return lineas.map((f) => Object.fromEntries(cab.map((c, k) => [c, c === 'serie' ? f[k] : Number(f[k].replace(',', '.'))])));
}
const repartos = leer('repartos.csv');
const anios = leer('anios.csv');

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .linea { fill: none; stroke-width: 1.2; stroke-opacity: 0.55; stroke: #257de0; stroke-linejoin: round; }
  .media { fill: none; stroke: #1f2328; stroke-width: 2.5; stroke-linejoin: round; }
  .barra { fill: #257de0; }
  .forma { fill: none; stroke: #257de0; stroke-width: 2; stroke-linejoin: round; }
  .minimo { stroke: #5d646d; stroke-width: 1; stroke-dasharray: 5 4; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; }
    .linea { stroke: #338ced; } .media { stroke: #e6e3dc; } .barra { fill: #338ced; } .forma { stroke: #338ced; } .minimo { stroke: #a0a6ae; }
  }
`;
const r1 = (v) => Math.round(v * 10) / 10;
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}>${t}</text>`;
const raya = (x1, y1, x2, y2, clase) => `<line class="${clase}" x1="${r1(x1)}" x2="${r1(x2)}" y1="${r1(y1)}" y2="${r1(y2)}"/>`;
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

// 1. Cómo se reparte la cifra carroñera (años 6 a 10, media de los 12 mundos) según lo que compensa especializarse.
{
  const PANELES = [['s1', 'No compensa (s = 1)'], ['s2', 'Compensa algo (s = 2)'], ['s2.5', 'Compensa bastante (s = 2,5)'], ['s3', 'Compensa mucho (s = 3)']];
  // Eje vertical logarítmico, de 0,1 a 100: el grupo aparte es el 9 % de la población y en un eje normal no se vería.
  const W = 290, H = 130;
  const Y = (y0, v) => y0 - (Math.log10(v / 0.1) / 3) * H;
  let c = texto(4, 14, 'parte de la población, en % (cada raya, diez veces más que la de debajo)', 'start', 'suave');
  PANELES.forEach(([serie, rotulo], k) => {
    const x0 = 36 + (k % 2) * (W + 38), y0 = 58 + Math.floor(k / 2) * (H + 62) + H;
    const filas = repartos.filter((r) => r.serie === serie && r.anio >= 6);
    const tramos = Array.from({ length: 20 }, (_, t) => `de${5 * t}a${5 * t + 5}`);
    const parte = tramos.map((clave) => filas.reduce((s, r) => s + (100 * r[clave]) / tramos.reduce((q, z) => q + r[z], 0), 0) / filas.length);
    c += texto(x0, y0 - H - 14, rotulo);
    for (const v of [0.1, 1, 10, 100]) c += raya(x0, Y(y0, v), x0 + W, Y(y0, v), v > 0.1 ? 'rejilla' : 'eje') + texto(x0 - 6, Y(y0, v) + 4, String(v).replace('.', ','), 'end', 'suave');
    for (const v of [0, 25, 50, 75, 100]) c += texto(x0 + (v / 100) * W, y0 + 16, v, 'middle', 'suave');
    const puntos = parte.map((v, t) => [x0 + ((t + 0.5) / 20) * W, v]);
    let abierto = false;
    let camino = '';
    for (const [x, v] of puntos) { if (v < 0.1) { abierto = false; continue; } camino += `${abierto ? 'L' : 'M'}${r1(x)},${r1(Y(y0, v))}`; abierto = true; }
    c += `<path class="forma" d="${camino}"/>`;
    for (const [x, v] of puntos) if (v >= 0.1) c += `<circle class="barra" cx="${r1(x)}" cy="${r1(Y(y0, v))}" r="4"/>`;
  });
  c += texto(ANCHO / 2, 58 + 2 * H + 62 + 36, 'cifra carroñera (cada punto, un tramo de 5 unidades; por debajo del 0,1 % no se dibuja)', 'middle', 'suave');
  guardar('reparto', 58 + 2 * H + 62 + 44, 'Cuántos organismos hay con cada cifra carroñera. Si especializarse no compensa, todos tienen una cifra baja; si compensa mucho, hay un grupo aparte con cifras alrededor de 45', c);
}

// 2. El grupo de cifra alta, año a año, en cada mundo: con la carroña que dura y con la que dura la mitad.
{
  const PANELES = [['s3', 'Pierde un 0,1 % por ciclo'], ['s3-d0.002', 'Pierde un 0,2 % por ciclo']];
  const TOPE = 35, W = 290, H = 180, y0 = 58 + H;
  let c = texto(4, 14, 'organismos con cifra carroñera de 25 o más, en % de la población', 'start', 'suave');
  PANELES.forEach(([serie, rotulo], k) => {
    const x0 = 36 + k * (W + 38);
    const X = (a) => x0 + ((a - 1) / 9) * W, Y = (v) => y0 - (v / TOPE) * H;
    const camino = (v) => v.map((q, i) => `${i ? 'L' : 'M'}${r1(X(i + 1))},${r1(Y(q))}`).join('');
    c += texto(x0, y0 - H - 14, rotulo);
    for (const v of [0, 10, 20, 30]) c += raya(x0, Y(v), x0 + W, Y(v), v ? 'rejilla' : 'eje') + texto(x0 - 6, Y(v) + 4, v, 'end', 'suave');
    for (let a = 1; a <= 10; a++) c += texto(X(a), y0 + 16, a, 'middle', 'suave');
    c += raya(x0, Y(3), x0 + W, Y(3), 'minimo');
    const mundos = [...new Set(anios.filter((r) => r.serie === serie).map((r) => r.semilla))]
      .map((s) => anios.filter((r) => r.serie === serie && r.semilla === s).sort((a, b) => a.anio - b.anio).map((r) => 100 * r.altos));
    for (const m of mundos) c += `<path class="linea" d="${camino(m)}"/>`;
    c += `<path class="media" d="${camino(mundos[0].map((_, i) => mundos.reduce((s, m) => s + m[i], 0) / mundos.length))}"/>`;
  });
  c += texto(ANCHO / 2, y0 + 36, 'año (línea gruesa, media de los 12 mundos; discontinua, el 3 % que se pide para contarlo como grupo)', 'middle', 'suave');
  guardar('duracion', y0 + 44, 'El grupo que come carroña, año a año. Si la carroña dura, se queda en torno al 9 %; si se pierde el doble de deprisa, nace igual y se va perdiendo en los 12 mundos', c);
}
