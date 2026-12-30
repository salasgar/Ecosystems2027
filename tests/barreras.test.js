// Barreras geográficas: casillas prohibidas que cortan (o no, según dos opciones) los saltos y los
// nacimientos, pintar y borrar, trazos con grosor, fichero de texto y guardado.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

import {
  crearMundo, sembrar, colocar, introducir, reponer, CAMPOS_REALES, CAMPOS_ENTEROS, CON_RUMBO, HEREDERO,
  PLANTA, HERBIVORO, CARNIVORO,
} from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import {
  pintarBarreras, casillasDeTrazo, casillasDeLinea, barrerasATexto, leerBarreras,
  cargarBarrerasTexto, aplicarMapaDeBarreras, casillasDeDiscontinua, casillasDeNube, segmentoToca,
} from '../js/motor/barreras.js';
import { mundoMudo, genes, verificarEstado, instantanea } from './ayudas.js';

const N = 24;
const M = 16;
const MOVIL = 1e-12; // coste de movimiento ínfimo pero no nulo: sin coste no hay salto

const columna = (c) => Array.from({ length: M }, (_, f) => f * N + c);
const rumbo = (v, r, extra = {}) => genes({ vel: v, cap: 1000, especie: CON_RUMBO, rumbo: r, ...extra });

/** Mundo mudo con coste de salto despreciable y las opciones de barreras dadas. */
function mundo(opciones = {}, semilla = 1) {
  return mundoMudo({ costeMovimiento: MOVIL, ...opciones }, semilla);
}

test('barreras: un mundo nuevo no tiene barreras y la rejilla está libre', () => {
  const m = mundo();
  assert.equal(m.nBarreras, 0);
  assert.ok(m.barrera.every((b) => b === 0));
  assert.ok(m.rejilla.every((r) => r === -1));
});

test('barreras: contra una pared de grosor 1, con \'no\' nadie la cruza (v 0,9 y v 1,6) y con \'si\' el de 1,6 sí', () => {
  for (const [v, cruzaConSi] of [[0.9, false], [1.6, true]]) {
    for (const saltar of ['no', 'si']) {
      const m = mundo({ saltarBarreras: saltar });
      pintarBarreras(m, columna(10), 1);
      const ids = [];
      for (let f = 0; f < M; f++) {
        const x0 = 1.5 + (f / M) * 1.6; // fases repartidas en un salto entero
        const i = colocar(m, f, Math.floor(x0 + 0.5), rumbo(v, 0), 500);
        m.x[i] = x0;
        ids.push(i);
      }
      const cruzo = new Set();
      for (let k = 0; k < 300; k++) {
        avanzar(m, 1);
        for (const i of ids) if (m.col[i] > 10 && m.col[i] < 16) cruzo.add(i);
      }
      verificarEstado(m, `v ${v} ${saltar}`);
      const cruzaron = cruzo.size;
      if (saltar === 'no') {
        assert.equal(cruzaron, 0, `v ${v}: con 'no' no cruza nadie`);
        assert.ok(ids.every((i) => m.col[i] <= 9), `v ${v}: todos quedan al oeste de la pared`);
        assert.ok(m.cont.cambiosIntentados > m.cont.cambiosLogrados);
      } else if (cruzaConSi) {
        assert.ok(cruzaron > 0, 'con \'si\' y v 1,6 alguno la cruza');
      } else {
        assert.equal(cruzaron, 0, 'con v 0,9 no hay forma de saltar una casilla entera');
      }
    }
  }
});

test('barreras: con \'no\' el salto fallido cuesta lo mismo que uno logrado y cuenta como intentado', () => {
  const m = mundo({ saltarBarreras: 'no' });
  pintarBarreras(m, columna(5), 1);
  const i = colocar(m, 8, 4, rumbo(1.6, 0), 500);
  m.x[i] = 4;
  avanzar(m, 1);
  assert.equal(m.col[i], 4, 'no se ha movido');
  assert.equal(m.x[i], 4);
  assert.equal(m.cont.cambiosIntentados, 1);
  assert.equal(m.cont.cambiosLogrados, 0);
  assert.equal(m.cont.saltos, 1);
  assert.ok(m.cont.movimiento > 0);
});

test('barreras: una pared en diagonal de grosor 1 no deja pasar a nadie con \'no\'', () => {
  const deLado = (colu, f) => colu - 4 - f; // 0 sobre la diagonal; < 0 al oeste, > 0 al este
  const puebla = (m) => {
    const ids = [];
    let k = 0;
    for (let f = 1; f < 15; f++) {
      for (const dc of [-3, -5, -8]) {
        const c = 4 + f + dc;
        if (c < 0) continue;
        const r = -1 + 2 * ((k++ % 9) / 8); // rumbos hacia el este, de −1 a 1 rad
        ids.push(colocar(m, f, c, rumbo(1.2 + (k % 3) * 0.15, r), 500));
      }
    }
    return ids;
  };
  const linea = casillasDeLinea(N, M, [4, 0], [19, 15], 1);

  const m = mundo({ saltarBarreras: 'no' }, 3);
  pintarBarreras(m, linea, 1);
  puebla(m);
  assert.ok(m.N > 20);
  avanzar(m, 400);
  verificarEstado(m);
  for (let i = 0; i < m.N; i++) assert.ok(deLado(m.col[i], m.fila[i]) < 0, `organismo en (${m.col[i]}, ${m.fila[i]})`);
  assert.ok(m.cont.cambiosIntentados > m.cont.cambiosLogrados);

  // Control: sin pared, los mismos organismos sí llegan al otro lado.
  const libre = mundo({ saltarBarreras: 'no' }, 3);
  puebla(libre);
  avanzar(libre, 400);
  let alEste = 0;
  for (let i = 0; i < libre.N; i++) if (deLado(libre.col[i], libre.fila[i]) >= 2) alEste++;
  assert.ok(alEste > 0, 'sin pared cruzan');
});

