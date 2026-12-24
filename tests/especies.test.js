// Las tres especies (errante, con rumbo, heredero del rumbo): movimiento, herencia, mutación de la
// fidelidad, siembra, estadísticas y guardado. Las expectativas salen de ESPECIFICACION.md.

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  crearMundo, sembrar, colocar, CAMPOS_REALES, CAMPOS_ENTEROS,
  ERRANTE, CON_RUMBO, HEREDERO,
} from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import { Registro, avanzarConRegistro, ESCALARES, indiceEscalar } from '../js/motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, instantanea } from './ayudas.js';

const DOS_PI = 2 * Math.PI;
const PEQUENO = { columnas: 32, filas: 16, diasPorAnio: 20, ciclosPorDia: 40 };
const MOVIL = 1e-12; // coste de movimiento ínfimo pero no nulo: sin coste no hay salto

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);
/** Lleva una columna fraccionaria al intervalo [-0,5, n-0,5): el cilindro da la vuelta. */
const envolver = (x, n) => ((((x + 0.5) % n) + n) % n) - 0.5;
const cuadrante = (r) => Math.floor(r / (Math.PI / 2));

/** Genes de un organismo móvil y rico, para que el coste del paso sea irrelevante. */
function movil(especie, vel, rumbo, extra = {}) {
  return genes({ vel, cap: 1e6, especie, rumbo, ...extra });
}

// ---------------------------------------------------------------------------------------------
// Movimiento con rumbo
// ---------------------------------------------------------------------------------------------

test('especies: con rumbo y solo en el tablero avanza exactamente k·v en su dirección (cilindro incluido)', () => {
  const casos = [
    { nombre: 'este (cruza el borde)', rumbo: 0, v: 0.4, k: 50, fila: 8, col: 3 },
    { nombre: 'oeste (cruza el borde)', rumbo: Math.PI, v: 0.4, k: 50, fila: 8, col: 3 },
    { nombre: 'sur', rumbo: Math.PI / 2, v: 0.25, k: 40, fila: 2, col: 10 },
    { nombre: 'norte', rumbo: 1.5 * Math.PI, v: 0.25, k: 40, fila: 13, col: 10 },
    { nombre: 'diagonal sureste', rumbo: Math.PI / 4, v: 0.3, k: 30, fila: 4, col: 20 },
    { nombre: 'diagonal noreste', rumbo: (5 * Math.PI) / 3, v: 0.3, k: 30, fila: 12, col: 2 },
    { nombre: 'diagonal suroeste (cruza el borde)', rumbo: (3 * Math.PI) / 4, v: 0.3, k: 30, fila: 4, col: 3 },
    { nombre: 'rumbo cualquiera', rumbo: 2.2, v: 0.9, k: 8, fila: 4, col: 12 },
  ];
  for (const especie of [CON_RUMBO, HEREDERO]) {
    for (const c of casos) {
      const m = mundoMudo({ costeMovimiento: MOVIL }, 3);
      const i = colocar(m, c.fila, c.col, movil(especie, c.v, c.rumbo, { fidelidad: 0.5 }), 1e5);
      const x0 = m.x[i], y0 = m.y[i];
      const xf = envolver(x0 + c.k * c.v * Math.cos(c.rumbo), m.n);
      const yf = y0 + c.k * c.v * Math.sin(c.rumbo);
      assert.ok(yf >= -0.5 && yf < m.m - 0.5, `${c.nombre}: el caso se sale del tablero`);
      avanzar(m, c.k);
      const etiqueta = `especie ${especie}, ${c.nombre}`;
      cerca(m.x[i], xf, 1e-9, `${etiqueta}: x`);
      cerca(m.y[i], yf, 1e-9, `${etiqueta}: y`);
      assert.equal(m.col[i], Math.floor(xf + 0.5), `${etiqueta}: columna`);
      assert.equal(m.fila[i], Math.floor(yf + 0.5), `${etiqueta}: fila`);
      assert.equal(m.cont.saltos, c.k);
      verificarEstado(m, etiqueta);
    }
  }
});

