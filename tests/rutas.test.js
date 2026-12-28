// Tests de las rutas metabólicas al azar (experimento 17). Lo esperado sale de la ficha
// experimentos/17-rutas-metabolicas/EXPERIMENTO.md, no de la implementación.
// En las simulaciones de poblaciones se usan tablas de la 101 en adelante: las del
// experimento no se exploran en los tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LUZ, ENERGIA, tablaDeRutas, energiaNeta, margenDe, mascaraDe, cuantasRutas, mascaraAlAzar,
  mutarRutas, textoMascara, textoRuta, nombreSustancia,
} from '../js/motor/rutas.js';
import { crearMundo, sembrar, reponerArranque, cambiarParametros, organismoEn } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar } from '../js/motor/azar.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { validar, porDefecto, DEFINICIONES } from '../js/motor/parametros.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana, colocar, energiaTotal } from './ayudas.js';

const BASE17 = JSON.parse(readFileSync(new URL('../experimentos/17-rutas-metabolicas/parametros.json', import.meta.url))).parametros;

const A = 2, B = 3, C = 4;

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);
const todos = (m) => Array.from({ length: m.N }, (_, i) => i);
/** Máscara con las rutas (contando desde 0) que se dicen. */
const mascara = (...rutas) => rutas.reduce((m, r) => (m | (1 << r)) >>> 0, 0);
const reservas = (m, i) => Array.from(m.sustancias.subarray(i * m.intermedias, (i + 1) * m.intermedias));
const ponerReserva = (m, i, s, v) => { m.sustancias[i * m.intermedias + s - 2] = v; };

/** Sobrescribe las primeras rutas de la tabla del mundo con las dadas: [reactivo, producto, rendimiento]. */
function ponerTabla(m, rutas) {
  rutas.forEach(([reactivo, producto, rendimiento], r) => {
    m.tablaRutas.reactivo[r] = reactivo;
    m.tablaRutas.producto[r] = producto;
    m.tablaRutas.rendimiento[r] = rendimiento;
  });
}

/** Mundo mudo con rutas, luz 4 por ciclo y la tabla hecha a mano. */
function aMano(rutas, extra = {}) {
  const m = mundoMudo({
    rutas: 'si', modoLuz: 'uniforme', inclinacion: 0, ganancia: 8, capacidadRuta: 4,
    numeroRutas: rutas.length, rutasTestigo: 2, costeRuta: 0, mutacionRuta: 0, ...extra,
  });
  ponerTabla(m, rutas);
  return m;
}

const poner = (m, mask, { fila = 2, col = 2, energia = 100, cap = 1000, ...extra } = {}) =>
  colocar(m, fila, col, genes({ rutas: mask, cap, ...extra }), energia);

/** Balance de energía con rutas. */
function balance(m, sembrada) {
  const c = m.cont;
  return sembrada + c.energiaRepuestos + c.ingreso + c.ingresoPresas - c.quemaRutas
    - c.gastoFijo - c.movimiento - c.testigos - c.reproduccion - c.recorteCria - c.energiaMuertos;
}

// --- La tabla de rutas -------------------------------------------------------

test('tabla: misma semilla, misma tabla; semillas distintas, tablas distintas', () => {
  assert.deepEqual(tablaDeRutas(101, 6, 24), tablaDeRutas(101, 6, 24));
  const vistas = new Set();
  for (let s = 101; s <= 140; s++) {
    const t = tablaDeRutas(s, 6, 24);
    vistas.add([...t.reactivo, ...t.producto, ...t.rendimiento].join());
  }
  assert.equal(vistas.size, 40);
});

test('tabla: producto distinto del reactivo, sustancias en rango y rendimiento en (0, 1]', () => {
  for (const S of [2, 3, 6, 26]) {
    for (let s = 101; s <= 150; s++) {
      const t = tablaDeRutas(s, S, 32);
      assert.deepEqual([t.nSustancias, t.nRutas, t.reactivo.length, t.producto.length, t.rendimiento.length], [S, 32, 32, 32, 32]);
      for (let r = 0; r < 32; r++) {
        assert.ok(t.reactivo[r] < S && t.producto[r] < S, `S=${S}, semilla ${s}`);
        assert.notEqual(t.producto[r], t.reactivo[r]);
        assert.ok(t.rendimiento[r] > 0 && t.rendimiento[r] <= 1);
      }
    }
  }
});

test('tabla: reactivo entre las 6, producto entre las otras 5 y rendimiento uniforme', () => {
  const reac = Array(6).fill(0), pares = Array.from({ length: 6 }, () => Array(6).fill(0)), tramos = Array(10).fill(0);
  let n = 0;
  for (let s = 101; s < 101 + 2000; s++) {
    const t = tablaDeRutas(s, 6, 24);
    for (let r = 0; r < 24; r++, n++) {
      reac[t.reactivo[r]]++;
      pares[t.reactivo[r]][t.producto[r]]++;
      tramos[Math.min(9, Math.floor(10 * t.rendimiento[r]))]++;
    }
  }
  for (let a = 0; a < 6; a++) {
    assert.ok(Math.abs(reac[a] / n - 1 / 6) < 0.01, `reactivo ${a}: ${reac[a] / n}`);
    for (let b = 0; b < 6; b++) {
      if (a !== b) assert.ok(Math.abs(pares[a][b] / reac[a] - 0.2) < 0.02, `${a} → ${b}: ${pares[a][b] / reac[a]}`);
    }
  }
  for (const k of tramos) assert.ok(Math.abs(k / n - 0.1) < 0.008, `tramo ${k / n}`);
});

