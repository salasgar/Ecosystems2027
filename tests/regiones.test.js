import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { separacion, numeroEfectivo, estrategias, clasesDeEstrategia, tipoDe, anioDeBaja } from '../herramientas/regiones.mjs';
import { regionesDeCuadricula, cuadricula } from '../experimentos/05-barreras-geograficas/hacer-barreras.mjs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const casi = (a, b, tolerancia = 1e-9) => assert.ok(Math.abs(a - b) < tolerancia, `${a} no es ${b}`);

test('separación: 0 con regiones iguales, 1 con regiones distintas y sin variación dentro', () => {
  const region = [0, 0, 0, 0, 1, 1, 1, 1];
  casi(separacion([1, 2, 3, 4, 1, 2, 3, 4], region, 2), 0);
  casi(separacion([3, 3, 3, 3, 9, 9, 9, 9], region, 2), 1);
  assert.ok(separacion([3, 3.1, 2.9, 3, 9, 9.1, 8.9, 9], region, 2) > 0.99);
});

test('separación: coincide con la cuenta hecha a mano', () => {
  // [1,2,3] y [4,5,6]: SSentre 13,5, SSdentro 4, MSd 1, MSe 13,5, n0 3, s² = 12,5/3
  const s2 = 12.5 / 3;
  casi(separacion([1, 2, 3, 4, 5, 6], [0, 0, 0, 1, 1, 1], 2), s2 / (s2 + 1));
  // desiguales, [0,2] y [4,6,8]: SSentre 30, SSdentro 10, MSd 10/3, n0 2,4 → 10/13
  casi(separacion([0, 2, 4, 6, 8], [0, 0, 1, 1, 1], 2), 10 / 13);
});

test('separación: no cuenta las regiones negativas ni las vacías, y da NaN si no se puede', () => {
  casi(separacion([1, 2, 3, 99, 4, 5, 6], [0, 0, 0, -1, 2, 2, 2], 3), 12.5 / 3 / (12.5 / 3 + 1));
  assert.ok(Number.isNaN(separacion([1, 2, 3], [0, 0, 0], 2)), 'una sola región');
  assert.ok(Number.isNaN(separacion([1, 2], [0, 1], 2)), 'una región por organismo');
  assert.ok(Number.isNaN(separacion([5, 5, 5, 5], [0, 0, 1, 1], 2)), 'ninguna varianza');
  assert.ok(Number.isNaN(separacion([1, 2, Math.log(0), 4], [0, 0, 1, 1], 2)), 'un valor que no es un número');
});

test('número efectivo de estrategias: k clases iguales dan k', () => {
  casi(numeroEfectivo([5, 5, 5, 5]), 4);
  casi(numeroEfectivo([7, 0, 0, 0]), 1);
  casi(numeroEfectivo([10, 10, 0, 0, 10]), 3);
  assert.ok(Number.isNaN(numeroEfectivo([0, 0])));
  assert.ok(numeroEfectivo([9, 1]) < 2 && numeroEfectivo([9, 1]) > 1);
});

test('estrategias: en el tablero, por región y sin contar la pared', () => {
  // dos regiones: la 0 con clases {0,1} a partes iguales, la 1 solo con la clase 2; el último organismo está en pared
  const clase = [0, 1, 0, 1, 2, 2, 2, 2, 3];
  const region = [0, 0, 0, 0, 1, 1, 1, 1, -1];
  const e = estrategias(clase, 4, region, 2);
  assert.equal(e.organismos, 8);
  casi(e.tablero, numeroEfectivo([2, 2, 4]));
  casi(e.region, Math.exp(0.5 * Math.log(2))); // mitad de los organismos con 2 clases, mitad con 1
});

test('clases de estrategia: tramos de 10 (el 100 en el último) y de 20 con dos tipos de ataque', () => {
  const mundo = { N: 4, p: { tiposAtaque: 'uno' }, ataque: [0, 9.9, 10, 100], defensa: [0, 0, 0, 100], ataque2: [0, 0, 0, 0], defensa2: [0, 0, 0, 0] };
  const { clase, nClases } = clasesDeEstrategia(mundo);
  assert.equal(nClases, 100);
  assert.deepEqual([...clase], [0, 0, 10, 99]);
  const dos = { ...mundo, p: { tiposAtaque: 'dos' }, ataque: [0, 19.9, 20, 100], ataque2: [0, 0, 0, 100], defensa: [0, 0, 0, 100], defensa2: [0, 0, 0, 100] };
  const d = clasesDeEstrategia(dos);
  assert.equal(d.nClases, 625);
  assert.deepEqual([...d.clase], [0, 0, 125, 624]);
});

test('tipos: planta con F ≥ 80, y los empates los gana A', () => {
  assert.equal(tipoDe(10, 80, 10), 0);
  assert.equal(tipoDe(40, 30, 30), 1);
  assert.equal(tipoDe(20, 30, 50), 2);
  assert.equal(tipoDe(30, 40, 30), 3);
});

