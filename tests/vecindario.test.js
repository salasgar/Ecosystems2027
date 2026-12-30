// Tests del vecindario mutacional (herramientas/vecindario.mjs). Las probabilidades se comparan
// con las reglas del motor: con su balance, con su mutación (muchas crías sorteadas) y con casos
// contados a mano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { crearAzar } from '../js/motor/azar.js';
import { validar } from '../js/motor/parametros.js';
import { balanceEn, letrasDeTexto, mutarCromosoma, nivelDe, tablaDeCodigo } from '../js/motor/cromosoma.js';
import { vecindario, ganarCodigo, letrasLibres, margenConToxico, probLetra } from '../herramientas/vecindario.mjs';

const BASE = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/sustancias/parametros.json', import.meta.url))).parametros;
const p = validar(BASE);
const CAP = p.capacidadInicialMin;
const tabla = tablaDeCodigo(0);
const FOTO = '10241023100201103';   // fotosíntesis entera, 17 letras
const REPRO = '12403101001213020';  // reproducción entera
const cerca = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} no está a menos de ${tol} de ${b}`);
const ver = (texto, toxico = 'toxico1', otras = [], q = p) => vecindario(q, tabla, letrasDeTexto(texto), CAP, toxico, otras);

test('vecindario: el margen con un tóxico es el balance del motor', () => {
  for (const [f, r] of [[14, 0], [14, 1], [13.5, 1], [13.5, 2], [10.25, 8], [7, 14]]) {
    const motor = balanceEn(p, { fotosintesis: f, toxico1: r, toxico2: 0 }, CAP, { toxico1: 1, toxico2: 0, nutriente1: 0, nutriente2: 0 });
    cerca(margenConToxico(p, CAP, f, r), motor, 1e-12);
  }
  // 2·f + r > 28,14, con luz 4 y coste 1.
  assert.ok(margenConToxico(p, CAP, 13.5, 1.1) < 0 && margenConToxico(p, CAP, 13.5, 1.2) > 0);
});

test('vecindario: una letra cambia con la probabilidad del modelo', () => {
  cerca(probLetra(0, 0, 0.005), 1 - 0.005 * 0.6, 1e-12);
  cerca(probLetra(0, 4, 0.005), 0.005 * 0.01, 1e-12);
  let suma = 0;
  for (let l = 0; l < 5; l++) suma += probLetra(3, l, 0.01);
  cerca(suma, 1, 1e-12);
});

test('vecindario: con el código a una letra, sale lo que se cuenta a mano', () => {
  // Fotosíntesis entera y 17 letras libres con 104‑ a falta de un 2 (tóxico 1: 1042).
  const texto = FOTO + '33310433333333333';
  const v = ver(texto);
  const directo = 0.005 * 0.2 * (1 - 0.005 * 0.7) * (1 - 0.005 * 0.6) * (1 - 0.005 * 0.99);
  assert.equal(v.ya, 0);
  assert.ok(v.codigo > directo && v.codigo < directo * 1.1, `${v.codigo} frente a ${directo}`);
  assert.ok(v.viable >= directo && v.viable <= v.conMadre && v.conMadre <= v.codigo);
});

test('vecindario: distingue la madre con poca fotosíntesis del código que la pisa', () => {
  // La misma madre con la fotosíntesis a nivel bajo: gana el código igual, pero no le basta.
  const baja = ver('10241033300201103' + '33310433333333333');
  assert.ok(baja.codigo > 0.0009 && baja.conMadre < baja.codigo * 0.05, 'poca fotosíntesis');
  // El código a una letra (1023 → 1042 son dos; 1024 → 1042, dos) dentro de la propia fotosíntesis: la rompe.
  const sola = ver(FOTO);
  assert.ok(sola.codigo > 0 && sola.conMadre > 0, 'a la madre le bastaría');
  assert.ok(sola.viable < sola.conMadre * 0.2, 'pero en 17 letras no cabe sin romperla');
});

test('vecindario: «intacta» no pierde la reproducción', () => {
  const v = ver(FOTO + REPRO, 'toxico1', ['reproduccion']);
  assert.ok(v.viable > 0 && v.intacta < v.viable);
  const libre = ver(FOTO + REPRO + '33310433333333333', 'toxico1', ['reproduccion']);
  assert.ok(libre.intacta > 0.9 * libre.viable);
});

test('vecindario: coincide con sortear crías con la mutación del motor', () => {
  // Con mutación 0,02 el primer orden se queda algo largo: estropea la cría otro cambio en una de cada tres.
  const q = { ...p, mutacionLetra: 0.02 };
  const madre = letrasDeTexto(FOTO + '33310433333333333');
  const L = madre.length;
  const est = crearAzar(7);
  let codigo = 0;
  let viable = 0;
  const TOTAL = 400000;
  const v = new Uint8Array(L);
  for (let k = 0; k < TOTAL; k++) {
    v.set(madre);
    if (mutarCromosoma(v, 0, L, 0.02, est) === 0) continue;
    const r = nivelDe(v, 0, L, tabla.toxico1);
    if (r === 0) continue;
    codigo++;
    if (margenConToxico(q, CAP, nivelDe(v, 0, L, tabla.fotosintesis), r) > 0) viable++;
  }
  const e = vecindario(q, tabla, madre, CAP, 'toxico1');
  cerca(codigo / TOTAL, e.codigo, 4 * Math.sqrt(e.codigo / TOTAL));
  assert.ok(viable / TOTAL < e.viable && viable / TOTAL > 0.6 * e.viable, `${viable / TOTAL} frente a ${e.viable}`);
});

test('vecindario: quien ya puede vivir y quien tiene el código sin bastarle', () => {
  assert.equal(ver(FOTO + '33310423333333333').ya, 1); // f 14 y r 1 o más
  const v = ver('10241023100201133' + '33310423333333333'); // le falta la última letra… de poco nivel
  const sin = ver('10241333100201103' + '33310423333333333'); // y aquí, tres seguidas: hacen falta varios cambios
  assert.equal(v.codigo + sin.codigo, 0, 'ya tienen el código');
  assert.equal(sin.ya, 0);
  assert.ok(sin.mejora < 0.005);
});

test('vecindario: ganar un código ya tenido vale 0, y las letras libres se cuentan', () => {
  assert.equal(ganarCodigo(p, letrasDeTexto(FOTO + '33333333333333333'), tabla.fotosintesis), 0);
  assert.ok(ganarCodigo(p, letrasDeTexto(FOTO + '33333333333333333'), tabla.neutra) > 0);
  assert.equal(letrasLibres(letrasDeTexto(FOTO + '33333333333333333'), tabla, ['fotosintesis']), 17);
  assert.equal(letrasLibres(letrasDeTexto(FOTO + REPRO), tabla, ['fotosintesis', 'reproduccion']), 0);
});

test('cromosoma-cruce: parar y seguir da lo mismo que no parar', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cruce-'));
  const raiz = fileURLToPath(new URL('..', import.meta.url));
  const correr = (nombre, extra) => spawnSync(process.execPath, ['herramientas/cromosoma-cruce.mjs', '--parametros', 'experimentos/08-cromosoma-circular/sustancias/parametros.json',
    '--semilla', '3', '--anios', '3', '--salida', join(dir, `${nombre}.json`), ...extra, 'columnas=24', 'filas=16', 'poblacionArranque=60', 'diasPorAnio=60', 'longitudCromosoma=34'], { cwd: raiz, encoding: 'utf8' });
  try {
    assert.equal(correr('seguido', []).status, 0);
    const partido = ['--minutos', '0.00001', '--estado', join(dir, 'p.eco')];
    let veces = 0;
    while (!existsSync(join(dir, 'partido.json')) && veces++ < 10) assert.ok([0, 3].includes(correr('partido', partido).status));
    const leer = (n) => { const { segundos, ...resto } = JSON.parse(readFileSync(join(dir, `${n}.json`), 'utf8')); return resto; };
    assert.deepEqual(leer('partido'), leer('seguido'));
    assert.ok(veces > 1, 'se ha parado alguna vez');
    assert.ok(!existsSync(join(dir, 'p.eco')), 'el estado se borra al acabar');
    const filas = leer('seguido').filas;
    for (const f of filas) {
      assert.equal(f.zonas.reduce((a, b) => a + b, 0), f.organismos);
      assert.ok(f.vistos <= f.nacimientos);
      const v = f.vecindario;
      assert.ok(v.viable <= v.conMadre && v.conMadre <= v.codigo && v.intacta <= v.viable);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