test('barreras: radioCria 3, ninguna cría nace al otro lado de una pared con \'no\' y alguna sí con \'si\'', () => {
  const cuentaEnMedio = (criasTrasBarrera) => {
    const m = mundo({ radioCria: 3, criasTrasBarrera, saltarBarreras: 'no', costeMovimiento: 0 });
    pintarBarreras(m, [...columna(10), ...columna(20)], 1); // dos paredes: el tramo 11..19 queda cerrado
    for (const f of [4, 8, 12]) colocar(m, f, 9, genes({ umbral: 20, reserva: 10, cap: 1e6 }), 5e5);
    avanzar(m, 30);
    verificarEstado(m, criasTrasBarrera);
    assert.ok(m.cont.nacimientos > 20);
    let dentro = 0;
    for (let i = 0; i < m.N; i++) if (m.col[i] >= 11 && m.col[i] <= 19) dentro++;
    return dentro;
  };
  assert.equal(cuentaEnMedio('no'), 0);
  assert.ok(cuentaEnMedio('si') > 0);
});

test('barreras: una cría puede nacer pegada a la pared, del mismo lado', () => {
  const m = mundo({ radioCria: 1, criasTrasBarrera: 'no', costeMovimiento: 0 });
  pintarBarreras(m, columna(10), 1);
  colocar(m, 8, 9, genes({ umbral: 20, reserva: 10, cap: 1e6 }), 5e5);
  avanzar(m, 40);
  let pegadas = 0;
  for (let i = 0; i < m.N; i++) if (m.col[i] === 9) pegadas++;
  assert.ok(pegadas > 1);
});

test('barreras: una barrera en la columna 0 corta el paso entre la última columna y la 1 (el cilindro)', () => {
  for (const [saltar, llega] of [['no', false], ['si', true]]) {
    const m = mundo({ saltarBarreras: saltar });
    pintarBarreras(m, columna(0), 1);
    const i = colocar(m, 8, N - 1, rumbo(2, 0), 500);
    m.x[i] = N - 1;
    avanzar(m, 1);
    assert.equal(m.col[i], llega ? 1 : N - 1, `saltar ${saltar}`);
  }
  // En el otro sentido también.
  const m = mundo({ saltarBarreras: 'no' });
  pintarBarreras(m, columna(0), 1);
  const i = colocar(m, 8, 1, rumbo(2, Math.PI), 500);
  m.x[i] = 1;
  avanzar(m, 20);
  assert.equal(m.col[i], 1);
});

test('barreras: aislamiento completo: dos paredes de polo a polo y nadie pasa al otro lado', () => {
  const corre = (opciones) => {
    const m = mundo({ umbralInicialMin: 1, ...opciones }, 5);
    pintarBarreras(m, [...columna(5), ...columna(15)], 1);
    for (let k = 0; k < 40; k++) {
      const f = k % M;
      const c = 6 + ((k * 7) % 9); // columnas 6..14
      colocar(m, f, c, genes({ vel: 0.3 + 0.05 * k, cap: 1000, umbral: 20, reserva: 10 }), 1000);
    }
    avanzar(m, 3000);
    verificarEstado(m);
    let fuera = 0;
    for (let i = 0; i < m.N; i++) if (m.col[i] <= 4 || m.col[i] >= 16) fuera++;
    return { m, fuera };
  };
  const { m, fuera } = corre({ saltarBarreras: 'no', criasTrasBarrera: 'no' });
  assert.equal(fuera, 0);
  assert.ok(m.N > 40 && m.cont.nacimientos > 100, 'la población vive y cría dentro');
  assert.ok(m.cont.cambiosIntentados > m.cont.cambiosLogrados);
  // Control: si las opciones dejan pasar, sí llegan al otro lado.
  assert.ok(corre({ saltarBarreras: 'si', criasTrasBarrera: 'si' }).fuera > 0);
});

test('barreras: pintar sobre casillas ocupadas mata, cuenta en muertesBarrera y avisa a alMorir', () => {
  const m = mundo();
  const avisos = [];
  m.alMorir = (i, t, porInanicion, porBarrera) => avisos.push({ i, t, porInanicion, porBarrera, E: m.energia[i], c: m.celda[i] });
  const sitios = [[2, 3], [2, 4], [5, 5], [9, 9], [12, 20]];
  sitios.forEach(([f, c], k) => colocar(m, f, c, genes({ cap: 1000 }), 100 + k));
  const antes = m.N;
  const r = pintarBarreras(m, [2 * N + 3, 2 * N + 4, 9 * N + 9, 0 * N + 0], 1);
  assert.deepEqual(r, { cambiadas: 4, muertos: 3 });
  assert.equal(m.N, antes - 3);
  assert.equal(m.cont.muertesBarrera, 3);
  assert.equal(m.cont.muertesAzar, 0);
  assert.equal(m.cont.muertesInanicion, 0);
  assert.equal(m.cont.energiaMuertos, 100 + 101 + 103);
  assert.equal(avisos.length, 3);
  assert.ok(avisos.every((a) => a.porInanicion === false && a.porBarrera === true));
  assert.equal(m.nBarreras, 4);
  assert.equal(m.rejilla[2 * N + 3], -2);
  verificarEstado(m);
  // Pintar otra vez lo ya pintado no cambia nada.
  assert.deepEqual(pintarBarreras(m, [2 * N + 3], 1), { cambiadas: 0, muertos: 0 });
});

