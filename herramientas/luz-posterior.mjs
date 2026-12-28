// Experimento 27: análisis POSTERIORES A LOS DATOS. No cambian ningún veredicto de luz-analisis.mjs.
//
//   node herramientas/luz-posterior.mjs CARPETA_CRUDOS CARPETA_RESULTADOS
//
// Escribe posterior.txt, interes-propio.csv y tamano-de-zona.csv en la carpeta de resultados, de donde lee semillas.csv y anios.csv.
//
// 1. ¿Explica el interés propio que se capture menos cuando el exceso se pierde? En el mundo final de cada semilla (SERIE-SEMILLA.eco) se cambia un poco la captura de cada organismo, de uno en uno y sin tocar a los
// demás ni el orden, y se repite el reparto de su zona. Se apunta, por unidad de captura y en unidades de luz por ciclo:
//   propio   lo que cambia lo que aprovecha él;
//   vecinos  lo que cambia lo que aprovechan entre todos los demás de su zona.
// Se hace con las capturas que tiene cada uno, y otra vez poniendo a todos la misma (0,75), para comparar series a igual captura.
// Solo vale para el orden por sorteo, con luz uniforme.
// 2. Captura y parentesco según lo lejos que nacen las crías.
// 3. Selección de la captura dentro de la zona y entre zonas en todas las series que se comparan.
// 4. Población año a año con altura y captura fija.
// 5. Crías y muertes del primero, el segundo y el último según cuántos hay en la zona, en `altura` (pedido por la revisión de las
//    conclusiones: el informe solo daba las muertes de las zonas de tres o más).
// No simula nada.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cargarSimulacion } from '../js/motor/serializar.js';
import { cifras, numeroCsv } from './argumentos.mjs';

const SERIES = ['sorteo', 'sorteo-vuelve', 'sorteo-r16', 'sorteo-vuelve-r16'];
const PASO = 0.025; // a cada lado
const T95 = { 5: 2.571, 11: 2.201 };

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

