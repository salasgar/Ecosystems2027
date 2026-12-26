// Análisis del experimento 18 (callejones evolutivos): aplica los criterios de la ficha a las series
// de herramientas/callejones.mjs y dibuja las gráficas (SVG).
//
//   node herramientas/callejones-analisis.mjs [carpeta de resultados] [carpeta de imágenes]
//
// Lee los .csv (o .csv.gz) que deja experimentos/18-callejones/lanza.sh. Vale con la tanda a medias.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { cifras as f } from './argumentos.mjs';

const E = fileURLToPath(new URL('../experimentos/18-callejones/', import.meta.url));
const R = process.argv[2] ?? `${E}resultados`;
const I = process.argv[3] ?? `${E}imagenes`;
const LARGO = 17; // letras de un gen
const SOLAPE_FUERTE = 11; // hasta 11 letras de un gen a otro, los dos niveles juntos no pueden pasar de unos 22 (de 28)
const LETRAS = { azar: 68 }; // letras del cromosoma en cada bloque; en los demás, 150
const REGLAS = ['mejor', 'suma'];

// Lo que falta (una población extinguida, una regla que no se ha corrido) es NaN y no cuenta; se avisa aparte.
const validos = (v) => v.filter(Number.isFinite);
const media = (v0) => { const v = validos(v0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
const error = (v0) => { const v = validos(v0); const m = media(v); return v.length < 2 ? NaN : Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length); };
const pasa = (v) => media(v) > 2 * error(v); // más de dos veces su error típico por encima de 0
const mas = (v) => `${f(media(v), 3)} ± ${f(error(v), 2)}`.replaceAll('.', ',');
const num = (t) => (t === '' ? NaN : Number(t.replace(',', '.')));
const siNo = (x) => (x ? 'SÍ' : 'NO');

/** Series de un bloque: { anios, semillas, serie(historia, regla, semilla) }, o null si no está. */
function leer(bloque) {
  const ruta = [`${R}/${bloque}.csv`, `${R}/${bloque}.csv.gz`].find((x) => existsSync(x));
  if (!ruta) return null;
  const [cab, ...filas] = (ruta.endsWith('.gz') ? gunzipSync(readFileSync(ruta)).toString() : readFileSync(ruta, 'utf8')).trim().split('\n').map((l) => l.split(';'));
  const series = new Map();
  for (const v of filas) {
    const m = Object.fromEntries(cab.map((c, k) => [c, k < 2 ? v[k] : num(v[k])]));
    const clave = `${m.historia}/${m.copias}/${m.semilla}`;
    if (!series.has(clave)) series.set(clave, []);
    series.get(clave).push(m);
  }
  return {
    bloque, L: LETRAS[bloque] ?? 150,
    anios: Math.max(...[...series.values()].flat().map((m) => m['año'])),
    semillas: [...new Set([...series.keys()].map((k) => Number(k.split('/')[2])))].sort((a, b) => a - b),
    serie: (h, r, s) => series.get(`${h}/${r}/${s}`) ?? [],
  };
}
/** Media de un campo en la cuarta parte `q` (1 a 4) de la simulación. */
const cuarto = (b, h, r, s, campo, q) => media(b.serie(h, r, s).filter((m) => m['año'] > ((q - 1) * b.anios) / 4 && m['año'] <= (q * b.anios) / 4 + 1e-9 && m.N > 0).map((m) => (typeof campo === 'function' ? campo(m) : m[campo])));
const FR = (m) => m.F + m.R; // la suma de los dos niveles
const hueco = (b, r, q, semillas = b.semillas, campo = 'F') => semillas.map((s) => cuarto(b, 'libre', r, s, campo, q) - cuarto(b, 'pegado', r, s, campo, q));
const reglasDe = (b, h = 'pegado') => REGLAS.filter((r) => b.semillas.some((s) => b.serie(h, r, s).length > 0));
/** Techo de la fotosíntesis pegada sin tocar la reproducción: es el nivel del que parte. */
const techoDe = (b) => b.serie('pegado', reglasDe(b)[0], b.semillas[0])[0].F;

/**
 * Si el linaje pegado de una semilla ha salido: en más de la mitad de las muestras de la última cuarta
 * parte, su fotosíntesis pasa de techo + 1 y su reproducción no queda más de 2 niveles por debajo de la del
 * libre de su semilla. Devuelve null o { anio, como }: desde qué año lo cumple sin volver atrás y por qué vía.
 */
function salida(b, r, s) {
  const serie = b.serie('pegado', r, s);
  const minimoF = techoDe(b) + 1;
  const minimoR = cuarto(b, 'libre', r, s, 'R', 4) - 2;
  const fuera = (m) => m.N > 0 && m.F > minimoF && m.R >= minimoR;
  const ultima = serie.filter((m) => m['año'] > 0.75 * b.anios);
  const cumplen = ultima.filter(fuera);
  if (!(cumplen.length > ultima.length / 2)) return null;
  let k = serie.length - 1;
  while (k > 0 && fuera(serie[k - 1])) k--;
  const anio = serie[fuera(serie.at(-1)) ? k : serie.findIndex(fuera)]['año'];
  const separados = cumplen.filter((m) => m.separacion >= 0 && Math.min(m.separacion, b.L - m.separacion) >= LARGO).length > cumplen.length / 2;
  const como = separados ? 'la mejor copia está en otro sitio' : media(cumplen.map((m) => m.mejorF)) < minimoF ? 'suman varias copias' : 'otra';
  return { anio, como };
}
/** Intervalo exacto del 95 % (Poisson) para `n` sucesos: [mínimo, máximo] del número esperado. */
function poisson(n) {
  const hasta = (k, x) => { let t = Math.exp(-x), s = t; for (let i = 1; i <= k; i++) { t *= x / i; s += t; } return s; }; // P(X <= k)
  const cero = (g) => { let a = 0, c = 200; for (let i = 0; i < 100; i++) { const m = (a + c) / 2; if (g(m) > 0) a = m; else c = m; } return a; };
  return [n === 0 ? 0 : cero((x) => 0.025 - (1 - hasta(n - 1, x))), cero((x) => hasta(n, x) - (n === 0 ? 0.05 : 0.025))]; // con 0 sucesos, cota de un solo lado
}

const L = [];
const di = (...x) => L.push(x.join(''));
di('Análisis del experimento 18 con los criterios de la ficha. «Hueco»: nivel del libre menos el del pegado, por parejas de semilla; si no se dice otra cosa, de la fotosíntesis.');
const CON_HUECO = ['d10', 'd12', 'd14', 'tabla-1', 'tabla-2', 'tabla-5', 'largo', 'largo-suma'];
const bloques = Object.fromEntries([...CON_HUECO, 'azar'].map((n) => [n, leer(n)]));

for (const n of CON_HUECO) {
  const b = bloques[n];
  if (!b) { di('', `== ${n}: no está`); continue; }
  const techo = techoDe(b); const reglas = reglasDe(b); const maxSalidas = Math.floor(0.2 * b.semillas.length);
  di('', `== ${n}: ${b.semillas.length} semillas, ${b.anios} años, techo del pegado (y nivel de partida) ${f(techo)}`);
  for (const r of reglas) {
    for (const h of ['pegado', 'libre']) {
      const muertas = b.semillas.filter((s) => b.serie(h, r, s).at(-1).N === 0);
      if (muertas.length) di(`  AVISO: con «${r}», ${h}, se han extinguido las semillas ${muertas.join(', ')}. No cuentan en las medias.`);
    }
    di(`  hueco con «${r}» por cuartas partes: ${[1, 2, 3, 4].map((q) => mas(hueco(b, r, q))).join(' | ')}`);
    di(`    por semilla, última cuarta parte: ${hueco(b, r, 4).map((x) => f(x)).join('  ')}`);
    di(`    última cuarta parte: hueco de la reproducción ${mas(hueco(b, r, 4, b.semillas, 'R'))} · de la suma de los dos ${mas(hueco(b, r, 4, b.semillas, FR))}`);
    for (const h of ['pegado', 'libre']) {
      const de = (c) => mas(b.semillas.map((s) => cuarto(b, h, r, s, c, 4)));
      di(`    ${h}: fotosíntesis ${de('F')} · mejor copia ${de('mejorF')} · copias ${de('copiasF')} · reproducción ${de('R')} · copias ${de('copiasR')} · sin efecto ${de('sin')} · organismos ${de('N')}`);
    }
    const salidas = b.semillas.map((s) => [s, salida(b, r, s)]).filter((x) => x[1]);
    di(`    linajes pegados que han salido: ${salidas.length} de ${b.semillas.length}${salidas.map(([s, x]) => `; semilla ${s}, año ${f(x.anio)} (${x.como})`).join('')}`);
    const siguen = b.semillas.filter((s) => !salidas.some((x) => x[0] === s));
    const sube = siguen.map((s) => cuarto(b, 'pegado', r, s, 'F', 4) - cuarto(b, 'pegado', r, s, 'F', 2));
    const [m4, m2] = [hueco(b, r, 4), hueco(b, r, 2)];
    const hay = pasa(m4) && media(m4) >= media(m2) / 2;
    di(`    criterio del 25-12 (hueco > 2 errores típicos y no menor que la mitad del de la segunda): ${siNo(hay)} (${f(media(m4) / error(m4), 2)} errores típicos; razón ${f(media(m4) / media(m2), 2)})`);
    di(`    criterio reforzado (además, hueco de más de 0.5, salidas <= ${maxSalidas} y los que siguen dentro suben menos de 0.5): ${siNo(hay && media(m4) > 0.5 && salidas.length <= maxSalidas && media(sube) < 0.5)} (salidas ${salidas.length}; los que siguen dentro suben ${mas(sube)} de la segunda a la última)`);
    const cambio = m4.map((x, k) => x - hueco(b, r, 3)[k]);
    di(`    ¿sigue cambiando el hueco? ${siNo(Math.abs(media(cambio)) > 2 * error(cambio))} (última cuarta parte menos la tercera: ${mas(cambio)})`);
  }
  if (reglas.length === 2) {
    const abre = (campo) => { const s4 = hueco(b, 'suma', 4, b.semillas, campo); return hueco(b, 'mejor', 4, b.semillas, campo).map((x, k) => x - s4[k]); };
    const [a, c] = [abre('F'), abre(FR)]; const s4 = hueco(b, 'suma', 4);
    di(`  ¿La suma abre la salida? Criterio del 25-12 (fotosíntesis): ${siNo(pasa(a))} (${mas(a)}). Reforzado (también la suma de los dos niveles): ${siNo(pasa(a) && pasa(c))} (${mas(c)}). ¿Del todo? ${siNo(pasa(a) && pasa(c) && media(s4) < 0.5)} (hueco con la suma ${mas(s4)})`);
  }
}

// Con qué frecuencia sale un linaje, con 10 letras y la tabla de la nota.
di('', '== Tasa de salida (10 letras): linajes que salen por año de los que siguen dentro, con su intervalo del 95 %');
for (const [r, nombres] of [['mejor', ['d10', 'largo']], ['suma', ['d10', 'largo-suma']]]) {
  let n = 0, linajes = 0, anios = 0;
  for (const b of nombres.map((x) => bloques[x]).filter(Boolean)) for (const s of b.semillas) {
    const x = salida(b, r, s); linajes++; anios += x ? x.anio : b.serie('pegado', r, s).at(-1)['año']; if (x) n++;
  }
  if (!linajes) continue;
  const [a, c] = poisson(n).map((x) => (100 * x) / anios);
  di(`  «${r}»: ${n} salidas en ${linajes} linajes y ${f(anios, 4)} años de linaje: ${f((100 * n) / anios)} % por año (${n === 0 ? 'menos de ' : `de ${f(a, 2)} a `}${f(c, 2)} %)`);
}

if (bloques.d10 && bloques.d14) {
  di('', '== La distancia entre los genes (última cuarta parte, semillas de d14)');
  const sem = bloques.d14.semillas;
  for (const r of REGLAS) {
    const finales = {};
    for (const n of ['d10', 'd12', 'd14']) {
      const b = bloques[n];
      if (!b) continue;
      const libre = sem.map((s) => cuarto(b, 'libre', r, s, 'F', 4)); finales[n] = libre;
      const sitio = media(libre) - techoDe(b);
      di(`  «${r}», ${n.slice(1)} letras: techo del pegado ${f(techoDe(b))} · el libre acaba en ${mas(libre)} · hueco esperado si el pegado se queda en su techo ${f(sitio)} · hueco medido ${mas(hueco(b, r, 4, sem))}${sitio < 1 ? ' · NO INFORMA: el libre no pasa del techo ni en un nivel' : ''}`);
    }
    for (const n of ['d12', 'd14']) if (finales[n]) { const d = finales[n].map((x, k) => x - finales.d10[k]); di(`    ¿el libre acaba igual que con 10 letras partiendo de ${n.slice(1)}? ${siNo(Math.abs(media(d)) <= 2 * error(d))} (${mas(d)})`); }
    const d = hueco(bloques.d10, r, 4, sem).map((x, k) => x - hueco(bloques.d14, r, 4)[k]);
    di(`  «${r}»: el hueco de 10 menos el de 14, ${mas(d)}. Criterio de la mañana: ${siNo(pasa(d))}; leerlo junto con el hueco esperado.`);
  }
}

if (bloques.azar) {
  const b = bloques.azar;
  di('', `== Sembrando al azar (${b.semillas.length} semillas, ${b.L} letras). La separación es la primera, acabado el arranque, que tiene más de la mitad de la población (de azar.txt)`);
  const texto2 = readFileSync(`${R}/azar.txt`, 'utf8').split('\n').map((l) => l.split(' | '));
  const comparar = (r, a, c, nombreA, nombreC) => {
    for (const [nombre, v] of [[nombreA, a], [nombreC, c]]) {
      di(`    ${nombre}: ${v.length} semillas (${v.map((x) => x.s).join(', ')}) · fotosíntesis ${mas(v.map((x) => x.F))} · reproducción ${mas(v.map((x) => x.R))} · suma ${mas(v.map((x) => x.F + x.R))}`);
    }
    const [x, y] = [a, c].map((v) => v.map((z) => z.F + z.R));
    const d = media(y) - media(x), e = Math.hypot(error(x), error(y));
    di(`      diferencia de la suma ${f(d)} ± ${f(e, 2)}: ${x.length >= 4 && y.length >= 4 ? siNo(d > 2 * e) : 'no se puede decir (menos de 4 semillas en un grupo)'}`);
  };
  for (const r of reglasDe(b, 'azar')) {
    const v = [];
    for (const s of b.semillas) {
      const fila = texto2.find((x) => x.length > 8 && x[0] === r && x[1] === String(s));
      if (!fila || !/^\d+$/.test(fila[4])) continue;
      const sep = Number(fila[4]);
      const ultima = b.serie('azar', r, s).filter((m) => m['año'] > 0.75 * b.anios);
      v.push({ s, sep, anio: Number(fila[3]), solape: Math.min(sep, b.L - sep), F: cuarto(b, 'azar', r, s, 'F', 4), R: cuarto(b, 'azar', r, s, 'R', 4),
        igual: ultima.filter((m) => m.separacion === sep).length > ultima.length / 2 });
    }
    di(`  «${r}»: ${v.length} semillas clasificadas, ${b.semillas.length - v.length} sin clasificar (nunca comparten separación más de la mitad)`);
    for (const x of v) di(`    semilla ${x.s}: año ${f(x.anio)}, ${x.solape} letras con ${x.sep === x.solape ? 'la fotosíntesis' : 'la reproducción'} delante, ${x.solape <= SOLAPE_FUERTE ? 'solape fuerte' : x.solape < LARGO ? 'solape leve' : 'no se pisan'}${x.igual ? ', igual al final' : ', distinta al final'} · fotosíntesis ${f(x.F)} · reproducción ${f(x.R)}`);
    di('   Criterio de la mañana (se pisan o no):');
    comparar(r, v.filter((x) => x.solape < LARGO), v.filter((x) => x.solape >= LARGO), 'se pisan', 'no se pisan');
    di('   Criterio reforzado (callejón: solape fuerte que sigue igual al final; el resto, con solape leve o ninguno al principio):');
    comparar(r, v.filter((x) => x.solape <= SOLAPE_FUERTE && x.igual), v.filter((x) => x.solape > SOLAPE_FUERTE), 'callejón', 'sin solape fuerte');
    di(`    con solape fuerte al principio y otra separación al final: ${v.filter((x) => x.solape <= SOLAPE_FUERTE && !x.igual).map((x) => x.s).join(', ') || 'ninguna'}`);
  }
}
console.log(L.join('\n').replace(/(\d)\.(\d)/g, '$1,$2'));

// ---------------------------------------------------------------- Gráficas

const ESTILO = `
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; } .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; } .error { stroke: #1f2328; stroke-width: 1.5; }
  .linea { fill: none; stroke-width: 2.2; stroke-linejoin: round; } .fina { fill: none; stroke-width: 1; opacity: 0.3; }
  .libre { stroke: #257de0; } .pegado { stroke: #f47230; } .flibre { fill: #257de0; } .fpegado { fill: #f47230; }
  .fmejor { fill: #6b4fb3; } .fsuma { fill: #008a17; } .fondo { fill: #ece9e1; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .error { stroke: #e6e3dc; }
    .libre { stroke: #338ced; } .pegado { stroke: #e76624; } .flibre { fill: #338ced; } .fpegado { fill: #e76624; }
    .fmejor { fill: #a68bea; } .fsuma { fill: #0aac23; } .fondo { fill: #2a2f36; }
  }`;
const r1 = (v) => Math.round(v * 10) / 10;
const texto = (x, y, t, ancla = 'start', clase = '') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancla}" class="${clase}">${t}</text>`;
const guardar = (nombre, w, h, titulo, cuerpo) => {
  mkdirSync(I, { recursive: true });
  writeFileSync(`${I}/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${titulo}">\n<title>${titulo}</title>\n<style>${ESTILO}</style>\n${cuerpo}\n</svg>\n`);
};
const NOMBRE = { mejor: 'Cuenta solo la mejor copia', suma: 'Las copias se suman' };

