import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearAzar, entero32, uniforme, enteroMenorQue, normal, geometrica, cuantilNormal, TABLA_NORMAL,
} from '../js/motor/azar.js';

function media(a) { return a.reduce((s, v) => s + v, 0) / a.length; }
function varianza(a) { const mu = media(a); return a.reduce((s, v) => s + (v - mu) ** 2, 0) / a.length; }

test('azar: la misma semilla da la misma secuencia', () => {
  const a = crearAzar(42), b = crearAzar(42);
  for (let i = 0; i < 1000; i++) assert.equal(entero32(a), entero32(b));
});

test('azar: semillas distintas dan secuencias distintas', () => {
  const a = crearAzar(1), b = crearAzar(2);
  let iguales = 0;
  for (let i = 0; i < 1000; i++) if (entero32(a) === entero32(b)) iguales++;
  assert.ok(iguales < 3, `coincidencias: ${iguales}`);
});

test('azar: uniforme está en [0, 1) y su media ronda 0,5', () => {
  const s = crearAzar(7);
  const v = [];
  for (let i = 0; i < 100000; i++) { const u = uniforme(s); assert.ok(u >= 0 && u < 1); v.push(u); }
  assert.ok(Math.abs(media(v) - 0.5) < 0.01);
  assert.ok(Math.abs(varianza(v) - 1 / 12) < 0.003);
});

test('azar: enteroMenorQue da enteros en 0..n-1 y los cubre todos', () => {
  const s = crearAzar(3);
  const vistos = new Set();
  for (let i = 0; i < 5000; i++) {
    const k = enteroMenorQue(s, 7);
    assert.ok(Number.isInteger(k) && k >= 0 && k < 7);
    vistos.add(k);
  }
  assert.equal(vistos.size, 7);
});

test('azar: normal tiene media ≈ 0 y varianza ≈ 1', () => {
  const s = crearAzar(11);
  const v = [];
  for (let i = 0; i < 200000; i++) v.push(normal(s));
  assert.ok(v.every(Number.isFinite));
  assert.ok(Math.abs(media(v)) < 0.015, `media ${media(v)}`);
  assert.ok(Math.abs(varianza(v) - 1) < 0.02, `varianza ${varianza(v)}`);
});

test('azar: TABLA_NORMAL tiene media 0 y varianza 1', () => {
  assert.equal(TABLA_NORMAL.length, 65536);
  const mu = media(Array.from(TABLA_NORMAL));
  assert.ok(Math.abs(mu) < 1e-9, `media ${mu}`);
  const v = varianza(Array.from(TABLA_NORMAL));
  assert.ok(Math.abs(v - 1) < 1e-9, `varianza ${v}`);
});

test('azar: TABLA_NORMAL es simétrica y estrictamente creciente', () => {
  const n = TABLA_NORMAL.length;
  for (let i = 0; i < n; i++) {
    assert.ok(Math.abs(TABLA_NORMAL[i] + TABLA_NORMAL[n - 1 - i]) < 1e-9, `simetría en ${i}`);
    if (i > 0) assert.ok(TABLA_NORMAL[i] > TABLA_NORMAL[i - 1], `creciente en ${i}`);
  }
});

test('azar: geometrica(p) tiene media ≈ 1/p y mínimo 1', () => {
  for (const p of [0.5, 0.1, 0.01]) {
    const s = crearAzar(5);
    let suma = 0, min = Infinity;
    const N = 100000;
    for (let i = 0; i < N; i++) { const g = geometrica(s, p); suma += g; if (g < min) min = g; }
    assert.ok(min >= 1, `mínimo ${min}`);
    const esperado = 1 / p;
    const sigma = Math.sqrt(1 - p) / p / Math.sqrt(N);
    assert.ok(Math.abs(suma / N - esperado) < 5 * sigma, `p=${p}: media ${suma / N}`);
  }
});

test('azar: geometrica con p = 0 es Infinity, con p = 1 es 1', () => {
  const s = crearAzar(1);
  assert.equal(geometrica(s, 0), Infinity);
  assert.equal(geometrica(s, 1), 1);
});

test('azar: cuantilNormal', () => {
  assert.ok(Math.abs(cuantilNormal(0.975) - 1.959964) < 1e-5);
  assert.ok(Math.abs(cuantilNormal(0.025) + 1.959964) < 1e-5);
  assert.ok(Math.abs(cuantilNormal(0.5)) < 1e-9);
  assert.ok(Math.abs(cuantilNormal(0.001) + 3.090232) < 1e-5);
});
