// Tests de las cinco ampliaciones del experimento 6 (combate al azar, luz que cambia, dos tipos de
// ataque, gen de preferencia y característica sin efecto). Se han escrito a partir del apartado
// «Ampliaciones: cinco opciones más» de experimentos/06-ataque-fotosintesis-defensa/EXPERIMENTO.md,
// sin leer la implementación: son una comprobación independiente de que el motor cumple lo prometido.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMundo, sembrar, colocar, gananciaEnDia, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { Registro, avanzarConRegistro } from '../js/motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana } from './ayudas.js';

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);
const DIA_POLAR_NORTE = 89;
const ATAQUE = { capacidades: 'absolutas', frecuenciaAtaque: 1, aprovechamientoPresa: 0.5 };

/** Comprueba que una frecuencia observada k/n está a menos de 4 desviaciones típicas de p. */
function frecuenciaCerca(k, n, p, etiqueta = '') {
  const sd = Math.sqrt((p * (1 - p)) / n);
  assert.ok(Math.abs(k / n - p) <= 4 * sd + 1e-9, `${etiqueta}: ${k}/${n} = ${(k / n).toFixed(4)} lejos de ${p.toFixed(4)} (±${(4 * sd).toFixed(4)})`);
}

/**
 * Muchas parejas atacante/presa aisladas en un tablero grande; se avanza un ciclo en cada mundo
 * (cada atacante tiene a lo sumo un intento) y se suman los contadores de todas las semillas.
 * Los dos genes `ga`, `gp` son los de todos los atacantes y todas las presas.
 */
function ensayos(extra, ga, gp, { Ea = 50, Ep = 50, semillas = 40, ciclos = 1 } = {}) {
  const tot = { encuentros: 0, muertesDepredacion: 0, perdonados: 0, peleasTipo2: 0, muertesTipo2: 0, parejas: 0 };
  for (let semilla = 1; semilla <= semillas; semilla++) {
    const m = mundoMudo({ ...ATAQUE, columnas: 60, filas: 40, ...extra }, semilla);
    for (let f = 0; f < 40; f += 2) for (let c = 0; c < 60; c += 3) {
      colocar(m, f, c, genes({ ...ga }), Ea);
      colocar(m, f, c + 1, genes({ ataque: 0, ...gp }), Ep);
      tot.parejas++;
    }
    avanzar(m, ciclos);
    for (const k of ['encuentros', 'muertesDepredacion', 'perdonados', 'peleasTipo2', 'muertesTipo2']) tot[k] += m.cont[k] ?? 0;
  }
  return tot;
}

/** Dos vecinos aislados en un mundo pequeño; devuelve el mundo y los índices (atacante 0, presa 1). */
function duo(extra, ga, gp, Ea = 50, Ep = 50, semilla = 5) {
  const m = mundoMudo({ ...ATAQUE, ...extra }, semilla);
  const a = colocar(m, 8, 5, genes({ ...ga }), Ea);
  const p = colocar(m, 8, 6, genes({ ataque: 0, ...gp }), Ep);
  assert.ok(a >= 0 && p >= 0);
  return m;
}

const TODAS = {
  combate: 'azar', aniosCambioLuz: 5, inicioCambioLuz: 2, gananciaFinal: 4,
  tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', caracteristicaNeutra: 'si',
};

const MIXTA = {
  columnas: 16, filas: 16, ciclosPorDia: 10, diasPorAnio: 20, ganancia: 3, mantenimiento: 0.3,
  costeCapacidad: 0.0005, costeMovimiento: 0.002, mortalidad: 2e-4, densidadInicial: 0.3,
  frecuenciaAtaque: 0.3, sigmaCapacidades: 5, sigmaUmbralParentesco: 1, sigmaVelocidad: 0.05,
  velocidadInicialMax: 1, fraccionConRumbo: 0.3, fraccionHerederos: 0.3,
  poblacionArranque: 50, diasEstablesArranque: 1e9,
};

function simula(extra, trozos, semilla = 7) {
  const m = mundoMudo({ ...MIXTA, ...extra }, semilla);
  sembrar(m);
  for (const t of trozos) avanzar(m, t);
  return m;
}

// ---------------------------------------------------------------------------------------------
// 1. Apagado
// ---------------------------------------------------------------------------------------------