test('tabla: no toca el generador del mundo', () => {
  const m = crearMundo(BASE17, 7);
  const antes = Array.from(m.azar);
  tablaDeRutas(987654, 6, 24);
  assert.deepEqual(Array.from(m.azar), antes);
  assert.deepEqual(Array.from(crearMundo({ ...BASE17, semillaRutas: 424242 }, 7).azar), antes);
  assert.deepEqual(Array.from(crearMundo({ ...BASE17, rutas: 'no' }, 7).azar), antes);
  assert.deepEqual(m.tablaRutas, tablaDeRutas(BASE17.semillaRutas, 6, 24));
});

test('nombres y textos: sustancias, rutas y genomas (rutas y testigos desde 0)', () => {
  assert.deepEqual([LUZ, ENERGIA], [0, 1]);
  assert.deepEqual([0, 1, 2, 5].map(nombreSustancia), ['luz', 'energía', 'A', 'D']);
  assert.equal(textoRuta({ reactivo: [0], producto: [2], rendimiento: [0.83] }, 0), 'luz → A (0,83)');
  assert.equal(textoMascara(mascara(3, 7, 15, 24, 27), 24, 4), '3, 7, 15, t0, t3');
  assert.equal(textoMascara(mascara(0), 24, 4), '0');
  assert.equal(cuantasRutas(mascaraDe(32)), 32);
  assert.equal(cuantasRutas(mascara(0, 31)), 2);
});

// --- El metabolismo de un ciclo ----------------------------------------------

test('metabolismo: una ruta luz → energía', () => {
  const m = aMano([[LUZ, ENERGIA, 0.5]]);
  const i = poner(m, mascara(0));
  const sin = poner(m, 0, { col: 6 });
  avanzar(m, 1);
  cerca(m.energia[i], 102);
  cerca(m.energia[sin], 100);
  avanzar(m, 9);
  cerca(m.energia[i], 120);
  cerca(m.cont.ingreso, 20);
  assert.equal(m.cont.desperdicio, 0);
  assert.equal(m.cont.quemaRutas, 0);
});

test('metabolismo: en una cadena, lo producido en un ciclo se usa en el siguiente', () => {
  // En los dos órdenes de la tabla: no puede depender de él.
  for (const rutas of [[[LUZ, A, 0.5], [A, ENERGIA, 0.8]], [[A, ENERGIA, 0.8], [LUZ, A, 0.5]]]) {
    const m = aMano(rutas);
    const i = poner(m, mascara(0, 1));
    avanzar(m, 1);
    cerca(m.energia[i], 100);
    assert.deepEqual(reservas(m, i), [2, 0, 0, 0]);
    avanzar(m, 1);
    cerca(m.energia[i], 101.6);
    assert.deepEqual(reservas(m, i), [2, 0, 0, 0]);
    avanzar(m, 8);
    cerca(m.energia[i], 100 + 9 * 1.6);
  }
});

test('metabolismo: si no hay para todas, se reparten la sustancia a partes iguales', () => {
  const m = aMano([[A, ENERGIA, 1], [A, B, 0.5]]);
  const i = poner(m, mascara(0, 1));
  ponerReserva(m, i, A, 3);
  avanzar(m, 1);
  cerca(m.energia[i], 101.5);
  assert.deepEqual(reservas(m, i), [0, 0.75, 0, 0]);

  const luz = aMano([[LUZ, ENERGIA, 1], [LUZ, B, 0.5]]); // luz 4 para dos rutas de hasta 4
  const j = poner(luz, mascara(0, 1));
  avanzar(luz, 1);
  cerca(luz.energia[j], 102);
  assert.deepEqual(reservas(luz, j), [0, 1, 0, 0]);
});

test('metabolismo: tope capacidadRuta por ruta y ciclo', () => {
  const m = aMano([[A, ENERGIA, 0.5], [A, C, 1]], { capacidadRuta: 1 });
  const i = poner(m, mascara(0, 1));
  ponerReserva(m, i, A, 10);
  avanzar(m, 1);
  cerca(m.energia[i], 100.5);
  assert.deepEqual(reservas(m, i), [8, 0, 1, 0]);
});

test('metabolismo: la luz no se guarda de un ciclo a otro', () => {
  const m = aMano([[LUZ, ENERGIA, 1]], { capacidadRuta: 1 });
  const i = poner(m, mascara(0));
  avanzar(m, 10);
  cerca(m.energia[i], 110);
  cambiarParametros(m, { ganancia: 0 }, DEFINICIONES);
  avanzar(m, 10);
  cerca(m.energia[i], 110);
});

