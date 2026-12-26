// Cuentas de experimentos/comprobaciones-16-19 (intervalos, convivencia, montones y giro).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tDe, proporcion, diferencia, exacta, convivencia, dosMontones, giro, nivelViablePorFila, clasificar } from '../experimentos/comprobaciones-16-19/calculos.mjs';

const cerca = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} no es ${b}`);

test('comprobaciones: los intervalos dan lo de las tablas', () => {
  cerca(tDe(11), 2.201); cerca(tDe(5), 2.571); cerca(tDe(22, 0.9), 1.717);
  cerca(proporcion(0, 12).max, 0.2646); cerca(proporcion(7, 12).min, 0.2767); cerca(proporcion(3, 10).max, 0.6525);
  cerca(exacta([5, 0], [12, 12]), 0.0373); cerca(exacta([4, 4], [12, 12]), 1); cerca(exacta([4, 0, 4, 0], [12, 4, 4, 4]), 0.009);
  const d = diferencia([1, 2, 3, 4], [2, 4, 6, 8]);
  cerca(d.m, -2.5); cerca(d.min, -6.364);
});

test('comprobaciones: la convivencia del mundo de las 03:32 es la del artículo', () => {
  const { serie, convivencia: publicada } = JSON.parse(readFileSync(new URL('../articulos/callejones-evolutivos/datos/0332-s1.json', import.meta.url), 'utf8'));
  cerca(convivencia(serie, 0.05).parte, publicada, 1e-9);
  cerca(convivencia(serie, 0.10).parte, 0.149);
  assert.equal(convivencia([{ a: 11, N: 100, c: [30, 40, 30] }], 0.05).parte, 1 / 114); // extinguido después
});

test('comprobaciones: dos montones solo si hay un valle de verdad y los dos pesan', () => {
  assert.equal(dosMontones([0, 50, 5, 45, 0]), true);
  assert.equal(dosMontones([10, 20, 40, 20, 10]), false);
  assert.equal(dosMontones([0, 97, 0, 3, 0]), false);
  assert.equal(dosMontones([0, 0, 0]), false);
  const presas = [30, 10, 5, 55, 0, 0, 0]; // montones en 0 y en 3: con el corte en 5 los dos quedan del mismo lado
  assert.equal(dosMontones(presas, 2.5), true);
  assert.equal(dosMontones(presas, 5), false);
});

test('comprobaciones: el giro es positivo si las armas siguen a los talones y nulo si no hay orden', () => {
  const n = 1080, w = (2 * Math.PI) / 90;
  const onda = (fase) => Array.from({ length: n }, (_, t) => [0, 1, 2].map((a) => 1 + 0.3 * Math.cos(w * t - fase - (a * 2 * Math.PI) / 3)));
  assert.ok(giro(onda(Math.PI / 2), onda(0), 36) > 0.5); // el arma, un cuarto de vuelta detrás
  assert.ok(giro(onda(0), onda(Math.PI / 2), 36) < -0.5);
  // Con ciclos de un año, la ventana de un año no ve nada y la de 60 días sí.
  const anual = (fase) => Array.from({ length: n }, (_, t) => [0, 1, 2].map((a) => 1 + 0.3 * Math.cos((2 * Math.PI * t) / 35.6 - fase - (a * 2 * Math.PI) / 3)));
  assert.ok(Math.abs(giro(anual(Math.PI / 2), anual(0), 36)) < 0.05);
  assert.ok(giro(anual(Math.PI / 2), anual(0), 6) > 0.5);
  let x = 1; const azar = () => { x = (x * 48271) % 2147483647; return x / 2147483647; };
  const ruido = Array.from({ length: n }, () => [0, 1, 2].map(() => 1 + azar()));
  const contraria = ruido.map((v) => v.map((y) => 3 - y)); // muy relacionadas, pero sin orden en el tiempo
  assert.ok(Math.abs(giro(ruido, contraria, 36)) < 0.03);
});

test('comprobaciones: el nivel que cubre gastos en cada fila es el de la auditoría', () => {
  const p = JSON.parse(readFileSync(new URL('../experimentos/comprobaciones-16-19/mundo-0332.json', import.meta.url), 'utf8')).parametros;
  const v = nivelViablePorFila(p), fila = (lat) => Math.round(((90 - lat) * p.filas) / 180 - 0.5);
  cerca(v[fila(0)], 1.14, 0.01); cerca(v[fila(45)], 1.59, 0.02); cerca(v[fila(60)], 2.2, 0.06); cerca(v[13], 5.44, 0.01); // fila 13: 79,5°
});

test('comprobaciones: las formas de vida salen de la luz de su fila y del ataque mediano', () => {
  // 50 cazadores con ataque 3; plantas con defensa 2 y 3; una con luz 2, que en la fila 0 no le llega; un inerte.
  const org = [...Array(50).fill([1, 0, 30, 0]), [1, 80, 0, 20], [1, 80, 0, 30], [0, 20, 10, 0], [1, 20, 10, 0], [1, 0, 0, 0]];
  const N = org.length, t = new Uint8Array(7 * N);
  org.forEach((o, i) => o.forEach((x, k) => { t[k * N + i] = x; }));
  const r = clasificar(t, N, [5, 1, 5], [80, 0, 80]);
  assert.equal(r.u, 3);
  assert.deepEqual(r.c, [51, 2, 1, 1, 0]);
  assert.deepEqual(r.polo, [1, 0, 0, 0, 0]);
  cerca(r.lat[0], 80 / 51);
  assert.deepEqual(clasificar(t, N, [1, 1, 1], [80, 0, 80]).c, [50, 3, 1, 1, 0]);
});