test('apagado: poner explícitamente el valor por defecto de las cinco opciones no cambia nada (ni el azar)', () => {
  const base = { ...MIXTA, capacidades: 'absolutas', parentesco: 'si' };
  const a = mundoMudo(base, 3);
  const b = mundoMudo({
    ...base, combate: 'determinista', aniosCambioLuz: 0, inicioCambioLuz: 7, gananciaFinal: 99,
    tiposAtaque: 'uno', eleccionAtaque: 'fija', sigmaProbAtaque1: 0.4, caracteristicaNeutra: 'no',
  }, 3);
  sembrar(a); sembrar(b);
  avanzar(a, 1500); avanzar(b, 1500);
  assert.ok(a.cont.encuentros > 0 && a.cont.nacimientos > 20, 'la prueba tiene actividad');
  assert.deepEqual(instantanea(b), instantanea(a));
  contCercana(b.cont, a.cont);
});

test('apagado: ataque2, defensa2 y neutra valen 0 en todos los organismos tras simular', () => {
  for (const cap of ['absolutas', 'proporcionales']) {
    const m = simula({ capacidades: cap }, [2000]);
    assert.ok(m.N > 10);
    for (let i = 0; i < m.N; i++) {
      assert.equal(m.ataque2[i], 0); assert.equal(m.defensa2[i], 0); assert.equal(m.neutra[i], 0);
    }
    assert.equal(m.cont.peleasTipo2 ?? 0, 0);
    assert.equal(m.cont.muertesTipo2 ?? 0, 0);
    verificarEstado(m, cap);
  }
});

// ---------------------------------------------------------------------------------------------
// 2. Combate al azar
// ---------------------------------------------------------------------------------------------

test('combate al azar: ataque 5 contra defensa 30 gana 1 de cada 12; iguales, la mitad; 30 contra 5, 11/12', () => {
  const casos = [[5, 30, 1 / 12], [30, 30, 0.5], [30, 5, 11 / 12], [10, 40, 10 / 80], [60, 20, 1 - 20 / 120]];
  for (const [A, D, p] of casos) {
    const r = ensayos({ combate: 'azar' }, { ataque: A }, { defensa: D });
    assert.ok(r.encuentros > 1000, `suficientes intentos (${r.encuentros})`);
    assert.equal(r.perdonados, 0);
    frecuenciaCerca(r.muertesDepredacion, r.encuentros, p, `A=${A} D=${D}`);
  }
});

test('combate al azar: contra defensa 0 se gana casi siempre', () => {
  const r = ensayos({ combate: 'azar' }, { ataque: 5 }, { defensa: 0 }, { semillas: 20 });
  assert.ok(r.encuentros > 300);
  assert.ok(r.muertesDepredacion / r.encuentros >= 0.99, `${r.muertesDepredacion}/${r.encuentros}`);
});

test('combate determinista: un ataque menor que la defensa no gana nunca (y el igual tampoco); el mayor, siempre', () => {
  for (const [A, D, gana] of [[5, 30, false], [29.9, 30, false], [30, 30, false], [30.1, 30, true], [30, 5, true]]) {
    const r = ensayos({ combate: 'determinista' }, { ataque: A }, { defensa: D }, { semillas: 10 });
    assert.ok(r.encuentros > 100, `hay intentos (A=${A})`);
    assert.equal(r.muertesDepredacion, gana ? r.encuentros : 0, `A=${A} D=${D}`);
  }
});

test('combate al azar con proporcionales: cada número se multiplica por la reserva de su dueño', () => {
  // Atacante: A=30, E=100 → U(0, 3000). Presa: D=30, E=50 → U(0, 1500). P = 1 − 1500/(2·3000) = 0,75.
  const r = ensayos({ combate: 'azar', capacidades: 'proporcionales', reservaReferencia: 100 }, { ataque: 30 }, { defensa: 30 }, { Ea: 100, Ep: 50 });
  assert.ok(r.encuentros > 1000);
  frecuenciaCerca(r.muertesDepredacion, r.encuentros, 0.75, 'proporcionales');
  // Y al revés: reservas iguales, el reparto de siempre (iguales → mitad).
  const q = ensayos({ combate: 'azar', capacidades: 'proporcionales', reservaReferencia: 100 }, { ataque: 30 }, { defensa: 30 }, { Ea: 80, Ep: 80 });
  frecuenciaCerca(q.muertesDepredacion, q.encuentros, 0.5, 'reservas iguales');
});

