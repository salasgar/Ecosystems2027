// Tests del gen de parentesco con el cromosoma circular (experimento 8): es la regla
// del experimento 6, con el ataque y la defensa leídos del cromosoma. Lo esperado
// sale de la regla de la ficha, no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { bitsDistintos } from '../js/motor/capacidades.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { validar } from '../js/motor/parametros.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana, colocar } from './ayudas.js';

const BASE = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/capacidades/parametros.json', import.meta.url))).parametros;
const L = 60;
const CAZADOR = '02140020011131230'.padEnd(L, '3'); // ataque de nivel 14, sin defensa
const PRESA = '3'.repeat(L);

function mudo(extra = {}, semilla = 1) {
  return mundoMudo({
    columnas: 32, filas: 16, cromosoma: 'si', ataqueCromosoma: 'si', parentesco: 'si', longitudCromosoma: L,
    modoLuz: 'uniforme', inclinacion: 0, mutacionLetra: 0, frecuenciaAtaque: 1, ...extra,
  }, semilla);
}

function vivo(extra = {}, semilla = 7) {
  const m = crearMundo({
    ...BASE, columnas: 32, filas: 16, poblacionArranque: 60, ganancia: 20, mutacionLetra: 0.02,
    parentesco: 'si', umbralParentescoInicialMin: 2, umbralParentescoInicialMax: 12, ...extra,
  }, semilla);
  sembrar(m);
  return m;
}

test('validar: con cromosoma, el parentesco se respeta con el ataque encendido y se apaga sin él', () => {
  const con = (extra) => validar({ cromosoma: 'si', ...extra }).parentesco;
  assert.equal(con({ ataqueCromosoma: 'si', parentesco: 'si' }), 'si');
  assert.equal(con({ ataqueCromosoma: 'si', parentesco: 'no' }), 'no');
  assert.equal(con({ ataqueCromosoma: 'si' }), 'no', 'apagado por defecto');
  assert.equal(con({ ataqueCromosoma: 'no', parentesco: 'si' }), 'no');
});

test('ataque: se perdona al pariente de grado menor que el umbral y se come a los demás', () => {
  // La presa difiere en 3 bits.
  for (const [umbral, parentesco, muere] of [[4, 'si', false], [3, 'si', true], [0, 'si', true], [33, 'no', true]]) {
    const m = mudo({ parentesco });
    colocar(m, 8, 5, genes({ cromosoma: CAZADOR, parentesco: 0b111, umbralParentesco: umbral }), 50);
    colocar(m, 8, 6, genes({ cromosoma: PRESA, parentesco: 0, umbralParentesco: 0 }), 50);
    avanzar(m, 300);
    assert.equal(m.N, muere ? 1 : 2, `umbral ${umbral}, parentesco ${parentesco}`);
    assert.equal(m.cont.muertesDepredacion, muere ? 1 : 0);
    if (muere) assert.equal(m.cont.perdonados, 0);
    else assert.ok(m.cont.perdonados > 0 && m.cont.perdonados === m.cont.encuentros);
  }
});

/** Un progenitor en el centro y sus crías directas (estériles: nacen sin llegar al umbral). */
function crias(extra, propios, semilla) {
  const m = mudo({ ...extra, radioCria: 4 }, semilla);
  colocar(m, 8, 16, genes({ cromosoma: PRESA, umbral: 500, reserva: 50, cap: 5000, ...propios }), 5000);
  avanzar(m, 200);
  assert.ok(m.N > 20, `${m.N} organismos`);
  return m;
}

test('herencia: a cada cría le cambia un bit de la cadena, aunque no mute ninguna letra', () => {
  const vistos = new Set();
  for (let s = 1; s <= 8; s++) {
    const m = crias({ sigmaUmbralParentesco: 0 }, { parentesco: 0xF0F0F0F0, umbralParentesco: 7 }, s);
    for (let i = 1; i < m.N; i++) {
      assert.equal(bitsDistintos(m.parentesco[i], 0xF0F0F0F0), 1);
      assert.equal(m.umbralParentesco[i], 7);
      vistos.add((m.parentesco[i] ^ 0xF0F0F0F0) >>> 0);
    }
  }
  assert.ok(vistos.size > 28, `cambian ${vistos.size} bits distintos de 32`);
});