test('especies: con rumbo y v = 0 ni se mueve ni paga', () => {
  for (const especie of [CON_RUMBO, HEREDERO]) {
    const m = mundoMudo({ costeMovimiento: 5e-4 });
    const i = colocar(m, 8, 5, genes({ vel: 0, cap: 1000, especie, rumbo: 1, fidelidad: 0.5 }), 500);
    const antes = [m.x[i], m.y[i], m.celda[i]];
    avanzar(m, 200);
    assert.deepEqual([m.x[i], m.y[i], m.celda[i]], antes);
    assert.equal(m.energia[i], 500);
    assert.equal(m.cont.movimiento, 0);
    assert.equal(m.cont.saltos, 0);
  }
});

test('especies: el paso con rumbo cuesta k·v³·peso², igual que el salto del errante', () => {
  const k = 1e-5, v = 2, a = 0.1, c = 10, C = 1000, E0 = 100;
  const coste = k * v ** 3 * (E0 + a * C + c) ** 2;
  for (const especie of [ERRANTE, CON_RUMBO, HEREDERO]) {
    const m = mundoMudo({ costeMovimiento: k, pesoCapacidad: a, pesoBase: c });
    const i = colocar(m, 8, 12, genes({ vel: v, cap: C, especie, rumbo: Math.PI / 4, fidelidad: 0.5 }), E0);
    avanzar(m, 1);
    cerca(m.cont.movimiento, coste, 1e-9, `especie ${especie}`);
    cerca(m.energia[i], E0 - coste, 1e-9, `especie ${especie}`);
    assert.equal(m.cont.saltos, 1);
  }
});

test('especies: bloqueado por una casilla ocupada se queda, paga igual y avanza cuando se libera', () => {
  const k = 1e-4, v = 1, a = 0.1, c = 10, C = 1000;
  const m = mundoMudo({ costeMovimiento: k, pesoCapacidad: a, pesoBase: c });
  const i = colocar(m, 8, 5, genes({ vel: v, cap: C, especie: CON_RUMBO, rumbo: 0 }), 500);
  // Un tapón inmóvil justo al este. Con 2,5 de energía y 1 de gasto fijo muere en el ciclo 3.
  const tapon = colocar(m, 8, 6, genes(), 2.5);
  m.gastoFijo[tapon] = 1;
  const x0 = m.x[i], y0 = m.y[i];
  let E = 500;
  const paga = () => { E -= k * v ** 3 * (E + a * C + c) ** 2; };

  avanzar(m, 2);
  paga(); paga();
  assert.equal(m.x[i], x0);
  assert.equal(m.y[i], y0);
  assert.equal(m.col[i], 5);
  assert.equal(m.N, 2, 'el tapón sigue vivo');
  cerca(m.energia[i], E, 1e-9, 'paga aunque no avance');
  assert.equal(m.cont.saltos, 2);

  avanzar(m, 2); // el tapón muere en el ciclo 3; en el 4 ya no estorba seguro
  paga(); paga();
  assert.equal(m.N, 1);
  assert.equal(m.cont.muertesInanicion, 1);
  assert.ok(m.col[i] > 5, `ha avanzado: columna ${m.col[i]}`);
  const dx = m.x[i] - x0;
  assert.ok(Math.abs(dx - 1) < 1e-9 || Math.abs(dx - 2) < 1e-9, `avanza 1 o 2 pasos enteros: ${dx}`);
  assert.equal(m.y[i], y0, 'rumbo este: y no cambia');
  cerca(m.energia[i], E, 1e-9, 'sigue pagando lo mismo');
  verificarEstado(m);
});