test('metabolismo: una ruta que tiene la energía de reactivo quema reserva', () => {
  const m = aMano([[ENERGIA, A, 0.5]]);
  const i = poner(m, mascara(0));
  avanzar(m, 1);
  cerca(m.energia[i], 96);
  assert.deepEqual(reservas(m, i), [2, 0, 0, 0]);
  avanzar(m, 1);
  cerca(m.energia[i], 92);
  assert.deepEqual(reservas(m, i), [4, 0, 0, 0]);
  cerca(m.cont.quemaRutas, 8);
  assert.equal(m.cont.ingreso, 0);
  assert.equal(m.cont.gastoFijo, 0);

  const dos = aMano([[ENERGIA, A, 1], [ENERGIA, B, 1]]); // reserva 3 para dos rutas
  const j = poner(dos, mascara(0, 1), { energia: 3 });
  avanzar(dos, 1);
  cerca(dos.energia[j], 0);
  assert.deepEqual(reservas(dos, j), [1.5, 1.5, 0, 0]);
});

test('metabolismo: la luz que producen las rutas se pierde', () => {
  const m = aMano([[A, LUZ, 1], [LUZ, ENERGIA, 1]], { ganancia: 0 });
  const i = poner(m, mascara(0, 1));
  ponerReserva(m, i, A, 4);
  avanzar(m, 5);
  cerca(m.energia[i], 100);
  assert.deepEqual(reservas(m, i), [0, 0, 0, 0]);
  assert.equal(m.cont.ingreso, 0);
});

test('metabolismo: lo que no cabe en la reserva de energía es desperdicio', () => {
  const m = aMano([[LUZ, ENERGIA, 0.5]]);
  const i = poner(m, mascara(0), { cap: 100, energia: 99 });
  avanzar(m, 1);
  cerca(m.energia[i], 100);
  cerca(m.cont.ingreso, 1);
  cerca(m.cont.desperdicio, 1);
  avanzar(m, 3);
  cerca(m.cont.ingreso, 1);
  cerca(m.cont.desperdicio, 7);
});

test('metabolismo: ninguna reserva intermedia pasa de la capacidad del organismo', () => {
  const m = aMano([[LUZ, A, 1]]);
  const chico = poner(m, mascara(0), { cap: 6, energia: 1 });
  const grande = poner(m, mascara(0), { col: 6 });
  avanzar(m, 3);
  assert.deepEqual(reservas(m, chico), [6, 0, 0, 0]);
  assert.deepEqual(reservas(m, grande), [12, 0, 0, 0]);
  cerca(m.energia[chico], 1);
  verificarEstado(m);
});

test('metabolismo: las rutas testigo no hacen nada, pero cuestan', () => {
  const m = aMano([[LUZ, ENERGIA, 1]], { costeRuta: 0.5 });
  const i = poner(m, mascara(1, 2)); // bits numeroRutas … numeroRutas + rutasTestigo − 1
  avanzar(m, 4);
  cerca(m.energia[i], 96);
  assert.deepEqual(reservas(m, i), [0, 0, 0, 0]);
  assert.equal(m.cont.ingreso, 0);
  cerca(m.cont.gastoRutas, 4);
});

// --- El coste ----------------------------------------------------------------

test('coste: costeRuta por cada ruta y testigo, por ciclo, dentro del gasto fijo', () => {
  const m = aMano([[A, B, 1], [B, C, 1], [C, A, 1]], { costeRuta: 0.1, mantenimiento: 0.3, costeCapacidad: 0.001 });
  const i = poner(m, mascara(0, 1, 2, 3, 4));
  const j = poner(m, mascara(1), { col: 6 });
  const k = poner(m, 0, { col: 10 });
  cerca(m.gastoFijo[i], 0.3 + 1 + 0.5);
  cerca(m.gastoFijo[j], 0.3 + 1 + 0.1);
  cerca(m.gastoFijo[k], 1.3);
  const o = organismoEn(m, m.celda[i]);
  assert.deepEqual([o.rutas, o.fundador], [31, 0]);
  cerca(o.costeRutas, 0.5);
  assert.deepEqual(o.sustancias, [0, 0, 0, 0]);
  avanzar(m, 10);
  cerca(m.energia[i], 100 - 18);
  cerca(m.cont.gastoRutas, 6);
  cerca(m.cont.gastoFijo, 45);
  cerca(m.cont.gastoCapacidad, 30);

  cambiarParametros(m, { costeRuta: 0.4 }, DEFINICIONES);
  cerca(m.gastoFijo[i], 0.3 + 1 + 2);
  cerca(m.gastoFijo[j], 1.7);
  cerca(m.gastoFijo[k], 1.3);
  avanzar(m, 1);
  cerca(m.cont.gastoRutas, 6 + 2.4);
  cerca(m.cont.gastoFijo, 45 + 3.9 + 2.4);
  verificarEstado(m);
});

test('coste: gastoRutas es parte del gasto fijo pagado, también cuando se comen a alguien antes de su turno', () => {
  // Sin mantenimiento ni coste de capacidad, todo el gasto fijo se debe a las rutas.
  const m = crearMundo({
    ...BASE17, columnas: 24, filas: 16, semillaRutas: 101, capacidades: 'absolutas', frecuenciaAtaque: 1,
    mantenimiento: 0, costeCapacidad: 0, costeRuta: 0.1, ganancia: 0, mortalidad: 0, poblacionArranque: 0,
  }, 3);
  for (let f = 0; f < 16; f++) {
    for (let c = 0; c < 24; c++) {
      const fuerte = (f * 24 + c) % 3 === 0;
      colocar(m, f, c, genes({ rutas: mascara(24, 25), ataque: fuerte ? 90 : 0, defensa: 0, fotosintesis: 0, cap: 1000 }), 500);
    }
  }
  avanzar(m, 20);
  assert.ok(m.N < 24 * 16, `hubo comidos: quedan ${m.N}`);
  cerca(m.cont.gastoRutas, m.cont.gastoFijo);
  cerca(m.cont.gastoCapacidad, 0);
});