test('año en que un tipo baja del 0,1 % y no vuelve', () => {
  const m = (anio, t) => ({ anio, tipos: [t, 0.5, 0.5, 0.5] });
  assert.equal(anioDeBaja([m(1, 0.5), m(2, 0.0005), m(3, 0.2), m(4, 0.0005), m(5, 0)], 0), '4');
  assert.equal(anioDeBaja([m(1, 0.5), m(2, 0.2)], 0), '—');
  assert.equal(anioDeBaja([m(1, 0.0001), m(2, 0)], 0), '1');
});

test('el control y la cuadrícula miden las mismas casillas', () => {
  const n = 64;
  const m = 32;
  for (const lado of [32, 16, 8]) {
    const { region, total } = regionesDeCuadricula(n, m, lado);
    const q = cuadricula(n, m, lado, 16, 1);
    assert.ok(q, `lado ${lado}`);
    assert.equal(q.regiones, total);
    let pared = 0;
    for (let k = 0; k < n * m; k++) {
      if (region[k] < 0) pared++;
      if (q.barrera[k]) assert.equal(region[k], -1, 'una barrera cae en una región');
    }
    assert.equal(pared, q.paredes, 'las casillas de pared del control son las de la cuadrícula, con sus huecos');
    assert.equal(new Set(region).size - 1, total, 'toda región tiene casillas');
  }
});

test('medir da lo mismo sobre un mundo pequeño con y sin barreras donde no hay organismos en pared', async () => {
  const { medir } = await import('../herramientas/regiones.mjs');
  const mundo = crearMundo({ columnas: 32, filas: 16, poblacionArranque: 60, capacidades: 'absolutas', testigos: 'cinco', ganancia: 4 }, 1);
  sembrar(mundo);
  const divisiones = [16, 8].map((lado) => ({ lado, ...regionesDeCuadricula(32, 16, lado) }));
  const dif = { muertesDepredacion: 0, muertesInanicion: 0, muertesAzar: 0 };
  const a = medir(mundo, divisiones, 0, dif, 0);
  assert.equal(a.lados.length, 2);
  assert.equal(a.N, mundo.N);
  for (const l of a.lados) assert.ok(l.enRegiones <= mundo.N && l.estrategiasTablero >= 1);
});

test('con dos tipos de ataque, los tipos cuentan los dos ataques y las dos defensas, y se separan los segundos', async () => {
  const { medir } = await import('../herramientas/regiones.mjs');
  const mundo = crearMundo({ columnas: 32, filas: 16, poblacionArranque: 60, capacidades: 'absolutas', tiposAtaque: 'dos', testigos: 'cinco', ganancia: 4 }, 1);
  sembrar(mundo);
  const divisiones = [{ lado: 16, ...regionesDeCuadricula(32, 16, 16) }];
  const dif = { muertesDepredacion: 0, muertesInanicion: 0, muertesAzar: 0 };
  const poner = (a, f, d, a2, d2) => {
    for (let i = 0; i < mundo.N; i++) { mundo.ataque[i] = a; mundo.fotosintesis[i] = f; mundo.defensa[i] = d; mundo.ataque2[i] = a2; mundo.defensa2[i] = d2; }
    return medir(mundo, divisiones, 0, dif, 0);
  };
  assert.ok(mundo.N > 0);
  assert.deepEqual(poner(5, 20, 5, 70, 0).tipos, [0, 1, 0, 0], 'cazador con el segundo ataque');
  const m = poner(5, 20, 5, 0, 70);
  assert.deepEqual(m.tipos, [0, 0, 1, 0], 'acorazado con la segunda defensa');
  casi(m.A2, 0); casi(m.D2, 70);
  assert.ok('ataque2' in m.lados[0].sep && 'defensa2' in m.lados[0].sep);
});

// ---- La herramienta entera, con un mundo muy pequeño ----

const parametrosPequenos = ['columnas=32', 'filas=16', 'diasPorAnio=10', 'ciclosPorDia=20', 'poblacionArranque=60', 'testigos=cinco', 'capacidades=absolutas'];
const carpeta = mkdtempSync(join(tmpdir(), 'regiones-'));

function regiones(...argumentos) {
  const r = spawnSync(process.execPath, [join(raiz, 'herramientas', 'regiones.mjs'), ...argumentos], { encoding: 'utf8' });
  return { estado: r.status, salida: r.stdout, errores: r.stderr };
}
const basicos = ['--semillas', '1,2,3', '--anios', '4', '--muestra', '3', '--lados', '16,8', '--hilos', '2', ...parametrosPequenos];

