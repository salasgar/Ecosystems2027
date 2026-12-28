// Experimento 27: análisis POSTERIOR A LOS DATOS. ¿Explica el interés propio que se capture menos cuando el exceso se pierde?
//
//   node herramientas/luz-posterior.mjs CARPETA_CRUDOS [archivo.csv]
//
// En el mundo final de cada semilla (SERIE-SEMILLA.eco) se cambia un poco la captura de cada organismo, de uno en uno y sin tocar a los
// demás ni el orden, y se repite el reparto de su zona. Se apunta, por unidad de captura y en unidades de luz por ciclo:
//   propio   lo que cambia lo que aprovecha él;
//   vecinos  lo que cambia lo que aprovechan entre todos los demás de su zona.
// Se hace con las capturas que tiene cada uno, y otra vez poniendo a todos la misma (0,75), para comparar series a igual captura.
// No simula nada. Solo vale para el orden por sorteo, con luz uniforme.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cargarSimulacion } from '../js/motor/serializar.js';
import { cifras, numeroCsv } from './argumentos.mjs';

const SERIES = ['sorteo', 'sorteo-vuelve', 'sorteo-r16', 'sorteo-vuelve-r16'];
const PASO = 0.025; // a cada lado
const T95 = { 11: 2.201 };

/** Lo que aprovecha cada uno, por orden, en una zona. */
function reparto(capturas, luz, tope, vuelve) {
  let queda = luz;
  return capturas.map((c) => {
    const toma = c * queda;
    const usa = Math.min(toma, tope);
    queda -= vuelve ? usa : toma;
    return usa;
  });
}

function medir(m, igual) {
  const { p, N, celda, captura, sorteoLuz } = m;
  if (p.ordenLuz !== 'sorteo' || p.modoLuz !== 'uniforme') throw new Error('solo con orden por sorteo y luz uniforme');
  const luz = (p.ganancia / 2) * p.ladoZona ** 2;
  const zonas = new Map();
  for (let i = 0; i < N; i++) { const z = m.luz.zonaDe[celda[i]]; if (!zonas.has(z)) zonas.set(z, []); zonas.get(z).push(i); }
  let propio = 0;
  let vecinos = 0;
  for (const v of zonas.values()) {
    v.sort((a, b) => sorteoLuz[b] - sorteoLuz[a]);
    const c = v.map((i) => igual ?? captura[i]);
    for (let h = 0; h < c.length; h++) {
      const con = (d) => { const e = c.slice(); e[h] = Math.min(1, Math.max(0, c[h] + d)); return [e[h], reparto(e, luz, p.aprovechamientoLuz, p.excesoLuz === 'vuelve')]; };
      const [a, ra] = con(-PASO);
      const [b, rb] = con(PASO);
      let otros = 0;
      for (let q = h + 1; q < c.length; q++) otros += rb[q] - ra[q];
      propio += (rb[h] - ra[h]) / (b - a);
      vecinos += otros / (b - a);
    }
  }
  return { propio: propio / N, vecinos: vecinos / N, porZona: N / zonas.size };
}

const [crudos, salida] = process.argv.slice(2);
const filas = [];
for (const serie of SERIES) {
  for (const a of readdirSync(crudos).filter((x) => new RegExp(`^${serie}-\\d+\\.eco$`).test(x))) {
    const b = readFileSync(join(crudos, a));
    const { mundo } = cargarSimulacion(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    const real = medir(mundo);
    const igual = medir(mundo, 0.75);
    filas.push({ serie, semilla: Number(a.match(/-(\d+)\.eco$/)[1]), porZona: real.porZona, propio: real.propio, vecinos: real.vecinos, propioIgual: igual.propio, vecinosIgual: igual.vecinos });
  }
}
filas.sort((x, z) => SERIES.indexOf(x.serie) - SERIES.indexOf(z.serie) || x.semilla - z.semilla);
const ver = (v) => {
  const n = v.length;
  const m = v.reduce((x, z) => x + z, 0) / n;
  const e = (T95[n - 1] ?? NaN) * Math.sqrt(v.reduce((x, z) => x + (z - m) ** 2, 0) / (n - 1) / n);
  return `${cifras(m)} [${cifras(m - e)}; ${cifras(m + e)}]`;
};
console.log('# POSTERIOR A LOS DATOS. Luz por ciclo que se gana o se pierde por unidad de captura de más (media de los organismos; IC 95 % entre semillas)');
for (const s of SERIES) {
  const v = filas.filter((f) => f.serie === s);
  const d = (c) => ver(v.map((f) => f[c]));
  console.log(`${s} (${v.length} semillas, ${d('porZona')} por zona): propio ${d('propio')} · vecinos ${d('vecinos')} | todos a 0,75: propio ${d('propioIgual')} · vecinos ${d('vecinosIgual')}`);
}
if (salida) { const c = Object.keys(filas[0]); writeFileSync(salida, `${[c.join(';'), ...filas.map((f) => c.map((k) => (typeof f[k] === 'number' ? numeroCsv(f[k]) : f[k])).join(';'))].join('\n')}\n`); }