// --- Régimen estacionario ----------------------------------------------------

test('régimen estacionario: la ganancia por ciclo coincide con energiaNeta', () => {
  const est = crearAzar(5);
  let positivas = 0, negativas = 0, casos = 0;
  for (let semilla = 101; semilla <= 110; semilla++) {
    const m = mundoMudo({ rutas: 'si', modoLuz: 'uniforme', inclinacion: 0, ganancia: 8, semillaRutas: semilla, costeRuta: 0 });
    const masks = [];
    for (let k = 0; k < 24; k++) {
      // Unos densos (la mitad de las rutas) y otros con pocas (una de cada cuatro).
      const mask = k % 2 === 0 ? mascaraAlAzar(est, 28) : (mascaraAlAzar(est, 28) & mascaraAlAzar(est, 28)) >>> 0;
      masks.push(mask);
      colocar(m, k >> 3, 3 * (k & 7), genes({ rutas: mask, cap: 1e9 }), 1e7);
    }
    avanzar(m, 1500);
    const antes = masks.map((_, i) => m.energia[i]);
    avanzar(m, 100);
    masks.forEach((mask, i) => {
      const neta = energiaNeta(m.tablaRutas, mask, 4, 4);
      const real = (m.energia[i] - antes[i]) / 100;
      assert.ok(Math.abs(real - neta) < 1e-6, `tabla ${semilla}, ${textoMascara(mask, 24, 4)}: ${real} ≠ ${neta}`);
      if (neta > 1e-6) positivas++;
      if (neta < -1e-6) negativas++;
      casos++;
    });
  }
  assert.ok(positivas > 10 && negativas > 10, `${positivas} positivas y ${negativas} negativas de ${casos}`);
});

test('margenDe: la energía neta menos mantenimiento, capacidad, rutas y testigos', () => {
  const t = { nSustancias: 6, nRutas: 2, reactivo: [LUZ, A], producto: [A, ENERGIA], rendimiento: [0.5, 0.8] };
  cerca(energiaNeta(t, 3, 4, 4), 1.6);
  cerca(energiaNeta(t, 1, 4, 4), 0);
  const p = { ganancia: 8, capacidadRuta: 4, mantenimiento: 1, costeCapacidad: 2e-5, costeRuta: 0.1 };
  cerca(margenDe(p, t, mascara(0, 1, 2), 500), 1.6 - 1 - 0.01 - 0.3);
});

// --- Siembra -----------------------------------------------------------------

test('siembra: genomas sorteados, cada ruta y testigo en la mitad; sin reservas; un fundador cada uno', () => {
  const m = crearMundo({ ...BASE17, columnas: 64, filas: 64, semillaRutas: 101, poblacionArranque: 3000 }, 101);
  sembrar(m);
  assert.equal(m.N, 3000);
  assert.equal(m.cont.repuestos, 3000);
  assert.equal(m.cont.clonados, 0);
  assert.equal(m.nFundadores, 3000);
  assert.equal(new Set(m.fundador.subarray(0, m.N)).size, 3000);
  cerca(m.cont.energiaRepuestos, 3000 * 180);
  for (let r = 0; r < 28; r++) {
    let k = 0;
    for (let i = 0; i < m.N; i++) k += (m.rutasDe[i] >>> r) & 1;
    assert.ok(Math.abs(k / m.N - 0.5) < 0.05, `ruta ${r}: ${k / m.N}`);
  }
  for (let i = 0; i < m.N; i++) assert.equal(m.rutasDe[i] >>> 28, 0);
  assert.ok(m.sustancias.every((v) => v === 0));
  verificarEstado(m);
});

// --- Herencia y mutación -------------------------------------------------------

const GENOMA = mascara(0, 3, 4, 9, 17, 24);
const PADRES = 400;

/**
 * 400 progenitores con el mismo genoma que crían en el primer ciclo, con reserva de A = 50.
 * Todas las rutas van de la luz a la energía. Devuelve el mundo y los índices de las crías.
 */
function unaCamada(extra = {}) {
  const m = mundoMudo({
    rutas: 'si', modoLuz: 'uniforme', inclinacion: 0, ganancia: 8, columnas: 60, filas: 60, costeRuta: 0, ...extra,
  }, 9);
  ponerTabla(m, Array(24).fill([LUZ, ENERGIA, 1]));
  for (let k = 0; k < PADRES; k++) {
    const i = colocar(m, 3 * Math.floor(k / 20), 3 * (k % 20), genes({ rutas: GENOMA, umbral: 180, reserva: 70, cap: 500 }), 400);
    ponerReserva(m, i, A, 50);
  }
  avanzar(m, 1);
  const crias = todos(m).slice(PADRES);
  assert.ok(crias.length > 300, `crías ${crias.length}`);
  assert.equal(crias.length, m.cont.nacimientos);
  return { m, crias };
}

