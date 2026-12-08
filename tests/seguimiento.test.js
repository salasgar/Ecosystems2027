// Seguimiento de vida (activarSeguimiento): lo que cada organismo se mueve él mismo desde que nace
// y el aviso al morir. Las expectativas salen de ESPECIFICACION.md («Qué se mide»).

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  crearMundo, sembrar, colocar, activarSeguimiento, ERRANTE, CON_RUMBO, HEREDERO,
} from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana } from './ayudas.js';

const MOVIL = 1e-12; // coste de movimiento ínfimo pero no nulo: sin coste no hay salto
const MEZCLA = {
  columnas: 32, filas: 16, diasPorAnio: 20, ciclosPorDia: 40,
  fraccionConRumbo: 0.3, fraccionHerederos: 0.3, mortalidad: 2e-3, mantenimiento: 0.3,
};

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);
const movil = (especie, vel, rumbo, extra = {}) => genes({ vel, cap: 1e6, especie, rumbo, ...extra });
const datos = (m, i) => Array.from(m.vida.subarray(4 * i, 4 * i + 4));

test('seguimiento: activarlo no cambia la simulación', () => {
  const crear = () => { const m = crearMundo(MEZCLA, 5); sembrar(m); return m; };
  const a = crear();
  const b = crear();
  let avisos = 0;
  activarSeguimiento(b, () => { avisos++; });
  avanzar(a, 3000);
  avanzar(b, 3000);
  assert.ok(a.cont.nacimientos > 100 && a.N > 0, 'la prueba debe tener actividad');
  assert.deepEqual(instantanea(b), instantanea(a));
  contCercana(a.cont, b.cont);
  assert.equal(avisos, b.cont.muertesInanicion + b.cont.muertesAzar);
  // Y sin función de aviso también.
  const c = crear();
  activarSeguimiento(c);
  avanzar(c, 3000);
  assert.deepEqual(instantanea(c), instantanea(a));
});

test('seguimiento: con rumbo solo en el tablero acumula exactamente su desplazamiento, camino y cambios de casilla', () => {
  const casos = [
    { rumbo: 0, v: 0.4, fila: 8, col: 3 },
    { rumbo: Math.PI, v: 0.4, fila: 8, col: 3 }, // cruza el borde del cilindro
    { rumbo: Math.PI / 2, v: 0.25, fila: 2, col: 10 },
    { rumbo: (5 * Math.PI) / 3, v: 0.3, fila: 12, col: 2 },
    { rumbo: (3 * Math.PI) / 4, v: 0.3, fila: 4, col: 3 },
  ];
  const k = 40;
  for (const especie of [CON_RUMBO, HEREDERO]) {
    for (const c of casos) {
      const m = mundoMudo({ costeMovimiento: MOVIL }, 4);
      activarSeguimiento(m);
      const i = colocar(m, c.fila, c.col, movil(especie, c.v, c.rumbo, { fidelidad: 1 }), 1e5);
      assert.deepEqual(datos(m, i), [0, 0, 0, 0]);
      let cambios = 0;
      for (let q = 0; q < k; q++) {
        const antes = m.celda[i];
        avanzar(m, 1);
        if (m.celda[i] !== antes) cambios++;
      }
      const etiqueta = `especie ${especie}, rumbo ${c.rumbo.toFixed(2)}`;
      const [dx, dy, camino, cas] = datos(m, i);
      cerca(dx, k * c.v * Math.cos(c.rumbo), 1e-9, `${etiqueta}: Δx (sin dar la vuelta al cilindro)`);
      cerca(dy, k * c.v * Math.sin(c.rumbo), 1e-9, `${etiqueta}: Δy`);
      cerca(camino, k * c.v, 1e-9, `${etiqueta}: camino`);
      assert.equal(cas, cambios, `${etiqueta}: cambios de casilla`);
      assert.ok(cambios > 0);
    }
  }
});

test('seguimiento: un salto dentro de la misma casilla suma desplazamiento y camino pero no cambio de casilla', () => {
  const m = mundoMudo({ costeMovimiento: MOVIL });
  activarSeguimiento(m);
  const i = colocar(m, 8, 8, movil(CON_RUMBO, 0.001, 0), 1e5);
  avanzar(m, 100);
  const [dx, dy, camino, cas] = datos(m, i);
  cerca(dx, 0.1, 1e-9);
  assert.equal(dy, 0);
  cerca(camino, 0.1, 1e-9);
  assert.equal(cas, m.col[i] === 8 ? 0 : 1);
});

