// Dos minerales y trueque entre vecinos (experimento 26).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMundo, sembrar, comprobarInvariantes, organismoEn } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import { tratar, puedeCriar, comerciarTodos, CAMPOS_TRUEQUE } from '../js/motor/trueque.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, colocar, instantanea, verificarEstado } from './ayudas.js';

const CON = { trueque: 'si', aporteMineral: 0, sigmaTrueque: 0, frecuenciaTrueque: 1 };
const VIVO = {
  columnas: 32, filas: 16, inclinacion: 0, modoLuz: 'uniforme', ganancia: 4, fraccionConRumbo: 0, fraccionHerederos: 0,
  mortalidad: 1.25e-4, trueque: 'si', truequeInicialMin: 0, truequeInicialMax: 1,
};

/** Dos vecinos a los lados de la frontera (columnas 11 y 12 de 24): al primero le sobra A y al otro B. */
function pareja(extra = {}, gi = {}, gj = {}) {
  const m = mundoMudo({ ...CON, ...extra });
  const i = colocar(m, 5, 11, genes({ disposicion: 1, mineralA: 20, mineralB: 4, ...gi }), 100);
  const j = colocar(m, 5, 12, genes({ disposicion: 1, mineralA: 4, mineralB: 20, ...gj }), 100);
  return { m, i, j, T: m.trueque };
}

test('trueque: apagado no cambia nada, sean cuales sean sus otros parámetros', () => {
  const base = { ...VIVO, trueque: 'no' };
  const uno = crearMundo(base, 3);
  const otro = crearMundo({ ...base, contrasteMinerales: 0.3, frecuenciaTrueque: 1, mineralPorCria: 1e5 }, 3);
  for (const m of [uno, otro]) { sembrar(m); avanzar(m, 3000); }
  assert.deepEqual(instantanea(uno), instantanea(otro));
  assert.equal(uno.trueque, null);
});

test('trueque: zonas, distancia a la frontera y lo que da cada casilla', () => {
  const T = mundoMudo({ trueque: 'si', contrasteMinerales: 0.8, aporteMineral: 0.1 }).trueque;
  assert.deepEqual(Array.from(T.zona), [...new Array(12).fill(0), ...new Array(12).fill(1)]);
  assert.deepEqual(Array.from(T.profundidad), [1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1]);
  assert.ok(Math.abs(T.daA[0] - 0.18) < 1e-12 && Math.abs(T.daB[0] - 0.02) < 1e-12);
  assert.ok(Math.abs(T.daA[12] - 0.02) < 1e-12 && Math.abs(T.daB[12] - 0.18) < 1e-12);
  const igual = mundoMudo({ trueque: 'si', contrasteMinerales: 0 }).trueque;
  assert.deepEqual(Array.from(igual.daA), Array.from(igual.daB));
});

test('trueque: se recoge lo que da la casilla, hasta el tope', () => {
  const m = mundoMudo({ ...CON, aporteMineral: 1, contrasteMinerales: 0.5, reservaMineral: 12 });
  const i = colocar(m, 5, 2, genes({ mineralA: 0, mineralB: 0 }), 100);
  avanzar(m, 4);
  assert.equal(m.trueque.mineralA[i], 6);
  assert.equal(m.trueque.mineralB[i], 2);
  avanzar(m, 10);
  assert.equal(m.trueque.mineralA[i], 12);
});

test('trueque: el trato es mutuo, uno por uno, y nadie regala nada', () => {
  const { m, i, j, T } = pareja();
  assert.equal(tratar(m, i, j), true);
  assert.deepEqual([T.mineralA[i], T.mineralB[i], T.mineralA[j], T.mineralB[j]], [18, 6, 6, 18]);
  assert.deepEqual([T.dioA[i], T.dioB[i], T.dioA[j], T.dioB[j]], [1, 0, 0, 1]);
  assert.equal(T.cuentas.tratosEntreZonas, 1);
  assert.equal(T.cuentas.truequeAhaciaB, 2);
  assert.equal(T.cuentas.truequeBhaciaA, 2);
  assert.equal(T.tratosEn[1], 1);
  // Da igual quién ofrezca.
  assert.equal(tratar(m, j, i), true);
  assert.deepEqual([T.mineralA[i], T.mineralB[i], T.mineralA[j], T.mineralB[j]], [16, 8, 8, 16]);
});