const bitsCambiados = (m, crias, ref) => crias.reduce((s, j) => s + cuantasRutas((m.rutasDe[j] ^ ref) >>> 0), 0) / (28 * crias.length);

test('herencia: sin mutación, la cría lleva las rutas y el fundador del progenitor, y ninguna reserva', () => {
  const { m, crias } = unaCamada({ mutacionRuta: 0 });
  for (const j of crias) {
    assert.equal(m.rutasDe[j], GENOMA);
    assert.deepEqual(reservas(m, j), [0, 0, 0, 0]);
  }
  for (let i = 0; i < PADRES; i++) assert.deepEqual(reservas(m, i), [50, 0, 0, 0]);
  assert.equal(m.nFundadores, PADRES);
  const hijos = crias.map((j) => m.fundador[j]);
  assert.equal(new Set(hijos).size, hijos.length, 'cada progenitor cría como mucho una vez, y la cría lleva su fundador');
  assert.ok(hijos.every((f) => f < PADRES));
  verificarEstado(m);
});

test('herencia: la cría es del fundador del progenitor a lo largo de generaciones', () => {
  const m = aMano([[LUZ, ENERGIA, 1], [LUZ, A, 1]], { ganancia: 20 });
  // La segunda ruta comparte la luz con la primera; los bits 2 y 3 son testigos.
  const masks = [mascara(0), mascara(0, 1), mascara(0, 2), mascara(0, 3)];
  masks.forEach((mask, k) => colocar(m, 8, 6 * k, genes({ rutas: mask, umbral: 180, reserva: 70, cap: 500 }), 180));
  avanzar(m, 1500);
  assert.ok(m.cont.nacimientos > 100, `nacimientos ${m.cont.nacimientos}`);
  for (let i = 0; i < m.N; i++) assert.equal(m.rutasDe[i], masks[m.fundador[i]], `organismo ${i}`);
  assert.equal(m.nFundadores, 4);
  verificarEstado(m);
});

test('herencia: con mutación, cada ruta cambia con probabilidad mutacionRuta', () => {
  const { m, crias } = unaCamada({ mutacionRuta: 0.1 });
  const f = bitsCambiados(m, crias, GENOMA);
  assert.ok(Math.abs(f - 0.1) < 0.015, `fracción ${f}`);
});

test('herencia: sin herencia, la cría lleva un genoma al azar con el mismo fundador', () => {
  const { m, crias } = unaCamada({ herenciaRutas: 'no', mutacionRuta: 0 });
  const f = bitsCambiados(m, crias, GENOMA);
  assert.ok(Math.abs(f - 0.5) < 0.025, `fracción ${f}`);
  assert.equal(m.nFundadores, PADRES);
  assert.equal(new Set(crias.map((j) => m.fundador[j])).size, crias.length);
  for (const j of crias) assert.deepEqual(reservas(m, j), [0, 0, 0, 0]);
  verificarEstado(m);
});

test('mutarRutas: con mu = 0 no gasta azar; con mu = 1 cambia todas; la tasa es igual en todas las posiciones', () => {
  const est = crearAzar(3);
  const antes = Array.from(est);
  assert.equal(mutarRutas(GENOMA, 28, 0, est), GENOMA);
  assert.deepEqual(Array.from(est), antes);
  assert.equal(mutarRutas(GENOMA, 28, 1, est), (~GENOMA & mascaraDe(28)) >>> 0);
  assert.equal(mutarRutas(0, 32, 1, est), 0xffffffff);
  for (const nBits of [28, 32]) {
    const veces = Array(32).fill(0);
    const R = 40000;
    for (let k = 0; k < R; k++) {
      const m = mutarRutas(0, nBits, 0.05, est);
      for (let r = 0; r < 32; r++) veces[r] += (m >>> r) & 1;
    }
    for (let r = 0; r < 32; r++) {
      if (r >= nBits) assert.equal(veces[r], 0);
      else assert.ok(Math.abs(veces[r] / R - 0.05) < 6 * Math.sqrt(0.05 / R), `nBits ${nBits}, ruta ${r}: ${veces[r] / R}`);
    }
  }
});

// --- Reposición ----------------------------------------------------------------

function mundo17(extra = {}, semilla = 101) {
  return crearMundo({ ...BASE17, columnas: 24, filas: 16, semillaRutas: 101, poblacionArranque: 40, ...extra }, semilla);
}

const INMORTALES = [mascara(0, 5, 11, 24), mascara(2, 7, 13, 20, 25), mascara(1, 3, 19, 26, 27)];

/**
 * P = 40: cuarenta al azar, que mueren el día 0 (mantenimiento alto), y tres que no mueren,
 * puestos después de sembrar (fundadores 40, 41 y 42). Deja el mundo al final del día 0.
 */
function conInmortales(extra = {}) {
  const m = mundo17({ ganancia: 0, mantenimiento: 5, diasEstablesArranque: 100000, mortalidad: 0, ...extra });
  sembrar(m);
  let k = 0;
  for (let c = 0; k < 3; c++) {
    const i = colocar(m, 2, c, genes({ rutas: INMORTALES[k], cap: 2e9 + k, umbral: 1.5e9 + k, reserva: 70 + k }), 1e9);
    if (i >= 0) k++;
  }
  avanzar(m, 100);
  assert.equal(m.N, 3, 'al final del día 0 solo quedan los tres');
  return m;
}