test('especies: contra un polo se queda pegado y sigue pagando', () => {
  const k = 1e-4, v = 0.5, a = 0.1, c = 10, C = 1000;
  const casos = [
    { nombre: 'norte', rumbo: 1.5 * Math.PI, fila: 3, filaFinal: 0, yMin: -0.5, yMax: 0 },
    { nombre: 'sur', rumbo: Math.PI / 2, fila: 12, filaFinal: 15, yMin: 15, yMax: 15.5 },
    { nombre: 'diagonal hacia el norte', rumbo: (7 * Math.PI) / 4, fila: 3, filaFinal: 0, yMin: -0.5, yMax: 0 },
  ];
  for (const especie of [CON_RUMBO, HEREDERO]) {
    for (const caso of casos) {
      const m = mundoMudo({ costeMovimiento: k, pesoCapacidad: a, pesoBase: c });
      const i = colocar(m, caso.fila, 10, genes({ vel: v, cap: C, especie, rumbo: caso.rumbo, fidelidad: 1 }), 900);
      avanzar(m, 40); // de sobra para llegar (≤ 12 casillas / 0,35 por ciclo)
      assert.equal(m.fila[i], caso.filaFinal, caso.nombre);
      assert.ok(m.y[i] >= caso.yMin && m.y[i] < caso.yMax, `${caso.nombre}: y = ${m.y[i]}`);
      const pos = [m.x[i], m.y[i], m.celda[i]];
      const E = m.energia[i], mov = m.cont.movimiento, saltos = m.cont.saltos;
      avanzar(m, 15);
      assert.deepEqual([m.x[i], m.y[i], m.celda[i]], pos, `${caso.nombre}: sigue pegado, sin deslizarse`);
      assert.ok(m.energia[i] < E, `${caso.nombre}: sigue pagando`);
      assert.ok(m.cont.movimiento > mov);
      assert.equal(m.cont.saltos, saltos + 15);
      verificarEstado(m, caso.nombre);
    }
  }
});

test('especies: moverse con rumbo no gasta números aleatorios', () => {
  const estadoFinal = (especie, vel) => {
    const m = mundoMudo({ costeMovimiento: MOVIL }, 11);
    const i = colocar(m, 8, 5, genes({ vel, cap: 1e6, especie, rumbo: 0.7, fidelidad: 0.5 }), 1e5);
    const x0 = m.x[i];
    avanzar(m, 300);
    return { azar: Array.from(m.azar), movido: m.x[i] !== x0 };
  };
  for (const especie of [CON_RUMBO, HEREDERO]) {
    const movil_ = estadoFinal(especie, 0.2);
    const quieto = estadoFinal(especie, 0);
    assert.ok(movil_.movido && !quieto.movido);
    assert.deepEqual(movil_.azar, quieto.azar, `especie ${especie}`);
  }
  // Control: el errante sí gasta dos normales por salto.
  assert.notDeepEqual(estadoFinal(ERRANTE, 0.2).azar, estadoFinal(ERRANTE, 0).azar);
});

// ---------------------------------------------------------------------------------------------
// Herencia
// ---------------------------------------------------------------------------------------------

/**
 * Rejilla de 40 progenitores separados 3 casillas (ninguno estorba a las crías de otro).
 * Tras un ciclo cada uno ha tenido una cría. Devuelve las crías de `semillas` mundos.
 */
function crias({ especie, rumbo = 1, fidelidad = 0, semillas = 25, params = {} }) {
  const salida = [];
  for (let semilla = 1; semilla <= semillas; semilla++) {
    const m = mundoMudo({ costeCriaFijo: 0, costeCriaProporcional: 0, radioCria: 1, ...params }, semilla);
    const especies = Array.isArray(especie) ? especie : null;
    let q = 0;
    for (const f of [1, 4, 7, 10, 13]) for (let c = 0; c < 24; c += 3) {
      const e = especies ? especies[q++ % especies.length] : especie;
      colocar(m, f, c, genes({ vel: 0.3, cap: 1000, umbral: 10, reserva: 20, especie: e, rumbo, fidelidad }), 500);
    }
    const P = m.N;
    avanzar(m, 1);
    assert.equal(m.N, 2 * P, `semilla ${semilla}: una cría por progenitor`);
    for (let j = P; j < m.N; j++) {
      // Su progenitor: el de la rejilla que tiene a menos de 2 casillas (están a 3).
      let padre = -1;
      for (let i = 0; i < P; i++) {
        const dc = Math.min(Math.abs(m.col[i] - m.col[j]), 24 - Math.abs(m.col[i] - m.col[j]));
        if (Math.abs(m.fila[i] - m.fila[j]) <= 1 && dc <= 1) padre = i;
      }
      assert.ok(padre >= 0);
      salida.push({
        padre, especie: m.especie[j], especiePadre: m.especie[padre], rumbo: m.rumbo[j], fidelidad: m.fidelidad[j],
        vel: m.vel[j], pasoX: m.pasoX[j], pasoY: m.pasoY[j],
      });
    }
    verificarEstado(m, `semilla ${semilla}`);
  }
  return salida;
}