// 1. El nivel de fotosíntesis con los años, con las dos reglas.
function historia(bloque, nombre) {
  const b = bloques[bloque];
  if (!b) return;
  const reglas = reglasDe(b);
  const w = 720, h = 330, ancho = reglas.length === 2 ? 290 : 606, arriba = 62, abajo = 46;
  const y = (v) => h - abajo - ((v - 6) / 8) * (h - arriba - abajo);
  let s = texto(10, 20, 'Nivel medio de fotosíntesis con los años (una línea fina por semilla)', 'start', 'titulo');
  const paso = Math.ceil(b.serie('libre', reglas[0], b.semillas[0]).length / 150); // unos 150 puntos por línea
  reglas.forEach((r, k) => {
    const x0 = 36 + k * (ancho + 26);
    const x = (v) => x0 + (v / b.anios) * ancho;
    s += texto(x0, 46, NOMBRE[r], 'start', 'suave');
    for (let v = 6; v <= 14; v += 2) s += `<line x1="${x0}" x2="${x0 + ancho}" y1="${r1(y(v))}" y2="${r1(y(v))}" class="rejilla"/>${k === 0 ? texto(x0 - 6, y(v) + 4, v, 'end', 'suave') : ''}`;
    for (let v = 0; v <= b.anios; v += b.anios / 4) s += texto(x(v), h - abajo + 16, v, 'middle', 'suave');
    s += texto(x0 + ancho / 2, h - 10, 'años', 'middle', 'suave');
    const camino = (q) => q.filter((_, i) => i % paso === 0 || i === q.length - 1).map(([a, v], i) => `${i ? 'L' : 'M'}${r1(x(a))},${r1(y(v))}`).join('');
    for (const his of ['libre', 'pegado']) {
      const lineas = b.semillas.map((sem) => b.serie(his, r, sem).filter((m) => m.N > 0).map((m) => [m['año'], m.F]));
      for (const l of lineas) s += `<path d="${camino(l)}" class="fina ${his}"/>`;
      const n = Math.max(...lineas.map((l) => l.length)); // las extinguidas dejan de contar
      const m = Array.from({ length: n }, (_, i) => { const q = lineas.map((l) => l[i]).filter(Boolean); return [q[0][0], media(q.map((z) => z[1]))]; });
      s += `<path d="${camino(m)}" class="linea ${his}"/>`;
      if (k === reglas.length - 1) s += texto(x0 + ancho + 5, y(m[n - 1][1]) + (his === 'libre' ? -2 : 10), his);
    }
  });
  guardar(nombre, w, h, 'Nivel de fotosíntesis con los años del linaje pegado y del libre, con las dos reglas', s);
}
historia('d10', 'historia');
if (bloques.largo) historia('largo', 'historia-larga');

