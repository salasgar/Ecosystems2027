// Medidas de herramientas/tanda.mjs y comparador de experimentos.

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { crearMundo, sembrar, ESPECIES, HEREDERO } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { simularSemilla, huellaDe } from '../herramientas/reanudable.mjs';
import { medirMuestra, gruposDe, HOOKS, cabeceraCsv, clavesDeContadores } from '../herramientas/tanda.mjs';
import { comparar, huellasDelMundo, lineasDe } from '../herramientas/comparador.mjs';

const PEQUENO = { columnas: 16, filas: 8, diasPorAnio: 40, ciclosPorDia: 20 };

function mundoCon(parametros, dias, semilla = 2) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  for (let d = 0; d < dias; d++) avanzar(mundo, mundo.p.ciclosPorDia);
  return mundo;
}
const mediaYDesviacion = (v) => {
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  return [m, Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length)];
};

test('las medias y desviaciones de una muestra coinciden con una cuenta a mano', () => {
  const mundo = mundoCon(PEQUENO, 15);
  const filas = medirMuestra(mundo, 2);
  const nombres = ['energia', 'edad', 'vel', 'inmoviles', 'cap'];
  const todos = filas.find((g) => g.grupo === 'todos');
  assert.equal(todos.n, mundo.N);
  const campos = {
    energia: (i) => mundo.energia[i],
    edad: (i) => (mundo.t - mundo.nacimiento[i]) / mundo.p.ciclosPorDia,
    vel: (i) => mundo.vel[i],
    inmoviles: (i) => (mundo.vel[i] === 0 ? 1 : 0),
    cap: (i) => Math.log(mundo.cap[i]),
  };
  const columnas = Object.fromEntries(['energia', 'edad', 'vel', 'inmoviles', 'cap'].map((n, k) => [n, k]));
  void columnas; void nombres;
  const [mE, sE] = mediaYDesviacion(Array.from({ length: mundo.N }, (_, i) => campos.energia(i)));
  assert.ok(Math.abs(todos.medias[0] - mE) < 1e-9 && Math.abs(todos.sds[0] - sE) < 1e-9);
  const [mA, sA] = mediaYDesviacion(Array.from({ length: mundo.N }, (_, i) => campos.edad(i)));
  assert.ok(Math.abs(todos.medias[1] - mA) < 1e-9 && Math.abs(todos.sds[1] - sA) < 1e-9);
  const [mV] = mediaYDesviacion(Array.from({ length: mundo.N }, (_, i) => campos.vel(i)));
  assert.ok(Math.abs(todos.medias[2] - mV) < 1e-12);
  const [mI] = mediaYDesviacion(Array.from({ length: mundo.N }, (_, i) => campos.inmoviles(i)));
  assert.ok(Math.abs(todos.medias[3] - mI) < 1e-12);
  const [mC, sC] = mediaYDesviacion(Array.from({ length: mundo.N }, (_, i) => campos.cap(i)));
  assert.ok(Math.abs(todos.medias[4] - mC) < 1e-9 && Math.abs(todos.sds[4] - sC) < 1e-9);
});

test('grupos: las especies y las franjas reparten a todos los organismos; un campo sin uso queda vacío', () => {
  const mundo = mundoCon(PEQUENO, 15);
  const filas = medirMuestra(mundo, 2);
  const suma = (prefijo) => filas.filter((g) => g.grupo.startsWith(prefijo)).reduce((a, g) => a + g.n, 0);
  assert.equal(suma('esp:'), mundo.N);
  assert.equal(suma('franja:'), mundo.N);
  assert.deepEqual(filas.map((g) => g.grupo), gruposDe(mundo.p, 2).filter((n) => filas.some((g) => g.grupo === n)));
  // Sin cadena trófica ni segundo ataque, estos campos no se usan.
  const todos = filas.find((g) => g.grupo === 'todos');
  const cabecera = cabeceraCsv(clavesDeContadores(mundo)).split(';');
  for (const nombre of ['fuerza_media', 'distSemilla_media', 'ataque2_media', 'tramo_media', 'giro_media', 'testCap_media']) {
    const k = cabecera.indexOf(nombre) - 5;
    assert.ok(Number.isNaN(todos.medias[k / 2]), nombre);
  }
  // La fidelidad solo se mide entre herederos.
  const herederos = filas.find((g) => g.grupo === `esp:${ESPECIES[HEREDERO]}`);
  assert.ok(herederos && Number.isFinite(herederos.medias[cabecera.indexOf('fidelidad_media') / 2 - 2.5]));
});

test('el CSV de una semilla: cada fila tiene tantas celdas como la cabecera y los contadores suman lo del mundo', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tanda-'));
  try {
    const trabajo = { parametros: PEQUENO, semilla: 4, anios: 2, estado: null, huella: huellaDe('y'), rastro: 0, vida: false,
      acumulados: ['filas'], muestra: 13, franjas: 2, media: 10, edades: false };
    const r = simularSemilla(trabajo, HOOKS, () => {});
    const claves = clavesDeContadores(r.mundo);
    const cabecera = cabeceraCsv(claves).split(';');
    const filas = r.textos.filas.trim().split('\n').map((l) => l.split(';'));
    for (const f of filas) assert.equal(f.length, cabecera.length);
    const k = cabecera.indexOf('dif_nacimientos');
    const suma = filas.filter((f) => f[3] === 'todos').reduce((a, f) => a + Number(f[k].replace(',', '.')), 0);
    assert.equal(suma, r.mundo.cont.nacimientos);
    // Un día, un grupo: ninguna fila repetida.
    assert.equal(new Set(filas.map((f) => `${f[2]}|${f[3]}`)).size, filas.length);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('comparador: las huellas cambian si cambia el mundo, y comparar ignora lo que no está en los dos', () => {
  const a = mundoCon(PEQUENO, 5, 7);
  const b = mundoCon(PEQUENO, 5, 7);
  assert.deepEqual([...huellasDelMundo(a)], [...huellasDelMundo(b)]);
  avanzar(b, 20);
  assert.notDeepEqual([...huellasDelMundo(a)], [...huellasDelMundo(b)]);
  const r = comparar('e1\tN\t5\ne1\tx\t1\ne2\ty\t2\n', 'e1\tN\t5\ne1\tx\t9\ne3\tz\t0\n');
  assert.equal(r.comunes, 2);
  assert.deepEqual(r.distintas, ['e1 · x']);
  assert.ok(lineasDe('01-coste-de-moverse').length > 50);
});
