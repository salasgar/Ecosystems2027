// Rastro de linaje: anotaciones que las crías heredan de su progenitor.

import test from 'node:test';
import assert from 'node:assert/strict';

import { crearMundo, sembrar, activarRastro, anotarRastro, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';

const PEQUENO = { columnas: 32, filas: 16, diasPorAnio: 20, ciclosPorDia: 40, mortalidad: 1e-3 };

function conRastro(parametros, semilla, anotaciones, tramo) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  activarRastro(mundo, anotaciones);
  const ocupadas = [];
  for (let s = 0; s < anotaciones; s++) {
    anotarRastro(mundo, s);
    ocupadas.push(new Set(mundo.fila.subarray(0, mundo.N)));
    if (s < anotaciones - 1) avanzar(mundo, tramo);
  }
  return { mundo, ocupadas };
}

test('rastro: no altera la simulación', () => {
  const { mundo: a } = conRastro(PEQUENO, 4, 6, 300);
  const b = crearMundo(PEQUENO, 4);
  sembrar(b);
  avanzar(b, 5 * 300);
  assert.equal(a.N, b.N);
  assert.deepEqual(Array.from(a.energia.subarray(0, a.N)), Array.from(b.energia.subarray(0, b.N)));
  assert.deepEqual(Array.from(a.celda.subarray(0, a.N)), Array.from(b.celda.subarray(0, b.N)));
  assert.deepEqual(comprobarInvariantes(a), []);
});

test('rastro: cada vivo tiene una anotación válida en todos los instantes', () => {
  const S = 8;
  const { mundo, ocupadas } = conRastro(PEQUENO, 7, S, 400);
  assert.ok(mundo.N > 0);
  for (let i = 0; i < mundo.N; i++) {
    for (let s = 0; s < S; s++) {
      const fila = mundo.rastro[i * S + s];
      // Su antepasado vivo en ese instante estaba en una fila que entonces tenía a alguien.
      assert.ok(ocupadas[s].has(fila), `organismo ${i}, anotación ${s}: fila ${fila}`);
    }
    assert.equal(mundo.rastro[i * S + S - 1], mundo.fila[i]);
  }
});

test('rastro: sin movimiento ni nacimientos, cada uno anota siempre su propia fila', () => {
  const quietos = {
    ...PEQUENO, mortalidad: 0, velocidadInicialMin: 0, velocidadInicialMax: 0,
    umbralInicialMin: 1e8, umbralInicialMax: 1e8, capacidadInicialMin: 500, capacidadInicialMax: 500,
  };
  const S = 4;
  const { mundo } = conRastro(quietos, 2, S, 200);
  for (let i = 0; i < mundo.N; i++) {
    for (let s = 0; s < S; s++) assert.equal(mundo.rastro[i * S + s], mundo.fila[i]);
  }
});

test('rastro: con inmóviles y radio 1, la línea se mueve como mucho una fila por nacimiento', () => {
  const plantas = {
    ...PEQUENO, velocidadInicialMin: 0, velocidadInicialMax: 0, sigmaVelocidad: 0, radioCria: 1,
  };
  const S = 6;
  const tramo = 5; // en 5 ciclos una línea encadena como mucho 5 nacimientos
  const { mundo } = conRastro(plantas, 5, S, tramo);
  for (let i = 0; i < mundo.N; i++) {
    for (let s = 1; s < S; s++) {
      const salto = Math.abs(mundo.rastro[i * S + s] - mundo.rastro[i * S + s - 1]);
      assert.ok(salto <= tramo, `organismo ${i}: ${salto} filas en ${tramo} ciclos`);
    }
  }
});
