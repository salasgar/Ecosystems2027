// Tests de las medidas de los tipos de ataque (herramientas/armas.mjs). Los casos están
// hechos a mano a partir de las definiciones de la ficha del experimento 8.
import test from 'node:test';
import assert from 'node:assert/strict';
import { armamentos, diversidadDeArmas, puedeComer, relevosDeArma } from '../herramientas/armas.mjs';
import { diferencia, pendiente } from '../herramientas/comparar-tipos-ataque.mjs';

const v = (...x) => Float64Array.from(x);
const lleno = (n, f) => Float64Array.from({ length: n }, (_, i) => f(i));

test('arma: supera la defensa de al menos el 10 % de la población, y no basta con igualarla', () => {
  // 20 organismos: hacen falta 2 presas. Defensa 1: dos con 30 y el resto con 90.
  const defensa = lleno(20, (i) => (i < 2 ? 30 : 90));
  const ataque = lleno(20, (i) => [0, 30, 31, 90, 100][i] ?? 0);
  assert.deepEqual(Array.from(armamentos([ataque], [defensa], 20)).slice(0, 5), [0, 0, 1, 1, 1]);
  // Si solo uno la tiene baja, hay que pasar de 90.
  const casiTodos = lleno(20, (i) => (i < 1 ? 30 : 90));
  assert.deepEqual(Array.from(armamentos([ataque], [casiTodos], 20)).slice(0, 5), [0, 0, 0, 0, 1]);
});

test('arma: cada tipo se mide contra su defensa, y no se leen los que ya no están vivos', () => {
  const ataques = [v(50, 0, 50, 99), v(0, 50, 50, 99)];
  const defensas = [v(0, 0, 0, 0), v(60, 60, 60, 0)];
  assert.deepEqual(Array.from(armamentos(ataques, defensas, 3)), [1, 0, 1]);
  assert.deepEqual(Array.from(armamentos(ataques, [v(0, 0, 0), v(0, 0, 0)], 3)), [1, 2, 3]);
  assert.equal(armamentos(ataques, defensas, 0).length, 0);
});

test('diversidad: número efectivo, convivencia solo entre armados y recuento con menos tipos', () => {
  const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} ≠ ${b}`);
  const mitades = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
  cerca(diversidadDeArmas(mitades, 1).efectivos, 2);
  assert.equal(diversidadDeArmas(mitades, 1).conviven, 0, 'desarmados y un arma no es convivencia de armas');
  cerca(diversidadDeArmas(mitades, 1).armados, 0.5);
  const dos = [0, 0, 1, 1, 1, 1, 2, 2, 3, 3];
  assert.equal(diversidadDeArmas(dos, 2).conviven, 1);
  cerca(diversidadDeArmas(dos, 2).efectivos, 1 / (0.04 + 0.16 + 0.04 + 0.04));
  // Con el primer tipo solo: 4 sin arma (0 y 2) y 6 con el 1 (1 y 3).
  assert.equal(diversidadDeArmas(dos, 1).conviven, 0);
  cerca(diversidadDeArmas(dos, 1).efectivos, 1 / (0.16 + 0.36));
  assert.ok(Number.isNaN(diversidadDeArmas([], 2).efectivos));
});

test('puedeComer: basta un ataque que supere la defensa de su tipo', () => {
  const a = [v(10, 0), v(80, 0)];
  assert.equal(puedeComer(a, [v(0, 50), v(0, 70)], 0, 1), true);
  assert.equal(puedeComer(a, [v(0, 10), v(0, 80)], 0, 1), false);
});

test('relevos: solo cuentan los años de caza con un tipo que mande', () => {
  const anio = (muertes, ...comidos) => ({ muertes, comidos });
  assert.deepEqual(relevosDeArma([
    anio(100, 40, 5), anio(100, 2, 3), anio(100, 10, 10), anio(100, 30, 1), // manda el 1; sin caza; nadie manda; el 1
    anio(100, 5, 60), anio(100, 50, 10),                                    // el 2 y otra vez el 1
  ]), { aniosDeCaza: 5, relevos: 2 });
  assert.deepEqual(relevosDeArma([anio(0, 0, 0)]), { aniosDeCaza: 0, relevos: 0 });
});

test('comparador: pendiente y diferencia con su error típico', () => {
  const recta = pendiente([[1, 1], [1, 3], [2, 4], [2, 6], [3, 7], [3, 9]]); // medias 2, 5 y 8; residuos ±1
  assert.ok(Math.abs(recta.b - 3) < 1e-12);
  assert.ok(Math.abs(recta.e - Math.sqrt((6 / 4) / 4)) < 1e-12);
  const d = diferencia([4, 6], [1, 3]); // medias 5 y 2; error típico de cada una, 1
  assert.ok(Math.abs(d.d - 3) < 1e-12 && Math.abs(d.veces - 3 / Math.SQRT2) < 1e-12);
  assert.ok(Number.isNaN(diferencia([4, 6], []).veces), 'sin una de las dos series, sin dato');
});