test('especies: una cría es siempre de la especie de su progenitor', () => {
  for (const e of [ERRANTE, CON_RUMBO, HEREDERO]) {
    const hijos = crias({ especie: e, fidelidad: 0.5, semillas: 5 });
    assert.equal(hijos.length, 200);
    for (const h of hijos) assert.equal(h.especie, e);
  }
  // Mezcladas: cada cría con la especie de su propio progenitor.
  const mezcla = crias({ especie: [ERRANTE, CON_RUMBO, HEREDERO], fidelidad: 0.5, semillas: 5 });
  const vistas = new Set();
  for (const h of mezcla) { assert.equal(h.especie, h.especiePadre); vistas.add(h.especie); }
  assert.equal(vistas.size, 3);
});

test('especies: las crías de un errante tienen rumbo 0 y fidelidad 0', () => {
  for (const h of crias({ especie: ERRANTE, rumbo: 0, semillas: 5 })) {
    assert.equal(h.rumbo, 0);
    assert.equal(h.fidelidad, 0);
    assert.equal(h.pasoX, 0);
    assert.equal(h.pasoY, 0);
  }
});

test('especies: las crías de uno con rumbo sortean el suyo, repartido por todo el círculo', () => {
  const rumboPadre = 1; // primer cuadrante
  const hijos = crias({ especie: CON_RUMBO, rumbo: rumboPadre });
  assert.equal(hijos.length, 1000);
  const cuenta = [0, 0, 0, 0];
  for (const h of hijos) {
    assert.ok(h.rumbo >= 0 && h.rumbo < DOS_PI, `rumbo ${h.rumbo}`);
    assert.notEqual(h.rumbo, rumboPadre);
    assert.equal(h.fidelidad, 0);
    cerca(h.pasoX, h.vel * Math.cos(h.rumbo), 1e-12);
    cerca(h.pasoY, h.vel * Math.sin(h.rumbo), 1e-12);
    cuenta[cuadrante(h.rumbo)]++;
  }
  for (const c of cuenta) assert.ok(c > 180 && c < 320, `cuadrantes: ${cuenta}`);
});

test('especies: herederos con fidelidad 1 y sigma 0 heredan exactamente el rumbo', () => {
  const hijos = crias({ especie: HEREDERO, rumbo: 4.321, fidelidad: 1, semillas: 10, params: { sigmaFidelidad: 0 } });
  for (const h of hijos) {
    assert.equal(h.rumbo, 4.321);
    assert.equal(h.fidelidad, 1);
    cerca(h.pasoX, h.vel * Math.cos(4.321), 1e-12);
  }
});

test('especies: herederos con fidelidad 0 no heredan el rumbo y se reparten por el círculo', () => {
  const hijos = crias({ especie: HEREDERO, rumbo: 1, fidelidad: 0, params: { sigmaFidelidad: 0 } });
  const cuenta = [0, 0, 0, 0];
  for (const h of hijos) {
    assert.notEqual(h.rumbo, 1);
    assert.equal(h.fidelidad, 0);
    cuenta[cuadrante(h.rumbo)]++;
  }
  for (const c of cuenta) assert.ok(c > 180 && c < 320, `cuadrantes: ${cuenta}`);
});

