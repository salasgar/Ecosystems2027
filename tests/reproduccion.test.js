import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colocar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { mundoMudo, genes, verificarEstado } from './ayudas.js';

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const GENES = ['vel', 'cap', 'umbral', 'reserva', 'testigoVel', 'testigoCap', 'testigoUmbral', 'testigoReserva'];

test('reproducción: con sigmas a 0 la cría es un clon, nace cerca y el progenitor paga reserva + coste', () => {
  const R = 2, n = 24;
  const reserva = 50, fijo = 10, prop = 0.1, E0 = 500;
  const g = genes({ vel: 0, cap: 1000, umbral: 100, reserva, testigoCap: 700, testigoUmbral: 300 });
  const posiciones = new Set();
  for (let semilla = 1; semilla <= 60; semilla++) {
    const m = mundoMudo({ radioCria: R, costeCriaFijo: fijo, costeCriaProporcional: prop }, semilla);
    const col0 = semilla % 2 ? 0 : 23; // junto al meridiano, para probar la vuelta
    const p = colocar(m, 8, col0, g, E0);
    avanzar(m, 1);
    assert.equal(m.N, 2, `semilla ${semilla}`);
    assert.equal(m.cont.nacimientos, 1);
    const h = 1 - p;
    for (const gen of GENES) assert.equal(m[gen][h], m[gen][p], `gen ${gen}`);
    const df = Math.abs(m.fila[h] - m.fila[p]);
    let dc = Math.abs(m.col[h] - m.col[p]); dc = Math.min(dc, n - dc);
    assert.ok(df <= R && dc <= R && df + dc > 0, `distancia (${df}, ${dc})`);
    posiciones.add(`${m.fila[h] - 8},${(m.col[h] - col0 + n + 12) % n - 12}`);
    cerca(m.energia[p], E0 - reserva - (fijo + prop * reserva));
    cerca(m.energia[h], reserva);
    cerca(m.cont.reproduccion, fijo + prop * reserva);
    assert.equal(m.cont.recorteCria, 0);
    verificarEstado(m);
  }
  assert.ok(posiciones.size > 12, `solo ${posiciones.size} destinos distintos de 24 posibles`);
});

test('reproducción: radio 1 solo da casillas vecinas, nunca la propia', () => {
  for (let semilla = 1; semilla <= 40; semilla++) {
    const m = mundoMudo({ radioCria: 1 }, semilla);
    const p = colocar(m, 8, 10, genes({ umbral: 10, reserva: 20 }), 500);
    avanzar(m, 1);
    const h = 1 - p;
    assert.ok(Math.abs(m.fila[h] - 8) <= 1 && Math.abs(m.col[h] - 10) <= 1);
    assert.notEqual(m.celda[h], m.celda[p]);
  }
});

test('reproducción: la mutación con sigmas > 0 cambia los genes; velocidad nunca negativa', () => {
  const m = mundoMudo({ sigmaVelocidad: 0.5, sigmaLog: 0.3, costeCriaFijo: 0, costeCriaProporcional: 0 }, 4);
  for (let c = 0; c < 24; c += 3) for (let f = 1; f < 15; f += 3) {
    colocar(m, f, c, genes({ vel: 0, cap: 1000, umbral: 10, reserva: 20 }), 500);
  }
  avanzar(m, 1);
  assert.ok(m.cont.nacimientos > 10);
  let distintos = 0;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.vel[i] >= 0 && m.testigoVel[i] >= 0);
    if (m.cap[i] !== 1000) distintos++;
  }
  assert.ok(distintos > 5);
});

test('reproducción: si la reserva no cabe en la cría se recorta y cont.recorteCria lo recoge', () => {
  const C = 1000, reserva = 900, fijo = 10;
  let conRecorte = 0, sinRecorte = 0;
  for (let semilla = 1; semilla <= 40; semilla++) {
    const m = mundoMudo({ sigmaLog: 1, costeCriaFijo: fijo, costeCriaProporcional: 0 }, semilla);
    const p = colocar(m, 8, 10, genes({ cap: C, umbral: 100, reserva }), C);
    avanzar(m, 1);
    assert.equal(m.N, 2);
    const h = 1 - p;
    const recibido = Math.min(reserva, m.cap[h]);
    cerca(m.energia[h], recibido);
    cerca(m.cont.recorteCria, reserva - recibido);
    cerca(m.energia[p], C - reserva - fijo);
    assert.ok(m.energia[h] <= m.cap[h] + 1e-9);
    if (m.cap[h] < reserva) conRecorte++; else sinRecorte++;
  }
  assert.ok(conRecorte > 3 && sinRecorte > 3, `${conRecorte}/${sinRecorte}`);
});