test('seguimiento: un errante acumula la diferencia entre su posición final y la inicial', () => {
  for (const semilla of [1, 2, 3, 4]) {
    const m = mundoMudo({ costeMovimiento: MOVIL }, semilla);
    activarSeguimiento(m);
    const i = colocar(m, 8, 12, movil(ERRANTE, 0.8, 0), 1e5);
    const x0 = m.x[i], y0 = m.y[i];
    let cambios = 0;
    let vueltas = 0;
    for (let q = 0; q < 300; q++) {
      const antes = m.celda[i];
      const xa = m.x[i];
      avanzar(m, 1);
      if (m.celda[i] !== antes) cambios++;
      if (Math.abs(m.x[i] - xa) > m.n / 2) vueltas++;
    }
    const [dx, dy, camino, cas] = datos(m, i);
    // Δx neto = posición final − inicial, salvo un número entero de vueltas al cilindro.
    const falta = (dx - (m.x[i] - x0)) / m.n;
    cerca(falta, Math.round(falta), 1e-9, `semilla ${semilla}: Δx − (xf − x0) debe ser múltiplo de n`);
    cerca(dy, m.y[i] - y0, 1e-9, `semilla ${semilla}: Δy`);
    assert.ok(camino >= Math.hypot(dx, dy) - 1e-9, `camino ${camino} ≥ desplazamiento ${Math.hypot(dx, dy)}`);
    assert.ok(camino > 0 && cas === cambios, `semilla ${semilla}: casillas ${cas} / ${cambios}`);
    assert.equal(m.cont.saltos, 300);
    assert.ok(vueltas >= 0);
  }
  // El camino es mucho mayor que el desplazamiento neto en un paseo al azar largo.
  const m = mundoMudo({ costeMovimiento: MOVIL }, 9);
  activarSeguimiento(m);
  const i = colocar(m, 8, 12, movil(ERRANTE, 0.8, 0), 1e5);
  avanzar(m, 400);
  const [dx, dy, camino] = datos(m, i);
  assert.ok(camino > 2 * Math.hypot(dx, dy), `${camino} frente a ${Math.hypot(dx, dy)}`);
});

test('seguimiento: un salto bloqueado o contra un polo no suma nada', () => {
  const m = mundoMudo({ costeMovimiento: MOVIL });
  activarSeguimiento(m);
  const i = colocar(m, 8, 5, movil(CON_RUMBO, 1, 0), 1e5);
  colocar(m, 8, 6, genes(), 500); // tapón inmóvil
  const j = colocar(m, 2, 15, movil(CON_RUMBO, 0.5, 1.5 * Math.PI), 1e5);
  avanzar(m, 40);
  assert.deepEqual(datos(m, i), [0, 0, 0, 0]);
  // Contra el polo: solo cuenta lo que llegó a avanzar (como mucho 2,5 casillas).
  const [dx, dy, camino] = datos(m, j);
  assert.ok(dy < 0 && dy > -3 && Math.abs(dx) < 1e-9, `dy = ${dy}`);
  cerca(camino, -dy, 1e-9);
  assert.equal(m.fila[j], 0);
});

test('seguimiento: alMorir se llama una vez por muerte, con su causa y los datos del muerto en su sitio', () => {
  const m = crearMundo({ ...MEZCLA, mantenimiento: 0.6 }, 14);
  sembrar(m);
  const muertes = [];
  let ciclo = null;
  let instante = null;
  activarSeguimiento(m, (i, t, porInanicion) => {
    // Los datos del muerto siguen en el índice i: la casilla aún es suya.
    assert.ok(i >= 0 && i < instante.N, `índice ${i}`);
    assert.equal(t, ciclo, 'el ciclo en que muere');
    assert.equal(m.rejilla[m.celda[i]], i);
    assert.equal(m.cap[i], instante.cap[i]);
    assert.equal(m.especie[i], instante.especie[i]);
    assert.equal(m.rumbo[i], instante.rumbo[i]);
    assert.deepEqual(datos(m, i), instante.vida[i]);
    muertes.push({ i, ciclo, porInanicion });
  });
  for (let k = 0; k < 1500; k++) {
    ciclo = m.t;
    instante = {
      N: m.N, cap: m.cap.slice(0, m.N), especie: m.especie.slice(0, m.N), rumbo: m.rumbo.slice(0, m.N),
      vida: Array.from({ length: m.N }, (_, i) => datos(m, i)),
    };
    const antes = m.cont.muertesInanicion + m.cont.muertesAzar;
    const hastaAhora = muertes.length;
    avanzar(m, 1);
    const hoy = m.cont.muertesInanicion + m.cont.muertesAzar - antes;
    assert.equal(muertes.length - hastaAhora, hoy, `ciclo ${ciclo}`);
    const indices = muertes.slice(hastaAhora).map((d) => d.i);
    assert.equal(new Set(indices).size, indices.length, 'ningún muerto avisado dos veces');
    if (m.N === 0) break;
  }
  const inanicion = muertes.filter((d) => d.porInanicion).length;
  assert.equal(inanicion, m.cont.muertesInanicion);
  assert.equal(muertes.length - inanicion, m.cont.muertesAzar);
  assert.ok(m.cont.muertesInanicion > 20 && m.cont.muertesAzar > 20, `${m.cont.muertesInanicion} / ${m.cont.muertesAzar}`);
  verificarEstado(m);
});

