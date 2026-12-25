// Utilidades compartidas por los tests del motor (no es un test: no termina en .test.js).
import assert from 'node:assert/strict';
import {
  crearMundo, colocar, comprobarInvariantes, energiaTotal, rejillaDe,
  CAMPOS_REALES, CAMPOS_ENTEROS,
} from '../js/motor/mundo.js';

/** Parámetros de un mundo «mudo»: sin ingresos, gastos, mortalidad ni movimiento. */
export const BASE_MUDA = {
  columnas: 24, filas: 16, ciclosPorDia: 100, diasPorAnio: 356, inclinacion: 23.44,
  modoLuz: 'binaria', ganancia: 0, mantenimiento: 0, costeCapacidad: 0,
  costeMovimiento: 0, pesoCapacidad: 0.1, pesoBase: 10,
  costeCriaFijo: 10, costeCriaProporcional: 0.1, radioCria: 1,
  sigmaVelocidad: 0, sigmaLog: 0, mortalidad: 0, densidadInicial: 0, diaInicial: 0,
};

export function mundoMudo(extra = {}, semilla = 1) {
  return crearMundo({ ...BASE_MUDA, ...extra }, semilla);
}

/** Genes de un organismo estéril e inmóvil, con los testigos a 0 (sin coste), salvo lo que se cambie. */
export function genes(extra = {}) {
  return {
    vel: 0, cap: 1000, umbral: 1e12, reserva: 50,
    testigoVel: 0, testigoCap: 0, testigoUmbral: 0, testigoReserva: 0, ...extra,
  };
}

/** Comprobaciones directas, además de comprobarInvariantes. */
export function verificarEstado(m, etiqueta = '') {
  assert.deepEqual(comprobarInvariantes(m), [], `invariantes ${etiqueta}`);
  assert.ok(m.N <= (m.p.cadenaTrofica === 'si' ? 2 : 1) * m.n * m.m, `N ≤ casillas de las capas ${etiqueta}`);
  for (let i = 0; i < m.N; i++) {
    assert.equal(rejillaDe(m, m.nivel[i])[m.celda[i]], i, `rejilla[celda[${i}]] ${etiqueta}`);
    assert.ok(m.celda[i] >= 0 && m.celda[i] < m.n * m.m, `celda en rango ${etiqueta}`);
    for (const c of CAMPOS_REALES) assert.ok(!Number.isNaN(m[c][i]), `${c} NaN ${etiqueta}`);
    assert.ok(m.energia[i] >= 0, `E ≥ 0 ${etiqueta}`);
    assert.ok(m.energia[i] <= m.cap[i] * (1 + 1e-12), `E ≤ C ${etiqueta}`);
  }
}

/** Copia de todo el estado relevante de un mundo (hasta N). */
export function instantanea(m) {
  // La contabilidad se suma por tandas, así que sus decimales dependen del troceo de avanzar():
  // aquí solo van los contadores enteros; comparar `m.cont` aparte con `contCercana`.
  const cont = {};
  for (const [k, v] of Object.entries(m.cont)) if (Number.isInteger(v)) cont[k] = v;
  const s = { N: m.N, t: m.t, rejilla: Array.from(m.rejilla), rejillaAnimal: Array.from(m.rejillaAnimal), cont, azar: Array.from(m.azar) };
  for (const c of [...CAMPOS_REALES, ...CAMPOS_ENTEROS]) s[c] = Array.from(m[c].subarray(0, m.N));
  return s;
}

export { energiaTotal, colocar };

/** Compara dos contabilidades con tolerancia relativa (solo cambia el redondeo por tandas). */
export function contCercana(a, b, tol = 1e-9) {
  for (const k of Object.keys(a)) {
    const e = Math.max(1, Math.abs(a[k]), Math.abs(b[k]));
    assert.ok(Math.abs(a[k] - b[k]) / e < tol, `cont.${k}: ${a[k]} ≠ ${b[k]}`);
  }
}