test('especies: herederos con fidelidad 0,5 heredan el rumbo más o menos la mitad de las veces', () => {
  const hijos = crias({ especie: HEREDERO, rumbo: 1, fidelidad: 0.5, params: { sigmaFidelidad: 0 } });
  const heredan = hijos.filter((h) => h.rumbo === 1).length;
  assert.ok(heredan > 420 && heredan < 580, `${heredan} de ${hijos.length}`);
  for (const h of hijos) assert.equal(h.fidelidad, 0.5);
  // Los que no lo heredan se reparten por todos los cuadrantes.
  const cuenta = [0, 0, 0, 0];
  for (const h of hijos) if (h.rumbo !== 1) cuenta[cuadrante(h.rumbo)]++;
  for (const c of cuenta) assert.ok(c > 90 && c < 160, `cuadrantes: ${cuenta}`);
});

// ---------------------------------------------------------------------------------------------
// Mutación de la fidelidad
// ---------------------------------------------------------------------------------------------

test('especies: con sigma 0 la fidelidad se hereda exacta', () => {
  for (const f of [0, 0.123456789, 0.5, 1]) {
    const hijos = crias({ especie: HEREDERO, fidelidad: f, semillas: 3, params: { sigmaFidelidad: 0 } });
    for (const h of hijos) assert.equal(h.fidelidad, f);
  }
});

test('especies: con sigma grande la fidelidad rebota: siempre entre 0 y 1, sin acumularse en los extremos', () => {
  for (const f of [0.02, 0.5, 0.97]) {
    const hijos = crias({ especie: HEREDERO, fidelidad: f, params: { sigmaFidelidad: 0.5 } });
    let suma = 0, distintas = new Set();
    for (const h of hijos) {
      assert.ok(h.fidelidad > 0 && h.fidelidad < 1, `fidelidad ${h.fidelidad} (padre ${f})`);
      suma += h.fidelidad;
      distintas.add(h.fidelidad);
    }
    assert.ok(distintas.size > 900, 'cada cría muta por separado');
    if (f === 0.5) cerca(suma / hijos.length, 0.5, 0.06, 'el rebote es simétrico: media 0,5');
    // Cerca del borde, el rebote deja gente a ambos lados del valor del padre.
    if (f < 0.1) assert.ok(hijos.filter((h) => h.fidelidad > f).length > 700);
    if (f > 0.9) assert.ok(hijos.filter((h) => h.fidelidad < f).length > 700);
  }
});

test('especies: el rumbo de la cría se decide con su propia fidelidad, ya mutada', () => {
  // El padre tiene fidelidad 1: si contara la suya, todas las crías heredarían.
  const hijos = crias({ especie: HEREDERO, rumbo: 1, fidelidad: 1, params: { sigmaFidelidad: 0.5 } });
  const altas = hijos.filter((h) => h.fidelidad > 0.95);
  const bajas = hijos.filter((h) => h.fidelidad < 0.25);
  assert.ok(altas.length > 40 && bajas.length > 100, `${altas.length} altas, ${bajas.length} bajas`);
  const frac = (g) => g.filter((h) => h.rumbo === 1).length / g.length;
  assert.ok(frac(altas) > 0.85, `altas: ${frac(altas)}`);
  assert.ok(frac(bajas) < 0.4, `bajas: ${frac(bajas)}`);
});

// ---------------------------------------------------------------------------------------------
// Siembra y parámetros
// ---------------------------------------------------------------------------------------------

const GRANDE = { columnas: 200, filas: 100, densidadInicial: 1 };
const cuentas = (m) => {
  const c = [0, 0, 0];
  for (let i = 0; i < m.N; i++) c[m.especie[i]]++;
  return c;
};