const [crudos, resultados] = process.argv.slice(2);
const leer = (n) => {
  const [cab, ...f] = readFileSync(join(resultados, n), 'utf8').trim().split('\n').map((l) => l.split(';'));
  return f.map((l) => Object.fromEntries(cab.map((c, k) => [c, c === 'serie' ? l[k] : l[k] === '' ? NaN : Number(l[k].replace(',', '.'))])));
};
const semillas = leer('semillas.csv');
const anios = leer('anios.csv');
const lineas = [];
const di = (t) => lineas.push(t);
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
di('# Experimento 27. Mirado DESPUÉS de ver los datos. Medias, y entre corchetes el intervalo del 95 % entre semillas.');
di('');
di('## 1. Luz por ciclo que se gana o se pierde por unidad de captura de más, en el mundo final (media de los organismos)');
for (const s of SERIES) {
  const v = filas.filter((f) => f.serie === s);
  const d = (c) => ver(v.map((f) => f[c]));
  di(`- ${s} (${v.length} semillas, ${d('porZona')} por zona): propio ${d('propio')} · vecinos ${d('vecinos')} | todos a 0,75: propio ${d('propioIgual')} · vecinos ${d('vecinosIgual')}`);
}
const col = (s, f) => semillas.filter((r) => r.serie === s).map(f);
di('');
di('## 2. Cuanto más lejos nacen las crías, menos parentesco en la zona y más captura (sorteo, el exceso se pierde)');
for (const [s, radio] of [['sorteo', 1], ['sorteo-r2', 2], ['sorteo-r4', 4], ['sorteo-r16', 16]]) di(`- radio ${radio} (${col(s, (r) => r).length} semillas): parentesco ${ver(col(s, (r) => r.parentesco))} · captura ${ver(col(s, (r) => r.captura))} · luz aprovechada ${ver(col(s, (r) => r.aprovechada))}`);
di('');
di('## 3. Selección de la captura por año, menos la de su testigo: dentro de la zona, entre zonas y la suma');
for (const s of [...SERIES, 'altura', 'altura-r16', 'altura-vuelve']) {
  const d = (r) => r.dentroCaptura - r.dentroTestigoCaptura;
  const e = (r) => r.entreCaptura - r.entreTestigoCaptura;
  di(`- ${s}: ${ver(col(s, d))} · ${ver(col(s, e))} · ${ver(col(s, (r) => d(r) + e(r)))}`);
}
di('');
di('## 4. Organismos vivos con altura y captura fija 0,125, media de cada año (cada semilla; 0, extinguida)');
for (const y of [1, 2, 4, 8, 12]) di(`- año ${y}: ${Array.from({ length: 12 }, (_, k) => cifras(anios.find((r) => r.serie === 'altura-fija' && r.semilla === k + 1 && r.anio === y)?.poblacion ?? 0)).join(' · ')}`);
di('');
di('## 5. Con altura que cuesta (serie altura), según cuántos hay en la zona: crías y muertes por organismo y año');
const tamanos = [];
for (const a of readdirSync(crudos).filter((x) => /^altura-\d+\.json$/.test(x))) {
  const j = JSON.parse(readFileSync(join(crudos, a), 'utf8'));
  const A = j.parametros.ciclosPorDia * j.parametros.diasPorAnio;
  const q = j.medida.puestos; // [cuántos en la zona, puesto, presencia, nacimientos, muertes, …]
  const zonas = (cual) => q.filter((x) => x[1] === 1 && cual(x[0])).reduce((s, x) => s + x[2], 0);
  const gente = (cual) => q.filter((x) => cual(x[0])).reduce((s, x) => s + x[2], 0);
  for (const [enZona, cual] of [['1', (k) => k === 1], ['2', (k) => k === 2], ['3 o más', (k) => k > 2]]) {
    const tasas = (puesto) => { const v = q.filter((x) => cual(x[0]) && x[1] === (puesto ?? x[0])); const d = v.reduce((s, x) => s + x[2], 0); return [3, 4].map((c) => (v.reduce((s, x) => s + x[c], 0) / d) * A); };
    const [p, s, u] = [tasas(1), enZona === '1' ? [NaN, NaN] : tasas(2), tasas(null)];
    tamanos.push({ serie: 'altura', semilla: j.semilla, enZona, zonasOcupadas: zonas(cual) / zonas(() => true), zonasCompartidas: enZona === '1' ? NaN : zonas(cual) / zonas((k) => k > 1), organismos: gente(cual) / gente(() => true),
      criaPrimero: p[0], criaSegundo: s[0], criaUltimo: u[0], muerePrimero: p[1], muereSegundo: s[1], muereUltimo: u[1] });
  }
}
tamanos.sort((x, z) => x.semilla - z.semilla);
for (const k of ['1', '2', '3 o más']) {
  const v = tamanos.filter((f) => f.enZona === k);
  const d = (f) => ver(v.map(f));
  const parte = `${v.length} semillas; parte de las zonas ocupadas ${d((f) => f.zonasOcupadas)}${k === '1' ? '' : `, de las compartidas ${d((f) => f.zonasCompartidas)}`}, y de los organismos ${d((f) => f.organismos)}`;
  di(`- zonas de ${k} (${parte}):`);
  if (k === '1') { di(`  crías ${d((f) => f.criaPrimero)} · muertes ${d((f) => f.muerePrimero)}`); continue; }
  di(`  crías del primero ${d((f) => f.criaPrimero)}, del segundo ${d((f) => f.criaSegundo)}${k === '2' ? '' : ` y del último ${d((f) => f.criaUltimo)}`} · muertes ${d((f) => f.muerePrimero)}, ${d((f) => f.muereSegundo)}${k === '2' ? '' : ` y ${d((f) => f.muereUltimo)}`}`);
  di(`  muertes del primero menos las del segundo ${d((f) => f.muerePrimero - f.muereSegundo)} · crías por cada muerte: primero ${d((f) => f.criaPrimero / f.muerePrimero)}, segundo ${d((f) => f.criaSegundo / f.muereSegundo)}${k === '2' ? '' : `, último ${d((f) => f.criaUltimo / f.muereUltimo)}`}`);
}
const informe = `${lineas.join('\n')}\n`;
process.stdout.write(informe);
writeFileSync(join(resultados, 'posterior.txt'), informe);
const guardar = (nombre, tabla) => {
  const campos = Object.keys(tabla[0]);
  writeFileSync(join(resultados, nombre), `${[campos.join(';'), ...tabla.map((f) => campos.map((k) => (typeof f[k] === 'number' ? numeroCsv(f[k]) : f[k])).join(';'))].join('\n')}\n`);
};
guardar('interes-propio.csv', filas);
guardar('tamano-de-zona.csv', tamanos);
