// Tests de las medidas de los nutrientes (experimento 8, tercera parte), con casos de
// respuesta conocida: no comprueban el motor, sino que cada medida mide lo que dice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { nivelesDe } from '../js/motor/cromosoma.js';
import { validar } from '../js/motor/parametros.js';
import {
  APROVECHA, FORMAS, NICHOS, ZONAS, clopper, colaT, convivenDependientes, convivenFormas, deTotales, diferencia,
  fisher, formaDe, intervalo, medirFormas, nichoPotencial, nivelEnZona, separacion, zonaDe,
} from '../herramientas/medidas-nutrientes.mjs';

const BASE = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/parametros.json', import.meta.url))).parametros;
const P = { ...BASE, columnas: 32, filas: 16, poblacionArranque: 60, longitudCromosoma: 75, ganancia: 2.4, nutrientes: 2, gananciaNutriente: 1,
  ataqueCromosoma: 'si', movilidadCromosoma: 'si', reproduccionCromosoma: 'si' };
const cerca = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('la forma sale de la energía que daría cada nutriente, no de tener el código', () => {
  assert.equal(APROVECHA, 0.1);
  assert.equal(formaDe({ gananciaNutriente: 1 }, 0, 0), 'ninguno');
  assert.equal(formaDe({ gananciaNutriente: 1 }, 1, 1), 'ninguno'); // el código suelto da 0,07 por ciclo
  assert.equal(formaDe({ gananciaNutriente: 1 }, 2, 1), 'solo1');
  assert.equal(formaDe({ gananciaNutriente: 1 }, 0, 14), 'solo2');
  assert.equal(formaDe({ gananciaNutriente: 1 }, 5, 2), 'ambos');
  assert.equal(formaDe({ gananciaNutriente: 2 }, 1, 0), 'solo1'); // con el doble de ganancia, sí llega
});

test('las zonas: el nutriente 1 está en el oeste y el 2 en el norte', () => {
  assert.deepEqual([zonaDe(0, 0, 64, 32), zonaDe(0, 32, 64, 32), zonaDe(16, 31, 64, 32), zonaDe(31, 63, 64, 32)], [0, 1, 2, 3]);
  assert.deepEqual(ZONAS, ['NO', 'NE', 'SO', 'SE']);
});

test('el nicho potencial es el mismo con el reparto por zonas y con el uniforme', () => {
  for (const reparto of ['zonas', 'uniforme']) {
    const p = validar({ ...P, repartoSustancias: reparto });
    const nicho = (fotosintesis, nutriente1, nutriente2) => nichoPotencial(p, { fotosintesis, nutriente1, nutriente2 }, 500, 75);
    // Luz 2,4: hace falta 1,2 · f + a > 14,14.
    assert.equal(nicho(13, 0, 0), 'NO+NE+SO+SE');
    assert.equal(nicho(11, 0, 0), 'ninguna');
    assert.equal(nicho(10, 4, 0), 'NO+SO');
    assert.equal(nicho(10, 0, 4), 'NO+NE');
    assert.equal(nicho(10, 4, 4), 'NO+NE+SO');
    assert.equal(nicho(8, 3, 3), 'NO');
  }
});

/** Una fila con `n` organismos por zona y las formas que se digan: { SO: { solo1: 90 } }. */
function fila(n, formas, extra = {}) {
  const f = { organismos: 4 * n };
  for (const z of ZONAS) {
    f[`n_${z}`] = n;
    let resto = n;
    for (const forma of FORMAS.slice(1)) { f[`${forma}_${z}`] = formas[z]?.[forma] ?? 0; resto -= f[`${forma}_${z}`]; }
    f[`ninguno_${z}`] = resto;
  }
  for (const k of NICHOS) f[`nicho_${k}`] = 0;
  return { ...f, ...extra };
}

test('separación: 1 si cada zona es de los suyos, 0 si da igual la zona, −1 si están al revés', () => {
  cerca(separacion([fila(100, { SO: { solo1: 100 }, NE: { solo2: 100 } })]), 1);
  const mitad = { solo1: 50, solo2: 50 };
  cerca(separacion([fila(100, { NO: mitad, NE: mitad, SO: mitad, SE: mitad })]), 0);
  cerca(separacion([fila(100, { NE: { solo1: 100 }, SO: { solo2: 100 } })]), -1);
  // Un solo especialista que vive en todas partes, o generalistas en todas partes: 0.
  const todos = (forma) => Object.fromEntries(ZONAS.map((z) => [z, { [forma]: 100 }]));
  cerca(separacion([fila(100, todos('solo1'))]), 0);
  cerca(separacion([fila(100, todos('ambos'))]), 0);
  // Solo uno de los dos en su sitio: la mitad.
  cerca(separacion([fila(100, { SO: { solo1: 100 } })]), 0.5);
});