test('especies: la siembra respeta las fracciones', () => {
  const m = crearMundo({ ...GRANDE, fraccionConRumbo: 0.3, fraccionHerederos: 0.2 }, 5);
  assert.equal(sembrar(m), 20000);
  const [er, ru, he] = cuentas(m);
  assert.ok(Math.abs(ru - 6000) < 400, `con rumbo: ${ru}`);
  assert.ok(Math.abs(he - 4000) < 400, `herederos: ${he}`);
  assert.equal(er + ru + he, 20000);
  assert.ok(Math.abs(er - 10000) < 400, `errantes: ${er}`);
  const cuadr = [0, 0, 0, 0];
  for (let i = 0; i < m.N; i++) {
    if (m.especie[i] === ERRANTE) {
      assert.equal(m.rumbo[i], 0);
      assert.equal(m.fidelidad[i], 0);
    } else {
      assert.ok(m.rumbo[i] >= 0 && m.rumbo[i] < DOS_PI);
      cuadr[cuadrante(m.rumbo[i])]++;
    }
    if (m.especie[i] !== HEREDERO) assert.equal(m.fidelidad[i], 0);
  }
  for (const c of cuadr) assert.ok(Math.abs(c - 2500) < 250, `cuadrantes: ${cuadr}`);
});

test('especies: fracciones 0 dan todo errantes; fracciones extremas, toda una especie', () => {
  let m = crearMundo({ ...GRANDE, columnas: 60, filas: 30, fraccionConRumbo: 0, fraccionHerederos: 0 }, 6);
  sembrar(m);
  assert.deepEqual(cuentas(m), [1800, 0, 0]);
  m = crearMundo({ ...GRANDE, columnas: 60, filas: 30, fraccionConRumbo: 1, fraccionHerederos: 0 }, 6);
  sembrar(m);
  assert.deepEqual(cuentas(m), [0, 1800, 0]);
  m = crearMundo({ ...GRANDE, columnas: 60, filas: 30, fraccionConRumbo: 0, fraccionHerederos: 1 }, 6);
  sembrar(m);
  assert.deepEqual(cuentas(m), [0, 0, 1800]);
  // Dos fracciones que suman más de 1: se recorta la de herederos, y no queda ningún errante.
  m = crearMundo({ ...GRANDE, columnas: 60, filas: 30, fraccionConRumbo: 0.7, fraccionHerederos: 0.6 }, 6);
  sembrar(m);
  const [er, ru, he] = cuentas(m);
  assert.equal(er, 0);
  assert.ok(Math.abs(ru - 0.7 * 1800) < 100 && Math.abs(he - 0.3 * 1800) < 100, `${ru} / ${he}`);
});

test('especies: los herederos sembrados tienen la fidelidad dentro del rango pedido', () => {
  const m = crearMundo({
    ...GRANDE, columnas: 100, filas: 50, fraccionConRumbo: 0, fraccionHerederos: 1,
    fidelidadInicialMin: 0.3, fidelidadInicialMax: 0.6,
  }, 7);
  sembrar(m);
  let suma = 0;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.fidelidad[i] >= 0.3 && m.fidelidad[i] <= 0.6, `fidelidad ${m.fidelidad[i]}`);
    suma += m.fidelidad[i];
  }
  cerca(suma / m.N, 0.45, 0.01, 'uniforme: media a mitad del rango');
  // Rango degenerado.
  const q = crearMundo({ ...GRANDE, columnas: 20, filas: 10, fraccionConRumbo: 0, fraccionHerederos: 1, fidelidadInicialMin: 0.8, fidelidadInicialMax: 0.8 }, 7);
  sembrar(q);
  for (let i = 0; i < q.N; i++) assert.equal(q.fidelidad[i], 0.8);
});

test('especies: validar recorta fraccionHerederos si las dos fracciones suman más de 1', () => {
  const p = validar({ fraccionConRumbo: 0.7, fraccionHerederos: 0.6 });
  assert.equal(p.fraccionConRumbo, 0.7);
  cerca(p.fraccionHerederos, 0.3, 1e-12);
  const q = validar({ fraccionConRumbo: 0.4, fraccionHerederos: 0.5 });
  assert.equal(q.fraccionHerederos, 0.5);
  const r = validar({ fraccionConRumbo: 1, fraccionHerederos: 1 });
  assert.equal(r.fraccionHerederos, 0);
  // También en el mundo que se crea.
  assert.ok(crearMundo({ fraccionConRumbo: 0.9, fraccionHerederos: 0.9 }, 1).p.fraccionHerederos <= 0.1 + 1e-12);
});