test('reposición: al sembrar no se clona aunque haya densidadInicial > 0', () => {
  const m = mundo17({ densidadInicial: 0.05 });
  sembrar(m);
  assert.equal(m.cont.clonados, 0);
  assert.equal(m.N, 40);
});

test('reposición: al día siguiente entran n al azar y n clones de los vivos, con sus rutas y sin reservas', () => {
  const m = conInmortales({ mutacionRuta: 0 });
  for (const i of todos(m)) ponerReserva(m, i, A, 77);
  const antes = m.N, rep = m.cont.repuestos, clon = m.cont.clonados, E = m.cont.energiaRepuestos, F = m.nFundadores;
  const n = 40 - antes;
  assert.equal(reponerArranque(m), 2 * n);
  assert.equal(m.cont.repuestos - rep, n);
  assert.equal(m.cont.clonados - clon, n);
  assert.equal(m.N, antes + 2 * n);
  assert.equal(m.nFundadores - F, n, 'cada organismo al azar es un fundador nuevo; los clones no');
  const clones = todos(m).slice(antes).filter((i) => m.fundador[i] < F);
  assert.equal(clones.length, n);
  let entrada = n * 180;
  for (const i of clones) {
    const k = m.fundador[i] - 40;
    assert.equal(m.rutasDe[i], INMORTALES[k]);
    assert.deepEqual([m.cap[i], m.umbral[i], m.reserva[i], m.vel[i]], [2e9 + k, 1.5e9 + k, 70 + k, 0]);
    entrada += m.umbral[i];
  }
  for (const i of todos(m).slice(antes)) assert.deepEqual(reservas(m, i), [0, 0, 0, 0]);
  assert.equal(new Set(clones.map((i) => m.fundador[i])).size, 3, 'se eligen al azar, con repetición');
  cerca(m.cont.energiaRepuestos - E, entrada);
  verificarEstado(m);
});

test('reposición: con clonesArranque = no solo entran organismos al azar', () => {
  const m = conInmortales({ clonesArranque: 'no' });
  const antes = m.N, rep = m.cont.repuestos;
  avanzar(m, 1);
  assert.equal(m.cont.clonados, 0);
  assert.equal(m.cont.repuestos - rep, 40 - antes);
  assert.equal(m.N, 40);
});

test('reposición: el clon muta como en un nacimiento; sin herencia, lleva uno al azar con el mismo fundador', () => {
  for (const [extra, min, max] of [[{ mutacionRuta: 0.1 }, 0.06, 0.14], [{ herenciaRutas: 'no', mutacionRuta: 0 }, 0.42, 0.58]]) {
    const m = conInmortales(extra);
    const antes = m.N, F = m.nFundadores;
    reponerArranque(m);
    const clones = todos(m).slice(antes).filter((i) => m.fundador[i] < F);
    assert.equal(clones.length, 37);
    const d = clones.reduce((s, i) => s + cuantasRutas((m.rutasDe[i] ^ INMORTALES[m.fundador[i] - 40]) >>> 0), 0) / (28 * clones.length);
    assert.ok(d > min && d < max, `distancia ${d}`);
    verificarEstado(m);
  }
});

test('reposición: si no queda nadie vivo no hay clones', () => {
  const m = mundo17({ ganancia: 0, mantenimiento: 1000, diasEstablesArranque: 100000 });
  sembrar(m);
  avanzar(m, 100);
  assert.equal(m.N, 0);
  const rep = m.cont.repuestos, clon = m.cont.clonados;
  avanzar(m, 1);
  assert.equal(m.cont.repuestos - rep, 40);
  assert.equal(m.cont.clonados, clon);
});

test('arranque: no acaba sin ningún nacimiento, por muchos días sin reponer que pasen', () => {
  const m = mundo17({ ganancia: 0, mantenimiento: 0, costeCapacidad: 0, costeRuta: 0, mortalidad: 0, ciclosPorDia: 10, diasEstablesArranque: 3 });
  sembrar(m);
  avanzar(m, 500);
  assert.equal(m.cont.nacimientos, 0);
  assert.equal(m.arranque.activo, true);
  assert.ok(m.arranque.diasSinReponer > 3);
});

test('arranque: el nacimiento tiene que ser posterior a la última reposición', () => {
  const m = mundo17({ poblacionArranque: 10, diasEstablesArranque: 3, clonesArranque: 'no' });
  sembrar(m);
  m.cont.nacimientos = 7; // nacimientos anteriores a la reposición
  m.p.poblacionArranque = 12;
  assert.equal(reponerArranque(m), 2);
  for (let d = 0; d < 10; d++) reponerArranque(m);
  assert.equal(m.arranque.activo, true);
  m.cont.nacimientos++;
  reponerArranque(m);
  assert.equal(m.arranque.activo, false);
});

/** Población que prospera: la tabla 101 con la primera ruta cambiada por luz → energía. */
function prospera(extra = {}, semilla = 101) {
  const m = mundo17({ mutacionRuta: 0.02, mortalidad: 2e-4, ...extra }, semilla);
  ponerTabla(m, [[LUZ, ENERGIA, 0.9]]);
  sembrar(m);
  let k = 0;
  for (let c = 0; k < 4; c++) {
    if (colocar(m, 8, c, genes({ rutas: mascara(0), cap: 500, umbral: 180, reserva: 70 }), 180) >= 0) k++;
  }
  return m;
}

