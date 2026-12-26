// Tests de las cuentas de herramientas/especies.mjs (experimentos 2 y 3) sobre
// un mundo de juguete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { recuento, perfil } from '../herramientas/especies.mjs';
import { ERRANTE, CON_RUMBO, HEREDERO } from '../js/motor/mundo.js';
import { mundoMudo, genes, colocar } from './ayudas.js';
import { cerca } from './herramientas-ayudas.js';

function juguete() {
  const m = mundoMudo({ columnas: 16, filas: 16 });
  const poner = (fila, col, g) => colocar(m, fila, col, genes(g), 100);
  poner(0, 0, { especie: ERRANTE, vel: 0 });
  poner(0, 2, { especie: ERRANTE, vel: 0.5 });
  poner(8, 0, { especie: CON_RUMBO, vel: 0.2, rumbo: Math.PI / 2 });
  poner(8, 2, { especie: CON_RUMBO, vel: 0.4, rumbo: 0 });
  poner(8, 4, { especie: CON_RUMBO, vel: 0, rumbo: Math.PI });
  poner(15, 0, { especie: HEREDERO, vel: 0.1, rumbo: Math.PI, fidelidad: 0.25 });
  poner(15, 2, { especie: HEREDERO, vel: 0.1, rumbo: -Math.PI / 2, fidelidad: 1 });
  return m;
}

test('recuento: organismos, velocidad e inmóviles por especie; rumbo solo entre los que se mueven', () => {
  const r = recuento(juguete());
  assert.deepEqual(r.n.slice(0, 3), [2, 3, 2]);
  cerca(r.vel[0], 0.25);
  cerca(r.vel[1], 0.2);
  cerca(r.inmoviles[0], 0.5);
  cerca(r.inmoviles[1], 1 / 3);
  cerca(r.senAbs[1], 0.5);
  cerca(r.cos[1], 0.5);
  cerca(r.senAbs[2], 0.5);
  cerca(r.cos[2], -0.5);
  assert.ok(Number.isNaN(r.senAbs[0]));
});

test('recuento: fidelidad media de los herederos y su reparto en décimos (el 1 va al último)', () => {
  const r = recuento(juguete());
  cerca(r.fidelidad, 0.625);
  assert.deepEqual(r.fidelidadDeciles, [0, 0, 0.5, 0, 0, 0, 0, 0, 0, 0.5]);
});

test('perfil: franjas de latitud de norte a sur', () => {
  const p = perfil(juguete());
  assert.equal(p.length, 8);
  assert.deepEqual(p[0].slice(0, 3), [2, 0, 0]);
  assert.deepEqual(p[4].slice(0, 3), [0, 3, 0]);
  assert.deepEqual(p[7].slice(0, 3), [0, 0, 2]);
});
