// Biblioteca de simulaciones reanudables (herramientas/reanudable.mjs), probada con tanda.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar, activarRastro, activarSeguimiento } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion } from '../js/motor/serializar.js';
import { marcarAntepasados, antepasadoDe, Acumulado, simularSemilla, huellaDe } from '../herramientas/reanudable.mjs';
import { HOOKS } from '../herramientas/tanda.mjs';

const TANDA = fileURLToPath(new URL('../herramientas/tanda.mjs', import.meta.url));
const PEQUENO = { columnas: 16, filas: 8, diasPorAnio: 40, ciclosPorDia: 20 };
const BASE = ['columnas=16', 'filas=8', 'diasPorAnio=40', 'ciclosPorDia=20', '--semillas', '1,2,3', '--anios', '4', '--muestra', '15',
  '--hilos', '2', '--edades', 'si', '--franjas', '2'];

const carpeta = () => mkdtempSync(join(tmpdir(), 'reanudable-'));
function tanda(argumentos) {
  const r = spawnSync(process.execPath, [TANDA, ...argumentos], { encoding: 'utf8' });
  return { codigo: r.status, salida: r.stdout, error: r.stderr };
}
/** El informe sin la sección de tiempos, que depende de la máquina. */
const sinTiempos = (texto) => texto.split('\nTiempo por año simulado')[0];
const lee = (ruta) => readFileSync(ruta, 'utf8');