test('una corrida partida con --limite-minutos 0 da exactamente el mismo CSV que de un tirón', () => {
  const entero = regiones(...basicos, '--barreras', 'ninguna', '--salida', join(carpeta, 'entero'));
  assert.equal(entero.estado, 0, entero.errores);
  const estado = join(carpeta, 'estado');
  const orden = [...basicos, '--barreras', 'ninguna', '--salida', join(carpeta, 'partido'), '--estado', estado, '--limite-minutos', '0'];
  let vueltas = 0;
  let r;
  do {
    r = regiones(...orden);
    vueltas++;
    assert.ok(r.estado === 0 || r.estado === 3, r.errores);
    if (r.estado === 3) assert.match(r.errores, /Sin acabar: semilla \d (en el año \d de 4|sin empezar)/);
  } while (r.estado === 3 && vueltas < 20);
  assert.equal(r.estado, 0, r.errores);
  assert.ok(vueltas >= 4, `se partió en ${vueltas} tandas`);
  assert.equal(readFileSync(join(carpeta, 'partido.csv'), 'utf8'), readFileSync(join(carpeta, 'entero.csv'), 'utf8'));
  assert.equal(readFileSync(join(carpeta, 'partido.txt'), 'utf8'), readFileSync(join(carpeta, 'entero.txt'), 'utf8'));
  assert.ok(existsSync(join(estado, 's1.json')), 'deja los estados');
});

test('el CSV tiene una fila por semilla, muestra y lado, con la columna barreras', () => {
  const lineas = readFileSync(join(carpeta, 'entero.csv'), 'utf8').trim().split('\n');
  const cabecera = lineas[0].split(';');
  assert.ok(cabecera.includes('barreras') && cabecera.includes('sep_testMedia'));
  // 4 años de 10 días, muestras cada 3 días y al final de cada año: días 3,6,9,10,12,15,18,20,21,24,27,30,33,36,39,40
  assert.equal(lineas.length - 1, 3 * 16 * 2);
  assert.match(lineas[1], /^1;3;0,3;16;ninguna;2;/);
});

test('el CSV solo lleva las columnas del segundo ataque cuando hay dos', () => {
  const r = regiones('--semillas', '1', '--anios', '1', '--muestra', '5', '--lados', '16', '--hilos', '1', ...parametrosPequenos,
    'tiposAtaque=dos', '--barreras', 'ninguna', '--salida', join(carpeta, 'dos'));
  assert.equal(r.estado, 0, r.errores);
  const [cabecera, ...filas] = readFileSync(join(carpeta, 'dos.csv'), 'utf8').trim().split('\n').map((l) => l.split(';'));
  assert.deepEqual(cabecera.slice(-5), ['sep_testMedia', 'A2', 'D2', 'sep_ataque2', 'sep_defensa2']);
  assert.ok(filas.length > 0 && filas.every((f) => f.length === cabecera.length));
  assert.match(readFileSync(join(carpeta, 'dos.txt'), 'utf8'), /defensa2/);
  assert.ok(!readFileSync(join(carpeta, 'entero.csv'), 'utf8').split('\n')[0].includes('ataque2'));
});

test('con otros parámetros que los del estado guardado, para con un error', () => {
  const estado = join(carpeta, 'estado2');
  const orden = [...basicos, '--barreras', 'ninguna', '--estado', estado, '--limite-minutos', '0'];
  assert.equal(regiones(...orden).estado, 3);
  const otros = regiones(...orden, 'mortalidad=0.00001');
  assert.equal(otros.estado, 1);
  assert.match(otros.errores, /otros parámetros u otro mapa de barreras/);
});

test('--limite-minutos sin --estado es un error', () => {
  const r = regiones(...basicos, '--limite-minutos', '1');
  assert.equal(r.estado, 1);
  assert.match(r.errores, /necesita --estado/);
});

test('un mapa por semilla con {s}, validado contra el tablero', () => {
  const mapa = (n, m) => `barreras ${n} ${m}\n${Array.from({ length: m }, (_, f) => (f > 1 && f < m - 2 ? `${'.'.repeat(15)}##${'.'.repeat(n - 17)}` : '.'.repeat(n))).join('\n')}\n`;
  for (const s of [1, 2]) writeFileSync(join(carpeta, `muro-s${s}.txt`), mapa(32, 16));
  const bien = regiones('--semillas', '1,2', '--anios', '1', '--muestra', '5', '--lados', '16', '--hilos', '2', ...parametrosPequenos,
    '--barreras', join(carpeta, 'muro-s{s}.txt'), '--salida', join(carpeta, 'muros'));
  assert.equal(bien.estado, 0, bien.errores);
  const filas = readFileSync(join(carpeta, 'muros.csv'), 'utf8').trim().split('\n').slice(1);
  assert.ok(filas.some((l) => l.includes('muro-s1.txt')) && filas.some((l) => l.includes('muro-s2.txt')));
  const mal = regiones('--semillas', '1,3', '--anios', '1', ...parametrosPequenos, '--barreras', join(carpeta, 'muro-s{s}.txt'));
  assert.equal(mal.estado, 1);
  assert.match(mal.errores, /muro-s3\.txt/);
});