test('especies: con las dos fracciones a 0 la simulación no depende de sigmaFidelidad ni de la fidelidad inicial', () => {
  const correr = (extra) => {
    const m = crearMundo({ ...PEQUENO, fraccionConRumbo: 0, fraccionHerederos: 0, ...extra }, 21);
    sembrar(m);
    avanzar(m, 4000);
    return m;
  };
  const a = correr({});
  const b = correr({ sigmaFidelidad: 0.9, fidelidadInicialMin: 0.4, fidelidadInicialMax: 0.5 });
  const c = correr({ sigmaFidelidad: 0, fidelidadInicialMin: 1, fidelidadInicialMax: 1 });
  assert.ok(a.N > 0 && a.cont.nacimientos > 50, 'la prueba debe tener actividad');
  assert.deepEqual(instantanea(b), instantanea(a));
  assert.deepEqual(instantanea(c), instantanea(a));
  for (let i = 0; i < a.N; i++) assert.equal(a.especie[i], ERRANTE);
});

// ---------------------------------------------------------------------------------------------
// Estadísticas, guardado e invariantes
// ---------------------------------------------------------------------------------------------

const MEZCLA = { ...PEQUENO, fraccionConRumbo: 0.3, fraccionHerederos: 0.3 };

function ultimaFila(registro) {
  const e = registro.exportar(['escalares']);
  const k = ESCALARES.length;
  return (nombre) => e.escalares.datos[(e.escalares.longitud - 1) * k + indiceEscalar(nombre)];
}

test('especies: las estadísticas reparten la población y la fidelidad media sale como a mano', () => {
  const m = crearMundo(MEZCLA, 9);
  sembrar(m);
  const r = new Registro(m);
  avanzarConRegistro(m, r, 40 * 25);
  r.muestrear(m);
  const dato = ultimaFila(r);
  const cuenta = cuentas(m);
  const vel = [0, 0, 0];
  let fid = 0;
  for (let i = 0; i < m.N; i++) {
    vel[m.especie[i]] += m.vel[i];
    if (m.especie[i] === HEREDERO) fid += m.fidelidad[i];
  }
  assert.ok(cuenta.every((c) => c > 0), `hacen falta las tres: ${cuenta}`);
  assert.equal(dato('poblacionErrantes'), cuenta[0]);
  assert.equal(dato('poblacionRumbo'), cuenta[1]);
  assert.equal(dato('poblacionHerederos'), cuenta[2]);
  assert.equal(dato('poblacionErrantes') + dato('poblacionRumbo') + dato('poblacionHerederos'), dato('poblacion'));
  assert.equal(dato('poblacion'), m.N);
  cerca(dato('velMediaErrantes'), vel[0] / cuenta[0], 1e-5);
  cerca(dato('velMediaRumbo'), vel[1] / cuenta[1], 1e-5);
  cerca(dato('velMediaHerederos'), vel[2] / cuenta[2], 1e-5);
  cerca(dato('fidelidadMedia'), fid / cuenta[2], 1e-5);
  assert.ok(dato('fidelidadMedia') >= 0 && dato('fidelidadMedia') <= 1);
});

test('especies: sin herederos la fidelidad media (y su velocidad) es NaN; sin otras especies, también', () => {
  const m = crearMundo({ ...PEQUENO, fraccionConRumbo: 0.5, fraccionHerederos: 0 }, 9);
  sembrar(m);
  const r = new Registro(m);
  avanzarConRegistro(m, r, 40 * 10);
  r.muestrear(m);
  const dato = ultimaFila(r);
  assert.equal(dato('poblacionHerederos'), 0);
  assert.ok(Number.isNaN(dato('fidelidadMedia')));
  assert.ok(Number.isNaN(dato('velMediaHerederos')));
  assert.equal(dato('poblacionErrantes') + dato('poblacionRumbo'), dato('poblacion'));

  const q = crearMundo({ ...PEQUENO, fraccionConRumbo: 0, fraccionHerederos: 0 }, 9);
  sembrar(q);
  const r2 = new Registro(q);
  r2.muestrear(q);
  const dato2 = ultimaFila(r2);
  assert.equal(dato2('poblacionErrantes'), q.N);
  assert.ok(Number.isNaN(dato2('velMediaRumbo')) && Number.isNaN(dato2('fidelidadMedia')));
});

