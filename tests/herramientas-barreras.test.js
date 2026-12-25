import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { leerArgumentos } from '../herramientas/argumentos.mjs';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const carpeta = mkdtempSync(join(tmpdir(), 'barreras-herr-'));

function mapaTexto(n, m, columnaMuro) {
  const filas = [];
  for (let f = 0; f < m; f++) {
    const fila = Array(n).fill('.');
    if (columnaMuro !== undefined && f >= 2 && f < m - 2) fila[columnaMuro] = fila[columnaMuro + 1] = '#';
    filas.push(fila.join(''));
  }
  return `barreras ${n} ${m}\n${filas.join('\n')}\n`;
}

const muro = join(carpeta, 'muro.txt');
writeFileSync(muro, mapaTexto(32, 16, 15));
const grande = join(carpeta, 'grande.txt');
writeFileSync(grande, mapaTexto(64, 32, 30));
const experimento = join(carpeta, 'experimento');
const parametrosJson = join(experimento, 'parametros.json');
mkdirSync(experimento);
writeFileSync(parametrosJson, JSON.stringify({ columnas: 32, filas: 16 }));
writeFileSync(join(experimento, 'barreras.txt'), mapaTexto(32, 16, 10));

function silenciar(f) {
  const original = console.error;
  console.error = () => {};
  try { return f(); } finally { console.error = original; }
}

test('--barreras lee el fichero y lo valida contra el tablero', () => {
  const { barreras } = silenciar(() => leerArgumentos(['--barreras', muro, 'columnas=32', 'filas=16']));
  assert.equal(barreras.archivo, muro);
  assert.equal(barreras.casillas, 24);
  assert.match(barreras.texto, /^barreras 32 16\n/);
});

test('sin --barreras ni --parametros no hay barreras', () => {
  assert.equal(silenciar(() => leerArgumentos(['columnas=32'])).barreras, null);
});

test('el barreras.txt junto al --parametros se carga solo', () => {
  const { barreras, parametros } = silenciar(() => leerArgumentos(['--parametros', parametrosJson]));
  assert.equal(parametros.columnas, 32);
  assert.equal(barreras.archivo, join(experimento, 'barreras.txt'));
  assert.equal(barreras.casillas, 24);
});

test('--barreras ninguna desactiva la carga automática', () => {
  assert.equal(silenciar(() => leerArgumentos(['--parametros', parametrosJson, '--barreras', 'ninguna'])).barreras, null);
});

test('--barreras explícito manda sobre el barreras.txt automático', () => {
  const { barreras } = silenciar(() => leerArgumentos(['--parametros', parametrosJson, '--barreras', muro]));
  assert.equal(barreras.archivo, muro);
});

function herramienta(nombre, ...argumentos) {
  const r = spawnSync(process.execPath, [join(raiz, 'herramientas', nombre), ...argumentos], { encoding: 'utf8' });
  return { estado: r.status, salida: r.stdout, errores: r.stderr };
}

const quitarTiempos = (t) => t.replace(/\(\d+ s\)/g, '(_ s)');

test('con dimensiones que no casan la herramienta para con el mensaje del lector', () => {
  const r = herramienta('calibrar.mjs', '--anios', '1', 'columnas=32', 'filas=16', '--barreras', grande);
  assert.equal(r.estado, 1);
  assert.match(r.errores, /el fichero es de 64 columnas y 32 filas, y el tablero es de 32 y 16/);
  const e = herramienta('especies.mjs', '--parametros', parametrosJson, '--barreras', grande);
  assert.equal(e.estado, 1);
  assert.match(e.errores, /64 columnas y 32 filas/);
});

test('una corrida corta con barreras es repetible y distinta de una sin barreras', () => {
  const con = ['--anios', '1', 'columnas=32', 'filas=16', '--barreras', muro];
  const a = herramienta('calibrar.mjs', ...con);
  const b = herramienta('calibrar.mjs', ...con);
  const sin = herramienta('calibrar.mjs', '--anios', '1', 'columnas=32', 'filas=16');
  assert.equal(a.estado, 0);
  assert.match(a.errores, /# Barreras: .*muro\.txt \(24 casillas\)/);
  assert.match(sin.errores, /# Barreras: sin barreras/);
  const cuerpo = (t) => quitarTiempos(t.split('\n').filter((l) => !l.startsWith('#')).join('\n'));
  assert.equal(cuerpo(a.salida), cuerpo(b.salida));
  assert.notEqual(cuerpo(a.salida), cuerpo(sin.salida));
});

test('en los hilos las barreras se aplican (especies, con la carga automática)', () => {
  const con = herramienta('especies.mjs', '--parametros', parametrosJson, '--semillas', '1', '--anios', '1', '--hilos', '1');
  const sin = herramienta('especies.mjs', '--parametros', parametrosJson, '--barreras', 'ninguna', '--semillas', '1', '--anios', '1', '--hilos', '1');
  assert.equal(con.estado, 0);
  assert.match(con.salida, /barreras: .*barreras\.txt/);
  assert.match(sin.salida, /barreras: ninguna/);
  const seguimiento = (t) => t.split('\n').filter((l) => /^\s+1\s+1\s/.test(l)).join('\n');
  assert.ok(seguimiento(con.errores).length > 0);
  assert.notEqual(seguimiento(con.errores), seguimiento(sin.errores));
});

test('muertes-y-cria encuentra en el motor el punto donde nace la cría', () => {
  const r = spawnSync(process.execPath, ['herramientas/muertes-y-cria.mjs', '--parametros', parametrosJson,
    '--semillas', '1', '--anios', '1', '--medir', '1', 'ciclosPorDia=20', 'diasPorAnio=60'], { cwd: raiz, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('cadena y capacidades aplican las barreras (el resultado cambia) y dicen cuáles', () => {
  const casos = [
    ['cadena.mjs', ['densidadHerbivoros=0.2']],
    ['capacidades.mjs', ['--muestra', '5', '--media', '1', 'capacidades=absolutas', 'ganancia=8']],
  ];
  for (const [herramienta, extra] of casos) {
    const correr = (b) => spawnSync(process.execPath, [`herramientas/${herramienta}`, '--semillas', '1', '--anios', '1',
      '--barreras', b, 'columnas=32', 'filas=16', 'ciclosPorDia=20', 'diasPorAnio=60', ...extra], { cwd: raiz, encoding: 'utf8' });
    const con = correr(muro);
    const sin = correr('ninguna');
    assert.equal(con.status, 0, con.stderr);
    assert.equal(sin.status, 0, sin.stderr);
    assert.match(con.stdout, /# barreras: .*muro\.txt/);
    assert.doesNotMatch(sin.stdout, /barreras/);
    const seguimiento = (r) => r.stderr.split('\n').filter((l) => !l.startsWith('#')).join('\n');
    assert.notEqual(seguimiento(con), seguimiento(sin), herramienta);
  }
});

test('limpieza', () => { rmSync(carpeta, { recursive: true, force: true }); });