test('reproducción: tablero lleno, no hay nacimientos ni se cobra nada', () => {
  const m = mundoMudo({ costeCriaFijo: 5, costeCriaProporcional: 0.1, radioCria: 3 });
  for (let f = 0; f < 16; f++) for (let c = 0; c < 24; c++) colocar(m, f, c, genes({ umbral: 10, reserva: 20 }), 500);
  assert.equal(m.N, 384);
  avanzar(m, 20);
  assert.equal(m.cont.nacimientos, 0);
  assert.equal(m.cont.reproduccion, 0);
  assert.equal(m.N, 384);
  for (let i = 0; i < m.N; i++) assert.equal(m.energia[i], 500);
  verificarEstado(m);
});

test('reproducción: sondea UNA casilla; con una sola vecina libre de 8 acierta ~1/8 de las veces', () => {
  let nacidos = 0;
  const N = 400;
  for (let semilla = 1; semilla <= N; semilla++) {
    const m = mundoMudo({ radioCria: 1 }, semilla);
    const p = colocar(m, 8, 10, genes({ umbral: 10, reserva: 20 }), 500);
    for (let df = -1; df <= 1; df++) for (let dc = -1; dc <= 1; dc++) {
      if ((df || dc) && !(df === 0 && dc === 1)) colocar(m, 8 + df, 10 + dc, genes(), 500);
    }
    avanzar(m, 1);
    const k = m.cont.nacimientos;
    assert.ok(k === 0 || k === 1);
    if (k === 1) { nacidos++; assert.equal(m.N, 9); assert.equal(m.fila[8], 8); assert.equal(m.col[8], 11); }
    else assert.equal(m.cont.reproduccion, 0);
  }
  const esperado = N / 8, sigma = Math.sqrt(N * (1 / 8) * (7 / 8));
  assert.ok(Math.abs(nacidos - esperado) < 4 * sigma, `${nacidos} nacidos, esperado ${esperado}`);
});

test('reproducción: con E > umbral pero sin energía para pagar no se reproduce', () => {
  const m = mundoMudo({ costeCriaFijo: 20 });
  const i = colocar(m, 8, 10, genes({ umbral: 50, reserva: 90 }), 100); // pide 90 + 20 + 9 = 119
  avanzar(m, 10);
  assert.equal(m.N, 1);
  assert.equal(m.cont.nacimientos, 0);
  assert.equal(m.energia[i], 100);
  // En el límite exacto sí: E = reserva + coste.
  const m2 = mundoMudo({ costeCriaFijo: 20, costeCriaProporcional: 0 });
  const j = colocar(m2, 8, 10, genes({ umbral: 50, reserva: 80 }), 100);
  avanzar(m2, 1);
  assert.equal(m2.N, 2);
  assert.equal(m2.energia[j], 0);
});

test('reproducción: E igual al umbral no basta (hace falta E > umbral)', () => {
  const m = mundoMudo({ costeCriaFijo: 0, costeCriaProporcional: 0 });
  colocar(m, 8, 10, genes({ umbral: 100, reserva: 10 }), 100);
  avanzar(m, 5);
  assert.equal(m.N, 1);
});

test('reproducción: las crías no actúan en el ciclo en que nacen', () => {
  const m = mundoMudo({ mantenimiento: 1, ganancia: 0, costeCriaFijo: 10, costeCriaProporcional: 0.1, diaInicial: 0 });
  // Dos organismos para que ambos órdenes (cría antes o después) se den en alguna semilla.
  const p = colocar(m, 8, 10, genes({ umbral: 100, reserva: 50 }), 500);
  avanzar(m, 1);
  assert.equal(m.N, 2);
  const h = 1 - p;
  assert.equal(m.energia[h], 50, 'la cría no ha pagado el gasto fijo');
  assert.equal(m.energia[p], 500 - 1 - 50 - 15);
  assert.equal(m.nacimiento[h], 0);
  avanzar(m, 1);
  assert.equal(m.energia[h], 49);
});

test('reproducción: la cría con velocidad no se mueve ni paga en su ciclo de nacimiento', () => {
  const m = mundoMudo({ costeMovimiento: 1e-5, costeCriaFijo: 1, costeCriaProporcional: 0 });
  const p = colocar(m, 8, 10, genes({ vel: 1, umbral: 100, reserva: 50 }), 500);
  avanzar(m, 1);
  assert.equal(m.N, 2);
  const h = 1 - p;
  const x = m.x[h], y = m.y[h];
  assert.equal(m.cont.saltos, 1); // solo el del progenitor
  assert.equal(m.energia[h], 50);
  assert.ok(Number.isFinite(x) && Number.isFinite(y));
});