test('separación: pesa igual cada organismo, no cada muestra', () => {
  const llena = fila(100, { SO: { solo1: 100 }, NE: { solo2: 100 } });
  const casiVacia = fila(1, {});
  cerca(separacion([llena, casiVacia]), 100 / 101);
});

test('convivencia: hacen falta los dos a la vez y con la parte mínima', () => {
  assert.equal(convivenFormas(fila(100, { SO: { solo1: 40 }, NE: { solo2: 40 } }), 0.1), true); // 40 de 400
  assert.equal(convivenFormas(fila(100, { SO: { solo1: 100 }, NE: { solo2: 39 } }), 0.1), false);
  assert.equal(convivenFormas(fila(100, { SO: { ambos: 100 }, NE: { ambos: 100 } }), 0.1), false);
  assert.equal(convivenFormas({ ...fila(0, {}) }, 0.1), false);
  assert.equal(convivenDependientes(fila(100, {}, { 'nicho_NO+SO': 40, 'nicho_NO+NE': 40 }), 0.1), true);
  assert.equal(convivenDependientes(fila(100, {}, { 'nicho_NO+SO': 300, 'nicho_NO+NE': 39 }), 0.1), false);
});

test('niveles por zona y totales: se pesa por organismos y se divide al final', () => {
  const filas = [{ n_SO: 1, nivel_nutriente1_SO: 14 }, { n_SO: 99, nivel_nutriente1_SO: 0 }, { n_SO: 0, nivel_nutriente1_SO: NaN }];
  cerca(nivelEnZona(filas, 'nutriente1', 'SO'), 0.14);
  const t = [{ a: 0, b: 0 }, { a: 1, b: 9 }, { a: 90, b: 110 }];
  cerca(deTotales(t, 'a', ['a', 'b']), 0.45);
});

test('medirFormas cuenta a todos una vez y coincide con mirar organismo a organismo', () => {
  const mundo = crearMundo(P, 7);
  sembrar(mundo);
  avanzar(mundo, 500);
  const antes = [...mundo.azar];
  const r = medirFormas(mundo);
  assert.deepEqual([...mundo.azar], antes); // medir no gasta azar
  const suma = (claves) => claves.reduce((a, k) => a + r[k], 0);
  assert.equal(suma(ZONAS.map((z) => `n_${z}`)), mundo.N);
  assert.equal(suma(ZONAS.flatMap((z) => FORMAS.map((f) => `${f}_${z}`))), mundo.N);
  assert.equal(suma([...NICHOS, 'otros'].map((k) => `nicho_${k}`)), mundo.N);
  let codigo1 = 0;
  for (let i = 0; i < mundo.N; i++) if (nivelesDe(mundo, i).nutriente1 > 0) codigo1++;
  assert.equal(r.codigo1, codigo1);
});

test('estadística: valores de tablas', () => {
  cerca(colaT(2.364624, 7), 0.05, 1e-4);
  cerca(colaT(12.7062, 1), 0.05, 1e-3);
  const i = intervalo([1, 2, 3, 4, 5, 6, 7, 8]); // media 4,5; desviación 2,449; t = 2,3646
  cerca(i.m, 4.5); cerca(i.a, 4.5 - 2.047756, 1e-3);
  const d = diferencia([1, 2, 3, 4], [11, 12, 13, 14]); // iguales varianzas y tamaños: 6 grados de libertad
  cerca(d.m, -10); cerca(d.b - d.m, 2.446912 * Math.sqrt(2 * (5 / 3) / 4), 1e-3);
  cerca(clopper(0, 8)[1], 0.3694, 1e-3);
  cerca(clopper(6, 8)[0], 0.3491, 1e-3); cerca(clopper(6, 8)[1], 0.9681, 1e-3);
  cerca(fisher(6, 8, 1, 8), 0.0406, 1e-3);
  cerca(fisher(5, 8, 0, 8), 0.0256, 1e-3);
  cerca(fisher(4, 8, 4, 8), 1);
});
