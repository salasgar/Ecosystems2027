// Tests de las cuentas de herramientas/especies.mjs (experimentos 2 y 3) sobre
// un mundo de juguete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { recuento, perfil, programa } from '../herramientas/especies.mjs';
import { ERRANTE, CON_RUMBO, HEREDERO } from '../js/motor/mundo.js';
import { mundoMudo, genes, colocar } from './ayudas.js';
import { salidaDe, carpetaTemporal, cerca, leerCsv } from './herramientas-ayudas.js';

const carpeta = carpetaTemporal();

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

test('CSV: tantas columnas en cada fila como nombres en la cabecera', async () => {
  const csv = join(carpeta, 'e.csv');
  const base = new URL('../experimentos/02-dos-especies/parametros.json', import.meta.url).pathname;
  await salidaDe(() => programa(['--parametros', base, 'columnas=16', 'filas=16', '--semillas', '1', '--anios', '0', '--hilos', '1', '--salida', csv]));
  const { cabecera, filas } = leerCsv(readFileSync(csv, 'utf8'));
  assert.equal(filas.length, 1);
  assert.equal(filas[0].length, cabecera.length);
  // Cada columna, con su nombre: a la siembra no hay nadie por tramos ni con giro, y sí errantes.
  const de = (nombre) => filas[0][cabecera.indexOf(nombre)];
  assert.equal(de('n_porTramos'), '0');
  assert.ok(Number(de('vel_conRumbo').replace(',', '.')) > 0, `vel_conRumbo = ${de('vel_conRumbo')}`);
});

test('el día en que se extingue cada especie', async () => {
  const base = new URL('../experimentos/02-dos-especies/parametros.json', import.meta.url).pathname;
  // Un gasto que ninguna reserva aguanta un ciclo: todos mueren el primer día.
  const salida = await salidaDe(() => programa(['--parametros', base, 'columnas=16', 'filas=16', 'diasPorAnio=10',
    'ganancia=0', 'mantenimiento=1000000', '--semillas', '1', '--anios', '1', '--hilos', '1']));
  assert.match(salida, /se extinguen: errantes \(día 1, año 0\.1\), con rumbo \(día 1, año 0\.1\)|se extinguen: .*\(día 1, año 0\.1\).*\(día 1, año 0\.1\)/);
  assert.match(salida, /no queda nadie/);
});

test('CSV: cada especie de animal en la columna de su nombre', async () => {
  const csv = join(carpeta, 'animales.csv');
  const base = new URL('../experimentos/04-depredadores/parametros.json', import.meta.url).pathname;
  // Todos los animales, «por tramos»: esa columna tiene gente y la de «con giro», nadie.
  await salidaDe(() => programa(['--parametros', base, 'columnas=32', 'filas=16', 'fraccionTramosAnimales=1', 'fraccionHerederosAnimales=0',
    'fraccionGiroAnimales=0', '--semillas', '1', '--anios', '0', '--hilos', '1', '--salida', csv]));
  const { cabecera, filas } = leerCsv(readFileSync(csv, 'utf8'));
  const de = (nombre) => Number(filas[0][cabecera.indexOf(nombre)]);
  assert.ok(de('n_porTramos') > 0, `n_porTramos = ${de('n_porTramos')}`);
  assert.equal(de('n_conGiro'), 0);
});