test('seguimiento: la causa de la muerte es la correcta en casos mínimos', () => {
  // Inanición: sin luz y con gasto fijo mayor que la reserva.
  const a = mundoMudo({ mantenimiento: 1 });
  const avisos = [];
  activarSeguimiento(a, (i, t, p) => avisos.push([i, t, p]));
  const i = colocar(a, 8, 8, genes(), 0.5);
  avanzar(a, 3);
  assert.deepEqual(avisos, [[i, 0, true]]);
  assert.equal(a.N, 0);
  // Azar: un organismo con las 8 vecinas ocupadas y mortalidad máxima termina por morir sin inanición.
  const b = mundoMudo({ mortalidad: 0.1 }, 2);
  const av2 = [];
  activarSeguimiento(b, (idx, t, p) => av2.push(p));
  for (let f = 7; f <= 9; f++) for (let c = 7; c <= 9; c++) colocar(b, f, c, genes(), 500);
  avanzar(b, 200);
  assert.ok(av2.length > 0 && av2.every((p) => p === false));
  assert.equal(av2.length, b.cont.muertesAzar);
  assert.equal(b.cont.muertesInanicion, 0);
});

test('seguimiento: una cría empieza con su vida a cero aunque su progenitor lleve mucho recorrido', () => {
  for (const especie of [ERRANTE, CON_RUMBO]) {
    const m = mundoMudo({ costeMovimiento: MOVIL, costeCriaFijo: 0, costeCriaProporcional: 0 }, 3);
    activarSeguimiento(m);
    const p = colocar(m, 8, 12, movil(especie, 0.3, 0, { umbral: 1e12, reserva: 20 }), 1e5);
    avanzar(m, 30);
    const delPadre = datos(m, p);
    assert.ok(delPadre[2] > 5, 'el progenitor lleva recorrido');
    m.umbral[p] = 10; // ahora se reproduce
    avanzar(m, 1);
    m.umbral[p] = 1e12; // y solo una vez
    assert.equal(m.N, 2);
    const h = 1 - p;
    assert.ok(m.nacimiento[h] === m.t - 1);
    assert.deepEqual(datos(m, h), [0, 0, 0, 0], `especie ${especie}`);
    assert.ok(datos(m, p)[2] > delPadre[2], 'el padre sigue acumulando lo suyo');
    // Y de ahí en adelante acumula solo lo suyo: 10 ciclos dan como mucho 10 saltos de camino
    // (con rumbo, de v cada uno; un errante, con la cola de la normal cortada en 4,3σ por eje).
    avanzar(m, 10);
    const camino = datos(m, h)[2];
    const tope = especie === ERRANTE ? 10 * 0.3 * 4.3 * Math.SQRT2 : 10 * 0.3;
    assert.ok(camino > 0 && camino <= tope + 1e-9, `camino de la cría: ${camino}`);
  }
});

test('seguimiento: tras la compactación cada vida sigue pegada a su organismo', () => {
  const m = mundoMudo({ costeMovimiento: MOVIL, mantenimiento: 0 }, 6);
  activarSeguimiento(m);
  const J = 12;
  const v = (j) => 0.1 + 0.03 * j;
  const mueren = new Set([0, 1, 4, 5]); // los primeros de la lista: los últimos rellenarán sus huecos
  const indiceInicial = [];
  for (let j = 0; j < J; j++) {
    // Cada uno en su fila, hacia el este, con una capacidad que lo identifica.
    const i = colocar(m, j, 0, movil(CON_RUMBO, v(j), 0, { cap: 1e6 + 10 * j }), 1e5);
    indiceInicial.push(i);
    if (mueren.has(j)) { m.energia[i] = 20.5; m.gastoFijo[i] = 1; } // muere en el ciclo 21
  }
  avanzar(m, 30);
  assert.equal(m.N, J - mueren.size);
  assert.equal(m.cont.muertesInanicion, mueren.size);
  let movidos = 0;
  const vivos = new Set();
  for (let i = 0; i < m.N; i++) {
    const j = Math.round((m.cap[i] - 1e6) / 10);
    assert.ok(!mueren.has(j), `el organismo ${j} debería haber muerto`);
    vivos.add(j);
    if (i !== indiceInicial[j]) movidos++;
    assert.equal(m.vel[i], v(j));
    const [dx, dy, camino, cas] = datos(m, i);
    cerca(dx, 30 * v(j), 1e-9, `organismo ${j}: Δx`);
    assert.equal(dy, 0);
    cerca(camino, 30 * v(j), 1e-9, `organismo ${j}: camino`);
    assert.ok(cas === Math.floor(30 * v(j)) || cas === Math.ceil(30 * v(j)), `organismo ${j}: ${cas} cambios de casilla`);
  }
  assert.equal(vivos.size, J - mueren.size);
  assert.ok(movidos >= 3, `la compactación debe haber movido organismos (${movidos})`);
  verificarEstado(m);
});