test('arranque: acaba cuando además ha nacido alguien, y después no repone', () => {
  const m = prospera({ diasEstablesArranque: 3, poblacionArranque: 10 });
  avanzar(m, 6000);
  assert.ok(m.cont.nacimientos > 0);
  assert.equal(m.arranque.activo, false);
  const rep = m.cont.repuestos, clon = m.cont.clonados;
  cambiarParametros(m, { mantenimiento: 1000 }, DEFINICIONES);
  avanzar(m, 500);
  assert.equal(m.N, 0);
  assert.equal(m.cont.repuestos, rep);
  assert.equal(m.cont.clonados, clon);
});

test('reposición y rutas: el balance de energía cuadra y no hay fallos de invariantes, durante el arranque y después', () => {
  for (const [dias, activo] of [[100000, true], [3, false]]) {
    const m = prospera({ diasEstablesArranque: dias });
    const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
    for (let k = 0; k < 8; k++) {
      avanzar(m, 400);
      cerca(energiaTotal(m), balance(m, sembrada));
      verificarEstado(m, `k=${k}`);
    }
    assert.equal(m.arranque.activo, activo);
    const c = m.cont;
    assert.ok(c.nacimientos > 0 && c.muertesAzar + c.muertesInanicion > 0);
    assert.ok(c.clonados > 0);
    assert.ok(c.ingreso > 0 && c.quemaRutas > 0 && c.gastoRutas > 0);
    assert.ok(c.gastoRutas < c.gastoFijo);
  }
});

// --- Apagado por defecto y validación ------------------------------------------

test('apagado: por defecto no hay rutas y sus parámetros no cambian nada', () => {
  assert.equal(porDefecto().rutas, 'no');
  const comun = {
    columnas: 32, filas: 16, ganancia: 3, mantenimiento: 0.3, mortalidad: 2e-4, densidadInicial: 0.3,
    sigmaVelocidad: 0.05, velocidadInicialMax: 1, costeMovimiento: 0.002,
  };
  const otros = {
    semillaRutas: 9, sustancias: 3, numeroRutas: 30, rutasTestigo: 2, capacidadRuta: 100, costeRuta: 50,
    mutacionRuta: 0.9, herenciaRutas: 'no', clonesArranque: 'no',
  };
  for (const extra of [{}, { capacidades: 'absolutas', frecuenciaAtaque: 0.3, sigmaCapacidades: 5, poblacionArranque: 100, diasEstablesArranque: 5 }]) {
    const a = mundoMudo({ ...comun, ...extra }, 21);
    const b = mundoMudo({ ...comun, ...extra, ...otros, rutas: 'no' }, 21);
    sembrar(a);
    sembrar(b);
    avanzar(a, 2500);
    avanzar(b, 2500);
    assert.equal(a.rutasDe, null);
    assert.equal(b.rutasDe, null);
    assert.deepEqual(instantanea(b), instantanea(a));
    assert.deepEqual(b.arranque, a.arranque);
    contCercana(b.cont, a.cont);
    assert.equal(a.cont.clonados, 0);
    assert.equal(a.cont.gastoRutas, 0);
    assert.equal(a.cont.quemaRutas, 0);
    assert.ok(a.cont.nacimientos > 0);
  }
});

test('validar: valores por defecto de la ficha, y entre rutas y testigos no pasan de 32', () => {
  const d = porDefecto();
  assert.deepEqual(
    [d.rutas, d.semillaRutas, d.sustancias, d.numeroRutas, d.rutasTestigo, d.capacidadRuta, d.costeRuta, d.mutacionRuta, d.herenciaRutas],
    ['no', 1, 6, 24, 4, 4, 0.1, 0.01, 'si'],
  );
  const p = validar({ numeroRutas: 30, rutasTestigo: 10 });
  assert.deepEqual([p.numeroRutas, p.rutasTestigo], [30, 2]);
  const m = mundoMudo({ rutas: 'si', numeroRutas: 32, rutasTestigo: 4, densidadInicial: 0.3, costeRuta: 0.1, modoLuz: 'uniforme', ganancia: 8 });
  assert.equal(m.p.rutasTestigo, 0);
  sembrar(m);
  assert.ok(todos(m).some((i) => m.rutasDe[i] >= 0x80000000), 'la ruta 31 también se sortea');
  avanzar(m, 5);
  verificarEstado(m);
});

// --- Determinismo y guardado ---------------------------------------------------

function det(trozos, semilla = 105, extra = {}) {
  const m = prospera(extra, semilla);
  for (const t of trozos) avanzar(m, t);
  return m;
}

const estado = (m) => ({
  ...instantanea(m),
  rutas: Array.from(m.rutasDe.subarray(0, m.N)),
  sustancias: Array.from(m.sustancias.subarray(0, m.N * m.intermedias)),
  costes: Array.from(m.costeRutas.subarray(0, m.N)),
  fundador: Array.from(m.fundador.subarray(0, m.N)),
  nFundadores: m.nFundadores,
  arranque: { ...m.arranque },
});