test('herencia: el umbral muta con su σ y rebota en 0 y en 33', () => {
  const dif = [];
  for (let s = 1; s <= 12; s++) {
    const m = crias({ sigmaUmbralParentesco: 0.5 }, { parentesco: 1, umbralParentesco: 16 }, s);
    for (let i = 1; i < m.N; i++) dif.push(m.umbralParentesco[i] - 16);
  }
  const media = dif.reduce((a, b) => a + b, 0) / dif.length;
  const desv = Math.sqrt(dif.reduce((a, b) => a + (b - media) ** 2, 0) / dif.length);
  assert.ok(Math.abs(media) < 0.12, `media ${media}`);
  assert.ok(Math.abs(desv - 0.5) < 0.1, `desviación ${desv}`);
  for (const u of [0, 33]) {
    const m = crias({ sigmaUmbralParentesco: 10 }, { parentesco: 1, umbralParentesco: u }, 3);
    for (let i = 1; i < m.N; i++) assert.ok(m.umbralParentesco[i] >= 0 && m.umbralParentesco[i] <= 33);
  }
});

test('siembra: cadenas sin relación y umbrales en su rango', () => {
  const m = crearMundo({
    ...BASE, columnas: 32, filas: 32, poblacionArranque: 400, parentesco: 'si',
    umbralParentescoInicialMin: 5, umbralParentescoInicialMax: 6,
  }, 3);
  sembrar(m);
  let bits = 0;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.umbralParentesco[i] >= 5 && m.umbralParentesco[i] <= 6);
    if (i > 0) bits += bitsDistintos(m.parentesco[i], m.parentesco[i - 1]);
  }
  assert.ok(Math.abs(bits / (m.N - 1) - 16) < 1, `grado medio ${bits / (m.N - 1)}`);
});

test('clones del arranque: la cadena de su original con un bit cambiado y su mismo umbral', () => {
  // Sin luz ni gastos no nace ni muere nadie: lo que se añade el primer día son repuestos y clones.
  const m = mudo({ poblacionArranque: 0 });
  const p = { poblacionArranque: 20, diasEstablesArranque: 1000, umbralParentescoInicialMin: 1, umbralParentescoInicialMax: 2 };
  colocar(m, 2, 2, genes({ cromosoma: PRESA, parentesco: 0xABCDEF01, umbralParentesco: 21.5 }), 50);
  Object.assign(m.p, p);
  m.arranque.activo = true;
  avanzar(m, 101);
  let clones = 0;
  for (let i = 1; i < m.N; i++) {
    if (m.fundador[i] !== m.fundador[0]) continue;
    clones++;
    assert.equal(bitsDistintos(m.parentesco[i], 0xABCDEF01), 1);
    assert.equal(m.umbralParentesco[i], 21.5);
  }
  assert.ok(clones >= 10, `${clones} clones`);
  assert.ok(m.cont.clonados >= clones);
});

test('apagado: sus parámetros no cambian nada, número a número', () => {
  const a = vivo({ parentesco: 'no' });
  const b = vivo({ parentesco: 'no', sigmaUmbralParentesco: 9, umbralParentescoInicialMin: 0, umbralParentescoInicialMax: 33 });
  avanzar(a, 6000);
  avanzar(b, 6000);
  assert.ok(a.cont.nacimientos > 0);
  assert.deepEqual(instantanea(b), instantanea(a));
});

test('encendido: invariantes, troceo de avanzar y guardar y cargar dan lo mismo', () => {
  const a = vivo();
  const b = vivo();
  avanzar(a, 6000);
  for (let k = 0; k < 6; k++) avanzar(b, 500);
  let c = cargarSimulacion(guardarSimulacion(b, null));
  c = c.mundo ?? c;
  avanzar(c, 3000);
  verificarEstado(a, 'parentesco');
  assert.ok(a.cont.nacimientos > 0 && a.cont.encuentros > 0 && a.cont.perdonados > 0, 'hay encuentros y se perdona');
  assert.deepEqual(instantanea(c), instantanea(a));
  contCercana(c.cont, a.cont);
});