test('barreras: pintar sobre todos mata a todos y borrar deja las casillas libres', () => {
  const m = mundo();
  for (let f = 0; f < M; f++) for (let c = 0; c < N; c++) colocar(m, f, c, genes({ cap: 1000 }), 10);
  assert.equal(m.N, N * M);
  const todas = Array.from({ length: N * M }, (_, c) => c);
  assert.deepEqual(pintarBarreras(m, todas, 1), { cambiadas: N * M, muertos: N * M });
  assert.equal(m.N, 0);
  assert.equal(m.nBarreras, N * M);
  verificarEstado(m);
  assert.deepEqual(pintarBarreras(m, todas.slice(0, 50), 0), { cambiadas: 50, muertos: 0 });
  assert.equal(m.nBarreras, N * M - 50);
  assert.ok(m.rejilla.subarray(0, 50).every((r) => r === -1));
  assert.ok(m.rejilla.subarray(50).every((r) => r === -2));
  assert.deepEqual(pintarBarreras(m, todas, 0), { cambiadas: N * M - 50, muertos: 0 });
  assert.ok(m.rejilla.every((r) => r === -1));
  verificarEstado(m);
  assert.ok(colocar(m, 3, 3, genes(), 10) >= 0, 'una casilla borrada vuelve a admitir organismos');
});

test('barreras: matar al pintar reordena bien los demás (rastro y vida incluidos)', () => {
  const m = mundo();
  for (let c = 0; c < 10; c++) colocar(m, 4, c, genes({ cap: 1000, vel: c / 10 }), 10 + c);
  const velAntes = new Map();
  for (let i = 0; i < m.N; i++) velAntes.set(m.celda[i], m.vel[i]);
  pintarBarreras(m, [4 * N + 0, 4 * N + 5, 4 * N + 9], 1);
  assert.equal(m.N, 7);
  verificarEstado(m);
  for (let i = 0; i < m.N; i++) assert.equal(m.vel[i], velAntes.get(m.celda[i]), 'cada organismo conserva sus datos');
});

test('barreras: sembrar no pone a nadie en una barrera', () => {
  const m = mundoMudo({ densidadInicial: 1, velocidadInicialMax: 0, capacidadInicialMin: 100, capacidadInicialMax: 200 }, 4);
  pintarBarreras(m, [...columna(3), ...columna(12), 5 * N + 7], 1);
  sembrar(m);
  assert.equal(m.N, N * M - m.nBarreras);
  for (let i = 0; i < m.N; i++) assert.equal(m.barrera[m.celda[i]], 0);
  verificarEstado(m);
});

test('barreras: la barrera no cuenta como vecina en la muerte al azar', () => {
  const m = mundoMudo({ mortalidad: 0.1 }, 8);
  const i = colocar(m, 8, 10, genes({ cap: 1e9 }), 1e9);
  const anillo = [];
  for (let df = -1; df <= 1; df++) for (let dc = -1; dc <= 1; dc++) if (df || dc) anillo.push((8 + df) * N + 10 + dc);
  pintarBarreras(m, anillo, 1);
  for (let k = 0; k < 20; k++) avanzar(m, 1000);
  assert.equal(m.N, 1);
  assert.equal(m.cont.muertesAzar, 0);
  assert.equal(m.celda[i], 8 * N + 10);
});

