// Tests de las cuentas del experimento 19: herramientas/longitud-cromosoma.mjs y
// comparar-longitud.mjs. Series de muestras y archivos hechos a mano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { medir, resumirSemilla, media, errorTipico, mediaConError, programa } from '../herramientas/longitud-cromosoma.mjs';
import { programa as comparar } from '../herramientas/comparar-longitud.mjs';
import { activas } from '../js/motor/cromosoma.js';
import { mundoMudo, genes, colocar } from './ayudas.js';
import { salidaDe, carpetaTemporal, cerca, leerCsv } from './herramientas-ayudas.js';

const carpeta = carpetaTemporal();

test('medir: letras (media, desviación y cuantiles), útiles y tope', () => {
  const m = mundoMudo({ columnas: 16, filas: 16, cromosoma: 'si', longitudCromosoma: 40, mutacionLetra: 0, mutacionLongitud: 0.001, longitudMaxima: 60 });
  [30, 40, 50, 60].forEach((L, k) => colocar(m, 2 * k, 2, genes({ cromosoma: '3'.repeat(L) }), 100));
  const r = medir(m, activas(m.p));
  assert.equal(r.N, 4);
  cerca(r.letras, 45);
  cerca(r.desviacion, Math.sqrt(125));
  assert.deepEqual([r.minimo, r.mediana, r.maximo], [30, 50, 60]);
  cerca(r.tope, 0.25);
  assert.equal(r.utiles, 0);
  cerca(r.ocupacion, 4 / 256);
});

/** Muestra con lo que mira el resumen. */
const muestra = (dia, letras, c = {}) => ({
  dia, N: 10, letras, utiles: 17, desviacion: 1, p10: 1, p90: 1, tope: 0, ocupacion: 0.5, energia: 1,
  depredacion: 0, inanicion: 0, azar: 0, nacimientos: 0, nivel: {}, con: {}, ...c,
});

test('resumirSemilla: segunda mitad, cuartos, deriva y muertes como cociente de totales', () => {
  const serie = {
    extincion: null, finArranque: 0,
    muestras: [muestra(10, 20), muestra(20, 30),
      muestra(30, 40, { depredacion: 5, azar: 5 }),
      muestra(40, 50, { depredacion: 35, azar: 65, nacimientos: 20 })],
  };
  const r = resumirSemilla(1, serie, 4, 10, []);
  cerca(r.letras, 45);
  cerca(r.deMas, 28);
  assert.deepEqual(r.cuartos, [20, 30, 40, 50]);
  cerca(r.deriva, 10);
  cerca(r.depredacion, 30 / 90);
  cerca(r.nacimientosPorAnio, (20 / (10 * 10)) * 10);
});

test('resumirSemilla: una semilla extinguida no da cifras', () => {
  const r = resumirSemilla(2, { extincion: 25, finArranque: 0, muestras: [muestra(30, 40)] }, 4, 10, []);
  assert.ok(Number.isNaN(r.letras));
  assert.equal(r.extincion, 25);
});

test('media y error típico entre semillas (n − 1)', () => {
  assert.equal(media([NaN, 4, 6]), 5);
  cerca(errorTipico([4, 6]), 1);
  assert.equal(mediaConError([4, 6]), '5 ± 1');
});

test('CSV de la longitud: tantas columnas como nombres', async () => {
  const csv = join(carpeta, 'l.csv');
  const base = new URL('../experimentos/19-longitud-del-cromosoma/parametros.json', import.meta.url).pathname;
  await salidaDe(() => programa(['--parametros', base, 'columnas=16', 'filas=16', 'diasPorAnio=40',
    '--semillas', '1', '--anios', '1', '--muestra', '10', '--cadaCsv', '1', '--hilos', '1', '--salida', csv]));
  const { cabecera, filas } = leerCsv(readFileSync(csv, 'utf8'));
  assert.ok(filas.length >= 4);
  for (const f of filas) assert.equal(f.length, cabecera.length);
});

test('comparar-longitud: semillas vivas, media ± error y veredicto del criterio', async () => {
  const serie = (clave, a, b) => {
    const r = (x) => ({ letras: x, utiles: x === null ? null : 17, deMas: x === null ? null : x - 17, deriva: 0, depredacion: 0, ocupacion: 0.5,
      cuartos: [x, x, x, x], con: { fotosintesis: x === null ? null : 1, neutra: x === null ? null : 1 } });
    writeFileSync(join(carpeta, `${clave}.json`), JSON.stringify({ anios: 40, resumenes: [r(a), r(b), r(null)] }));
    writeFileSync(join(carpeta, `${clave}.csv`), `semilla;anio;letras\n1;1;${a}\n2;1;${b}\n`);
  };
  serie('desde-20', 39, 41);
  serie('base', 40, 42);
  serie('desde-80', 38, 42);
  const salida = await salidaDe(() => comparar([carpeta, join(carpeta, 'imagenes')]));
  assert.match(salida, /Cinco capacidades \(base\) \| 2 de 3 \| 41 ± 1 \| 17 ± 0 \| 24 ± 1 \|/);
  assert.match(salida, /desde 20: 40 ± 1 · desde 40: 41 ± 1 · diferencia 1 /);
  assert.match(salida, /hay una longitud óptima/);
});

test('mediaConError: si a alguna semilla le falta la cifra, se dice de cuántas es la media', { todo: 'auditoría 3: la semilla extinguida desaparece sin aviso' }, () => {
  assert.equal(mediaConError([4, 6, NaN]), '5 ± 1 (n = 2 de 3)');
});
