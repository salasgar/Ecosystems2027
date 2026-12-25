import { test } from 'node:test';
import assert from 'node:assert/strict';
import { porDefecto, validar, avisos, desconocidas, DEFINICIONES, definicion } from '../js/motor/parametros.js';

test('parámetros: porDefecto() pasa validar sin cambios', () => {
  assert.deepEqual(validar(porDefecto()), porDefecto());
  assert.deepEqual(validar(), porDefecto());
  assert.equal(Object.keys(porDefecto()).length, DEFINICIONES.length);
});

test('parámetros: validar recorta al rango', () => {
  const p = validar({ columnas: 5, filas: 99999, ganancia: -3, inclinacion: 200, mortalidad: 5 });
  assert.equal(p.columnas, definicion('columnas').min);
  assert.equal(p.filas, definicion('filas').max);
  assert.equal(p.ganancia, 0);
  assert.equal(p.inclinacion, definicion('inclinacion').max);
  assert.equal(p.mortalidad, definicion('mortalidad').max);
});

test('parámetros: validar redondea los enteros y no los demás', () => {
  const p = validar({ columnas: 100.6, ciclosPorDia: 49.4, ganancia: 2.55 });
  assert.equal(p.columnas, 101);
  assert.equal(p.ciclosPorDia, 49);
  assert.equal(p.ganancia, 2.55);
});

test('parámetros: validar descarta claves desconocidas y rellena las que faltan', () => {
  const p = validar({ columnas: 50, inventada: 7 });
  assert.ok(!('inventada' in p));
  assert.equal(p.columnas, 50);
  assert.equal(p.filas, porDefecto().filas);
});

test('parámetros: desconocidas dice qué claves no son de esta versión', () => {
  assert.deepEqual(desconocidas(porDefecto()), []);
  assert.deepEqual(desconocidas({ columnas: 50, inventada: 7, otraMas: 'x' }), ['inventada', 'otraMas']);
  assert.deepEqual(desconocidas(), []);
});

test('parámetros: validar ordena los pares Min/Max', () => {
  const p = validar({
    velocidadInicialMin: 3, velocidadInicialMax: 1,
    capacidadInicialMin: 500, capacidadInicialMax: 100,
    umbralInicialMin: 9, umbralInicialMax: 2,
    reservaInicialMin: 70, reservaInicialMax: 10,
  });
  assert.equal(p.velocidadInicialMin, 1); assert.equal(p.velocidadInicialMax, 3);
  assert.equal(p.capacidadInicialMin, 100); assert.equal(p.capacidadInicialMax, 500);
  assert.equal(p.umbralInicialMin, 2); assert.equal(p.umbralInicialMax, 9);
  assert.equal(p.reservaInicialMin, 10); assert.equal(p.reservaInicialMax, 70);
});

test('parámetros: valores no válidos vuelven al defecto', () => {
  const p = validar({ ganancia: 'hola', modoLuz: 'raro', filas: NaN });
  assert.equal(p.ganancia, porDefecto().ganancia);
  assert.equal(p.modoLuz, 'binaria');
  assert.equal(p.filas, porDefecto().filas);
  assert.equal(validar({ modoLuz: 'elevacion' }).modoLuz, 'elevacion');
});

test('parámetros: avisos devuelve una lista de cadenas', () => {
  for (const p of [porDefecto(), validar({ mortalidad: 0, ganancia: 1, capacidadInicialMax: 80 })]) {
    const a = avisos(p);
    assert.ok(Array.isArray(a));
    for (const s of a) assert.equal(typeof s, 'string');
  }
  assert.ok(avisos(validar({ mortalidad: 0 })).length >= 1);
});
