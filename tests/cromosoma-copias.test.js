// Tests de la regla de las copias repetidas de un gen (`copiasGen`, experimento 18) y
// de los cromosomas de partida de herramientas/callejones.mjs. Lo esperado sale de la
// regla de la ficha, no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nivelDe, nivelSumado, copiasDe, tablaDeCodigo, letrasDeTexto, textoDeLetras, letraAlAzar, cromosomaDe } from '../js/motor/cromosoma.js';
import { crearMundo, sembrar, comprobarInvariantes } from '../js/motor/mundo.js';
import { crearAzar } from '../js/motor/azar.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { DEFINICIONES, porDefecto } from '../js/motor/parametros.js';
import { cromosomasDePartida } from '../herramientas/callejones.mjs';
import { colocar } from './ayudas.js';

const BASE = JSON.parse(readFileSync(new URL('../experimentos/18-callejones/parametros.json', import.meta.url))).parametros;
const TABLA = tablaDeCodigo(0);
const FOTO = '10241023100201103';
/** Cromosoma de relleno '3' con los trozos { posición: texto }, dando la vuelta. */
function crom(L, trozos) {
  const v = Array(L).fill('3');
  for (const [pos, texto] of Object.entries(trozos)) [...texto].forEach((c, k) => { v[(Number(pos) + k) % L] = c; });
  return letrasDeTexto(v.join(''));
}
const suma = (v, tope) => nivelSumado(v, 0, v.length, TABLA.fotosintesis, tope);
const mejor = (v) => nivelDe(v, 0, v.length, TABLA.fotosintesis);

/** La mayor suma de copias que no comparten letras, probando todos los conjuntos. */
function aLoBruto(v, secuencia) {
  const L = v.length;
  const c = copiasDe(v, 0, L, secuencia);
  let m = 0;
  for (let bits = 0; bits < 2 ** c.length; bits++) {
    const s = c.filter((_, k) => (bits >> k) & 1);
    const vale = s.every((a, i) => s.every((b, j) => i === j || Math.min((a.posicion - b.posicion + L) % L, (b.posicion - a.posicion + L) % L) >= 17));
    if (vale) m = Math.max(m, s.reduce((x, y) => x + y.nivel, 0));
  }
  return m;
}

test('copiasGen: existe y viene en «mejor»', () => {
  assert.equal(porDefecto().copiasGen, 'mejor');
  assert.deepEqual(DEFINICIONES.find((d) => d.clave === 'copiasGen').opciones.map((o) => o[0]), ['mejor', 'suma']);
});

test('sin copias, 0; con una sola, lo mismo que la regla de siempre, también dando la vuelta', () => {
  assert.equal(suma(crom(60, {})), 0);
  for (const pos of [0, 20, 43, 44, 50, 59]) {
    for (const texto of [FOTO, FOTO.slice(0, 10), '1024']) {
      const v = crom(60, { [pos]: texto });
      assert.equal(copiasDe(v, 0, 60, TABLA.fotosintesis).length, 1);
      assert.equal(suma(v), mejor(v));
    }
  }
});

test('dos copias separadas suman, y la suma se corta en el tope', () => {
  const v = crom(80, { 5: FOTO.slice(0, 8), 40: FOTO.slice(0, 7) });
  const niveles = copiasDe(v, 0, 80, TABLA.fotosintesis).map((c) => c.nivel);
  assert.equal(niveles.length, 2);
  assert.equal(suma(v), niveles[0] + niveles[1]);
  assert.ok(suma(v) > mejor(v));
  const dos = crom(80, { 5: FOTO, 40: FOTO });
  assert.equal(suma(dos), 14);
  assert.equal(suma(dos, Infinity), 28);
});

test('dos copias que comparten letras no se suman: a 16 letras cuenta la mejor, a 17 las dos', () => {
  for (const [salto, cuentan] of [[16, false], [17, true]]) {
    const v = crom(80, { 10: FOTO.slice(0, 9), [10 + salto]: FOTO.slice(0, 8) });
    const [a, b] = copiasDe(v, 0, 80, TABLA.fotosintesis).map((c) => c.nivel);
    assert.equal(suma(v), cuentan ? a + b : Math.max(a, b));
  }
  // Lo mismo si se pisan al dar la vuelta.
  const v = crom(80, { 70: FOTO.slice(0, 9), 6: FOTO.slice(0, 8) });
  assert.equal(suma(v), mejor(v));
});

test('repetir el código seguido no sale a cuenta', () => {
  const v = crom(60, { 0: '1024'.repeat(4) });
  assert.equal(copiasDe(v, 0, 60, TABLA.fotosintesis).length, 4);
  assert.equal(suma(v, Infinity), mejor(v));
});

