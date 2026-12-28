// Experimento 22: las medidas de herramientas/crias.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { franja, dosJorobas, linajesEnMuestra } from '../herramientas/crias.mjs';
import { crearMundo, sembrar, activarRastro } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';

test('las cuatro franjas de latitud son simétricas en los dos hemisferios', () => {
  assert.equal(franja(31, 64), 0);
  assert.equal(franja(32, 64), 0);
  assert.equal(franja(0, 64), 3);
  assert.equal(franja(63, 64), 3);
  assert.equal(franja(8, 64), 2);
  assert.equal(franja(55, 64), 2);
});

test('dos montones separados son dos jorobas y uno solo, no', () => {
  const monton = (centro, n) => Array.from({ length: n }, (_, i) => centro + 0.3 * Math.sin(i * 12.9898) * Math.cos(i * 7.3));
  assert.equal(dosJorobas(monton(4, 1000)), 0);
  assert.equal(dosJorobas([...monton(3, 500), ...monton(5, 500)]), 1);
  assert.equal(dosJorobas([...monton(3, 40), ...monton(5, 960)]), 0); // menos del 10 %
});

test('rarefacción de linajes', () => {
  assert.ok(Math.abs(linajesEnMuestra([50, 50], 100, 100) - 2) < 1e-9);
  assert.ok(Math.abs(linajesEnMuestra(Array(100).fill(1), 100, 10) - 10) < 1e-9);
  assert.equal(linajesEnMuestra([5], 5, 10), null);
});

test('llevar el rastro y avanzar de ciclo en ciclo no cambia la simulación', () => {
  const opciones = { columnas: 16, filas: 16, testigos: 'cinco', costeTestigos: 'no' };
  const a = crearMundo(opciones, 3), b = crearMundo(opciones, 3);
  sembrar(a); sembrar(b);
  activarRastro(b, 4);
  avanzar(a, 3000);
  for (let c = 0; c < 3000; c++) avanzar(b, 1);
  assert.equal(b.N, a.N);
  assert.deepEqual(Array.from(b.reserva.subarray(0, b.N)), Array.from(a.reserva.subarray(0, a.N)));
  assert.deepEqual(Array.from(b.celda.subarray(0, b.N)), Array.from(a.celda.subarray(0, a.N)));
});
