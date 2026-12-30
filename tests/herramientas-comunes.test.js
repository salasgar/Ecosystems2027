// Tests de las piezas que comparten las herramientas de medida: la lectura de
// argumentos, el formato de las cifras (argumentos.mjs) y las medidas de las
// armas (armas.mjs). Los casos están hechos a mano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { leerArgumentos, cifras, numeroCsv } from '../herramientas/argumentos.mjs';
import { armamentos, diversidadDeArmas, puedeComer, relevosDeArma } from '../herramientas/armas.mjs';
import { cerca } from './herramientas-ayudas.js';

test('cifras y numeroCsv: cifras significativas, raya o hueco para lo que no es número, coma decimal', () => {
  assert.equal(cifras(1234.5678), '1230');
  assert.equal(cifras(0.0123456, 2), '0.012');
  assert.equal(cifras(NaN), '—');
  assert.equal(cifras(Infinity), '—');
  assert.equal(numeroCsv(1.5), '1,5');
  assert.equal(numeroCsv(1 / 3), '0,333333');
  assert.equal(numeroCsv(NaN), '');
  assert.equal(numeroCsv(0), '0');
});

test('leerArgumentos: cada opción toma el tipo de su valor por defecto', () => {
  const { parametros, opciones } = leerArgumentos(['--semillas', '3,1', '--anios', '2.5', '--salida', 'a.csv', 'columnas=16'],
    { semillas: [1], anios: 60, salida: null });
  assert.deepEqual(opciones, { semillas: [3, 1], anios: 2.5, salida: 'a.csv' });
  assert.deepEqual(parametros, { columnas: 16 });
});

test('armamentos: un ataque es arma si supera la defensa de al menos el 10 % de la población', () => {
  // 10 organismos: el corte es la defensa que hace el número 1 de menor a mayor.
  const defensas = [Float64Array.from([5, 9, 9, 9, 9, 9, 9, 9, 9, 9]), Float64Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])];
  const ataques = [Float64Array.from([6, 5, 4, 0, 0, 0, 0, 0, 0, 0]), Float64Array.from([1, 0, 0, 0, 0, 0, 0, 0, 0, 0])];
  assert.deepEqual([...armamentos(ataques, defensas, 10)], [3, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(puedeComer(ataques, defensas, 0, 1), true, 'con el segundo ataque');
  assert.equal(puedeComer(ataques, defensas, 1, 0), false, 'un empate no basta');
});

test('diversidadDeArmas: número efectivo, convivencia y parte armada', () => {
  // La mitad sin armas, el 30 % con el arma 1 y el 20 % con la 2.
  const lista = Uint8Array.from([0, 0, 0, 0, 0, 1, 1, 1, 2, 2]);
  const d = diversidadDeArmas(lista, 2);
  cerca(d.efectivos, 1 / (0.25 + 0.09 + 0.04));
  assert.equal(d.conviven, 1);
  cerca(d.armados, 0.5);
  // Contando solo el primer tipo, el arma 2 es «ninguna».
  const uno = diversidadDeArmas(lista, 1);
  cerca(uno.efectivos, 1 / (0.49 + 0.09));
  assert.equal(uno.conviven, 0);
});

test('relevosDeArma: solo cuentan los años de caza y los tipos con más de la mitad de los comidos', () => {
  const anios = [
    { muertes: 100, comidos: [20, 5] },  // caza, manda el 1
    { muertes: 1000, comidos: [1, 50] }, // 5,1 % de depredación: no es año de caza
    { muertes: 100, comidos: [15, 15] }, // caza, no manda nadie
    { muertes: 100, comidos: [1, 30] },  // caza, manda el 2: relevo
  ];
  assert.deepEqual(relevosDeArma(anios), { aniosDeCaza: 3, relevos: 1 });
});