test('trueque: sin trato si a los dos les sobra lo mismo, si no hay para dar o si no cabe', () => {
  const igual = pareja({}, {}, { mineralA: 20, mineralB: 4 });
  assert.equal(tratar(igual.m, igual.i, igual.j), false);
  assert.equal(igual.T.cuentas.sinComplemento, 1);
  const justo = pareja({}, {}, { mineralA: 7, mineralB: 7 });
  assert.equal(tratar(justo.m, justo.i, justo.j), false, 'a quien no le sobra nada no da');
  const pobre = pareja({}, { mineralA: 1.5, mineralB: 0 });
  assert.equal(tratar(pobre.m, pobre.i, pobre.j), false);
  assert.equal(pobre.T.cuentas.sinExistencias, 1);
  const lleno = pareja({ reservaMineral: 20 }, { mineralA: 20, mineralB: 19 });
  assert.equal(tratar(lleno.m, lleno.i, lleno.j), false);
  assert.deepEqual([lleno.T.mineralA[lleno.i], lleno.T.mineralB[lleno.i]], [20, 19]);
});

test('trueque: hacen falta los dos genes', () => {
  for (const [gi, gj, espera] of [[1, 1, true], [1, 0, false], [0, 1, false], [0, 0, false]]) {
    const { m, T } = pareja({}, { disposicion: gi }, { disposicion: gj });
    avanzar(m, 200);
    assert.equal(T.cuentas.tratos > 0, espera, `disposiciones ${gi} y ${gj}`);
    verificarEstado(m);
  }
});

test('trueque: el control sin efecto hace tratos y no mueve nada', () => {
  const { m, i, j, T } = pareja({ truequeMueve: 'no' });
  avanzar(m, 100);
  assert.ok(T.cuentas.tratos > 0);
  assert.equal(T.cuentas.truequeAhaciaB, 0);
  assert.deepEqual([T.mineralA[i], T.mineralB[i], T.mineralA[j], T.mineralB[j]], [20, 4, 4, 20]);
});

test('trueque: con minerales de sobra en movimiento, la cantidad total se conserva', () => {
  const m = crearMundo({ ...VIVO, aporteMineral: 0, mineralPorCria: 0, mortalidad: 0 }, 5);
  sembrar(m);
  const T = m.trueque;
  for (let i = 0; i < m.N; i++) { T.mineralA[i] = i % 40; T.mineralB[i] = (7 * i + 13) % 40; T.disposicion[i] = 1; }
  const suma = (v) => v.subarray(0, m.N).reduce((a, b) => a + b, 0);
  const antes = [suma(T.mineralA), suma(T.mineralB)];
  for (let k = 0; k < 300; k++) comerciarTodos(m, m.N, k % m.N, k % 2 ? 1 : -1, m.azar);
  assert.ok(T.cuentas.tratos > 100, `${T.cuentas.tratos} tratos entre ${m.N}`);
  assert.ok(Math.abs(suma(T.mineralA) - antes[0]) < 1e-6 && Math.abs(suma(T.mineralB) - antes[1]) < 1e-6);
  assert.deepEqual(comprobarInvariantes(m), []);
});

test('trueque: sin los dos minerales no se cría; la madre paga y la cría nace sin nada', () => {
  const g = { umbral: 60, cap: 1000, reserva: 20 };
  const falta = mundoMudo({ ...CON });
  colocar(falta, 5, 5, genes({ ...g, mineralA: 40, mineralB: 9.9 }), 500);
  avanzar(falta, 100);
  assert.equal(falta.N, 1);
  const m = mundoMudo({ ...CON });
  const i = colocar(m, 5, 5, genes({ ...g, mineralA: 25, mineralB: 15, disposicion: 0, testigoDisposicion: 0.3 }), 500);
  avanzar(m, 100);
  assert.equal(m.N, 2, 'con 15 de B solo da para una');
  const T = m.trueque;
  assert.deepEqual([T.mineralA[i], T.mineralB[i], T.crias[i]], [15, 5, 1]);
  assert.deepEqual([T.mineralA[1], T.mineralB[1], T.disposicion[1], T.testigoDisposicion[1]], [0, 0, 0, 0.3]);
  assert.equal(T.colNacer[1], m.col[1]);
});

