// Tests de las cuentas de herramientas/comparar-tipos-ataque.mjs (experimento 8,
// series con 1 a 4 tipos de ataque).
import test from 'node:test';
import assert from 'node:assert/strict';
import { diferencia, pendiente } from '../herramientas/comparar-tipos-ataque.mjs';
import { cerca } from './herramientas-ayudas.js';

test('diferencia de medias entre series independientes, con su error y cuántas veces lo contiene', () => {
  const r = diferencia([5, 7, NaN], [1, 3]);
  cerca(r.d, 4);
  cerca(r.e, Math.SQRT2); // errores típicos 1 y 1
  cerca(r.veces, 4 / Math.SQRT2);
});

test('pendiente por mínimos cuadrados con su error típico', () => {
  const r = pendiente([[1, 1], [2, 3], [3, 2], [4, 4], [4, NaN]]);
  cerca(r.b, 0.8);
  cerca(r.e, Math.sqrt(1.8 / 2 / 5));
  assert.ok(Number.isNaN(pendiente([[1, 1], [2, 2]]).b), 'con dos puntos no se da');
});
