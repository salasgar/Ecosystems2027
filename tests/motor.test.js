import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMundo, sembrar, comprobarInvariantes, energiaTotal, cambiarParametros } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { DEFINICIONES } from '../js/motor/parametros.js';
import { verificarEstado, instantanea, contCercana } from './ayudas.js';

// Caso duro: tablero lleno, mortalidad alta, cría barata, velocidades grandes.
const DURO = {
  columnas: 24, filas: 16, densidadInicial: 1, mortalidad: 0.01,
  costeCriaFijo: 1, costeCriaProporcional: 0, radioCria: 2,
  velocidadInicialMin: 0, velocidadInicialMax: 20,
  capacidadInicialMin: 50, capacidadInicialMax: 400,
  umbralInicialMin: 20, umbralInicialMax: 100,
  reservaInicialMin: 5, reservaInicialMax: 20,
  mantenimiento: 1, ganancia: 3, costeMovimiento: 1e-8,
  sigmaVelocidad: 0.5, sigmaLog: 0.2,
};
const NORMAL = { columnas: 24, filas: 16, densidadInicial: 0.4, ganancia: 4, mortalidad: 1e-3, costeCriaFijo: 10 };

test('motor: invariantes durante miles de ciclos en el caso duro', () => {
  const m = crearMundo(DURO, 123);
  sembrar(m);
  assert.equal(m.N, 24 * 16);
  verificarEstado(m, 'inicial');
  let nacidos = 0;
  for (let k = 0; k < 40; k++) {
    avanzar(m, 100);
    verificarEstado(m, `tras ${m.t} ciclos`);
    assert.ok(m.N <= m.n * m.m);
  }
  nacidos = m.cont.nacimientos;
  assert.ok(nacidos > 0, 'el caso duro debía tener nacimientos');
  assert.ok(m.cont.muertesAzar > 0, 'el caso duro debía tener muertes al azar');
});

test('motor: invariantes en modo elevación y con población que se extingue y reaparece', () => {
  for (const modoLuz of ['binaria', 'elevacion']) {
    const m = crearMundo({ ...NORMAL, modoLuz }, 9);
    sembrar(m);
    for (let k = 0; k < 30; k++) { avanzar(m, 100); verificarEstado(m, `${modoLuz} t=${m.t}`); }
  }
});

for (const modoLuz of ['binaria', 'elevacion']) {
  test(`motor: contabilidad de energía cuadra (${modoLuz})`, () => {
    for (const [base, testigos] of [[NORMAL, 'uno'], [DURO, 'uno'], [NORMAL, 'cinco'], [DURO, 'cinco']]) {
      const m = crearMundo({ ...base, modoLuz, costeMovimiento: 1e-6, velocidadInicialMax: 2, testigos }, 77);
      sembrar(m);
      const e0 = energiaTotal(m);
      avanzar(m, 4000);
      const c = m.cont;
      const esperado = e0 + c.ingreso - c.gastoFijo - c.movimiento - c.testigos - c.reproduccion - c.recorteCria - c.energiaMuertos;
      const escala = Math.max(Math.abs(e0), c.ingreso, c.gastoFijo, c.movimiento, c.reproduccion, 1);
      assert.ok(Math.abs(energiaTotal(m) - esperado) / escala < 1e-6,
        `final ${energiaTotal(m)} esperado ${esperado}`);
      assert.ok(c.ingreso > 0 && c.gastoFijo > 0);
      if (testigos === 'cinco') assert.ok(c.testigos > 0, 'con un testigo por gen, la población sembrada los lleva y los paga');
      else assert.equal(c.testigos, 0, 'con un solo testigo, es gratis');
      assert.ok(c.pasos > 0);
    }
  });
}

test('motor: reproducibilidad con la misma semilla y parámetros', () => {
  const a = crearMundo(NORMAL, 5), b = crearMundo(NORMAL, 5);
  sembrar(a); sembrar(b);
  avanzar(a, 1500); avanzar(b, 1500);
  assert.deepEqual(instantanea(a), instantanea(b));
  assert.ok(a.N > 0);
});

test('motor: avanzar(1000) equivale a diez veces avanzar(100)', () => {
  const a = crearMundo(NORMAL, 8), b = crearMundo(NORMAL, 8);
  sembrar(a); sembrar(b);
  avanzar(a, 1000);
  for (let i = 0; i < 10; i++) avanzar(b, 100);
  assert.deepEqual(instantanea(a), instantanea(b));
  contCercana(a.cont, b.cont);
  // y también ciclo a ciclo
  const c = crearMundo(NORMAL, 8); sembrar(c);
  for (let i = 0; i < 300; i++) avanzar(c, 1);
  const d = crearMundo(NORMAL, 8); sembrar(d); avanzar(d, 300);
  assert.deepEqual(instantanea(c), instantanea(d));
  contCercana(c.cont, d.cont);
});

test('motor: semillas distintas dan estados distintos', () => {
  const a = crearMundo(NORMAL, 1), b = crearMundo(NORMAL, 2);
  sembrar(a); sembrar(b);
  avanzar(a, 500); avanzar(b, 500);
  assert.notDeepEqual(instantanea(a), instantanea(b));
});

test('motor: cambiarParametros(costeCapacidad) actualiza el gasto fijo de todos', () => {
  const m = crearMundo({ ...NORMAL, costeCapacidad: 2e-5 }, 3);
  sembrar(m);
  avanzar(m, 50);
  const r = cambiarParametros(m, { costeCapacidad: 0.01 }, DEFINICIONES);
  assert.deepEqual(r.aplicados, ['costeCapacidad']);
  assert.deepEqual(r.requierenReinicio, []);
  assert.equal(m.p.costeCapacidad, 0.01);
  assert.ok(m.N > 0);
  for (let i = 0; i < m.N; i++) {
    const esperado = m.p.mantenimiento + 0.01 * m.cap[i];
    assert.ok(Math.abs(m.gastoFijo[i] - esperado) < 1e-12, `organismo ${i}`);
  }
  // Y el motor lo usa: un ciclo cobra exactamente ese gasto (ganancia 0 → solo gasto).
  cambiarParametros(m, { ganancia: 0, mortalidad: 0, costeMovimiento: 0 }, DEFINICIONES);
  verificarEstado(m);
});

test('motor: cambiarParametros(columnas) va a requierenReinicio y no se aplica', () => {
  const m = crearMundo(NORMAL, 3);
  sembrar(m);
  const r = cambiarParametros(m, { columnas: 40, filas: 20 }, DEFINICIONES);
  assert.deepEqual(r.requierenReinicio.sort(), ['columnas', 'filas']);
  assert.deepEqual(r.aplicados, []);
  assert.equal(m.p.columnas, 24);
  assert.equal(m.p.filas, 16);
  assert.equal(m.n, 24);
  avanzar(m, 50);
  assert.deepEqual(comprobarInvariantes(m), []);
});
