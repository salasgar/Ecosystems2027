// Tests de las cuentas de herramientas/capacidades.mjs (experimento 6): tipos de
// organismo, parejas que se pueden comer, estadísticos y detector de ciclos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  tipoDe, fraccionComestibles, media, desviacion, mediana, correlacion, errorTipicoDe, autocorrelacion, primerMaximo,
  analizarSerie, diagnostico, programa,
} from '../herramientas/capacidades.mjs';
import { salidaDe, carpetaTemporal, cerca, leerCsv } from './herramientas-ayudas.js';

const carpeta = carpetaTemporal();

test('tipoDe: planta, cazador, acorazado y mixto, con sus empates', () => {
  assert.equal(tipoDe(10, 80, 10), 0);
  assert.equal(tipoDe(40, 40, 20), 1, 'empate de A con F: cazador');
  assert.equal(tipoDe(20, 40, 40), 2, 'empate de D con F: acorazado');
  assert.equal(tipoDe(20, 60, 20), 3);
});

test('media, desviación (de la serie, con n), mediana y correlación', () => {
  assert.equal(media([1, 2, 3, 4]), 2.5);
  cerca(desviacion([2, 4]), 1);
  assert.equal(mediana([5, 1, 3]), 3);
  assert.equal(mediana([4, 1, 3, 2]), 2.5);
  cerca(correlacion([1, 2, 3], [2, 4, 6]), 1);
  cerca(correlacion([1, 2, 3], [3, 2, 1]), -1);
  assert.ok(Number.isNaN(correlacion([1, 2, 3], [5, 5, 5])));
});

test('fraccionComestibles: cada pareja de vecinas se cuenta una vez; las columnas dan la vuelta', () => {
  // Tablero 4 × 2 con tres organismos en la fila de arriba: columnas 0, 1 y 3.
  const rejilla = [0, 1, -1, 2, -1, -1, -1, -1];
  const mundo = { n: 4, m: 2, rejilla, ataque: [50, 0, 0], defensa: [0, 10, 60], energia: [1, 1, 1], ataque2: [], defensa2: [], p: {} };
  // Parejas: 0-1 (0 se come a 1) y 3-0, por el borde (50 no pasa de 60): la mitad.
  cerca(fraccionComestibles(mundo), 0.5);
  mundo.p = { capacidades: 'proporcionales' };
  mundo.energia = [10, 1, 1]; // con su reserva, 50·10 > 60·1
  cerca(fraccionComestibles(mundo), 1);
});

test('autocorrelación y primer máximo: el periodo de una onda', () => {
  const serie = Array.from({ length: 400 }, (_, i) => Math.sin((2 * Math.PI * i) / 40));
  const r = autocorrelacion(serie, 200);
  assert.equal(r[0], 1);
  assert.equal(primerMaximo(r).retardo, 40);
});

test('analizarSerie y diagnostico: ciclos, equilibrio, extinción y serie corta', () => {
  const onda = (amp) => Array.from({ length: 500 }, (_, i) => 10 + amp * Math.sin((2 * Math.PI * i) / 40));
  const a = analizarSerie(onda(3), 5);
  assert.equal(a.periodo, 200);
  assert.equal(a.claro, true);
  cerca(a.absoluta, 3 / Math.sqrt(2), 1e-3);
  const muestras = (A) => A.map((mediaA) => ({ mediaA, N: 1000, arranque: false }));
  assert.equal(diagnostico(muestras(onda(3)), false, 5).etiqueta, 'ciclos (periodo 200 días)');
  assert.equal(diagnostico(muestras(onda(0.5)), false, 5).etiqueta, 'equilibrio');
  assert.equal(diagnostico(muestras(onda(3)), true, 5).etiqueta, 'extinción');
  assert.equal(diagnostico(muestras(onda(3).slice(0, 10)), false, 5).etiqueta, 'serie demasiado corta');
});

test('errorTipicoDe: 0 si todas las semillas dan lo mismo', () => {
  assert.equal(errorTipicoDe([4, 4, 4]), 0);
});

test('CSV: tantas columnas en cada fila como nombres en la cabecera (con las opciones añadidas)', async () => {
  const csv = join(carpeta, 'serie.csv');
  const base = new URL('../experimentos/06-ataque-fotosintesis-defensa/parametros.json', import.meta.url).pathname;
  for (const extra of [[], ['tiposAtaque=dos', 'caracteristicaNeutra=si', 'combate=azar', 'parentesco=si']]) {
    await salidaDe(() => programa(['--parametros', base, 'columnas=16', 'filas=16', 'diasPorAnio=40', ...extra,
      '--semillas', '1', '--anios', '1', '--media', '1', '--muestra', '10', '--hilos', '1', '--salida', csv]));
    const { cabecera, filas } = leerCsv(readFileSync(csv, 'utf8'));
    assert.ok(filas.length >= 4);
    for (const f of filas) assert.equal(f.length, cabecera.length);
  }
});

test('errorTipicoDe: desviación con n − 1 dividida por la raíz de n', () => {
  cerca(errorTipicoDe([1, 2, 3]), 1 / Math.sqrt(3));
  cerca(errorTipicoDe([4, 6]), 1);
});

test('analizarSerie: encuentra un ciclo de 1 000 días aunque la serie tenga una deriva', () => {
  // 10 000 días con una muestra cada 5: onda de amplitud 2 y periodo 1 000, y una subida de 10 unidades.
  const serie = Array.from({ length: 2000 }, (_, i) => 10 + 2 * Math.sin((2 * Math.PI * i) / 200) + (10 * i) / 2000);
  const a = analizarSerie(serie, 5);
  assert.equal(a.claro, true, `autocorrelación ${a.valor}`);
  assert.ok(Math.abs(a.periodo - 1000) <= 50, `periodo ${a.periodo}`);
});

test('analizarSerie: una deriva sin onda no se toma por un ciclo', () => {
  const serie = Array.from({ length: 2000 }, (_, i) => 10 + (10 * i) / 2000);
  assert.equal(analizarSerie(serie, 5).claro, false);
});

test('analizarSerie: un máximo de la autocorrelación por debajo de 0,3 no cuenta como ciclo claro', () => {
  // Dos ondas de periodos 40 y 17 y amplitudes 1 y b: la autocorrelación es la mezcla de sus cosenos
  // con pesos 1/(1+b²) y b²/(1+b²). Su primer máximo tras cruzar cero cae cerca de 17.
  const serie = (b) => Array.from({ length: 6800 }, (_, i) => 10 + Math.sin((2 * Math.PI * i) / 40) + b * Math.sin((2 * Math.PI * i) / 17));
  const debil = analizarSerie(serie(1.2), 1); // ronda 0,2
  assert.ok(debil.valor > 0.1 && debil.valor < 0.29, `autocorrelación ${debil.valor} en ${debil.periodo}`);
  assert.equal(debil.claro, false);
  const fuerte = analizarSerie(serie(3), 1); // ronda 0,8
  assert.equal(fuerte.claro, true);
});
