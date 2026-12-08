import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colocar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { mundoMudo, genes, verificarEstado } from './ayudas.js';

test('mortalidad: un organismo aislado con energía de sobra no muere nunca (μ alta)', () => {
  for (const fila of [0, 8, 15]) {
    const m = mundoMudo({ mortalidad: 0.1 }, 3 + fila);
    colocar(m, fila, 7, genes({ cap: 1e9 }), 1e9);
    for (let k = 0; k < 20; k++) avanzar(m, 1000);
    assert.equal(m.N, 1, `fila ${fila}`);
    assert.equal(m.cont.muertesAzar, 0);
  }
});

test('mortalidad: con μ = 0 nadie muere al azar aunque haya vecinos', () => {
  const m = mundoMudo({ mortalidad: 0 });
  for (let f = 0; f < 16; f++) for (let c = 0; c < 24; c++) colocar(m, f, c, genes({ cap: 1e9 }), 1e9);
  avanzar(m, 3000);
  assert.equal(m.N, 384);
  assert.equal(m.cont.muertesAzar, 0);
});

test('mortalidad: la tasa de muerte en el primer ciclo es k·μ (k = 8 dentro, 5 en los polos)', () => {
  const mu = 0.002, semillas = 400;
  let muertosInterior = 0, muertosPolar = 0;
  for (let semilla = 1; semilla <= semillas; semilla++) {
    const m = mundoMudo({ mortalidad: mu }, semilla);
    for (let f = 0; f < 16; f++) for (let c = 0; c < 24; c++) colocar(m, f, c, genes({ cap: 1e9 }), 1e9);
    avanzar(m, 1);
    for (let c = 0; c < 384; c++) {
      if (m.rejilla[c] !== -1) continue;
      const f = Math.floor(c / 24);
      if (f === 0 || f === 15) muertosPolar++; else muertosInterior++;
    }
    assert.equal(m.cont.muertesAzar, 384 - m.N);
    if (semilla === 1) verificarEstado(m);
  }
  const ensayos = (k, celdas) => ({ p: k * mu, n: celdas * semillas });
  for (const [nombre, obs, { p, n }] of [
    ['interior (k=8)', muertosInterior, ensayos(8, 14 * 24)],
    ['polar (k=5)', muertosPolar, ensayos(5, 2 * 24)],
  ]) {
    const esperado = p * n, sigma = Math.sqrt(n * p * (1 - p));
    assert.ok(Math.abs(obs - esperado) < 4 * sigma, `${nombre}: observados ${obs}, esperados ${esperado.toFixed(1)} ± ${sigma.toFixed(1)}`);
  }
});

test('mortalidad: la tasa crece con el número de vecinas (k = 0, 2, 4)', () => {
  const mu = 0.01, semillas = 1500;
  for (const k of [0, 2, 4]) {
    let muertes = 0;
    for (let semilla = 1; semilla <= semillas; semilla++) {
      const m = mundoMudo({ mortalidad: mu }, semilla);
      const p = colocar(m, 8, 10, genes({ cap: 1e9 }), 1e9);
      // Solo se mide la muerte del central (las vecinas se blindan más abajo).
      const vecinas = [[-1, -1], [-1, 1], [1, -1], [1, 1]].concat([[0, -1], [0, 1]]).slice(0, k);
      for (const [df, dc] of vecinas) colocar(m, 8 + df, 10 + dc, genes({ cap: 1e9 }), 1e9);
      // Con k vecinas vivas: se evita que ellas mueran quitando su candidatura.
      for (let i = 0; i < m.N; i++) if (i !== p) m.candidato[i] = Infinity;
      avanzar(m, 1);
      if (m.rejilla[8 * 24 + 10] === -1) muertes++;
    }
    const prob = k * mu;
    const esperado = prob * semillas, sigma = Math.sqrt(semillas * prob * (1 - prob));
    assert.ok(Math.abs(muertes - esperado) <= 4 * sigma, `k=${k}: ${muertes} vs ${esperado.toFixed(1)} ± ${sigma.toFixed(1)}`);
    if (k === 0) assert.equal(muertes, 0);
  }
});