test('combate al azar: un ataque que no llega a resolverse no gasta números al azar', () => {
  // Sin vecinos: ni encuentros ni sorteos de combate. El generador queda igual que con combate determinista.
  const estado = (combate) => {
    const m = mundoMudo({ ...ATAQUE, combate }, 21);
    colocar(m, 8, 5, genes({ ataque: 60 }), 50);
    colocar(m, 3, 15, genes({ ataque: 60 }), 50);
    avanzar(m, 200);
    assert.equal(m.cont.encuentros, 0);
    return instantanea(m);
  };
  assert.deepEqual(estado('azar'), estado('determinista'));
  // Con parentesco: un encuentro perdonado tampoco resuelve nada.
  const perdonado = (combate) => {
    const m = mundoMudo({ ...ATAQUE, combate, parentesco: 'si' }, 22);
    colocar(m, 8, 5, genes({ ataque: 60, umbralParentesco: 33, parentesco: 5 }), 50);
    colocar(m, 8, 6, genes({ ataque: 0, defensa: 0, parentesco: 5 }), 50);
    avanzar(m, 200);
    assert.ok(m.cont.encuentros > 5);
    assert.equal(m.cont.perdonados, m.cont.encuentros);
    assert.equal(m.N, 2);
    return instantanea(m);
  };
  assert.deepEqual(perdonado('azar'), perdonado('determinista'));
});

// ---------------------------------------------------------------------------------------------
// 3. Luz que cambia
// ---------------------------------------------------------------------------------------------

test('luz que cambia: gananciaEnDia sigue la fórmula de la ficha en los tres tramos y en los bordes', () => {
  const p = { ganancia: 2, gananciaFinal: 6, aniosCambioLuz: 4, inicioCambioLuz: 1, diasPorAnio: 356 };
  const D = 356;
  cerca(gananciaEnDia(p, 0), 2);
  cerca(gananciaEnDia(p, 100), 2);
  cerca(gananciaEnDia(p, D), 2, 1e-12, 'justo en el inicio (avance 0)');
  cerca(gananciaEnDia(p, D + 1), 2 + 4 * (1 / D) / 4, 1e-12);
  cerca(gananciaEnDia(p, 2 * D), 3, 1e-12, 'avance 0,25');
  cerca(gananciaEnDia(p, 3 * D), 4, 1e-12, 'avance 0,5');
  cerca(gananciaEnDia(p, 4 * D), 5, 1e-12, 'avance 0,75');
  cerca(gananciaEnDia(p, 5 * D), 6, 1e-12, 'justo al acabar (avance 1)');
  cerca(gananciaEnDia(p, 5 * D - 1), 6 - 4 * (1 / D) / 4, 1e-12);
  cerca(gananciaEnDia(p, 6 * D), 6);
  cerca(gananciaEnDia(p, 1000 * D), 6);
  // También cuando la luz baja.
  const q = { ...p, ganancia: 5, gananciaFinal: 1, inicioCambioLuz: 0 };
  cerca(gananciaEnDia(q, 0), 5);
  cerca(gananciaEnDia(q, 2 * D), 3);
  cerca(gananciaEnDia(q, 9 * D), 1);
});

test('luz que cambia: con aniosCambioLuz = 0 devuelve siempre ganancia, sea cual sea el resto', () => {
  const p = { ganancia: 2.4, gananciaFinal: 50, aniosCambioLuz: 0, inicioCambioLuz: 3, diasPorAnio: 356 };
  for (const d of [0, 1, 356, 3 * 356, 10 * 356, 1e6]) assert.equal(gananciaEnDia(p, d), 2.4);
  const m = crearMundo({ ganancia: 1.7, gananciaFinal: 9 }, 1);
  for (const d of [0, 400, 100000]) assert.equal(gananciaEnDia(m.p, d), 1.7);
});

test('luz que cambia: con parámetros validados por el motor, la fórmula es la misma', () => {
  const m = crearMundo({ diasPorAnio: 100, ganancia: 1, gananciaFinal: 3, aniosCambioLuz: 2, inicioCambioLuz: 1 }, 1);
  cerca(gananciaEnDia(m.p, 100), 1);
  cerca(gananciaEnDia(m.p, 200), 2);
  cerca(gananciaEnDia(m.p, 300), 3);
  cerca(gananciaEnDia(m.p, 250), 2.5);
});

test('luz que cambia: el ingreso de las plantas sigue a la luz del día (y no cambia dentro de un día)', () => {
  // Sin inclinación, cada día tiene las mismas horas de luz: el ingreso de un día es proporcional a la luz de ese día.
  const params = {
    filas: 8, ciclosPorDia: 24, diasPorAnio: 20, inclinacion: 0, ganancia: 1, gananciaFinal: 3,
    aniosCambioLuz: 2, inicioCambioLuz: 1, capacidades: 'absolutas', frecuenciaAtaque: 0,
  };
  const m = mundoMudo(params, 4);
  for (let c = 0; c < 24; c += 4) colocar(m, 4, c, genes({ cap: 1e9, ataque: 0, defensa: 0 }), 10);
  const n = m.N;
  const dias = 70;
  const razon = [];
  let previo = 0;
  for (let d = 0; d < dias; d++) {
    avanzar(m, 24);
    const ingresoDia = m.cont.ingreso - previo;
    previo = m.cont.ingreso;
    razon.push(ingresoDia / gananciaEnDia(m.p, d));
  }
  assert.ok(razon[0] > 0, 'hay luz');
  for (let d = 0; d < dias; d++) cerca(razon[d], razon[0], 1e-9, `día ${d}`);
  // Antes del cambio, durante y después, el ingreso es distinto (la luz sí cambia).
  const luz0 = gananciaEnDia(m.p, 0), luzFin = gananciaEnDia(m.p, 69);
  cerca(luz0, 1); cerca(luzFin, 3);
  assert.ok(n > 0);
  verificarEstado(m);
});

