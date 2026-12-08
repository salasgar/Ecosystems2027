import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colocar, crearMundo, sembrar, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { mundoMudo, genes, verificarEstado } from './ayudas.js';

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);

test('movimiento: con v = 0 no se mueve ni paga', () => {
  const m = mundoMudo({ costeMovimiento: 5e-4, ganancia: 5, mantenimiento: 0.1 });
  const ids = [];
  for (let c = 0; c < 20; c += 4) ids.push(colocar(m, 3 + (c % 5), c, genes({ vel: 0 }), 500));
  const antes = ids.map((i) => [m.x[i], m.y[i], m.celda[i]]);
  avanzar(m, 500);
  assert.equal(m.N, ids.length);
  ids.forEach((i, k) => {
    assert.deepEqual([m.x[i], m.y[i], m.celda[i]], antes[k]);
  });
  assert.equal(m.cont.movimiento, 0);
  assert.equal(m.cont.saltos, 0);
});

test('movimiento: el primer salto cuesta exactamente k·v³·peso²', () => {
  const k = 1e-5, v = 2, a = 0.1, c = 10, C = 1000;
  const m = mundoMudo({ costeMovimiento: k, pesoCapacidad: a, pesoBase: c });
  const i = colocar(m, 8, 5, genes({ vel: v, cap: C }), 100);
  avanzar(m, 1);
  const coste = k * v ** 3 * (100 + a * C + c) ** 2;
  cerca(m.cont.movimiento, coste);
  cerca(m.energia[i], 100 - coste);
  assert.equal(m.cont.saltos, 1);
});

test('movimiento: el peso usa la energía ya actualizada (ingreso y gasto fijo)', () => {
  const k = 1e-5, v = 2, a = 0.1, c = 10, C = 1000;
  // Fila 15 en día polar (solsticio de diciembre): ingresa g todos los ciclos.
  const m = mundoMudo({ costeMovimiento: k, pesoCapacidad: a, pesoBase: c, mantenimiento: 2, ganancia: 5, diaInicial: 267 });
  const i = colocar(m, 15, 5, genes({ vel: v, cap: C }), 100);
  avanzar(m, 1);
  const E = 100 + 5 - 2;
  const coste = k * v ** 3 * (E + a * C + c) ** 2;
  cerca(m.cont.movimiento, coste);
  cerca(m.energia[i], E - coste);
});

test('movimiento: un organismo rodeado nunca cambia de casilla pero paga', () => {
  // v = 0,2: el salto máximo (4,2σ = 0,84) no puede sacarle del anillo de vecinas.
  const m = mundoMudo({ costeMovimiento: 1e-3 });
  const f = 8, c = 5;
  const centro = colocar(m, f, c, genes({ vel: 0.2, cap: 1000 }), 1000);
  for (let df = -1; df <= 1; df++) for (let dc = -1; dc <= 1; dc++) {
    if (df || dc) assert.ok(colocar(m, f + df, c + dc, genes(), 1000) >= 0);
  }
  const celda = m.celda[centro];
  for (let k = 0; k < 200; k++) {
    avanzar(m, 1);
    assert.equal(m.celda[centro], celda);
    assert.equal(m.rejilla[celda], centro);
  }
  assert.equal(m.cont.saltos, 200);
  assert.ok(m.cont.movimiento > 0);
  assert.ok(m.energia[centro] < 1000);
  assert.equal(m.cont.cambiosLogrados, 0);
  verificarEstado(m);
});

test('movimiento: en las filas polares nunca sale del tablero', () => {
  for (const fila of [0, 15]) {
    const m = mundoMudo({ costeMovimiento: 1e-9, ganancia: 5, inclinacion: 0 });
    const i = colocar(m, fila, 4, genes({ vel: 3, cap: 1000 }), 1000);
    for (let k = 0; k < 2000; k++) {
      avanzar(m, 1);
      assert.ok(m.fila[i] >= 0 && m.fila[i] < 16);
      assert.ok(m.y[i] >= -0.5 && m.y[i] < 15.5, `y=${m.y[i]}`);
      assert.ok(m.x[i] >= -0.5 && m.x[i] < 23.5, `x=${m.x[i]}`);
    }
    assert.ok(m.cont.cambiosIntentados > 0);
    verificarEstado(m);
  }
});

test('movimiento: las columnas dan la vuelta y las filas no', () => {
  const m = mundoMudo({ costeMovimiento: 1e-9 });
  const i = colocar(m, 8, 0, genes({ vel: 2, cap: 1e6 }), 1e5);
  let vioOeste = false, vioEste = false;
  for (let k = 0; k < 3000; k++) {
    avanzar(m, 1);
    if (m.col[i] === 23) vioOeste = true;
    if (m.col[i] === 0) vioEste = true;
  }
  assert.ok(vioOeste && vioEste, 'debería cruzar el meridiano');
  verificarEstado(m);
});

test('movimiento: con velocidad enorme (500) miles de ciclos sin salirse de rango', () => {
  const m = crearMundo({
    columnas: 24, filas: 16, densidadInicial: 0.5, velocidadInicialMin: 500, velocidadInicialMax: 500,
    costeMovimiento: 1e-15, ganancia: 6, mortalidad: 0.001,
    capacidadInicialMin: 100, capacidadInicialMax: 500, umbralInicialMin: 100, umbralInicialMax: 200,
    reservaInicialMin: 20, reservaInicialMax: 40, costeCriaFijo: 5,
  }, 31);
  sembrar(m);
  for (let k = 0; k < 40; k++) {
    avanzar(m, 100);
    assert.deepEqual(comprobarInvariantes(m), []);
    for (let i = 0; i < m.N; i++) {
      assert.ok(m.celda[i] >= 0 && m.celda[i] < 24 * 16);
      assert.ok(Number.isFinite(m.x[i]) && Number.isFinite(m.y[i]));
    }
  }
  assert.ok(m.cont.saltos > 0 && m.cont.cambiosIntentados > 0);
  verificarEstado(m);
});