test('determinismo: misma semilla, mismo resultado', () => {
  const a = det([3000]);
  assert.ok(a.cont.nacimientos > 0 && a.cont.clonados > 0);
  assert.ok(estado(a).sustancias.some((v) => v > 0));
  assert.deepEqual(estado(det([3000])), estado(a));
  assert.notDeepEqual(estado(det([3000], 106)).rutas, estado(a).rutas);
});

test('determinismo: trocear avanzar da el mismo estado', () => {
  for (const extra of [{}, { diasEstablesArranque: 3 }]) {
    const ref = det([600], 105, extra);
    for (const [nombre, trozos] of [['1', Array(600).fill(1)], ['7', [...Array(85).fill(7), 5]]]) {
      const m = det(trozos, 105, extra);
      assert.deepEqual(estado(m), estado(ref), `de ${nombre} en ${nombre} ${JSON.stringify(extra)}`);
      contCercana(m.cont, ref.cont);
    }
  }
});

test('guardar y cargar a mitad continúa exactamente igual', () => {
  for (const extra of [{}, { diasEstablesArranque: 3 }, { semillaRutas: 117, numeroRutas: 30, rutasTestigo: 2 }]) {
    const a = det([1530], 112, extra);
    const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
    // La tabla sale de la semilla: el cambio hecho a mano en la primera ruta hay que repetirlo.
    assert.deepEqual(b.tablaRutas, tablaDeRutas(a.p.semillaRutas, 6, a.p.numeroRutas));
    ponerTabla(b, [[LUZ, ENERGIA, 0.9]]);
    assert.deepEqual(estado(b), estado(a), 'recién cargado');
    assert.ok(estado(a).sustancias.some((v) => v > 0));
    avanzar(a, 1500);
    avanzar(b, 1500);
    assert.deepEqual(estado(b), estado(a), JSON.stringify(extra));
    contCercana(b.cont, a.cont);
    verificarEstado(b);
  }
});

// --- Combinación con otros mecanismos (humo) -------------------------------------

test('combinación: rutas con capacidades absolutas y con cromosoma cuadran el balance y los invariantes', () => {
  for (const extra of [{ capacidades: 'absolutas', frecuenciaAtaque: 0.3 }, { cromosoma: 'si' }]) {
    const m = mundo17({ ganancia: 20, mortalidad: 2e-4, mutacionRuta: 0.02, diasEstablesArranque: 100000, ...extra });
    ponerTabla(m, [[LUZ, ENERGIA, 0.9]]);
    sembrar(m);
    let k = 0;
    for (let c = 0; k < 8; c++) {
      const i = colocar(m, 8, c, genes({
        rutas: mascara(0), cap: 500, umbral: 180, reserva: 70, fotosintesis: 100, ataque: 0, defensa: 0,
        ...(extra.cromosoma ? { cromosoma: '10241023100201103'.padEnd(150, '3') } : {}),
      }), 180);
      if (i >= 0) k++;
    }
    const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
    for (let t = 0; t < 5; t++) {
      avanzar(m, 300);
      cerca(energiaTotal(m), balance(m, sembrada));
      verificarEstado(m, `${JSON.stringify(extra)} t=${t}`);
    }
    assert.ok(m.cont.nacimientos > 0 && m.cont.ingreso > 0, `${JSON.stringify(extra)}: ${m.cont.nacimientos} nacimientos`);
  }
});

// --- Replicabilidad --------------------------------------------------------------

// Como la de tests/cromosoma.test.js: la base del experimento, un rato en un tablero
// pequeño, tiene que dar lo mismo que cuando se guardó (2026-12-25, Node 26.5.0).
// Con la tabla 101. `genomas` y `reservas` resumen el estado de todos los vivos.
test('replicabilidad: el experimento 17 da lo mismo que cuando se guardó', () => {
  const m = crearMundo({ ...BASE17, columnas: 32, filas: 16, poblacionArranque: 60, semillaRutas: 101 }, 7);
  sembrar(m);
  avanzar(m, 4000);
  let genomas = 0;
  for (let i = 0; i < m.N; i++) genomas = (Math.imul(genomas, 31) + m.rutasDe[i]) | 0;
  let suma = 0;
  for (let k = 0; k < m.N * m.intermedias; k++) suma += m.sustancias[k];
  assert.deepEqual({
    N: m.N,
    azar: Array.from(m.azar),
    nacimientos: m.cont.nacimientos,
    muertes: m.cont.muertesInanicion + m.cont.muertesAzar,
    repuestos: m.cont.repuestos,
    clonados: m.cont.clonados,
    fundadores: m.nFundadores,
    genomas,
    reservas: Math.round(suma * 1000),
    ingreso: Math.round(m.cont.ingreso * 1000),
    quema: Math.round(m.cont.quemaRutas * 1000),
    arranqueActivo: m.arranque.activo,
  }, {
    N: 511,
    azar: [1165949828, -1449841096, -419723738, 1150324],
    nacimientos: 558,
    muertes: 467,
    repuestos: 240,
    clonados: 180,
    fundadores: 240,
    genomas: -150822768,
    reservas: 3363517,
    ingreso: 3368374197,
    quema: 280763748,
    arranqueActivo: false,
  });
});
