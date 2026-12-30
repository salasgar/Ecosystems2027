// Tests de qué capacidad representa cada color del mapa RGB: las que se pueden elegir en
// cada mundo, el cambio de una por otra y el color que sale en la casilla.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPACIDADES_CROMOSOMA, tablaDeCodigo, letrasDeTexto, nivelDe } from '../js/motor/cromosoma.js';
import { porDefecto } from '../js/motor/parametros.js';
import { COLORES_RGB, campoConRgb, capacidadesRgb, coloresEnMundo, ponerColor } from '../js/trabajador/capacidades.js';
import { mundoMudo, genes, colocar } from './ayudas.js';

const claves = (p) => capacidadesRgb(p).map((c) => c.clave);
const SIEMPRE = ['ataque', 'fotosintesis', 'defensa'];
const CROMOSOMA = {
  columnas: 32, filas: 16, cromosoma: 'si', ataqueCromosoma: 'si', tiposAtaqueCromosoma: 4, movilidadCromosoma: 'si',
  velocidadCromosoma: 0.5, reproduccionCromosoma: 'si', toxicos: 2, nutrientes: 2, longitudCromosoma: 60,
  modoLuz: 'uniforme', inclinacion: 0, mutacionLetra: 0,
  almacenCromosoma: 'si', umbralCromosoma: 'si', reservaCromosoma: 'si', distanciaCromosoma: 'si', longevidadCromosoma: 'si',
};

/** Rojo, verde y azul (0 a 255) de la casilla (1, 1). */
function colorDe(m, colores) {
  const v = new Float32Array(m.n * m.m);
  campoConRgb(m, 'rgb', v, colores);
  const x = v[m.n + 1];
  return [x >> 16, (x >> 8) & 255, x & 255];
}

/** Mundo con un organismo en (1, 1) que tiene a nivel 14 la capacidad `nombre` del cromosoma, y ninguna otra. */
function conUna(nombre) {
  const m = mundoMudo(CROMOSOMA);
  // El relleno, una letra repetida con la que ningún empalme forme el código de otra.
  const tabla = tablaDeCodigo(0);
  const conRelleno = (r) => Array.from({ length: 60 }, (_, k) => tabla[nombre][k - 2] ?? r);
  const letras = [3, 4, 0, 1, 2].map(conRelleno).find((v) => CAPACIDADES_CROMOSOMA.every((c) => nivelDe(v, 0, 60, tabla[c]) === (c === nombre ? 14 : 0)));
  colocar(m, 1, 1, genes({ cromosoma: letrasDeTexto(letras.join('')) }), 100);
  return m;
}

test('se ofrecen las capacidades que tiene el mundo, y las tres de siempre en todos', () => {
  assert.deepEqual(claves(null), SIEMPRE);
  assert.deepEqual(claves(porDefecto()), SIEMPRE);
  const exp6 = { ...porDefecto(), capacidades: 'si' };
  assert.deepEqual(claves({ ...exp6, tiposAtaque: 'dos', caracteristicaNeutra: 'si' }), [...SIEMPRE, 'ataque1', 'defensa1', 'ataque2', 'defensa2', 'neutra']);
  const crom = { ...exp6, cromosoma: 'si' };
  assert.deepEqual(claves({ ...crom, ataqueCromosoma: 'no' }), [...SIEMPRE, 'neutra']);
  assert.equal(capacidadesRgb({ ...crom, ataqueCromosoma: 'no' })[0].nombre, 'Ataque (apagado)');
  // Con todo encendido están las 21 del cromosoma: las de tipo 1 llevan su número, porque «ataque» es la conjunta.
  const todas = new Set(claves({ ...crom, ...CROMOSOMA }));
  for (const c of CAPACIDADES_CROMOSOMA) assert.ok(todas.has(c), c);
  assert.equal(todas.size, 23);
});

test('sin elegir nada, el mapa sale como siempre', () => {
  const m = mundoMudo({ columnas: 32, filas: 16, capacidades: 'si' });
  colocar(m, 1, 1, genes({ ataque: 20, fotosintesis: 50, defensa: 30 }), 100);
  assert.deepEqual(colorDe(m), [51, 128, 77]);
  assert.deepEqual(colorDe(m, COLORES_RGB), [51, 128, 77]);
  assert.deepEqual(colorDe(m, { rojo: 'fotosintesis', verde: 'defensa', azul: 'ninguna' }), [128, 77, 0]);
});

test('cada capacidad del cromosoma se ve en el color en que se pone y no en los demás', () => {
  for (const nombre of CAPACIDADES_CROMOSOMA) {
    const m = conUna(nombre);
    const clave = nombre === 'ataque' || nombre === 'defensa' ? `${nombre}1` : nombre;
    for (const otra of CAPACIDADES_CROMOSOMA) {
      const suya = otra === 'ataque' || otra === 'defensa' ? `${otra}1` : otra;
      assert.deepEqual(colorDe(m, { rojo: 'ninguna', verde: suya, azul: 'ninguna' }), [0, suya === clave ? 255 : 0, 0], `${clave} mirando ${suya}`);
    }
  }
});

test('una capacidad que el mundo no tiene se pinta como 0', () => {
  const m = mundoMudo({ columnas: 32, filas: 16, capacidades: 'si' });
  colocar(m, 1, 1, genes({ ataque: 20, fotosintesis: 50, defensa: 30 }), 100);
  for (const c of ['movilidad', 'reproduccion', 'toxico1', 'nutriente2', 'ataque4', 'ninguna']) {
    assert.deepEqual(colorDe(m, { ...COLORES_RGB, rojo: c }), [0, 128, 77], c);
  }
});

test('poner una capacidad que está en otro color las intercambia', () => {
  assert.deepEqual(ponerColor(COLORES_RGB, 'rojo', 'defensa'), { rojo: 'defensa', verde: 'fotosintesis', azul: 'ataque' });
  assert.deepEqual(ponerColor(COLORES_RGB, 'rojo', 'neutra'), { rojo: 'neutra', verde: 'fotosintesis', azul: 'defensa' });
  const sinRojo = ponerColor(COLORES_RGB, 'rojo', 'ninguna');
  assert.deepEqual(ponerColor(sinRojo, 'azul', 'ninguna'), { rojo: 'ninguna', verde: 'fotosintesis', azul: 'ninguna' });
  assert.deepEqual(COLORES_RGB, { rojo: 'ataque', verde: 'fotosintesis', azul: 'defensa' });
});

test('lo elegido vale si el mundo tiene las tres; si no, las de siempre', () => {
  const elegidos = { rojo: 'toxico1', verde: 'fotosintesis', azul: 'ninguna' };
  const crom = { ...porDefecto(), ...CROMOSOMA };
  assert.equal(coloresEnMundo(elegidos, crom), elegidos);
  assert.equal(coloresEnMundo(elegidos, { ...crom, toxicos: 0 }), COLORES_RGB);
  for (const roto of [null, {}, 'x']) assert.equal(coloresEnMundo(roto, crom), COLORES_RGB);
});
