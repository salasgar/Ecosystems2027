// Gráficas (SVG) del experimento 29, para la descripción que enseña la app. Salen de resultados/grupos-por-anio.csv
// y resultados/vuelta.csv (recursos-posterior.mjs), de resultados/informe.md y de series.json.
//
//   node herramientas/graficas-recursos.mjs
//
// El mismo estilo y los mismos colores que las de los experimentos 24, 25, 27 y 30: azul, naranja y gris discontinuo.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../experimentos/29-recursos-que-se-agotan/', import.meta.url));
function leer(nombre) {
  const [cab, ...lineas] = readFileSync(`${CARPETA}resultados/${nombre}`, 'utf8').trim().split('\n').map((l) => l.split(';'));
  return lineas.map((f) => Object.fromEntries(cab.map((c, k) => [c, c === 'serie' ? f[k] : Number(f[k].replace(',', '.'))])));
}
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; }
  .rejilla { stroke: #dcd8ce; stroke-width: 1; }
  .eje { stroke: #8f949b; stroke-width: 1; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .a { stroke: #257de0; } .fa { fill: #257de0; }
  .b { stroke: #f47230; } .fb { fill: #f47230; }
  .g { stroke: #5d646d; stroke-dasharray: 5 4; } .fg { fill: #5d646d; }
  .punto { fill-opacity: 0.75; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; }
    .a { stroke: #338ced; } .fa { fill: #338ced; } .b { stroke: #e76624; } .fb { fill: #e76624; }
    .g { stroke: #a0a6ae; } .fg { fill: #a0a6ae; }
  }
`;
const r1 = (v) => Math.round(v * 10) / 10;
const num = (v, n = 3) => String(Number(v.toPrecision(n))).replace('.', ',').replace('-', '−');
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}"${clase ? ` class="${clase}"` : ''}>${t}</text>`;
const ANCHO = 680, ALTO = 320, IZQ = 48, DER = 30, ABAJO = 46, ARRIBA = 34;

/** Marco con sus ejes; devuelve las escalas y el dibujo de los ejes. */
function marco({ x: [x0, x1, marcasX], y: [y0, y1, marcasY], rotuloX, rotuloY }) {
  const X = (v) => IZQ + ((v - x0) / (x1 - x0)) * (ANCHO - IZQ - DER);
  const Y = (v) => ALTO - ABAJO - ((v - y0) / (y1 - y0)) * (ALTO - ABAJO - ARRIBA);
  let c = texto(4, 14, rotuloY, 'start', 'suave');
  for (const v of marcasY) c += `<line class="${v === y0 ? 'eje' : 'rejilla'}" x1="${IZQ}" x2="${ANCHO - DER}" y1="${r1(Y(v))}" y2="${r1(Y(v))}"/>${texto(IZQ - 7, Y(v) + 4, num(v), 'end', 'suave')}`;
  for (const v of marcasX) c += texto(X(v), ALTO - ABAJO + 17, num(v), 'middle', 'suave');
  c += texto((IZQ + ANCHO - DER) / 2, ALTO - 8, rotuloX, 'middle', 'suave');
  return { X, Y, c };
}
const linea = (puntos, clase) => `<path class="linea ${clase}" d="${puntos.map((q, k) => `${k ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join('')}"/>`;
function guardar(nombre, titulo, cuerpo) {
  mkdirSync(`${CARPETA}imagenes`, { recursive: true });
  writeFileSync(`${CARPETA}imagenes/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO}" height="${ALTO}" role="img" aria-label="${titulo}">
<title>${titulo}</title>
<style>${ESTILO}</style>
${cuerpo}
</svg>
`);
}

// 1. Cuántos grupos hay con el tiempo.
{
  const filas = leer('grupos-por-anio.csv');
  const anios = [...new Set(filas.map((r) => r.anio))];
  const { X, Y, c } = marco({ x: [0, 24, [0, 4, 8, 12, 16, 20, 24]], y: [0, 3.5, [0, 1, 2, 3]], rotuloX: 'años (unas 53 generaciones cada uno)', rotuloY: 'grupos del 10 % de la población o más, media de 8 mundos' });
  const serie = (n, clase) => linea(anios.map((t) => [X(t), Y(media(filas.filter((r) => r.serie === n && r.anio === t).map((r) => r.grupos)))]), clase);
  guardar('grupos', 'Cuántos grupos hay con el tiempo. Si cada recurso se agota por su lado, tres desde el primer año hasta el 24; si se descuentan los tres por igual, salen casi tres y van quedando menos',
    c + serie('completo', 'a') + serie('comun', 'b') + texto(X(23.8), Y(3.12), 'cada recurso se agota por su lado', 'end') + texto(X(23.8), Y(1.35), 'los tres se gastan por igual', 'end'));
}

// 2. La vuelta del grupo que se deja en la cuarta parte.
{
  const filas = leer('vuelta.csv');
  const { X, Y, c } = marco({ x: [0, 2, [0, 0.5, 1, 1.5, 2]], y: [0, 0.4, [0, 0.1, 0.2, 0.3, 0.4]], rotuloX: 'años desde que se deja el grupo en la cuarta parte', rotuloY: 'parte de la población que es de ese grupo' });
  const dibujo = (n, clase) => {
    const f = filas.filter((r) => r.serie === n);
    const borde = [...f.map((r) => [X(r.anio), Y(r.mayor)]), ...f.toReversed().map((r) => [X(r.anio), Y(r.menor)])];
    return `<path class="f${clase}" fill-opacity="0.18" d="${borde.map((q, k) => `${k ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join('')}Z"/>${linea(f.map((r) => [X(r.anio), Y(r.parte)]), clase)}`;
  };
  guardar('vuelta', 'Un grupo dejado en la cuarta parte vuelve a su tercio en un cuarto de año si cada recurso se agota por su lado; si los tres se gastan por igual, no vuelve',
    c + dibujo('comun-2', 'b') + dibujo('completo-2', 'a') + texto(X(1.97), Y(0.365), 'cada recurso se agota por su lado', 'end') + texto(X(1.97), Y(0.112), 'los tres se gastan por igual', 'end'));
}

// 3. Con qué coste y a qué distancia salen los grupos.
{
  const veredicto = Object.fromEntries([...readFileSync(`${CARPETA}resultados/informe.md`, 'utf8').matchAll(/^\| `([^`]+)` \| \d+ de \d+ \|.*\| ([^|]+) \|$/gm)].map((x) => [x[1], x[2]]));
  const base = JSON.parse(readFileSync(`${CARPETA}parametros.json`, 'utf8')).parametros;
  const casos = ['completo', 'sin-coste', 's1.1', 's1.2', 's1.25', 's2', 'radio2', 'radio2-s1.2', 'radio1', 'radio1-s2', 'radio1-s2.25'];
  const series = JSON.parse(readFileSync(`${CARPETA}series.json`, 'utf8')).series;
  const { X, Y, c } = marco({ x: [0.95, 2.35, [1, 1.25, 1.5, 1.75, 2, 2.25]], y: [0.4, 3.8, [1, 2, 3]], rotuloX: 'coste de ser generalista (exponente s; con 1 es gratis)', rotuloY: 'a cuántas casillas se come' });
  const puntos = casos.map((n) => {
    const p = { ...base, ...series.find((s) => s.serie === n).cambios };
    const v = veredicto[n];
    if (!['oficios estables', 'un oficio', 'no concluyente'].includes(v)) throw new Error(`${n}: ${v}`);
    const x = r1(X(p.exponenteRecursos)); const y = r1(Y(p.radioRecurso));
    if (v === 'no concluyente') return `<circle class="g" fill="none" stroke-width="2" cx="${x}" cy="${y}" r="7"/>`;
    return `<circle class="${v === 'un oficio' ? 'fb' : 'fa'}" cx="${x}" cy="${y}" r="8"/>`;
  }).join('');
  const ley = [['fa', 'tres grupos que vuelven'], ['fb', 'no pasa el criterio de dos grupos'], ['g', 'no concluyente']].map(([k, t], q) => `<circle class="${k}"${k === 'g' ? ' fill="none" stroke-width="2"' : ''} cx="${[176, 352, 572][q] - 10}" cy="30" r="5"/>${texto([176, 352, 572][q], 34, t, 'start', 'suave')}`).join('');
  guardar('umbral', 'Cuanto más cerca se come, más tiene que costar ser generalista para que salgan grupos. A 3 casillas basta entre 1,1 y 1,25; a 2, entre 1,2 y 1,5; a 1, con la medida fijada, no salen estables ni con 2,25', c + puntos + ley);
}