test('trueque: ofrecer cuesta el turno de criar, y con turnoTrueque = no es gratis', () => {
  const g = { umbral: 60, cap: 1000, reserva: 20, mineralA: 40, mineralB: 40, disposicion: 1 };
  for (const [turno, crian] of [['si', false], ['no', true]]) {
    const m = mundoMudo({ ...CON, turnoTrueque: turno }); // con frecuencia 1 y disposición 1 ofrece en todos los ciclos
    const i = colocar(m, 5, 5, genes(g), 500);
    avanzar(m, 1);
    assert.equal(m.trueque.cuentas.ofertas, 1);
    assert.equal(puedeCriar(m, i), crian);
    avanzar(m, 50);
    assert.equal(m.N > 1, crian, `turnoTrueque = ${turno}`);
  }
});

test('trueque: con precio heredable se cierra en el punto medio, y no si piden demasiado', () => {
  const { m, i, j, T } = pareja({ tipoCambio: 'heredable' }, { precio: 0.5 }, { precio: 0.5 });
  tratar(m, i, j);
  assert.ok(Math.abs(T.mineralA[i] - 18) < 1e-12 && Math.abs(T.mineralB[i] - 6) < 1e-12, 'si piden lo mismo, uno por uno');
  // El que da A pide 0,5 de B por unidad; el otro, 0,125 de A por unidad de B, o sea que da hasta 8. Punto medio: 2.
  const o = pareja({ tipoCambio: 'heredable' }, { precio: 0.5 }, { precio: 0.125 });
  assert.equal(tratar(o.m, o.i, o.j), true);
  const da = 20 - o.T.mineralA[o.i];
  const recibe = o.T.mineralB[o.i] - 4;
  assert.ok(Math.abs(recibe / da - 2) < 1e-12 && Math.abs(da * recibe - 4) < 1e-12);
  const caro = pareja({ tipoCambio: 'heredable' }, { precio: 1.2 }, { precio: 0.9 });
  assert.equal(tratar(caro.m, caro.i, caro.j), false);
  assert.equal(caro.T.cuentas.sinPrecio, 1);
});

test('trueque: quien cruza la frontera andando se lleva lo que tiene, y se apunta', () => {
  const m = mundoMudo({ ...CON, costeMovimiento: 1e-9 });
  colocar(m, 5, 11, genes({ vel: 1, especie: 1, rumbo: 0, mineralA: 20, mineralB: 4 }), 100);
  avanzar(m, 4);
  assert.equal(m.trueque.cuentas.cruces, 1);
  assert.equal(m.trueque.cuentas.acarreoAhaciaB, 20);
  assert.equal(m.trueque.cuentas.acarreoBhaciaA, -4);
});

test('trueque: un mundo con vida mantiene los invariantes, y guardar y cargar continúa igual', () => {
  for (const extra of [{}, { tipoCambio: 'heredable' }, { capacidades: 'absolutas', combate: 'azar', ataqueInicialMax: 30, defensaInicialMax: 30 }]) {
    const m = crearMundo({ ...VIVO, ...extra }, 2);
    sembrar(m);
    avanzar(m, 4000);
    verificarEstado(m);
    assert.ok(m.cont.nacimientos > 100 && m.trueque.cuentas.tratos > 10);
    const copia = cargarSimulacion(guardarSimulacion(m, null)).mundo;
    avanzar(m, 2000);
    avanzar(copia, 2000);
    assert.deepEqual(instantanea(copia), instantanea(m));
    for (const c of CAMPOS_TRUEQUE) assert.deepEqual(copia.trueque[c].slice(0, copia.N), m.trueque[c].slice(0, m.N), c);
    assert.deepEqual(copia.trueque.cuentas, m.trueque.cuentas);
    assert.ok(organismoEn(m, m.celda[0]).trueque.disposicion >= 0);
  }
});

test('trueque: con la cadena trófica no actúa, y el rango inicial se ordena', () => {
  assert.equal(validar({ trueque: 'si', cadenaTrofica: 'si' }).trueque, 'no');
  const p = validar({ trueque: 'si', truequeInicialMin: 0.8, truequeInicialMax: 0.2 });
  assert.deepEqual([p.truequeInicialMin, p.truequeInicialMax], [0.2, 0.8]);
});