test('la suma es la mayor posible, no baja de la mejor copia y no depende de por dónde se empiece', () => {
  const azar = crearAzar(7);
  let conVarias = 0;
  for (let caso = 0; caso < 400; caso++) {
    const L = 20 + (caso % 90);
    const v = Uint8Array.from({ length: L }, () => letraAlAzar(azar));
    for (let k = 0; k < 2 + (caso % 7); k++) { // sembrar códigos para que haya muchas copias que se pisan
      const pos = (caso * 13 + k * (5 + (caso % 17))) % L;
      [1, 0, 2, 4, 1, 0].forEach((c, j) => { v[(pos + j) % L] = c; });
    }
    if (copiasDe(v, 0, L, TABLA.fotosintesis).length > 2) conVarias++;
    const s = suma(v, Infinity);
    assert.equal(s, aLoBruto(v, TABLA.fotosintesis));
    assert.ok(s >= mejor(v));
    const giro = caso % L;
    assert.equal(suma(Uint8Array.from({ length: L }, (_, k) => v[(k + giro) % L]), Infinity), s);
  }
  assert.ok(conVarias > 100, `solo ${conVarias} casos con más de dos copias`);
});

test('en el mundo: topan la fotosíntesis, la reproducción y la que no hace nada; ataque, defensa y movilidad no', () => {
  const todas = { ...BASE, poblacionArranque: 0, longitudCromosoma: 220, copiasGen: 'suma', ataqueCromosoma: 'si', movilidadCromosoma: 'si' };
  const v = Array(220).fill('3');
  ['fotosintesis', 'neutra', 'ataque', 'defensa', 'movilidad', 'reproduccion'].map((n) => TABLA[n]).forEach((s, k) => { for (const pos of [18 * k, 110 + 18 * k]) [...textoDeLetras(s)].forEach((c, j) => { v[pos + j] = c; }); });
  const m = crearMundo(todas, 1);
  colocar(m, 3, 3, { vel: 0, cap: 500, umbral: 180, reserva: 70, cromosoma: v.join('') }, 100);
  assert.equal(m.fotosintesis[0], 100);
  assert.equal(m.neutra[0], 100);
  assert.equal(m.cria[0], 100);
  assert.ok(Math.abs(m.ataque[0] - 200) < 1e-9 && Math.abs(m.defensa[0] - 200) < 1e-9);
  assert.ok(Math.abs(m.vel[0] - 2 * todas.velocidadCromosoma) < 1e-9);
  assert.deepEqual(comprobarInvariantes(m), []);
});

test('en el mundo: con «suma» las cifras siguen siendo las del cromosoma, y guardar y seguir da lo mismo', () => {
  const p = { ...BASE, copiasGen: 'suma', ganancia: 20, longitudCromosoma: 300 };
  const m = crearMundo(p, 3);
  sembrar(m);
  avanzar(m, 2500);
  assert.ok(m.N > 0 && m.cont.nacimientos > 0);
  assert.deepEqual(comprobarInvariantes(m), []);
  const otro = cargarSimulacion(guardarSimulacion(m)).mundo ?? cargarSimulacion(guardarSimulacion(m));
  avanzar(m, 1500); avanzar(otro, 1500);
  assert.equal(otro.N, m.N);
  for (let i = 0; i < m.N; i++) assert.equal(cromosomaDe(otro, i), cromosomaDe(m, i));
  assert.deepEqual(otro.energia.slice(0, m.N), m.energia.slice(0, m.N));
});

test('cromosomas de partida: mismos niveles, el gen pegado a la distancia pedida y el resto de letras, iguales', () => {
  const { fotosintesis: F, reproduccion: R, neutra: S } = TABLA;
  for (const d of [10, 12, 14]) {
    for (let semilla = 1; semilla <= 12; semilla++) {
      const { pegado, libre } = cromosomasDePartida(150, d, 0, semilla);
      for (const [v, r] of [[pegado, d], [libre, 75]]) {
        assert.deepEqual(copiasDe(v, 0, 150, F).map((c) => c.posicion), [0]);
        assert.deepEqual(copiasDe(v, 0, 150, R), [{ posicion: r, nivel: 14 }]);
        assert.equal(copiasDe(v, 0, 150, S).length, 0);
      }
      assert.equal(nivelDe(pegado, 0, 150, F), nivelDe(libre, 0, 150, F));
      for (let k = 0; k < 150; k++) if (!(k >= d && k < d + 17) && !(k >= 75 && k < 92)) assert.equal(pegado[k], libre[k]);
    }
  }
});