test('luz que cambia: trocear avanzar (de golpe, por días, ciclo a ciclo, de 7 en 7) da el mismo estado', () => {
  const extra = { capacidades: 'absolutas', aniosCambioLuz: 1, inicioCambioLuz: 0.5, gananciaFinal: 0.5, ganancia: 4 };
  const total = 600; // 60 días de 10 ciclos: el cambio de luz cae entero dentro
  const entero = simula(extra, [total]);
  const porDias = simula(extra, Array(total / 10).fill(10));
  const porCiclos = simula(extra, Array(total).fill(1));
  const de7 = simula(extra, [...Array(Math.floor(total / 7)).fill(7), total % 7]);
  assert.ok(entero.N > 5);
  const ref = instantanea(entero);
  for (const [nombre, m] of [['días', porDias], ['ciclos', porCiclos], ['7', de7]]) {
    assert.deepEqual(instantanea(m), ref, `troceado ${nombre}`);
    contCercana(m.cont, entero.cont);
  }
});

// ---------------------------------------------------------------------------------------------
// 4. Dos tipos de ataque
// ---------------------------------------------------------------------------------------------

test('dos tipos: la defensa 1 no sirve contra el ataque 2 (se come aunque tenga mucha defensa 1)', () => {
  const m = duo({ tiposAtaque: 'dos', probAtaque1: 0.5 }, { ataque: 0, ataque2: 50 }, { defensa: 100, defensa2: 0 });
  avanzar(m, 800);
  assert.equal(m.N, 1);
  assert.equal(m.cont.muertesDepredacion, 1);
  assert.equal(m.cont.muertesTipo2, 1);
  verificarEstado(m);
});

test('dos tipos: la defensa 2 no sirve contra el ataque 1', () => {
  const m = duo({ tiposAtaque: 'dos', probAtaque1: 0.5 }, { ataque: 50, ataque2: 0 }, { defensa: 0, defensa2: 100 });
  avanzar(m, 800);
  assert.equal(m.N, 1);
  assert.equal(m.cont.muertesDepredacion, 1);
  assert.equal(m.cont.muertesTipo2, 0);
  assert.equal(m.cont.peleasTipo2 > 0 || m.cont.encuentros >= 1, true);
});

test('dos tipos: la defensa 1 sí sirve contra el ataque 1 y la 2 contra el 2 (con el combate determinista)', () => {
  const a = duo({ tiposAtaque: 'dos', probAtaque1: 1 }, { ataque: 50, ataque2: 0 }, { defensa: 50, defensa2: 0 });
  avanzar(a, 600);
  assert.equal(a.N, 2);
  assert.ok(a.cont.encuentros > 10);
  const b = duo({ tiposAtaque: 'dos', probAtaque1: 0 }, { ataque: 0, ataque2: 50 }, { defensa: 0, defensa2: 50 });
  avanzar(b, 600);
  assert.equal(b.N, 2);
  assert.ok(b.cont.encuentros > 10);
  assert.equal(b.cont.peleasTipo2, b.cont.encuentros);
});

test('dos tipos: un organismo con ataque = 0 y ataque2 > 0 sí ataca, y uno con los dos en 0 no', () => {
  const a = duo({ tiposAtaque: 'dos' }, { ataque: 0, ataque2: 30 }, { defensa: 0, defensa2: 0 });
  avanzar(a, 800);
  assert.equal(a.N, 1);
  const b = duo({ tiposAtaque: 'dos' }, { ataque: 0, ataque2: 0 }, { defensa: 0, defensa2: 0 });
  avanzar(b, 800);
  assert.equal(b.N, 2);
  assert.equal(b.cont.encuentros, 0);
});