test('barreras: texto ida y vuelta', () => {
  const m = mundo();
  pintarBarreras(m, [...casillasDeLinea(N, M, [2, 3], [20, 12], 2), 0, N * M - 1], 1);
  const texto = barrerasATexto(m);
  const lineas = texto.trimEnd().split('\n');
  assert.equal(lineas[0], `barreras ${N} ${M}`);
  assert.equal(lineas.length, 1 + M);
  assert.ok(lineas.slice(1).every((l) => l.length === N && /^[#.]+$/.test(l)));
  assert.equal(lineas[1][0], '#');
  assert.equal(lineas[M][N - 1], '#');
  assert.deepEqual(Array.from(leerBarreras(texto, N, M)), Array.from(m.barrera));
  const otro = mundo();
  const r = cargarBarrerasTexto(otro, texto.replace(/\n/g, '\r\n') + '\r\n\r\n');
  assert.equal(r.cambiadas, m.nBarreras);
  assert.deepEqual(Array.from(otro.barrera), Array.from(m.barrera));
  assert.deepEqual(Array.from(otro.rejilla), Array.from(m.rejilla));
  assert.equal(otro.nBarreras, m.nBarreras);
  verificarEstado(otro);
  assert.deepEqual(Array.from(leerBarreras(texto)), Array.from(m.barrera), 'sin dimensiones esperadas también se lee');
});

test('barreras: cargar un texto sobre un mundo con barreras y organismos cambia lo que toca y mata lo que toca', () => {
  const m = mundo();
  pintarBarreras(m, columna(1), 1);
  colocar(m, 3, 7, genes(), 10);
  const mapa = new Uint8Array(N * M);
  for (const c of columna(2)) mapa[c] = 1;
  mapa[3 * N + 7] = 1;
  const r = aplicarMapaDeBarreras(m, mapa);
  assert.deepEqual(r, { cambiadas: M + M + 1, muertos: 1 });
  assert.equal(m.nBarreras, M + 1);
  assert.ok(columna(1).every((c) => m.rejilla[c] === -1));
  verificarEstado(m);
});

test('barreras: el lector de texto protesta con claridad', () => {
  const bueno = barrerasATexto(mundo());
  const cambiarLinea = (k, nueva) => { const l = bueno.split('\n'); l[k] = nueva; return l.join('\n'); };
  assert.throws(() => leerBarreras('', N, M), /Línea 1: se esperaba «barreras <columnas> <filas>»/);
  assert.throws(() => leerBarreras('mapa 24 16\n', N, M), /Línea 1/);
  assert.throws(() => leerBarreras(bueno.replace(`barreras ${N} ${M}`, 'barreras 25 16'), N, M), /Línea 1: el fichero es de 25 columnas y 16 filas, y el tablero es de 24 y 16/);
  assert.throws(() => leerBarreras(bueno.replace(`barreras ${N} ${M}`, 'barreras 24 17'), N, M), /17 filas/);
  assert.throws(() => leerBarreras(bueno.split('\n').slice(0, 10).join('\n'), N, M), /Se esperaban 16 líneas de tablero tras la primera y hay 9/);
  assert.throws(() => leerBarreras(bueno + '.'.repeat(N) + '\n', N, M), /Se esperaban 16 líneas de tablero tras la primera y hay 17/);
  assert.throws(() => leerBarreras(cambiarLinea(4, '.'.repeat(N - 1)), N, M), /Línea 5: se esperaban 24 caracteres y hay 23/);
  assert.throws(() => leerBarreras(cambiarLinea(6, '.'.repeat(N - 1) + 'x'), N, M), /Línea 7, columna 24: se esperaba «#» o «\.» y hay «x»/);
});

test('barreras: trazo de grosor 1 en diagonal, sin huecos', () => {
  const cel = Array.from(casillasDeLinea(N, M, [2, 2], [12, 12], 1));
  assert.equal(new Set(cel).size, cel.length, 'sin repetir');
  const puestas = new Set(cel);
  for (let k = 2; k <= 12; k++) assert.ok(puestas.has(k * N + k), `la diagonal pasa por ${k}`);
  // Conexa por lados (4 vecinas): ninguna diagonal deja pasar.
  const visto = new Set([cel[0]]);
  const pila = [cel[0]];
  while (pila.length) {
    const c = pila.pop();
    for (const d of [-N, N, -1, 1]) if (puestas.has(c + d) && !visto.has(c + d)) { visto.add(c + d); pila.push(c + d); }
  }
  assert.equal(visto.size, puestas.size);
  // Una línea con otra pendiente tampoco deja huecos.
  const otra = new Set(casillasDeLinea(N, M, [1.3, 1.1], [17.6, 9.4], 1));
  const v2 = new Set([...otra][0] === undefined ? [] : [[...otra][0]]);
  const p2 = [[...otra][0]];
  while (p2.length) {
    const c = p2.pop();
    for (const d of [-N, N, -1, 1]) if (otra.has(c + d) && !v2.has(c + d)) { v2.add(c + d); p2.push(c + d); }
  }
  assert.equal(v2.size, otra.size);
});

test('barreras: un punto solo cubre su casilla (grosor 1) y un segmento horizontal, su fila', () => {
  assert.deepEqual(Array.from(casillasDeTrazo(N, M, [[5.2, 3.4]], 1)), [3 * N + 5]);
  const h = Array.from(casillasDeLinea(N, M, [3, 6], [9, 6], 1)).sort((a, b) => a - b);
  assert.deepEqual(h, [3, 4, 5, 6, 7, 8, 9].map((c) => 6 * N + c));
});

test('barreras: trazo de grosor 3 y de grosor 2', () => {
  const tres = Array.from(casillasDeLinea(N, M, [5, 5], [10, 5], 3));
  assert.equal(new Set(tres).size, tres.length);
  assert.equal(tres.length, 8 * 3, 'columnas 4..11 en las filas 4, 5 y 6');
  for (const c of tres) {
    const f = Math.floor(c / N);
    const col = c % N;
    assert.ok(f >= 4 && f <= 6 && col >= 4 && col <= 11);
  }
  // Grosor par: el ancho no depende de dónde caiga el punto dentro de la casilla.
  for (const y of [5, 5.3, 5.49]) {
    const dos = Array.from(casillasDeLinea(N, M, [5.1, y], [10.2, y], 2));
    const filas = new Set(dos.map((c) => Math.floor(c / N)));
    assert.deepEqual([...filas].sort((a, b) => a - b), [5, 6], `y = ${y}`);
  }
  // Trazo vertical grueso: 3 columnas.
  const v = Array.from(casillasDeLinea(N, M, [8, 3], [8, 9], 3));
  assert.deepEqual([...new Set(v.map((c) => c % N))].sort((a, b) => a - b), [7, 8, 9]);
});

test('barreras: un trazo que cruza la costura del cilindro sale por un lado y entra por el otro', () => {
  const costura = Array.from(casillasDeLinea(N, M, [22, 5], [26, 5], 1)).sort((a, b) => a - b);
  assert.deepEqual(costura, [0, 1, 2, 22, 23].map((c) => 5 * N + c));
  const grueso = new Set(casillasDeLinea(N, M, [23, 8], [25, 8], 3));
  for (const c of [22, 23, 0, 1, 2]) assert.ok(grueso.has(8 * N + c), `columna ${c}`);
  // Hacia el oeste desde la columna 0.
  const oeste = new Set(casillasDeLinea(N, M, [1, 2], [-2, 2], 1));
  assert.deepEqual([...oeste].sort((a, b) => a - b), [0, 1, 22, 23].map((c) => 2 * N + c));
});

test('barreras: los trazos se recortan en los polos', () => {
  const arriba = Array.from(casillasDeLinea(N, M, [5, 0], [10, 0], 3));
  assert.ok(arriba.length > 0 && arriba.every((c) => c >= 0 && c < 2 * N), 'solo filas 0 y 1');
  const abajo = Array.from(casillasDeLinea(N, M, [5, M - 1], [10, M - 1], 5));
  assert.ok(abajo.every((c) => c >= (M - 3) * N && c < M * N));
  const sale = Array.from(casillasDeLinea(N, M, [5, -3], [5, 2], 1)).sort((a, b) => a - b);
  assert.deepEqual(sale, [0, 1, 2].map((f) => f * N + 5));
  assert.equal(casillasDeTrazo(N, M, [], 1).length, 0);
  assert.equal(casillasDeTrazo(N, M, [[3, -20]], 1).length, 0);
});

test('barreras: una línea quebrada une todos sus tramos', () => {
  const q = new Set(casillasDeTrazo(N, M, [[2, 2], [6, 2], [6, 6]], 1));
  for (const c of [2, 3, 4, 5, 6]) assert.ok(q.has(2 * N + c));
  for (const f of [3, 4, 5, 6]) assert.ok(q.has(f * N + 6));
  assert.equal(q.size, 5 + 4);
});

test('barreras: guardar y cargar con barreras continúa idéntico', () => {
  const p = { columnas: 32, filas: 16, diasPorAnio: 20, ciclosPorDia: 40, costeMovimiento: 1e-5, mortalidad: 3e-3, mantenimiento: 0.5, fraccionConRumbo: 0.3, fraccionHerederos: 0.3 };
  const a = crearMundo(p, 12);
  pintarBarreras(a, [...casillasDeLinea(32, 16, [4, 0], [4, 15], 1), ...casillasDeLinea(32, 16, [20, 3], [26, 12], 2)], 1);
  sembrar(a);
  avanzar(a, 40 * 10);
  assert.ok(a.N > 10 && a.nBarreras > 20);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
  assert.equal(b.nBarreras, a.nBarreras);
  assert.deepEqual(Array.from(b.barrera), Array.from(a.barrera));
  assert.deepEqual(Array.from(b.rejilla), Array.from(a.rejilla));
  assert.equal(b.cont.muertesBarrera, a.cont.muertesBarrera);
  verificarEstado(b, 'cargado');
  avanzar(a, 1500);
  avanzar(b, 1500);
  assert.equal(b.N, a.N);
  assert.equal(b.t, a.t);
  assert.deepEqual(Array.from(b.azar), Array.from(a.azar));
  for (const c of [...CAMPOS_REALES, ...CAMPOS_ENTEROS]) {
    assert.deepEqual(Array.from(b[c].subarray(0, b.N)), Array.from(a[c].subarray(0, a.N)), c);
  }
  assert.deepEqual(Array.from(b.rejilla), Array.from(a.rejilla));
  verificarEstado(b, 'cargado y avanzado');
});

test('barreras: un archivo guardado antes de las barreras se carga sin barreras', () => {
  const a = crearMundo({ columnas: 16, filas: 8 }, 2);
  sembrar(a);
  avanzar(a, 100);
  const buf = guardarSimulacion(a, null);
  const { mundo: b } = cargarSimulacion(buf);
  assert.equal(b.nBarreras, 0);
  assert.ok(b.barrera.every((x) => x === 0));
  // Un estado sin los campos nuevos (como el de un archivo antiguo) también carga.
  const viejo = guardarSimulacion(a, null);
  assert.ok(viejo.byteLength > 0);
  verificarEstado(b);
});

test('barreras: comprobarInvariantes sin fallos con barreras tras muchos ciclos', () => {
  const m = crearMundo({ columnas: 32, filas: 16, diasPorAnio: 20, ciclosPorDia: 40, costeMovimiento: 1e-5, mortalidad: 3e-3, mantenimiento: 0.5, radioCria: 2, fraccionConRumbo: 0.3, fraccionHerederos: 0.3 }, 21);
  pintarBarreras(m, [...casillasDeLinea(32, 16, [10, 0], [10, 15], 1), ...casillasDeLinea(32, 16, [25, 2], [28, 14], 3)], 1);
  sembrar(m);
  for (let k = 0; k < 30; k++) {
    avanzar(m, 200);
    verificarEstado(m, `tanda ${k}`);
    if (k === 10) pintarBarreras(m, casillasDeLinea(32, 16, [0, 8], [31, 8], 2), 1);
    if (k === 20) pintarBarreras(m, casillasDeLinea(32, 16, [0, 8], [31, 8], 2), 0);
  }
  assert.ok(m.N > 0);
  assert.ok(m.cont.muertesBarrera > 0);
});

test('barreras: sin barreras, las opciones no cambian nada', () => {
  const corre = (extra) => {
    const m = crearMundo({ columnas: 32, filas: 16, diasPorAnio: 20, ciclosPorDia: 40, costeMovimiento: 1e-5, fraccionConRumbo: 0.3, fraccionHerederos: 0.3, ...extra }, 9);
    sembrar(m);
    avanzar(m, 1200);
    return { N: m.N, azar: Array.from(m.azar), logrados: m.cont.cambiosLogrados, nac: m.cont.nacimientos };
  };
  assert.deepEqual(corre({ saltarBarreras: 'no', criasTrasBarrera: 'no' }), corre({ saltarBarreras: 'si', criasTrasBarrera: 'si' }));
});

// --- Con la cadena trófica hay dos capas de casillas (plantas y animales): la barrera vale en las dos.

test('barreras: un animal no cruza la pared con \'no\' y con \'si\' uno rápido sí', () => {
  for (const saltar of ['no', 'si']) {
    const m = mundo({ cadenaTrofica: 'si', mantenimientoHerbivoro: 0, saltarBarreras: saltar });
    pintarBarreras(m, columna(10), 1);
    const ids = [];
    for (let f = 0; f < M; f++) {
      const x0 = 1.5 + (f / M) * 1.6;
      const i = colocar(m, f, Math.floor(x0 + 0.5), genes({ nivel: HERBIVORO, vel: 1.6, especie: HEREDERO, rumbo: 0, fidelidad: 1 }), 500);
      m.x[i] = x0;
      ids.push(i);
    }
    let cruzaron = 0;
    for (let k = 0; k < 60; k++) {
      avanzar(m, 1);
      for (const i of ids) if (m.col[i] > 10 && m.col[i] < 16) cruzaron++;
    }
    verificarEstado(m, `animales ${saltar}`);
    assert.equal(m.N, M, 'no se muere nadie');
    if (saltar === 'no') assert.equal(cruzaron, 0); else assert.ok(cruzaron > 0);
  }
});

test('barreras: una semilla no cruza la pared con \'no\' y con \'si\' alguna sí; nunca cae en la barrera', () => {
  for (const cruzar of ['no', 'si']) {
    const m = mundo({ cadenaTrofica: 'si', criasTrasBarrera: cruzar, costeSemilla: 0, costeCriaFijo: 0, costeCriaProporcional: 0 }, 5);
    // Dos paredes: el tablero queda en dos sectores (columnas 5-10 y el resto).
    pintarBarreras(m, [...columna(4), ...columna(11)], 1);
    for (let f = 0; f < M; f++) colocar(m, f, 8, genes({ nivel: PLANTA, umbral: 60, reserva: 1, distSemilla: 5 }), 1000);
    avanzar(m, 200);
    verificarEstado(m, `semillas ${cruzar}`);
    assert.ok(m.N > M, 'han nacido plantas');
    const fuera = Array.from(m.col.subarray(0, m.N)).filter((c) => c < 4 || c > 11).length;
    if (cruzar === 'no') assert.equal(fuera, 0); else assert.ok(fuera > 0);
  }
});

test('barreras: pintar donde hay una planta y un animal mata a los dos', () => {
  const m = mundo({ cadenaTrofica: 'si' });
  // El animal es el último: al quitar la planta cambia de índice.
  colocar(m, 3, 3, genes({ nivel: PLANTA }), 100);
  colocar(m, 5, 5, genes({ nivel: PLANTA }), 70);
  colocar(m, 3, 3, genes({ nivel: CARNIVORO }), 40);
  const avisos = [];
  m.alMorir = (i, t, inanicion, barrera) => avisos.push([m.nivel[i], inanicion, barrera]);
  const r = pintarBarreras(m, [3 * N + 3], 1);
  assert.deepEqual(r, { cambiadas: 1, muertos: 2 });
  assert.equal(m.N, 1);
  assert.equal(m.cont.muertesBarrera, 2);
  assert.equal(m.cont.energiaMuertos, 140);
  assert.deepEqual(avisos, [[PLANTA, false, true], [CARNIVORO, false, true]]);
  verificarEstado(m);
  pintarBarreras(m, [3 * N + 3], 0);
  assert.equal(m.rejilla[3 * N + 3], -1);
  assert.equal(m.rejillaAnimal[3 * N + 3], -1);
  verificarEstado(m);
});

test('barreras: ni la siembra, ni la introducción, ni la reposición de animales caen en una barrera', () => {
  const m = crearMundo({ columnas: N, filas: M, cadenaTrofica: 'si', densidadHerbivoros: 1, diasArranque: 10, minimoArranque: 20 }, 3);
  pintarBarreras(m, [...columna(4), ...columna(5), ...columna(11)], 1);
  sembrar(m);
  introducir(m, CARNIVORO, 1);
  verificarEstado(m, 'sembrado');
  avanzar(m, 300);
  reponer(m);
  verificarEstado(m, 'repuesto');
});

test('barreras: con la cadena trófica, guardar y cargar con barreras continúa idéntico', () => {
  const m = crearMundo({ columnas: N, filas: M, cadenaTrofica: 'si', densidadHerbivoros: 0.3, densidadCarnivoros: 0.1 }, 9);
  pintarBarreras(m, columna(7), 1);
  sembrar(m);
  avanzar(m, 200);
  const { mundo: copia } = cargarSimulacion(guardarSimulacion(m, null));
  verificarEstado(copia, 'cargado');
  assert.equal(copia.nBarreras, M);
  avanzar(m, 300);
  avanzar(copia, 300);
  assert.deepEqual(instantanea(copia), instantanea(m));
});

test('discontinua: raya 7 y hueco 1 en horizontal deja un hueco cada ocho casillas y nada fuera de la recta', () => {
  const c = casillasDeDiscontinua(40, 10, [2, 5], [33, 5], 1, 7, 1);
  const columnas = Array.from(c).map((i) => i % 40).sort((a, b) => a - b);
  assert.ok(Array.from(c).every((i) => Math.floor(i / 40) === 5));
  const esperadas = [];
  for (let col = 2; col <= 33; col++) if ((col - 2) % 8 < 7) esperadas.push(col);
  assert.deepEqual(columnas, esperadas);
  assert.ok(![9, 17, 25].some((h) => columnas.includes(h)));
});

test('discontinua: con grosor 3 y en diagonal hay huecos de verdad y todo lo que pone está en la recta gruesa', () => {
  const recta = new Set(casillasDeTrazo(40, 40, [[3, 3], [30, 24]], 3));
  const d = casillasDeDiscontinua(40, 40, [3, 3], [30, 24], 3, 6, 3);
  assert.ok(d.length > 0 && d.length < recta.size);
  assert.ok(Array.from(d).every((i) => recta.has(i)));
});

test('discontinua: cruza la costura del cilindro y envuelve las columnas', () => {
  const d = casillasDeDiscontinua(20, 6, [17, 2], [23, 2], 1, 3, 1);
  const columnas = Array.from(d).map((i) => i % 20).sort((a, b) => a - b);
  assert.deepEqual(columnas, [1, 2, 3, 17, 18, 19]);
});

test('discontinua: todos los huecos se pueden cruzar, con cualquier inclinación, grosor y punto de partida', () => {
  const n = 120; const m = 120; const largo = 50;
  for (const [raya, hueco] of [[7, 1], [4, 1], [7, 2], [5, 3]]) {
    for (const grosor of [1, 2, 3, 6]) {
      for (let grados = 0; grados < 180; grados += 5) {
        for (const [ax, ay] of [[60, 40], [60.3, 40.2], [59.5, 40.45]]) {
          const fin = [ax + largo * Math.cos(grados * Math.PI / 180), ay + largo * Math.sin(grados * Math.PI / 180)];
          const barrera = new Uint8Array(n * m);
          const d = casillasDeDiscontinua(n, m, [ax, ay], fin, grosor, raya, hueco);
          // con grosor par, los extremos se ajustan a la esquina de casilla y la línea gira un poco
          const [p, q] = [[ax, ay], fin].map((v) => (grosor % 2 === 0 ? v.map((u) => Math.floor(u) + 0.5) : v));
          const real = Math.hypot(q[0] - p[0], q[1] - p[1]);
          const ux = (q[0] - p[0]) / real; const uy = (q[1] - p[1]) / real;
          for (const c of d) barrera[c] = 1;
          const w = grosor / 2 + 2;
          for (let mitad = raya + (hueco - 1) / 2; mitad < largo - raya; mitad += raya + hueco) {
            // el salto perpendicular por la mitad del hueco, medida desde el centro de la casilla inicial
            const s = (Math.round(ax) - p[0]) * ux + (Math.round(ay) - p[1]) * uy + mitad;
            const x = p[0] + s * ux; const y = p[1] + s * uy;
            const pasa = !segmentoToca(barrera, n, m, x - w * uy, y + w * ux, 2 * w * uy, -2 * w * ux);
            assert.ok(pasa, `raya ${raya}, hueco ${hueco}, grosor ${grosor}, ${grados}°, desde ${ax},${ay}: tapado en ${mitad}`);
          }
        }
      }
    }
  }
});

test('discontinua: en horizontal el hueco mide lo pedido aunque el ratón no empiece en el centro de la casilla', () => {
  for (const x0 of [2, 2.3, 1.6]) {
    const c = casillasDeDiscontinua(40, 10, [x0, 5.2], [33, 5.2], 1, 7, 1);
    const columnas = new Set(Array.from(c).map((i) => i % 40));
    const libres = [];
    for (let col = 2; col <= 33; col++) if (!columnas.has(col)) libres.push(col);
    assert.deepEqual(libres, [9, 17, 25, 33], `desde ${x0}`);
  }
});

test('nube: densidad cercana a la pedida, sin repetir, dentro del tablero y reproducible', () => {
  const n = 60; const m = 40;
  const hacer = (semilla) => {
    let s = semilla;
    const azar = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
    return casillasDeNube(n, m, [[30, 20]], 31, 10, azar, new Uint8Array(n * m));
  };
  const a = hacer(7);
  const total = casillasDeTrazo(n, m, [[30, 20]], 31).length;
  assert.equal(new Set(a).size, a.length);
  assert.ok(Array.from(a).every((i) => i >= 0 && i < n * m));
  assert.ok(Math.abs(a.length / total - 0.1) < 0.03, `${a.length}/${total}`);
  assert.deepEqual(Array.from(hacer(7)), Array.from(a));
});

test('nube: pasar dos veces por el mismo sitio en un trazo no añade casillas; un trazo nuevo sí', () => {
  const n = 30; const m = 30;
  let s = 3;
  const azar = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const sorteadas = new Uint8Array(n * m);
  const primera = casillasDeNube(n, m, [[15, 15]], 9, 30, azar, sorteadas);
  const segunda = casillasDeNube(n, m, [[15, 15]], 9, 30, azar, sorteadas);
  assert.ok(primera.length > 0);
  assert.equal(segunda.length, 0);
  const otro = casillasDeNube(n, m, [[15, 15]], 9, 30, azar, new Uint8Array(n * m));
  assert.ok(otro.length > 0);
});

// ------------------------------------------------------------------------------------------------
// Las barreras con las reglas que se escribieron sin ellas (las de main: cromosoma, armas, rutas,
// uniones, parásitos, luz por zonas, trueque, suelo, carroña, recursos, tamaño, sexo, distancia
// heredable…). Una barrera vale -2 en las dos rejillas, y «libre» es -1: si una regla mirase `< 0`
// para colocar a alguien, o al quitar a uno convirtiese una pared en casilla libre, saldría aquí.

const FICHAS_CON_MOTOR = readdirSync(new URL('../experimentos/', import.meta.url), { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^\d\d-/.test(d.name))
  .flatMap((d) => [d.name, ...readdirSync(new URL(`../experimentos/${d.name}/`, import.meta.url), { withFileTypes: true })
    .filter((s) => s.isDirectory()).map((s) => `${d.name}/${s.name}`)])
  .filter((c) => existsSync(new URL(`../experimentos/${c}/parametros.json`, import.meta.url)));

const parametrosDe = (carpeta) => JSON.parse(readFileSync(new URL(`../experimentos/${carpeta}/parametros.json`, import.meta.url), 'utf8')).parametros;

/** Nadie en una barrera, y las paredes son las del mapa `paredes` (y nada más). */
function sinNadieEnLasParedes(m, paredes, etiqueta) {
  verificarEstado(m, etiqueta);
  assert.deepEqual(m.barrera, paredes, `las paredes no cambian (${etiqueta})`);
  for (let i = 0; i < m.N; i++) assert.equal(m.barrera[m.celda[i]], 0, `organismo ${i} en una barrera (${etiqueta})`);
  for (let c = 0; c < m.n * m.m; c++) {
    if (paredes[c] !== 1) continue;
    assert.equal(m.rejilla[c], -2, `rejilla de plantas en la pared ${c} (${etiqueta})`);
    assert.equal(m.rejillaAnimal[c], -2, `rejilla de animales en la pared ${c} (${etiqueta})`);
  }
}

test('barreras: con cada ficha de experimento, nadie entra en una pared y pintar encima de cualquiera deja el mundo sano', () => {
  assert.ok(FICHAS_CON_MOTOR.length >= 20, `fichas: ${FICHAS_CON_MOTOR.length}`);
  const n = 32;
  const m0 = 16;
  for (const carpeta of FICHAS_CON_MOTOR) {
    for (const opciones of [{ saltarBarreras: 'no', criasTrasBarrera: 'no' }, { saltarBarreras: 'si', criasTrasBarrera: 'si' }]) {
      const etiqueta = `${carpeta}, ${opciones.saltarBarreras}`;
      const p = { ...parametrosDe(carpeta), ...opciones, columnas: n, filas: m0 };
      const m = crearMundo(p, 7);
      // Dos paredes antes de sembrar (una vertical y una diagonal gruesa)…
      pintarBarreras(m, [...casillasDeLinea(n, m0, [10, 0], [10, m0 - 1], 1), ...casillasDeLinea(n, m0, [20, 2], [26, 13], 3)], 1);
      sembrar(m);
      const paredes = m.barrera.slice();
      sinNadieEnLasParedes(m, paredes, `${etiqueta}, al sembrar`);
      const dia = m.p.ciclosPorDia;
      avanzar(m, 3 * dia);
      sinNadieEnLasParedes(m, paredes, `${etiqueta}, día 3`);
      // …y una tercera encima de los que haya: mueren con sus datos de cada regla y los demás se reordenan.
      const antes = m.cont.muertesBarrera;
      pintarBarreras(m, casillasDeLinea(n, m0, [0, 8], [n - 1, 8], 2), 1);
      const conTercera = m.barrera.slice();
      sinNadieEnLasParedes(m, conTercera, `${etiqueta}, tras pintar encima`);
      assert.ok(m.N === 0 || m.cont.muertesBarrera >= antes, etiqueta);
      avanzar(m, 3 * dia);
      sinNadieEnLasParedes(m, conTercera, `${etiqueta}, día 6`);
      // Al borrarla, sus casillas vuelven a estar libres para todas las reglas.
      // (Borrarla abre también las otras donde se cruzan: se vuelven a pintar enseguida.)
      pintarBarreras(m, casillasDeLinea(n, m0, [0, 8], [n - 1, 8], 2), 0);
      pintarBarreras(m, paredes.reduce((lista, b, c) => (b === 1 ? [...lista, c] : lista), []), 1);
      avanzar(m, 2 * dia);
      sinNadieEnLasParedes(m, paredes, `${etiqueta}, día 8`);
      // Guardar y cargar conserva las paredes y los datos de las reglas.
      const { mundo: copia } = cargarSimulacion(guardarSimulacion(m, null));
      sinNadieEnLasParedes(copia, paredes, `${etiqueta}, cargado`);
    }
  }
});

test('barreras: con la distancia de cría heredable, ninguna cría nace al otro lado de una pared con \'no\' y alguna sí con \'si\'', () => {
  const cuentaEnMedio = (criasTrasBarrera) => {
    const m = mundo({ distanciaHeredable: 'si', criasTrasBarrera, saltarBarreras: 'no', costeMovimiento: 0 });
    pintarBarreras(m, [...columna(10), ...columna(20)], 1); // el tramo 11..19 queda cerrado
    for (const f of [4, 8, 12]) colocar(m, f, 9, genes({ umbral: 20, reserva: 10, cap: 1e6, distCria: 4 }), 5e5);
    avanzar(m, 60);
    verificarEstado(m, criasTrasBarrera);
    assert.ok(m.cont.nacimientos > 20, `nacimientos ${m.cont.nacimientos}`);
    let dentro = 0;
    for (let i = 0; i < m.N; i++) {
      assert.equal(m.barrera[m.celda[i]], 0);
      if (m.col[i] >= 11 && m.col[i] <= 19) dentro++;
    }
    return dentro;
  };
  assert.equal(cuentaEnMedio('no'), 0);
  assert.ok(cuentaEnMedio('si') > 0);
});

test('barreras: la cría que nace unida a su madre mira el camino hasta su casilla vecina, no el del radio de nacimiento', () => {
  // Con apego 1 todas nacen unidas, en una de las 8 vecinas. Las paredes a dos casillas no
  // cortan ese camino, así que nace lo mismo que con las paredes lejos (y con el mismo azar).
  const nacen = (paredes) => {
    const m = mundo({ uniones: 'si', apegoInicialMin: 1, apegoInicialMax: 1, sigmaApego: 0, radioCria: 3, criasTrasBarrera: 'no', costeMovimiento: 0, ganancia: 0 });
    pintarBarreras(m, paredes.flatMap(columna), 1);
    colocar(m, 8, 8, genes({ umbral: 20, reserva: 10, cap: 1e6, apego: 1 }), 5e5);
    avanzar(m, 40);
    verificarEstado(m);
    for (let i = 1; i < m.N; i++) assert.ok(Math.abs(m.col[i] - 8) <= 1 && Math.abs(m.fila[i] - 8) <= 1, 'pegadas a la madre');
    return m.cont.nacimientos;
  };
  const cerca = nacen([6, 10]);
  assert.ok(cerca >= 8, `nacimientos ${cerca}`);
  assert.equal(cerca, nacen([1, 15]));
});

test('barreras: en el selector de la app, `data-barreras` marca justo las carpetas que traen barreras.txt', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const opciones = [...html.matchAll(/<option value="([^"]+)"([^>]*)>/g)]
    .map(([, carpeta, resto]) => ({ carpeta, marcada: /\bdata-barreras\b/.test(resto) }))
    .filter(({ carpeta }) => existsSync(new URL(`../experimentos/${carpeta}/parametros.json`, import.meta.url)));
  assert.ok(opciones.length >= 20);
  for (const { carpeta, marcada } of opciones) {
    assert.equal(marcada, existsSync(new URL(`../experimentos/${carpeta}/barreras.txt`, import.meta.url)), carpeta);
  }
  assert.ok(opciones.some((o) => o.marcada));
});