test('partida tras cada año (--limite-minutos 0) da los mismos ficheros que de un tirón, con rastro y edades', () => {
  const dir = carpeta();
  try {
    let vueltas = 0;
    let r;
    do { r = tanda([...BASE, '--estado', join(dir, 'a'), '--limite-minutos', '0', '--salida', join(dir, 'p')]); vueltas++; } while (r.codigo === 3 && vueltas < 30);
    assert.equal(r.codigo, 0, r.error);
    assert.ok(vueltas >= 4, `se esperaban varias tandas, hubo ${vueltas}`);
    const u = tanda([...BASE, '--estado', join(dir, 'b'), '--salida', join(dir, 'u')]);
    assert.equal(u.codigo, 0, u.error);
    assert.equal(lee(join(dir, 'p.csv')), lee(join(dir, 'u.csv')));
    assert.equal(lee(join(dir, 'p-edades.csv')), lee(join(dir, 'u-edades.csv')));
    assert.equal(sinTiempos(lee(join(dir, 'p.txt'))), sinTiempos(lee(join(dir, 'u.txt'))));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('con el estado de otros parámetros, error y código 1', () => {
  const dir = carpeta();
  try {
    const a = tanda([...BASE, '--estado', join(dir, 'a'), '--limite-minutos', '0', '--salida', join(dir, 'p')]);
    assert.equal(a.codigo, 3, a.error);
    const b = tanda([...BASE, 'mortalidad=0.002', '--estado', join(dir, 'a'), '--salida', join(dir, 'q')]);
    assert.equal(b.codigo, 1);
    assert.match(b.error, /otros parámetros/);
    assert.ok(!existsSync(join(dir, 'q.csv')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('--parar-en y después la misma orden sin él da lo mismo que de un tirón', () => {
  const dir = carpeta();
  try {
    const a = tanda([...BASE, '--estado', join(dir, 'a'), '--parar-en', '2', '--salida', join(dir, 'x')]);
    assert.equal(a.codigo, 0, a.error);
    assert.match(a.error, /arada anticipada en el año 2 de 4/);
    assert.match(lee(join(dir, 'x.csv')), /;2;|;1,\d+;/);
    const b = tanda([...BASE, '--estado', join(dir, 'a'), '--salida', join(dir, 'y')]);
    assert.equal(b.codigo, 0, b.error);
    const u = tanda([...BASE, '--estado', join(dir, 'b'), '--salida', join(dir, 'u')]);
    assert.equal(lee(join(dir, 'y.csv')), lee(join(dir, 'u.csv')));
    assert.equal(lee(join(dir, 'y-edades.csv')), lee(join(dir, 'u-edades.csv')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('--limite-minutos sin --estado es un error', () => {
  const r = tanda([...BASE, '--limite-minutos', '1']);
  assert.equal(r.codigo, 1);
});

test('simular con muestreo, seguimiento y antepasados no altera la simulación', () => {
  const dir = carpeta();
  try {
    const trabajo = { parametros: PEQUENO, semilla: 3, anios: 2, estado: dir, huella: huellaDe('x'), rastro: 3, vida: true,
      acumulados: ['filas', 'edades'], muestra: 10, franjas: 2, media: 10, edades: true };
    const hooks = { ...HOOKS, alDia(mundo, dia, datos, ctx) { HOOKS.alDia(mundo, dia, datos, ctx); if (dia % 9 === 0) marcarAntepasados(mundo, dia % 27 === 0 ? 1 : 0); } };
    const r = simularSemilla(trabajo, hooks, () => {});
    assert.equal(r.estado, 'completa');
    const a = crearMundo(PEQUENO, 3);
    sembrar(a);
    for (let d = 0; d < 2 * 40; d++) avanzar(a, 20);
    assert.ok(Buffer.from(guardarSimulacion(a, null)).equals(Buffer.from(guardarSimulacion(r.mundo, null))));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('antepasados: cada vivo tiene un índice válido de la foto de la marca y las crías heredan el del progenitor', () => {
  const mundo = crearMundo(PEQUENO, 5);
  sembrar(mundo);
  activarRastro(mundo, 2);
  for (let d = 0; d < 10; d++) avanzar(mundo, 20);
  const N0 = mundo.N;
  const tMarca = mundo.t;
  const foto = Array.from(mundo.energia.subarray(0, N0));
  marcarAntepasados(mundo, 0);
  for (let i = 0; i < N0; i++) assert.equal(antepasadoDe(mundo, i, 0), i);
  assert.equal(antepasadoDe(mundo, 0, 1), -1, 'la otra ranura sigue sin marcar');
  for (let d = 0; d < 40; d++) avanzar(mundo, 20);
  let crias = 0;
  for (let i = 0; i < mundo.N; i++) {
    const a = antepasadoDe(mundo, i, 0);
    assert.ok(a >= 0 && a < N0, `antepasado ${a} fuera de la foto (${N0} organismos)`);
    assert.ok(Number.isFinite(foto[a]));
    if (mundo.nacimiento[i] > tMarca) crias++;
  }
  assert.ok(crias > 0, 'tenía que haber nacido alguien tras la marca');
  // Una cría recién nacida lleva el rastro de su progenitor: tras marcar de nuevo, el rastro de
  // todos los nacidos después apunta a un vivo de la nueva marca o a ninguno, nunca a un índice ajeno.
  const N1 = mundo.N;
  marcarAntepasados(mundo, 1);
  avanzar(mundo, 20);
  for (let i = 0; i < mundo.N; i++) if (mundo.nacimiento[i] >= mundo.t - 20 && mundo.nacimiento[i] > tMarca) {
    const a = antepasadoDe(mundo, i, 1);
    assert.ok(a >= 0 && a < N1);
  }
});

test('antepasados: sin rastro, o con un mundo de más de 32 767 de capacidad, error claro', () => {
  const sinRastro = crearMundo(PEQUENO, 1);
  assert.throws(() => marcarAntepasados(sinRastro, 0), /rastro/);
  const grande = crearMundo({ columnas: 128, filas: 128 }, 1);
  activarRastro(grande, 1);
  assert.throws(() => marcarAntepasados(grande, 0), /32767/);
});

test('Acumulado: lo que se guardó se recupera aunque se haya escrito de más', () => {
  const dir = carpeta();
  try {
    const a = new Acumulado(join(dir, 'x.txt'));
    a.recortar(0);
    a.anadir('uno\n');
    const guardado = a.volcar();
    a.anadir('dos\n');
    a.volcar();
    const b = new Acumulado(join(dir, 'x.txt'));
    b.recortar(guardado);
    b.anadir('tres\n');
    assert.equal(b.leer(), 'uno\ntres\n');
    const m = new Acumulado();
    m.anadir('a');
    m.volcar();
    m.anadir('b');
    assert.equal(m.leer(), 'ab');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

void activarSeguimiento;