test('dos tipos: con probAtaque1 = 1 solo se usa el tipo 1, con 0 solo el 2', () => {
  // Presas con mucha defensa de los dos tipos: nadie muere y hay muchos intentos.
  const ga = { ataque: 30, ataque2: 30 }, gp = { defensa: 50, defensa2: 50 };
  const uno = ensayos({ tiposAtaque: 'dos', probAtaque1: 1 }, ga, gp, { semillas: 10 });
  assert.ok(uno.encuentros > 300);
  assert.equal(uno.peleasTipo2, 0);
  assert.equal(uno.muertesDepredacion, 0);
  const dos = ensayos({ tiposAtaque: 'dos', probAtaque1: 0 }, ga, gp, { semillas: 10 });
  assert.ok(dos.encuentros > 300);
  assert.equal(dos.peleasTipo2, dos.encuentros - dos.perdonados);
  assert.equal(dos.muertesDepredacion, 0);
  // Y las muertes: presas sin defensa 2 contra un atacante que solo usa el 2.
  const m2 = ensayos({ tiposAtaque: 'dos', probAtaque1: 0 }, { ataque: 30, ataque2: 30 }, { defensa: 100, defensa2: 0 }, { semillas: 10 });
  assert.ok(m2.muertesDepredacion > 50);
  assert.equal(m2.muertesTipo2, m2.muertesDepredacion);
  const m1 = ensayos({ tiposAtaque: 'dos', probAtaque1: 1 }, { ataque: 30, ataque2: 30 }, { defensa: 100, defensa2: 0 }, { semillas: 10 });
  assert.equal(m1.muertesDepredacion, 0);
  assert.equal(m1.muertesTipo2, 0);
});

test('dos tipos: con probAtaque1 = 2/3 (el valor por defecto) 1 de cada 3 peleas es del tipo 2', () => {
  const r = ensayos({ tiposAtaque: 'dos' }, { ataque: 30, ataque2: 30 }, { defensa: 50, defensa2: 50 });
  assert.ok(r.encuentros > 1000);
  frecuenciaCerca(r.peleasTipo2, r.encuentros - r.perdonados, 1 / 3, 'peleas tipo 2');
  const s = ensayos({ tiposAtaque: 'dos', probAtaque1: 0.9 }, { ataque: 30, ataque2: 30 }, { defensa: 50, defensa2: 50 });
  frecuenciaCerca(s.peleasTipo2, s.encuentros - s.perdonados, 0.1, 'peleas tipo 2 con 0,9');
});

test('dos tipos: el combate al azar compara cada ataque con su propia defensa', () => {
  // Tipo 2 con A2 = 5 contra D2 = 30 gana 1/12; el tipo 1 (ataque 0 contra defensa 0) no cuenta aquí: probAtaque1 = 0.
  const r = ensayos({ tiposAtaque: 'dos', probAtaque1: 0, combate: 'azar' }, { ataque: 0, ataque2: 5 }, { defensa: 100, defensa2: 30 });
  assert.ok(r.encuentros > 1000);
  frecuenciaCerca(r.muertesDepredacion, r.encuentros, 1 / 12, 'tipo 2 al azar');
  assert.equal(r.muertesTipo2, r.muertesDepredacion);
});

// ---------------------------------------------------------------------------------------------
// 5. Gen de preferencia
// ---------------------------------------------------------------------------------------------

test('preferencia hereditaria: la siembra reparte preferenciaAtaque1 entre 0 y 1', () => {
  const m = mundoMudo({
    ...MIXTA, capacidades: 'absolutas', tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', columnas: 40, filas: 40,
    poblacionArranque: 0, densidadInicial: 0.5,
  }, 9);
  sembrar(m);
  assert.ok(m.N > 400);
  let min = 1, max = 0, suma = 0, ceroOUno = 0;
  for (let i = 0; i < m.N; i++) {
    const v = m.preferenciaAtaque1[i];
    assert.ok(v >= 0 && v <= 1);
    min = Math.min(min, v); max = Math.max(max, v); suma += v;
    if (v === 0 || v === 1) ceroOUno++;
  }
  assert.ok(min < 0.05 && max > 0.95, `rango ${min}..${max}`);
  assert.ok(Math.abs(suma / m.N - 0.5) < 0.06, `media ${suma / m.N}`);
  assert.ok(ceroOUno < m.N / 10);
});