// 2. El hueco según la distancia.
if (bloques.d10 && bloques.d12 && bloques.d14) {
  const w = 620, h = 300, izq = 48, abajo = 48, arriba = 58;
  const grupos = ['d10', 'd12', 'd14'].map((n) => [n, REGLAS.map((r) => hueco(bloques[n], r, 4, bloques.d14.semillas))]);
  const valores = grupos.flatMap((g) => g[1].flat());
  const tope = Math.ceil(Math.max(...valores)), suelo = Math.floor(Math.min(0, ...valores));
  const y = (v) => h - abajo - ((v - suelo) / (tope - suelo)) * (h - arriba - abajo);
  let s = texto(10, 20, 'Hueco entre el libre y el pegado, en niveles de fotosíntesis (última cuarta parte)', 'start', 'titulo');
  s += `<circle cx="${izq + 6}" cy="38" r="5" class="fmejor"/>${texto(izq + 16, 42, NOMBRE.mejor)}<circle cx="${izq + 206}" cy="38" r="5" class="fsuma"/>${texto(izq + 216, 42, NOMBRE.suma)}`;
  for (let v = suelo; v <= tope; v++) s += `<line x1="${izq}" x2="${w - 16}" y1="${r1(y(v))}" y2="${r1(y(v))}" class="rejilla"/>${texto(izq - 6, y(v) + 4, v, 'end', 'suave')}`;
  grupos.forEach(([n, dos], k) => {
    const cx = izq + ((k + 0.5) * (w - 16 - izq)) / 3;
    s += texto(cx, h - abajo + 18, `${n.slice(1)} letras`, 'middle');
    dos.forEach((v, j) => {
      const x = cx + (j ? 28 : -28); const c = j ? 'fsuma' : 'fmejor';
      v.forEach((q, i) => { s += `<circle cx="${r1(x - 10 + i * 4)}" cy="${r1(y(q))}" r="2.5" class="${c}" opacity="0.45"/>`; });
      s += `<line x1="${x + 18}" x2="${x + 18}" y1="${r1(y(media(v) - error(v)))}" y2="${r1(y(media(v) + error(v)))}" class="error"/><circle cx="${x + 18}" cy="${r1(y(media(v)))}" r="5" class="${c}"/>`;
    });
  });
  s += texto((izq + w - 16) / 2, h - 10, 'de un gen a otro (con 17 no se pisan)', 'middle', 'suave');
  guardar('distancia', w, h, 'Hueco según la distancia entre los dos genes, con las dos reglas', s);
}

