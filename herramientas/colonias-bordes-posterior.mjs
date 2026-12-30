// Ampliación del experimento 25 (los bordes), análisis POSTERIOR: cuentas pensadas después de ver bordes.txt.
// No deciden nada; el criterio lo aplica herramientas/colonias-bordes.mjs.
//
//   node herramientas/colonias-bordes-posterior.mjs CARPETA_BORDES CARPETA_MEDIDAS [archivo de salida]
//
// Las dos carpetas son resultados/medidas-bordes.tar.gz y resultados/medidas.tar.gz (de esta, solo r8-ancla), descomprimidas.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cifras } from './argumentos.mjs';

const [bordes, medidas, salida] = process.argv.slice(2);
const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179];
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const ver = (m, e, n = 3) => `${cifras(m, n)} [${cifras(m - e, n)}; ${cifras(m + e, n)}]`;
const intervalo = (v, n) => ver(media(v), T95[v.length - 2] * Math.sqrt(varianza(v) / v.length), n);
const diferencia = (x, y) => { // Welch, con los grados de libertad hacia abajo
  const p = varianza(x) / x.length, q = varianza(y) / y.length;
  const gl = Math.floor((p + q) ** 2 / (p ** 2 / (x.length - 1) + q ** 2 / (y.length - 1)));
  return ver(media(x) - media(y), T95[Math.min(gl, T95.length) - 1] * Math.sqrt(p + q));
};
const leer = (carpeta, patron) => readdirSync(carpeta).filter((a) => patron.test(a)).sort().map((a) => JSON.parse(readFileSync(join(carpeta, a), 'utf8')));
const tableros = {
  '128x16': leer(bordes, /^r8-ancla-128x16-\d+\.json$/), '64x32': leer(medidas, /^r8-ancla-\d+\.json$/), '32x64': leer(bordes, /^r8-ancla-32x64-\d+\.json$/),
};

const anio = (j, x) => x.dia / j.parametros.diasPorAnio;
const exceso = (j) => media(j.muestras.filter((x) => anio(j, x) > 20).map((x) => x.apego - x.testigoApego));
const fuera = (radio, filas) => { // parte de los sorteos de casilla que cae más allá de un polo
  let n = 0;
  for (let f = 0; f < filas; f++) for (let d = -radio; d <= radio; d++) if (f + d < 0 || f + d >= filas) n += 2 * radio + 1;
  return n / (filas * ((2 * radio + 1) ** 2 - 1));
};
/** Hijas nacidas unidas entre las que tocarían por el apego de la madre: lo medido y lo que darían solo los intentos perdidos. */
const unidas = (j) => {
  const { filas, radioCria } = j.parametros;
  const w = (1 - fuera(1, filas)) / (1 - fuera(radioCria, filas));
  let u = 0, tocan = 0, conPolos = 0;
  for (const c of j.cohortes) if (anio(j, c) > 20) c.celdas.forEach((d, q) => {
    const n = d[0][0] + d[1][0], p = (q + 0.5) / 10;
    u += d[1][0]; tocan += n * p; conPolos += (n * p * w) / (p * w + 1 - p);
  });
  return [u / tocan, conPolos / tocan];
};
/** Exceso el último día en las filas que están a entre a y b de su polo más cercano. */
const zona = (j, a, b) => {
  const F = j.porFila.filter((_, f) => { const d = Math.min(f, j.porFila.length - 1 - f); return d >= a && d <= b; });
  return F.reduce((t, x) => t + x[1] - x[2], 0) / F.reduce((t, x) => t + x[0], 0);
};

const lineas = ['# Experimento 25, ampliación de los bordes, análisis POSTERIOR: no decide nada.', '# Entre corchetes, intervalo del 95 % entre semillas.', ''];
lineas.push(`Exceso de 128x16 menos el de 64x32 (años 21 a 30): ${diferencia(tableros['128x16'].map(exceso), tableros['64x32'].map(exceso))}`, '');
for (const [t, v] of Object.entries(tableros)) {
  const { filas, radioCria } = v[0].parametros;
  lineas.push(`## ${t} (${v.length} semillas)`);
  lineas.push(`Sorteos de una hija suelta que caen fuera: ${cifras(fuera(radioCria, filas))}; de una unida: ${cifras(fuera(1, filas))}`);
  lineas.push(`Hijas nacidas unidas entre las que tocarían (años 21 a 30): ${intervalo(v.map((j) => unidas(j)[0]), 4)}; solo por los intentos perdidos, ${cifras(media(v.map((j) => unidas(j)[1])), 4)}`);
  const zonas = [[0, 3], [4, 7], [8, 15], [16, 31]].filter(([a]) => a < filas / 2);
  lineas.push(`Exceso el último día, según las filas que hay hasta el polo más cercano: ${zonas.map(([a, b]) => `${a} a ${b}: ${intervalo(v.map((j) => zona(j, a, b)))}`).join(' · ')}`);
  if (filas > 32) lineas.push(`Filas 0 a 3 menos filas 16 a 31, en el mismo mundo: ${intervalo(v.map((j) => zona(j, 0, 3) - zona(j, 16, 31)))}`);
  lineas.push('');
}
const texto = lineas.join('\n').trimEnd() + '\n';
process.stdout.write(texto);
if (salida) writeFileSync(salida, texto);
