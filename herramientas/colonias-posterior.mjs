// Análisis POSTERIOR del experimento 25: cuentas pensadas DESPUÉS de ver los datos de la tanda. No deciden ningún
// criterio de la ficha; los que deciden están en herramientas/colonias-analisis.mjs.
//
//   node herramientas/colonias-posterior.mjs [carpeta de medidas (colonias-medidas.mjs)] [carpeta de resultados]
//
// Escribe posterior.txt (lo mismo que sale por pantalla) y tamanos.csv (tamaño de las colonias, año a año).

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { cifras, numeroCsv } from './argumentos.mjs';

const MEDIDAS = process.argv[2] ?? '/tmp/eco-cola/exp25-medidas';
const R = process.argv[3] ?? fileURLToPath(new URL('../experimentos/25-colonias/resultados/', import.meta.url));

const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074];
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const intervalo = (v, n = 3) => { const m = media(v), e = T95[v.length - 2] * Math.sqrt(varianza(v) / v.length); return `${cifras(m, n)} [${cifras(m - e, n)}; ${cifras(m + e, n)}]`; };

const series = new Map();
for (const a of readdirSync(MEDIDAS).filter((x) => x.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(MEDIDAS, a), 'utf8'));
  if (!series.has(j.serie)) series.set(j.serie, []);
  series.get(j.serie).push(j);
}
for (const v of series.values()) v.sort((a, b) => a.semilla - b.semilla);

const lineas = [];
const di = (t = '') => lineas.push(t);
di('# Experimento 25, análisis POSTERIOR: pensado después de ver los datos. No decide ningún criterio.');
di('# Entre corchetes, intervalo del 95 % entre semillas (t de Student).');

// --- 1. Cuántas semillas, no solo la media.
di();
di('## 1. Semilla a semilla: exceso (apego − testigo) de los años 21 a 30');
di('serie · semillas · mínimo · máximo · cuántas por encima de 0 · cuántas de 0,15 o más · apego mínimo y máximo');
const ventana = (j, a, b) => j.muestras.filter((x) => x.dia / j.parametros.diasPorAnio > a && x.dia / j.parametros.diasPorAnio <= b && x.N > 0);
const excesos = new Map();
for (const [s, v] of series) {
  const e = v.map((j) => media(ventana(j, 20, 30).map((x) => x.apego - x.testigoApego)));
  const ap = v.map((j) => media(ventana(j, 20, 30).map((x) => x.apego)));
  excesos.set(s, e);
  di(`${s} · ${v.length} · ${cifras(Math.min(...e))} · ${cifras(Math.max(...e))} · ${e.filter((x) => x > 0).length} · ${e.filter((x) => x >= 0.15).length} · ${cifras(Math.min(...ap))} a ${cifras(Math.max(...ap))}`);
}

// --- 2. El tamaño de las colonias con los años.
di();
di('## 2. Tamaño de la colonia en la que vive un organismo, con los años');
const TRAMOS = [[0, 0.5], [0.5, 1], [1, 2], [2, 3], [3, 5], [5, 10], [10, 20], [20, 30]];
di(`serie · ${TRAMOS.map(([a, b]) => `${a}-${b}`.replace('.', ',').replace('.', ',')).join(' · ')} · años 1 a 3 menos años 20 a 30, en el mismo mundo`);
for (const [s, v] of series) {
  const t = TRAMOS.map(([a, b]) => media(v.map((j) => media(ventana(j, a, b).map((x) => x.tamanoVisto)))));
  const d = v.map((j) => media(ventana(j, 1, 3).map((x) => x.tamanoVisto)) - media(ventana(j, 20, 30).map((x) => x.tamanoVisto)));
  di(`${s} · ${t.map((x) => cifras(x)).join(' · ')} · ${intervalo(d)}`);
}

// --- 3. Los polos. La hija suelta se sortea en el cuadrado de radio R; si la casilla cae más allá de un polo, ese
// intento se pierde y la madre vuelve a probar en el ciclo siguiente. A la unida le pasa menos, porque nace al lado.
di();
di('## 3. ¿Ayudan los polos a nacer unido?');
di('Parte de los sorteos que cae fuera del tablero, contando las casillas (madre en una fila cualquiera por igual):');
const fuera = (radio, filas) => {
  let n = 0;
  for (let f = 0; f < filas; f++) for (let d = -radio; d <= radio; d++) if (f + d < 0 || f + d >= filas) n += 2 * radio + 1;
  return n / (filas * ((2 * radio + 1) ** 2 - 1));
};
const RADIOS = [1, 3, 8];
const favor = (radio, filas) => (1 - fuera(1, filas)) / (1 - fuera(radio, filas));
for (const r of RADIOS) di(`- 32 filas: unida ${cifras(fuera(1, 32))}, suelta con radio ${r} ${cifras(fuera(r, 32))}: la unida acierta ${cifras(favor(r, 32), 4)} veces lo que la suelta`);
for (const f of [16, 64]) di(`- con ${f} filas y radio 8: ${cifras(favor(8, f), 4)} veces`);
di();
di('Hijas que nacen unidas entre las que tocarían por el apego de su madre (cohortes de los años 21 a 30): medido, y lo que darían solo los polos');
for (const [s, v] of series) {
  const radio = v[0].parametros.radioCria;
  const w = favor(radio, v[0].parametros.filas);
  const medido = [];
  const cuenta = [];
  for (const j of v) {
    let unidas = 0, todas = 0, esperadas = 0, conPolos = 0;
    for (const c of j.cohortes) {
      if (c.dia / j.parametros.diasPorAnio <= 20) continue;
      c.celdas.forEach((d, q) => {
        const n = d[0][0] + d[1][0];
        const p = (q + 0.5) / 10; // el apego de la madre está guardado por décimas: se toma el punto medio
        unidas += d[1][0]; todas += n; esperadas += n * p; conPolos += (n * p * w) / (p * w + 1 - p);
      });
    }
    medido.push(unidas / esperadas);
    cuenta.push(conPolos / esperadas);
  }
  di(`${s} (radio ${radio}): ${intervalo(medido, 4)}; solo por los polos, ${cifras(media(cuenta), 4)}`);
}
di();
di('Exceso el último día, según la distancia al polo más cercano (filas 0 a 3 y filas 8 a 15), y la diferencia en el mismo mundo');
for (const [s, v] of series) {
  const de = (j, a, b) => {
    const F = j.porFila.filter((_, f) => { const d = Math.min(f, j.porFila.length - 1 - f); return d >= a && d <= b; });
    const n = F.reduce((t, x) => t + x[0], 0);
    return F.reduce((t, x) => t + x[1] - x[2], 0) / n;
  };
  if (!v.every((j) => j.porFila)) continue;
  const polo = v.map((j) => de(j, 0, 3));
  const centro = v.map((j) => de(j, 8, 15));
  di(`${s}: junto al polo ${intervalo(polo)}; en el centro ${intervalo(centro)}; diferencia ${intervalo(polo.map((x, k) => x - centro[k]))}`);
}

const texto = lineas.join('\n') + '\n';
process.stdout.write(texto);
mkdirSync(R, { recursive: true });
writeFileSync(join(R, 'posterior.txt'), texto);
const filas = [];
for (const [s, v] of series) for (const j of v) for (let y = 1; y <= j.anios; y++) filas.push([s, j.semilla, y, numeroCsv(media(ventana(j, y - 1, y).map((x) => x.tamanoVisto)))].join(';'));
writeFileSync(join(R, 'tamanos.csv'), `serie;semilla;anio;tamanoVisto\n${filas.join('\n')}\n`);