// 3. Las dos partidas, dibujadas.
{
  const w = 720, h = 150, x = (v) => 90 + v * 4, d = 10;
  let s = texto(10, 20, 'Los dos cromosomas de partida (150 letras, que en realidad se cierran en círculo)', 'start', 'titulo');
  [['pegado', 44, d], ['libre', 88, 75]].forEach(([nombre, y, rep]) => {
    s += texto(80, y + 15, nombre, 'end') + `<rect x="${x(0)}" y="${y}" width="600" height="20" class="fondo"/>`;
    s += `<rect x="${x(0)}" y="${y}" width="${4 * d}" height="20" class="flibre"/><rect x="${x(rep)}" y="${y}" width="${4 * LARGO}" height="20" class="fpegado"/>`;
    if (nombre === 'libre') s += `<rect x="${x(d)}" y="${y + 1}" width="${4 * (LARGO - d)}" height="18" fill="none" stroke-dasharray="3 3" class="libre"/>`;
  });
  s += `<rect x="90" y="124" width="11" height="11" class="flibre"/>${texto(106, 134, 'fotosíntesis (10 letras de 17)')}<rect x="300" y="124" width="11" height="11" class="fpegado"/>${texto(316, 134, 'reproducción (entera)')}<rect x="470" y="124" width="11" height="11" fill="none" stroke-dasharray="3 3" class="libre"/>${texto(486, 134, 'sitio para las 7 que faltan')}`;
  guardar('partidas', w, h, 'Cromosomas de partida: en el pegado, la reproducción ocupa el sitio de las siete letras que le faltan a la fotosíntesis; en el libre está lejos', s);
}