test('preferencia hereditaria: un organismo con preferencia 1 usa siempre el tipo 1 aunque probAtaque1 sea 0, y al revés', () => {
  const ga = { ataque: 30, ataque2: 30 }, gp = { defensa: 50, defensa2: 50 };
  const a = ensayos({ tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', probAtaque1: 0 }, { ...ga, preferenciaAtaque1: 1 }, gp, { semillas: 10 });
  assert.ok(a.encuentros > 300);
  assert.equal(a.peleasTipo2, 0);
  const b = ensayos({ tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', probAtaque1: 1 }, { ...ga, preferenciaAtaque1: 0 }, gp, { semillas: 10 });
  assert.ok(b.encuentros > 300);
  assert.equal(b.peleasTipo2, b.encuentros - b.perdonados);
  const c = ensayos({ tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', probAtaque1: 1 }, { ...ga, preferenciaAtaque1: 0.25 }, gp);
  frecuenciaCerca(c.peleasTipo2, c.encuentros - c.perdonados, 0.75, 'preferencia 0,25');
});

/** Muchos progenitores iguales y separados; devuelve las crías directas (índices ≥ nº de progenitores). */
function crias(extra, g, semillas = 8) {
  const out = [];
  for (let semilla = 1; semilla <= semillas; semilla++) {
    const m = mundoMudo({ capacidades: 'absolutas', frecuenciaAtaque: 0, radioCria: 1, ...extra }, semilla);
    for (let f = 1; f < 15; f += 3) for (let c = 0; c < 24; c += 3) {
      colocar(m, f, c, genes({ umbral: 10, reserva: 20, cap: 1000, ...g }), 500);
    }
    const progenitores = m.N;
    avanzar(m, 1);
    assert.equal(m.N, 2 * progenitores);
    for (let i = progenitores; i < m.N; i++) {
      out.push({
        A: m.ataque[i], D: m.defensa[i], A2: m.ataque2[i], D2: m.defensa2[i], N: m.neutra[i], F: m.fotosintesis[i],
        pref: m.preferenciaAtaque1[i],
      });
    }
  }
  return out;
}

const PADRE = { ataque: 20, defensa: 10, ataque2: 15, defensa2: 5, neutra: 25, preferenciaAtaque1: 0.37 };
const TODAS_CIFRAS = { capacidades: 'absolutas', tiposAtaque: 'dos', caracteristicaNeutra: 'si', eleccionAtaque: 'hereditaria' };

test('preferencia hereditaria: con sigmaProbAtaque1 = 0 las crías heredan el valor exacto', () => {
  const cs = crias({ ...TODAS_CIFRAS, sigmaCapacidades: 0, sigmaProbAtaque1: 0 }, PADRE);
  assert.ok(cs.length > 100);
  for (const c of cs) assert.equal(c.pref, 0.37);
});

test('preferencia hereditaria: con sigma grande la cría cambia y se queda en [0, 1] (también en los bordes)', () => {
  for (const pref of [0, 0.02, 0.5, 0.98, 1]) {
    const cs = crias({ ...TODAS_CIFRAS, sigmaProbAtaque1: 0.5 }, { ...PADRE, preferenciaAtaque1: pref });
    assert.ok(cs.every((c) => c.pref >= 0 && c.pref <= 1), `pref ${pref}`);
    assert.ok(cs.some((c) => Math.abs(c.pref - pref) > 1e-6), `pref ${pref} muta`);
  }
});

test('preferencia hereditaria: tras muchas generaciones el gen sigue dentro de [0, 1]', () => {
  const m = simula({ ...TODAS_CIFRAS, sigmaProbAtaque1: 0.4 }, [], 11);
  for (let k = 0; k < 20; k++) {
    avanzar(m, 150);
    for (let i = 0; i < m.N; i++) assert.ok(m.preferenciaAtaque1[i] >= 0 && m.preferenciaAtaque1[i] <= 1);
  }
  assert.ok(m.cont.nacimientos > 300, `nacimientos ${m.cont.nacimientos}`);
  assert.deepEqual(comprobarInvariantes(m), []);
});

// ---------------------------------------------------------------------------------------------
// 6. Característica sin efecto
// ---------------------------------------------------------------------------------------------

test('neutra: la siembra da neutra > 0 a parte de la población y las cifras suman 100', () => {
  const m = mundoMudo({
    ...MIXTA, columnas: 40, filas: 40, capacidades: 'absolutas', caracteristicaNeutra: 'si', poblacionArranque: 0, densidadInicial: 0.5,
  }, 13);
  sembrar(m);
  let con = 0, max = 0, suma = 0;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.neutra[i] >= 0);
    if (m.neutra[i] > 0) con++;
    max = Math.max(max, m.neutra[i]); suma += m.neutra[i];
    assert.equal(m.ataque2[i], 0, 'con un tipo de ataque, ataque2 vale 0');
    assert.equal(m.defensa2[i], 0);
    cerca(m.ataque[i] + m.defensa[i] + m.fotosintesis[i] + m.neutra[i], 100, 1e-9);
  }
  assert.ok(con > 0.8 * m.N, `${con}/${m.N} con neutra > 0`);
  assert.ok(max > 30);
  assert.ok(suma / m.N > 5 && suma / m.N < 60, `media ${suma / m.N}`);
});

test('neutra: dos plantas iguales salvo en que una tiene parte de su fotosíntesis en neutra ingresan en proporción a su fotosíntesis', () => {
  const m = mundoMudo({
    capacidades: 'absolutas', caracteristicaNeutra: 'si', frecuenciaAtaque: 0, filas: 8, ganancia: 2, diaInicial: DIA_POLAR_NORTE,
  }, 3);
  const a = colocar(m, 0, 2, genes({ cap: 1e6, ataque: 0, defensa: 0, neutra: 0 }), 10);
  const b = colocar(m, 0, 8, genes({ cap: 1e6, ataque: 0, defensa: 0, neutra: 60 }), 10);
  assert.equal(m.fotosintesis[a], 100);
  assert.equal(m.fotosintesis[b], 40);
  avanzar(m, 25);
  cerca(m.energia[a], 10 + 2 * 25);
  cerca(m.energia[b], 10 + 2 * 0.4 * 25);
  verificarEstado(m);
});

test('neutra: no ataca (con neutra 90 y ataque 0 nadie es atacado) ni defiende (cae ante un ataque de 1)', () => {
  const a = duo({ caracteristicaNeutra: 'si' }, { ataque: 0, neutra: 90 }, { defensa: 0, neutra: 0 });
  avanzar(a, 800);
  assert.equal(a.N, 2);
  assert.equal(a.cont.encuentros, 0, 'no intenta atacar');
  for (const combate of ['determinista', 'azar']) {
    const b = duo({ caracteristicaNeutra: 'si', combate }, { ataque: 1 }, { defensa: 0, neutra: 90 });
    avanzar(b, 1500);
    assert.equal(b.N, 1, `combate ${combate}: una presa con neutra 90 y defensa 0 cae`);
  }
});

// ---------------------------------------------------------------------------------------------
// 7. Invariantes y reparto
// ---------------------------------------------------------------------------------------------

function comprobarReparto(m, etiqueta) {
  assert.deepEqual(comprobarInvariantes(m), [], `invariantes ${etiqueta}`);
  for (let i = 0; i < m.N; i++) {
    const cifras = [m.ataque[i], m.defensa[i], m.ataque2[i], m.defensa2[i], m.neutra[i], m.fotosintesis[i]];
    for (const c of cifras) assert.ok(c >= 0, `${etiqueta}: cifra negativa ${cifras}`);
    assert.ok(Math.abs(cifras.reduce((s, x) => s + x, 0) - 100) < 1e-9, `${etiqueta}: suman ${cifras.reduce((s, x) => s + x, 0)}`);
  }
}

test('invariantes: con las cinco opciones a la vez, en cada variante, tras varios cientos de días', () => {
  const variantes = [
    ['absolutas', { capacidades: 'absolutas' }],
    ['proporcionales', { capacidades: 'proporcionales' }],
    ['absolutas + parentesco', { capacidades: 'absolutas', parentesco: 'si' }],
    ['proporcionales + parentesco', { capacidades: 'proporcionales', parentesco: 'si' }],
  ];
  for (const [nombre, v] of variantes) {
    const m = simula({ ...TODAS, ...v, sigmaCapacidades: 10 }, [], 17);
    for (let k = 0; k < 6; k++) {
      avanzar(m, 500); // 50 días de 10 ciclos
      comprobarReparto(m, `${nombre} tramo ${k}`);
    }
    assert.ok(m.N > 0, `${nombre}: sobrevive población`);
    assert.ok(m.cont.nacimientos > 100, `${nombre}: nacimientos ${m.cont.nacimientos}`);
    assert.ok(m.cont.encuentros > 100, `${nombre}: encuentros ${m.cont.encuentros}`);
    assert.ok(m.cont.peleasTipo2 > 0, `${nombre}: hay peleas del tipo 2`);
    assert.ok(m.cont.peleasTipo2 < m.cont.encuentros);
  }
});

test('reparto: con sigmaCapacidades = 0 las crías heredan las seis cifras exactas', () => {
  const cs = crias({ ...TODAS_CIFRAS, sigmaCapacidades: 0 }, PADRE);
  assert.ok(cs.length > 100);
  for (const c of cs) {
    cerca(c.A, 20, 1e-12); cerca(c.D, 10, 1e-12); cerca(c.A2, 15, 1e-12);
    cerca(c.D2, 5, 1e-12); cerca(c.N, 25, 1e-12); cerca(c.F, 25, 1e-12);
  }
});

test('reparto: con sigma > 0 cada cría cambia dos cifras como mucho, suma 100 y no hay negativas (también desde los bordes)', () => {
  const padres = [PADRE, { ataque: 0, defensa: 0 }, { ataque: 100 }, { ataque: 0, defensa: 0, ataque2: 0, defensa2: 0, neutra: 100 }, { ataque: 50, defensa: 50 }];
  for (const sigma of [1, 8, 40]) {
    for (const g of padres) {
      const cs = crias({ ...TODAS_CIFRAS, sigmaCapacidades: sigma }, g, 3);
      const pa = { A: g.ataque ?? 0, D: g.defensa ?? 0, A2: g.ataque2 ?? 0, D2: g.defensa2 ?? 0, N: g.neutra ?? 0 };
      pa.F = 100 - pa.A - pa.D - pa.A2 - pa.D2 - pa.N;
      for (const c of cs) {
        const cifras = ['A', 'D', 'A2', 'D2', 'N', 'F'];
        for (const k of cifras) assert.ok(c[k] >= 0, `σ=${sigma} ${JSON.stringify(g)}: ${k} = ${c[k]}`);
        cerca(cifras.reduce((s, k) => s + c[k], 0), 100, 1e-9);
        const cambian = cifras.filter((k) => Math.abs(c[k] - pa[k]) > 1e-12).length;
        assert.ok(cambian <= 2, `σ=${sigma}: cambian ${cambian} cifras`);
      }
    }
  }
});

// ---------------------------------------------------------------------------------------------
// 8-9. Guardar y cargar, replicabilidad
// ---------------------------------------------------------------------------------------------

const TODO_ENCENDIDO = { ...TODAS, capacidades: 'proporcionales', parentesco: 'si', sigmaCapacidades: 8 };

test('guardar y cargar con todas las opciones encendidas continúa exactamente igual', () => {
  const a = mundoMudo({ ...MIXTA, ...TODO_ENCENDIDO }, 12);
  sembrar(a);
  const ra = new Registro(a);
  avanzarConRegistro(a, ra, 1234); // a mitad de día
  const { mundo: b, registro: rb } = cargarSimulacion(guardarSimulacion(a, ra));
  for (const c of ['ataque', 'defensa', 'ataque2', 'defensa2', 'neutra', 'fotosintesis', 'preferenciaAtaque1']) {
    assert.deepEqual(Array.from(b[c].subarray(0, b.N)), Array.from(a[c].subarray(0, a.N)), `${c} sobrevive`);
  }
  assert.equal(b.p.combate, 'azar');
  assert.equal(b.p.tiposAtaque, 'dos');
  assert.deepEqual(b.cont, a.cont);
  avanzarConRegistro(a, ra, 2000);
  avanzarConRegistro(b, rb, 2000);
  assert.ok(a.cont.peleasTipo2 > 0 && a.cont.encuentros > 0);
  assert.deepEqual(instantanea(b), instantanea(a));
  contCercana(b.cont, a.cont);
  assert.deepEqual(Array.from(rb.exportar(['escalares']).escalares.datos), Array.from(ra.exportar(['escalares']).escalares.datos));
  verificarEstado(b, 'cargado');
});

test('replicabilidad: misma semilla y mismos parámetros dan el mismo estado con todo encendido; otra semilla, otro', () => {
  const a = simula(TODO_ENCENDIDO, [3000], 5);
  const b = simula(TODO_ENCENDIDO, [3000], 5);
  assert.ok(a.cont.encuentros > 0);
  assert.deepEqual(instantanea(a), instantanea(b));
  contCercana(a.cont, b.cont);
  const c = simula(TODO_ENCENDIDO, [3000], 6);
  assert.notDeepEqual(instantanea(a).azar, instantanea(c).azar);
});

test('replicabilidad: cada opción por separado también es replicable y troceable', () => {
  const sueltas = [
    { combate: 'azar' },
    { aniosCambioLuz: 1, inicioCambioLuz: 0.5, gananciaFinal: 6 },
    { tiposAtaque: 'dos' },
    { tiposAtaque: 'dos', eleccionAtaque: 'hereditaria' },
    { caracteristicaNeutra: 'si' },
  ];
  for (const o of sueltas) {
    const extra = { capacidades: 'absolutas', ...o };
    const a = simula(extra, [1200], 8);
    const b = simula(extra, [400, 400, 400], 8);
    const c = simula(extra, [1200], 8);
    assert.deepEqual(instantanea(a), instantanea(c), JSON.stringify(o));
    assert.deepEqual(instantanea(a), instantanea(b), `troceo ${JSON.stringify(o)}`);
    assert.deepEqual(comprobarInvariantes(a), []);
  }
});
