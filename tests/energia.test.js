import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colocar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { mundoMudo, genes, verificarEstado } from './ayudas.js';

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} ≠ ${b}`);

test('energía: organismo solo e inmóvil, un día en el equinoccio: Δ = g·D/2 − gasto·D', () => {
  const g = 3, gasto = 1, D = 100;
  const m = mundoMudo({ ganancia: g, mantenimiento: gasto, ciclosPorDia: D });
  const i = colocar(m, 8, 1, genes({ cap: 1e6 }), 1000);
  avanzar(m, D);
  assert.equal(m.N, 1);
  cerca(m.energia[i], 1000 + (g * D) / 2 - gasto * D, 1e-9);
  cerca(m.cont.ingreso, (g * D) / 2);
  cerca(m.cont.gastoFijo, gasto * D);
});

test('energía: con costeCapacidad el gasto fijo es mantenimiento + b·C', () => {
  const m = mundoMudo({ ganancia: 0, mantenimiento: 0.5, costeCapacidad: 0.01 });
  const i = colocar(m, 8, 1, genes({ cap: 200 }), 100);
  avanzar(m, 10);
  cerca(m.energia[i], 100 - 10 * (0.5 + 2), 1e-9);
});

test('energía: nunca supera la capacidad C y el exceso es desperdicio', () => {
  const m = mundoMudo({ ganancia: 3, mantenimiento: 1 });
  const i = colocar(m, 8, 1, genes({ cap: 1020 }), 1000);
  for (let c = 0; c < 400; c++) {
    avanzar(m, 1);
    assert.ok(m.energia[i] <= 1020 + 1e-12 && m.energia[i] >= 0);
  }
  assert.ok(m.cont.desperdicio > 0);
  verificarEstado(m);
});

test('energía: ganancia mayor que la capacidad se recorta a C', () => {
  const m = mundoMudo({ ganancia: 500, mantenimiento: 0, inclinacion: 0 });
  const i = colocar(m, 8, 1, genes({ cap: 50 }), 10);
  avanzar(m, 100);
  assert.ok(m.energia[i] <= 50);
});

test('energía: E = 0 exacta no mata; E < 0 sí (noche polar)', () => {
  // Fila 0, solsticio de diciembre (día 267): noche polar en el norte.
  const m = mundoMudo({ ganancia: 5, mantenimiento: 1, diaInicial: 267 });
  const i = colocar(m, 0, 3, genes(), 10.5);
  avanzar(m, 10);
  assert.equal(m.N, 1);
  cerca(m.energia[i], 0.5);
  assert.equal(m.cont.ingreso, 0);
  avanzar(m, 1); // el ciclo 11 la deja en −0,5: muere
  assert.equal(m.N, 0);
  assert.equal(m.cont.muertesInanicion, 1);
  cerca(m.cont.energiaMuertos, -0.5);
  assert.equal(m.rejilla[3], -1);

  const m2 = mundoMudo({ ganancia: 5, mantenimiento: 1, diaInicial: 267 });
  colocar(m2, 0, 3, genes(), 10);
  avanzar(m2, 10);
  assert.equal(m2.N, 1); // E = 0 exacta: vive
  assert.equal(m2.energia[0], 0);
  avanzar(m2, 1);
  assert.equal(m2.N, 0);
});

test('energía: noche polar en el polo sur con el solsticio de junio', () => {
  const m = mundoMudo({ ganancia: 5, mantenimiento: 1, diaInicial: 89 });
  const i = colocar(m, 15, 3, genes(), 50);
  avanzar(m, 30);
  cerca(m.energia[i], 20);
  assert.equal(m.cont.ingreso, 0);
});

test('energía: día polar ingresa en todos los ciclos', () => {
  for (const [fila, dia] of [[0, 89], [15, 267]]) {
    const m = mundoMudo({ ganancia: 2, mantenimiento: 1, diaInicial: dia });
    const i = colocar(m, fila, 7, genes(), 10);
    avanzar(m, 100);
    cerca(m.energia[i], 10 + 100 * (2 - 1));
    cerca(m.cont.ingreso, 200);
  }
});

test('energía: modo elevación, un día en el equinoccio ≈ g·D·cos φ / 2', () => {
  const g = 3, D = 100;
  const m = mundoMudo({ ganancia: g, mantenimiento: 0, modoLuz: 'elevacion', ciclosPorDia: D });
  const i = colocar(m, 8, 1, genes({ cap: 1e6 }), 1000);
  avanzar(m, D);
  const lat = 90 - 8.5 * (180 / 16);
  const esperado = (g * D * Math.cos((lat * Math.PI) / 180)) / 2;
  assert.ok(Math.abs(m.energia[i] - 1000 - esperado) / esperado < 0.01, `${m.energia[i] - 1000} vs ${esperado}`);
});

test('energía: modo elevación no ingresa cuando el sol está bajo el horizonte', () => {
  const m = mundoMudo({ ganancia: 3, modoLuz: 'elevacion', diaInicial: 267 });
  const i = colocar(m, 0, 3, genes(), 100);
  avanzar(m, 100);
  assert.equal(m.energia[i], 100);
  assert.equal(m.cont.ingreso, 0);
});

test('energía: luz uniforme da g/2 en cada ciclo, de día y de noche, en cualquier fila', () => {
  for (const [fila, dia] of [[0, 267], [8, 0], [15, 89]]) {
    const m = mundoMudo({ ganancia: 3, mantenimiento: 0, modoLuz: 'uniforme', diaInicial: dia });
    const i = colocar(m, fila, 5, genes({ cap: 1e6 }), 10);
    for (let c = 0; c < 7; c++) { avanzar(m, 1); cerca(m.energia[i], 10 + 1.5 * (c + 1)); }
  }
});