// 4. El linaje que salió con la tabla 2 (visto después de mirar los datos): los dos niveles, año a año.
if (bloques['tabla-2']) {
  const b = bloques['tabla-2']; const serie = b.serie('pegado', 'mejor', 2).filter((m) => m.N > 0);
  const w = 720, h = 310, izq = 40, der = 110, arriba = 44, abajo = 46;
  const x = (v) => izq + (v / b.anios) * (w - izq - der), y = (v) => h - abajo - ((v - 6) / 8) * (h - arriba - abajo);
  let s = texto(10, 20, 'Un linaje pegado que sale: niveles medios con los años (otra tabla de código, semilla 2)', 'start', 'titulo');
  for (let v = 6; v <= 14; v += 2) s += `<line x1="${izq}" x2="${w - der}" y1="${r1(y(v))}" y2="${r1(y(v))}" class="rejilla"/>${texto(izq - 6, y(v) + 4, v, 'end', 'suave')}`;
  for (let v = 0; v <= b.anios; v += 10) s += texto(x(v), h - abajo + 16, v, 'middle', 'suave');
  const cambio = serie.find((m) => m.separacion >= LARGO && b.L - m.separacion >= LARGO && m.conEsaSeparacion > 0.5);
  s += `<line x1="${r1(x(cambio['año']))}" x2="${r1(x(cambio['año']))}" y1="${arriba}" y2="${h - abajo}" class="error" stroke-dasharray="4 3"/>${texto(x(cambio['año']) + 6, arriba + 12, 'más de la mitad tiene ya', 'start', 'suave')}${texto(x(cambio['año']) + 6, arriba + 27, 'la fotosíntesis en otro sitio', 'start', 'suave')}`;
  for (const [campo, clase, nombre] of [['F', 'libre', 'fotosíntesis'], ['R', 'pegado', 'reproducción']]) {
    s += `<path d="${serie.map((m, i) => `${i ? 'L' : 'M'}${r1(x(m['año']))},${r1(y(m[campo]))}`).join('')}" class="linea ${clase}"/>${texto(w - der + 6, y(serie.at(-1)[campo]) + 4, nombre)}`;
  }
  s += texto((izq + w - der) / 2, h - 10, 'años', 'middle', 'suave');
  guardar('salida-tabla-2', w, h, 'Niveles de fotosíntesis y de reproducción del linaje que sale del callejón: la reproducción baja de 14 a 7, el gen de la fotosíntesis aparece en otro sitio y la reproducción se recupera', s);
}