test('especies: guardar y cargar con las tres especies continúa idéntico', () => {
  const a = crearMundo(MEZCLA, 12);
  sembrar(a);
  const ra = new Registro(a);
  avanzarConRegistro(a, ra, 40 * 20);
  assert.ok(cuentas(a).every((c) => c > 0));
  const { mundo: b, registro: rb } = cargarSimulacion(guardarSimulacion(a, ra));
  for (const c of ['especie', 'rumbo', 'fidelidad', 'pasoX', 'pasoY']) {
    assert.deepEqual(Array.from(b[c].subarray(0, b.N)), Array.from(a[c].subarray(0, a.N)), `${c} sobrevive`);
  }
  assert.ok(Array.from(b.fidelidad.subarray(0, b.N)).some((f) => f > 0), 'hay fidelidades no nulas');
  avanzarConRegistro(a, ra, 1500);
  avanzarConRegistro(b, rb, 1500);
  assert.equal(b.N, a.N);
  assert.equal(b.t, a.t);
  assert.deepEqual(Array.from(b.azar), Array.from(a.azar));
  for (const c of [...CAMPOS_REALES, ...CAMPOS_ENTEROS]) {
    assert.deepEqual(Array.from(b[c].subarray(0, b.N)), Array.from(a[c].subarray(0, a.N)), c);
  }
  assert.deepEqual(Array.from(b.rejilla), Array.from(a.rejilla));
  assert.deepEqual(Array.from(rb.exportar().escalares.datos), Array.from(ra.exportar().escalares.datos));
  verificarEstado(b, 'cargado');
});

test('especies: invariantes tras una simulación larga con las tres especies y mucho nacer y morir', () => {
  const m = crearMundo({
    ...MEZCLA, mortalidad: 3e-3, mantenimiento: 0.5, sigmaFidelidad: 0.2, sigmaVelocidad: 0.1,
    costeMovimiento: 1e-5,
  }, 33);
  sembrar(m);
  assert.ok(cuentas(m).every((c) => c > 0));
  for (let k = 0; k < 25; k++) {
    avanzar(m, 200);
    verificarEstado(m, `tras ${(k + 1) * 200} ciclos`);
    for (let i = 0; i < m.N; i++) {
      const e = m.especie[i];
      assert.ok(e === ERRANTE || e === CON_RUMBO || e === HEREDERO);
      assert.ok(m.fidelidad[i] >= 0 && m.fidelidad[i] <= 1);
      if (e === ERRANTE) assert.ok(m.rumbo[i] === 0 && m.pasoX[i] === 0 && m.pasoY[i] === 0);
      else {
        assert.ok(m.rumbo[i] >= 0 && m.rumbo[i] < DOS_PI);
        cerca(m.pasoX[i], m.vel[i] * Math.cos(m.rumbo[i]), 1e-12);
        cerca(m.pasoY[i], m.vel[i] * Math.sin(m.rumbo[i]), 1e-12);
      }
      if (e !== HEREDERO) assert.equal(m.fidelidad[i], 0);
    }
    if (m.N === 0) break;
  }
  assert.ok(m.cont.nacimientos > 500, `nacimientos: ${m.cont.nacimientos}`);
  assert.ok(m.cont.muertesAzar > 100 && m.cont.muertesInanicion > 0,
    `muertes: ${m.cont.muertesAzar} al azar, ${m.cont.muertesInanicion} por inanición`);
  assert.ok(m.N > 0);
});
