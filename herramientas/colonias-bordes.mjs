// Ampliación del experimento 25 (¿son los bordes?): aplica el criterio escrito en la ficha antes de simular.
//
//   node herramientas/colonias-bordes.mjs [carpeta de los JSON de bordes.sh] [archivo de salida]
//
// Compara el exceso (apego − testigo, años 21 a 30) de r8-ancla en 128 × 16 y en 32 × 64 con el de la tanda
// (64 × 32), que se lee de resultados/semillas.csv.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { cifras } from './argumentos.mjs';

const [carpeta = '/tmp/eco-cola/exp25-bordes', salida] = process.argv.slice(2);
const CSV = fileURLToPath(new URL('../experimentos/25-colonias/resultados/semillas.csv', import.meta.url));
const SEMILLAS = 6;
const IGUAL = 0.05; // diferencia que se da por despreciable: el margen de los criterios de la ficha

const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179];
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const varianza = (v) => { const m = media(v); return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1); };
const intervalo = (v) => { const m = media(v), e = T95[v.length - 2] * Math.sqrt(varianza(v) / v.length); return { m, a: m - e, b: m + e }; };
const diferencia = (x, y) => { // Welch, con los grados de libertad hacia abajo
  const p = varianza(x) / x.length, q = varianza(y) / y.length;
  const gl = Math.floor((p + q) ** 2 / (p ** 2 / (x.length - 1) + q ** 2 / (y.length - 1)));
  const m = media(x) - media(y), e = T95[Math.min(gl, T95.length) - 1] * Math.sqrt(p + q);
  return { m, a: m - e, b: m + e };
};
const ver = (i) => `${cifras(i.m)} [${cifras(i.a)}; ${cifras(i.b)}]`;

const lineas = ['# Experimento 25, ampliación: ¿son los bordes? r8-ancla con las mismas casillas en otra forma.', ''];
const datos = { '64x32': [] };
const [cab, ...filas] = readFileSync(CSV, 'utf8').trim().split('\n').map((l) => l.split(';'));
const num = (f, c) => Number(f[cab.indexOf(c)].replace(',', '.'));
for (const f of filas) if (f[0] === 'r8-ancla') datos['64x32'].push({ semilla: num(f, 'semilla'), apego: num(f, 'apego'), testigo: num(f, 'testigo'), exceso: num(f, 'exceso') });
for (const forma of ['128x16', '32x64']) {
  const v = datos[forma] = [];
  const suyos = existsSync(carpeta) ? readdirSync(carpeta).filter((a) => a.startsWith(`r8-ancla-${forma}-`) && a.endsWith('.json')).sort() : [];
  for (const a of suyos) {
    const j = JSON.parse(readFileSync(join(carpeta, a), 'utf8'));
    const m = j.muestras.filter((x) => x.dia / j.parametros.diasPorAnio > 20 && x.N > 0);
    if (j.muestras.at(-1).N === 0) { lineas.push(`${forma} semilla ${j.semilla}: extinguida, no cuenta`); continue; }
    v.push({ semilla: j.semilla, apego: media(m.map((x) => x.apego)), testigo: media(m.map((x) => x.testigoApego)), exceso: media(m.map((x) => x.apego - x.testigoApego)) });
  }
}

lineas.push('columnas x filas · semilla · apego · testigo · exceso (años 21 a 30)');
for (const [f, v] of Object.entries(datos)) for (const x of v) lineas.push(`${f} · ${x.semilla} · ${cifras(x.apego)} · ${cifras(x.testigo)} · ${cifras(x.exceso)}`);
lineas.push('');
const E = (f) => datos[f].map((x) => x.exceso);
if (Object.values(datos).some((v) => v.length < SEMILLAS)) lineas.push(`SIN DATOS BASTANTES: hacen falta ${SEMILLAS} semillas por tablero`);
else {
  for (const f of ['128x16', '64x32', '32x64']) lineas.push(`${f}: exceso ${ver(intervalo(E(f)))} · apego ${ver(intervalo(datos[f].map((x) => x.apego)))}`);
  const extremos = diferencia(E('128x16'), E('32x64'));
  const mitad = diferencia(E('64x32'), E('32x64'));
  const a = extremos.a > 0;
  const b = mitad.a > 0 && media(E('32x64')) <= media(E('64x32')) / 2;
  lineas.push('', `a. 128x16 menos 32x64: ${ver(extremos)}: ${a ? 'SÍ' : 'NO'}`);
  lineas.push(`b. 64x32 menos 32x64: ${ver(mitad)}, y el exceso de 32x64 es la mitad o menos del de 64x32: ${b ? 'SÍ' : 'NO'}`);
  const r = a && b ? 'SON LA CAUSA PRINCIPAL' : a ? 'INFLUYEN, pero no se ve que sean la causa principal'
    : extremos.a > -IGUAL && extremos.b < IGUAL ? 'NO SON LOS BORDES' : extremos.b < 0 ? 'AL REVÉS: sube más con menos borde' : 'NO CONCLUYENTE';
  lineas.push(`=> ${r}`);
}
const texto = lineas.join('\n') + '\n';
process.stdout.write(texto);
if (salida) writeFileSync(salida, texto);
