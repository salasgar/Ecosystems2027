// Tests del experimento 6 (ataque, fotosíntesis y defensa que suman 100). Se han escrito a partir de
// las reglas de experimentos/06-ataque-fotosintesis-defensa/EXPERIMENTO.md y de ESPECIFICACION.md,
// no del código del motor: son una comprobación independiente de que el motor cumple lo prometido.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearMundo, sembrar, colocar, energiaTotal, reponerArranque, recalcularDerivados,
} from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import {
  bitsDistintos, rebotar, TOTAL_CAPACIDADES, BITS_PARENTESCO, UMBRAL_PARENTESCO_MAX,
} from '../js/motor/capacidades.js';
import { Registro, avanzarConRegistro, ESCALARES, indiceEscalar } from '../js/motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana } from './ayudas.js';

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);
const DIA_POLAR_NORTE = 89; // fila 0 con sol de medianoche todos los ciclos (solsticio de junio)

/** Parámetros de un mundo de ataque: sin luz ni gastos, se ataca en cada ciclo. */
const ATAQUE = { capacidades: 'absolutas', frecuenciaAtaque: 1, aprovechamientoPresa: 0.5 };

/** Avanza ciclo a ciclo hasta que haya menos de `n` organismos (o se agoten los ciclos). Devuelve los ciclos gastados. */
function hasta(m, n, max = 600) {
  let c = 0;
  while (m.N >= n && c < max) { avanzar(m, 1); c++; }
  return c;
}

/** Dos vecinos (atacante en (fila, col), presa desplazada (df, dc)). Devuelve las casillas de ambos. */
function pareja(m, ga, gp, Ea, Ep, fila = 8, col = 5, df = 0, dc = 1) {
  const f2 = fila + df;
  const c2 = (col + dc + m.n) % m.n;
  const a = colocar(m, fila, col, genes({ ataque: 0, ...ga }), Ea);
  const p = colocar(m, f2, c2, genes({ ataque: 0, ...gp }), Ep);
  assert.ok(a >= 0 && p >= 0);
  return { a: m.celda[a], p: m.celda[p] };
}

const OFFSETS_8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

// ---------------------------------------------------------------------------------------------
// 0. Utilidades de capacidades.js (caja negra)
// ---------------------------------------------------------------------------------------------

test('capacidades: constantes del modelo', () => {
  assert.equal(TOTAL_CAPACIDADES, 100);
  assert.equal(BITS_PARENTESCO, 32);
  assert.equal(UMBRAL_PARENTESCO_MAX, 33);
});

test('parentesco: bitsDistintos cuenta los bits en que difieren dos cadenas de 32 bits', () => {
  assert.equal(bitsDistintos(0, 0), 0);
  assert.equal(bitsDistintos(0xDEADBEEF, 0xDEADBEEF), 0);
  assert.equal(bitsDistintos(0, 1), 1);
  assert.equal(bitsDistintos(0b1010, 0b0110), 2);
  assert.equal(bitsDistintos(0, 0xFFFFFFFF), 32);
  assert.equal(bitsDistintos(0xFFFFFFFF, 0), 32);
  // El bit 31 cuenta como cualquier otro (cuidado con los enteros con signo de JS).
  assert.equal(bitsDistintos(0x80000000, 0), 1);
  assert.equal(bitsDistintos(0, 0x80000000), 1);
  assert.equal(bitsDistintos(0x80000000, 0x7FFFFFFF), 32);
  assert.equal(bitsDistintos(0xFFFFFFFF, 0x7FFFFFFF), 1);
  assert.equal(bitsDistintos(0x80000001, 0x00000001), 1);
  // Simetría y resultado en 0..32 con cadenas al azar.
  let s = 12345;
  const sig = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s; };
  for (let k = 0; k < 200; k++) {
    const a = sig(), b = sig();
    assert.equal(bitsDistintos(a, b), bitsDistintos(b, a));
    const d = bitsDistintos(a, b);
    assert.ok(Number.isInteger(d) && d >= 0 && d <= 32);
    assert.equal(bitsDistintos(a, a), 0);
    assert.equal(bitsDistintos(a, (~a) >>> 0), 32);
  }
});

test('capacidades: rebotar refleja hacia dentro del intervalo [0, tope]', () => {
  assert.equal(rebotar(5, 100), 5);
  assert.equal(rebotar(0, 100), 0);
  assert.equal(rebotar(100, 100), 100);
  cerca(rebotar(-3, 100), 3);
  cerca(rebotar(105, 100), 95);
  cerca(rebotar(-0.25, 33), 0.25);
  cerca(rebotar(34.5, 33), 31.5);
});

// ---------------------------------------------------------------------------------------------
// 1. Apagado: capacidades = no no cambia nada
// ---------------------------------------------------------------------------------------------

test('apagado: con capacidades = no nadie ataca aunque tenga ataque, y la luz no depende de la fotosíntesis', () => {
  const m = mundoMudo({ capacidades: 'no', frecuenciaAtaque: 1, filas: 8, ganancia: 2, diaInicial: DIA_POLAR_NORTE }, 3);
  const a = colocar(m, 0, 5, genes({ ataque: 100, defensa: 0, cap: 1e6 }), 10);
  const p = colocar(m, 0, 6, genes({ ataque: 0, defensa: 0, cap: 1e6 }), 10);
  const q = colocar(m, 0, 10, genes({ ataque: 0, defensa: 100, cap: 1e6 }), 10);
  avanzar(m, 50);
  assert.equal(m.N, 3);
  assert.equal(m.cont.muertesDepredacion, 0);
  assert.equal(m.cont.encuentros, 0);
  assert.equal(m.cont.perdonados, 0);
  assert.equal(m.cont.ingresoPresas, 0);
  // Mismo ingreso con fotosíntesis 0 (ataque 100), 100 o 0 (defensa 100): 2 por ciclo.
  for (const i of [a, p, q]) cerca(m.energia[i], 10 + 2 * 50);
  verificarEstado(m);
});

// ---------------------------------------------------------------------------------------------
// 2. La luz
// ---------------------------------------------------------------------------------------------

test('luz absolutas: el ingreso por ciclo es ganancia · F/100 (F = 100, 50, 0)', () => {
  const m = mundoMudo({ capacidades: 'absolutas', frecuenciaAtaque: 0, filas: 8, ganancia: 2, diaInicial: DIA_POLAR_NORTE }, 3);
  const planta = colocar(m, 0, 2, genes({ cap: 1e6, ataque: 0, defensa: 0 }), 10);
  const mixto = colocar(m, 0, 8, genes({ cap: 1e6, ataque: 25, defensa: 25 }), 10);
  const fiera = colocar(m, 0, 14, genes({ cap: 1e6, ataque: 0, defensa: 100 }), 10);
  const fiera2 = colocar(m, 0, 20, genes({ cap: 1e6, ataque: 100, defensa: 0 }), 10);
  assert.equal(m.fotosintesis[planta], 100);
  assert.equal(m.fotosintesis[mixto], 50);
  assert.equal(m.fotosintesis[fiera], 0);
  avanzar(m, 1);
  cerca(m.energia[planta], 10 + 2);
  cerca(m.energia[mixto], 10 + 1);
  cerca(m.energia[fiera], 10);
  cerca(m.energia[fiera2], 10);
  avanzar(m, 19);
  cerca(m.energia[planta], 10 + 2 * 20);
  cerca(m.energia[mixto], 10 + 1 * 20);
  cerca(m.energia[fiera], 10);
  cerca(m.cont.ingreso, 2 * 20 + 1 * 20);
});

test('luz proporcionales: ingreso = ganancia · (F/100) · (E/E₀) con la E del principio del turno', () => {
  const E0 = 100;
  const m = mundoMudo({ capacidades: 'proporcionales', frecuenciaAtaque: 0, reservaReferencia: E0, filas: 8, ganancia: 2, diaInicial: DIA_POLAR_NORTE }, 3);
  const a = colocar(m, 0, 2, genes({ cap: 1e6, ataque: 0, defensa: 0 }), 200); // F = 100
  const b = colocar(m, 0, 8, genes({ cap: 1e6, ataque: 30, defensa: 20 }), 50); // F = 50
  const c = colocar(m, 0, 14, genes({ cap: 1e6, ataque: 0, defensa: 100 }), 300); // F = 0
  let ea = 200, eb = 50;
  for (let k = 0; k < 12; k++) {
    avanzar(m, 1);
    ea += 2 * 1.0 * (ea / E0);
    eb += 2 * 0.5 * (eb / E0);
    cerca(m.energia[a], ea, 1e-9, `ciclo ${k} a`);
    cerca(m.energia[b], eb, 1e-9, `ciclo ${k} b`);
    cerca(m.energia[c], 300);
  }
  // Un organismo con E = E₀ recibe lo mismo que con las cifras tal cual; con el doble, el doble.
  const q = mundoMudo({ capacidades: 'proporcionales', frecuenciaAtaque: 0, reservaReferencia: 100, filas: 8, ganancia: 2, diaInicial: DIA_POLAR_NORTE }, 3);
  const x = colocar(q, 0, 2, genes({ cap: 1e6 }), 100);
  const y = colocar(q, 0, 8, genes({ cap: 1e6 }), 200);
  avanzar(q, 1);
  cerca(q.energia[x] - 100, 2);
  cerca(q.energia[y] - 200, 4);
});

test('luz: el tope de la capacidad se respeta en absolutas y en proporcionales', () => {
  for (const modo of ['absolutas', 'proporcionales']) {
    const m = mundoMudo({ capacidades: modo, frecuenciaAtaque: 0, filas: 8, ganancia: 5, diaInicial: DIA_POLAR_NORTE }, 3);
    const i = colocar(m, 0, 2, genes({ cap: 11 }), 10);
    avanzar(m, 5);
    assert.equal(m.energia[i], 11, modo);
    assert.ok(m.cont.desperdicio > 0, modo);
    verificarEstado(m, modo);
  }
});

// ---------------------------------------------------------------------------------------------
// 3. El ataque (absolutas)
// ---------------------------------------------------------------------------------------------

test('ataque: se come si A > D′; no con A = D′ ni con A < D′', () => {
  const casos = [[50, 49, true], [50, 49.99, true], [50, 0, true], [50, 50, false], [50, 50.01, false], [50, 51, false], [10, 90, false]];
  for (const [A, D, come] of casos) {
    const m = mundoMudo({ ...ATAQUE, filas: 16 }, 5);
    const { a } = pareja(m, { ataque: A }, { defensa: D }, 50, 80);
    hasta(m, 2, 500);
    if (come) {
      assert.equal(m.N, 1, `A=${A} D′=${D} debía comerse`);
      assert.equal(m.cont.muertesDepredacion, 1);
      assert.equal(m.celda[0], a);
    } else {
      assert.equal(m.N, 2, `A=${A} D′=${D} no debía comerse`);
      assert.equal(m.cont.muertesDepredacion, 0);
      assert.ok(m.cont.encuentros > 0, 'sí hay encuentros (8 casillas, 500 ciclos)');
    }
    verificarEstado(m);
  }
});

test('ataque: con A = 0 nunca ataca, aunque la presa no tenga defensa', () => {
  const m = mundoMudo({ ...ATAQUE }, 5);
  pareja(m, { ataque: 0, defensa: 0 }, { ataque: 0, defensa: 0 }, 50, 80);
  avanzar(m, 800);
  assert.equal(m.N, 2);
  assert.equal(m.cont.encuentros, 0);
  assert.equal(m.cont.muertesDepredacion, 0);
});

test('ataque: el atacante gana aprovechamientoPresa · E′, la presa sale de la rejilla y los contadores cuadran', () => {
  const m = mundoMudo({ ...ATAQUE, aprovechamientoPresa: 0.4 }, 7);
  const { a, p } = pareja(m, { ataque: 60, cap: 1000 }, { defensa: 10, cap: 1000 }, 50, 80);
  const antes = energiaTotal(m);
  hasta(m, 2);
  assert.equal(m.N, 1);
  assert.equal(m.celda[0], a);
  assert.equal(m.rejilla[p], -1, 'la casilla de la presa queda libre');
  assert.equal(m.rejilla[a], 0);
  cerca(m.energia[0], 50 + 0.4 * 80);
  assert.equal(m.cont.muertesDepredacion, 1);
  assert.equal(m.cont.encuentros, 1);
  assert.equal(m.cont.perdonados, 0);
  cerca(m.cont.ingresoPresas, 0.4 * 80);
  cerca(m.cont.energiaMuertos, 80); // la energía de la presa va a energiaMuertos
  assert.equal(m.cont.muertesInanicion + m.cont.muertesAzar, 0);
  cerca(energiaTotal(m), antes - 80 + 0.4 * 80);
  verificarEstado(m);
});

test('ataque: el atacante no pasa de su capacidad y ingresoPresas cuenta lo que de verdad ganó', () => {
  const m = mundoMudo({ ...ATAQUE, aprovechamientoPresa: 0.5 }, 7);
  pareja(m, { ataque: 60, cap: 60 }, { defensa: 10, cap: 1000 }, 50, 100);
  const antes = energiaTotal(m);
  hasta(m, 2);
  assert.equal(m.N, 1);
  assert.equal(m.energia[0], 60);
  // Balance: la ficha pide que energía total = … + ingresoPresas − energiaMuertos.
  cerca(energiaTotal(m), antes + m.cont.ingresoPresas - m.cont.energiaMuertos);
  cerca(m.cont.ingresoPresas, 10);
});

test('ataque: se ataca a las 8 casillas vecinas y a ninguna más lejana', () => {
  for (const [df, dc] of OFFSETS_8) {
    const m = mundoMudo({ ...ATAQUE }, 11);
    pareja(m, { ataque: 50 }, { defensa: 0 }, 50, 50, 8, 10, df, dc);
    hasta(m, 2);
    assert.equal(m.N, 1, `vecino (${df}, ${dc})`);
  }
  for (let df = -2; df <= 2; df++) for (let dc = -2; dc <= 2; dc++) {
    if (Math.max(Math.abs(df), Math.abs(dc)) !== 2) continue;
    const m = mundoMudo({ ...ATAQUE }, 11);
    pareja(m, { ataque: 50 }, { defensa: 0 }, 50, 50, 8, 10, df, dc);
    avanzar(m, 400);
    assert.equal(m.N, 2, `a distancia (${df}, ${dc}) no se come`);
    assert.equal(m.cont.encuentros, 0);
  }
});

test('ataque: atraviesa la costura del cilindro y no hay vecinos al otro lado de los polos', () => {
  // Costura: columna 0 con la última, en los dos sentidos.
  for (const [colA, dc] of [[0, -1], [23, 1]]) {
    const m = mundoMudo({ ...ATAQUE }, 13);
    pareja(m, { ataque: 50 }, { defensa: 0 }, 50, 50, 8, colA, 0, dc);
    hasta(m, 2);
    assert.equal(m.N, 1, `costura desde la columna ${colA}`);
  }
  // Diagonales por la costura.
  for (const [df, dc] of [[-1, -1], [1, -1]]) {
    const m = mundoMudo({ ...ATAQUE }, 13);
    pareja(m, { ataque: 50 }, { defensa: 0 }, 50, 50, 8, 0, df, dc);
    hasta(m, 2);
    assert.equal(m.N, 1);
  }
  // Polos: la fila 0 y la última (15) NO son vecinas.
  for (const [fa, fp] of [[0, 15], [15, 0]]) {
    for (const dc of [-1, 0, 1]) {
      const m = mundoMudo({ ...ATAQUE }, 13);
      pareja(m, { ataque: 100 }, { defensa: 0 }, 50, 50, fa, 5, fp - fa, dc);
      avanzar(m, 400);
      assert.equal(m.N, 2, `polo ${fa}→${fp}`);
      assert.equal(m.cont.encuentros, 0);
    }
  }
  // Pegado al polo sí se ataca al vecino de dentro, y solo con los intentos que caen dentro.
  const m = mundoMudo({ ...ATAQUE }, 13);
  pareja(m, { ataque: 50 }, { defensa: 0 }, 50, 50, 0, 5, 1, 0);
  hasta(m, 2);
  assert.equal(m.N, 1);
});

test('ataque: un organismo sin vecinos no tiene encuentros; con frecuenciaAtaque = 0 no pasa nada', () => {
  const m = mundoMudo({ ...ATAQUE }, 17);
  colocar(m, 8, 5, genes({ ataque: 100 }), 50);
  colocar(m, 3, 15, genes({ ataque: 100 }), 50);
  avanzar(m, 300);
  assert.equal(m.N, 2);
  assert.equal(m.cont.encuentros, 0);
  assert.equal(m.cont.muertesDepredacion, 0);

  const q = mundoMudo({ ...ATAQUE, frecuenciaAtaque: 0 }, 17);
  pareja(q, { ataque: 100 }, { defensa: 0 }, 50, 50);
  avanzar(q, 1000);
  assert.equal(q.N, 2);
  assert.equal(q.cont.encuentros, 0);
  assert.equal(q.cont.muertesDepredacion, 0);
});

test('ataque: con frecuencia 0,25 cada atacante prueba una casilla de 8: se come a su vecino con probabilidad ≈ 0,25/8 por ciclo', () => {
  const frec = 0.25;
  let parejas = 0, comidas = 0;
  for (let semilla = 1; semilla <= 60; semilla++) {
    const m = mundoMudo({ ...ATAQUE, frecuenciaAtaque: frec }, semilla);
    // Parejas aisladas: atacante y presa contiguos; separación ≥ 2 casillas entre parejas.
    for (let f = 0; f < 16; f += 2) for (let c = 0; c < 24; c += 3) {
      colocar(m, f, c, genes({ ataque: 50 }), 50);
      colocar(m, f, c + 1, genes({ ataque: 0, defensa: 0 }), 50);
      parejas++;
    }
    const antes = m.N;
    avanzar(m, 1);
    comidas += antes - m.N;
    assert.equal(m.cont.muertesDepredacion, antes - m.N);
  }
  const p = frec / 8;
  const sd = Math.sqrt((p * (1 - p)) / parejas);
  assert.ok(Math.abs(comidas / parejas - p) < 5 * sd, `fracción ${comidas / parejas} vs ${p} (±${5 * sd})`);
});

// ---------------------------------------------------------------------------------------------
// 4. Proporcionales
// ---------------------------------------------------------------------------------------------

test('proporcionales: se come si A·E > D′·E′ (estricto)', () => {
  // A = 40, D′ = 20. Atacante con E = 50: A·E = 2000.
  const casos = [[50, 100, false], [51, 100, true], [49, 100, false], [50, 99, true], [50, 101, false]];
  for (const [Ea, Ep, come] of casos) {
    const m = mundoMudo({ ...ATAQUE, capacidades: 'proporcionales' }, 19);
    pareja(m, { ataque: 40 }, { defensa: 20 }, Ea, Ep);
    hasta(m, 2);
    assert.equal(m.N, come ? 1 : 2, `E=${Ea} E′=${Ep}`);
    if (!come) assert.equal(m.cont.muertesDepredacion, 0);
  }
});

test('proporcionales: un mismo par de genes da resultados opuestos según quién tenga más reserva', () => {
  for (const grandeALaIzquierda of [true, false]) {
    const m = mundoMudo({ ...ATAQUE, capacidades: 'proporcionales', aprovechamientoPresa: 0.5 }, 21);
    const g = { ataque: 50, defensa: 30, cap: 1000 };
    const [Ei, Ed] = grandeALaIzquierda ? [100, 10] : [10, 100];
    pareja(m, g, g, Ei, Ed);
    hasta(m, 2);
    assert.equal(m.N, 1);
    cerca(m.energia[0], 100 + 0.5 * 10, 1e-9, 'sobrevive el grande y gana la mitad del pequeño');
    assert.equal(m.cont.muertesDepredacion, 1);
  }
  // En absolutas, con los mismos genes, también se come uno (A > D′), pero ya no depende de la reserva.
  const m = mundoMudo({ ...ATAQUE, capacidades: 'absolutas' }, 21);
  const g = { ataque: 50, defensa: 30, cap: 1000 };
  pareja(m, g, g, 100, 10);
  hasta(m, 2);
  assert.equal(m.N, 1);
});

// ---------------------------------------------------------------------------------------------
// 5. Parentesco
// ---------------------------------------------------------------------------------------------

/** Cadena que difiere en exactamente k bits de 0 (incluye el bit 31 cuando k ≥ 1). */
function cadenaConBits(k) {
  return k === 0 ? 0 : (0x80000000 | (2 ** (k - 1) - 1)) >>> 0;
}

function ataquePariente(u, k, parentesco = 'si') {
  const m = mundoMudo({ ...ATAQUE, parentesco }, 23);
  const c = cadenaConBits(k);
  assert.equal(bitsDistintos(0, c), k);
  pareja(m, { ataque: 50, parentesco: 0, umbralParentesco: u }, { defensa: 0, parentesco: c }, 50, 50);
  avanzar(m, 400);
  return m;
}

test('parentesco: con umbral 0 se ataca incluso a una copia exacta (grado 0)', () => {
  const m = ataquePariente(0, 0);
  assert.equal(m.N, 1);
  assert.equal(m.cont.perdonados, 0);
});

test('parentesco: grado menor que el umbral no se ataca y cuenta como encuentro y como perdonado', () => {
  for (const [u, k] of [[0.5, 0], [2.5, 1], [2.5, 2], [2, 1], [16, 15], [33, 32], [32.5, 32]]) {
    const m = ataquePariente(u, k);
    assert.equal(m.N, 2, `umbral ${u}, grado ${k}`);
    assert.equal(m.cont.muertesDepredacion, 0);
    assert.ok(m.cont.perdonados > 0, `umbral ${u}, grado ${k}: hubo encuentros`);
    assert.equal(m.cont.perdonados, m.cont.encuentros, 'todos los encuentros se perdonaron');
  }
});

test('parentesco: grado mayor o igual que el umbral sí se ataca', () => {
  for (const [u, k] of [[0.5, 1], [2.5, 3], [2, 2], [2, 5], [16, 16], [32, 32], [0, 32]]) {
    const m = ataquePariente(u, k);
    assert.equal(m.N, 1, `umbral ${u}, grado ${k}`);
    assert.equal(m.cont.muertesDepredacion, 1);
    assert.equal(m.cont.perdonados, 0);
    assert.equal(m.cont.encuentros, 1);
  }
});

test('parentesco: con parentesco = no el umbral y la cadena no pintan nada', () => {
  for (const [u, k] of [[33, 0], [2.5, 2], [20, 1]]) {
    const m = ataquePariente(u, k, 'no');
    assert.equal(m.N, 1, `umbral ${u}, grado ${k}`);
    assert.equal(m.cont.perdonados, 0);
  }
});

// ---------------------------------------------------------------------------------------------
// 6. Herencia y mutación
// ---------------------------------------------------------------------------------------------

/**
 * Muchos progenitores iguales y separados. En un ciclo cada uno tiene exactamente una cría
 * (las crías no actúan el ciclo en que nacen). Devuelve las crías: índices ≥ nº de progenitores.
 */
function criasDirectas(extra, g, semillas = 12) {
  const crias = [];
  for (let semilla = 1; semilla <= semillas; semilla++) {
    const m = mundoMudo({ capacidades: 'absolutas', frecuenciaAtaque: 0, radioCria: 1, ...extra }, semilla);
    for (let f = 1; f < 15; f += 3) for (let c = 0; c < 24; c += 3) {
      colocar(m, f, c, genes({ umbral: 10, reserva: 20, cap: 1000, ...g }), 500);
    }
    const progenitores = m.N;
    avanzar(m, 1);
    assert.equal(m.N, 2 * progenitores, 'cada progenitor tiene una cría');
    for (let i = progenitores; i < m.N; i++) {
      crias.push({
        A: m.ataque[i], F: m.fotosintesis[i], D: m.defensa[i],
        cad: m.parentesco[i], umbral: m.umbralParentesco[i], cap: m.cap[i],
      });
    }
  }
  return crias;
}

test('herencia: con sigmaCapacidades = 0 las crías heredan el reparto exacto', () => {
  const crias = criasDirectas({ sigmaCapacidades: 0 }, { ataque: 30, defensa: 20 });
  assert.ok(crias.length >= 400);
  for (const c of crias) {
    cerca(c.A, 30, 1e-12); cerca(c.D, 20, 1e-12); cerca(c.F, 50, 1e-12);
  }
});

test('herencia: cada cría cambia dos capacidades como mucho (la tercera no) y suma 100 sin negativos', () => {
  for (const sigma of [0.5, 5, 30]) {
    const crias = criasDirectas({ sigmaCapacidades: sigma }, { ataque: 30, defensa: 20 });
    const sinCambio = { A: 0, F: 0, D: 0 };
    for (const c of crias) {
      assert.ok(c.A >= 0 && c.F >= 0 && c.D >= 0, `negativo con σ=${sigma}: ${c.A}, ${c.F}, ${c.D}`);
      assert.ok(Math.abs(c.A + c.F + c.D - 100) < 1e-9, `suma ${c.A + c.F + c.D}`);
      const igual = [['A', 30], ['F', 50], ['D', 20]].filter(([k, v]) => Math.abs(c[k] - v) < 1e-12).map(([k]) => k);
      assert.ok(igual.length >= 1, `σ=${sigma}: cambian las tres (${c.A}, ${c.F}, ${c.D})`);
      if (igual.length === 1) sinCambio[igual[0]]++;
    }
    if (sigma === 5) {
      // Las tres parejas (A-F, D-F, A-D) salen, cada una más o menos 1/3 de las veces.
      const n = crias.length;
      for (const k of ['A', 'F', 'D']) {
        assert.ok(Math.abs(sinCambio[k] / n - 1 / 3) < 0.1, `pareja que deja ${k} quieta: ${sinCambio[k]}/${n}`);
      }
    }
  }
});

test('herencia: desde una planta pura (borde) o un reparto extremo, nunca salen negativos con σ grande', () => {
  for (const g of [{ ataque: 0, defensa: 0 }, { ataque: 100, defensa: 0 }, { ataque: 0, defensa: 100 }, { ataque: 50, defensa: 50 }]) {
    for (const c of criasDirectas({ sigmaCapacidades: 30 }, g, 4)) {
      assert.ok(c.A >= 0 && c.F >= 0 && c.D >= 0, `${JSON.stringify(g)} → ${c.A}, ${c.F}, ${c.D}`);
      assert.ok(Math.abs(c.A + c.F + c.D - 100) < 1e-9);
    }
  }
});

test('herencia con parentesco: la cadena de cada cría directa difiere en exactamente 1 bit y el umbral queda en [0, 33]', () => {
  const cad = 0xDEADBEEF;
  for (const sigmaU of [0, 0.5, 10, 33]) {
    const crias = criasDirectas({ parentesco: 'si', sigmaUmbralParentesco: sigmaU }, { parentesco: cad, umbralParentesco: 1 });
    let cambiaUmbral = 0;
    const bits = new Set();
    for (const c of crias) {
      assert.equal(bitsDistintos(c.cad, cad), 1, 'un solo bit');
      assert.ok(c.umbral >= 0 && c.umbral <= 33, `umbral ${c.umbral}`);
      if (c.umbral !== 1) cambiaUmbral++;
      bits.add((c.cad ^ cad) >>> 0);
    }
    if (sigmaU === 0) assert.equal(cambiaUmbral, 0);
    else assert.ok(cambiaUmbral > crias.length / 2, `σ=${sigmaU}: el umbral debería mutar`);
    assert.ok(bits.size > 20, `el bit cambiado se elige al azar: ${bits.size} distintos`);
  }
});

test('herencia con parentesco: el bit 31 también puede cambiar', () => {
  const crias = criasDirectas({ parentesco: 'si' }, { parentesco: 0, umbralParentesco: 5 }, 40);
  assert.ok(crias.some((c) => c.cad === 0x80000000), 'alguna cría cambió justo el bit 31');
  assert.ok(crias.every((c) => c.cad > 0 && (c.cad & (c.cad - 1)) === 0 || c.cad === 0x80000000), 'cada cadena tiene un único bit a 1');
});

test('herencia con parentesco = no: la cadena y el umbral se heredan sin cambios', () => {
  const crias = criasDirectas({ parentesco: 'no', sigmaUmbralParentesco: 10 }, { parentesco: 0xDEADBEEF, umbralParentesco: 7.7 });
  assert.ok(crias.length > 100);
  for (const c of crias) {
    assert.equal(c.cad, 0xDEADBEEF);
    assert.equal(c.umbral, 7.7);
  }
});

test('herencia: las demás capacidades de la cría sí siguen la ley de siempre (genes de los experimentos anteriores)', () => {
  const crias = criasDirectas({ sigmaLog: 0, sigmaCapacidades: 3 }, { cap: 777 });
  for (const c of crias) assert.equal(c.cap, 777);
});

// ---------------------------------------------------------------------------------------------
// 7. Siembra
// ---------------------------------------------------------------------------------------------

test('siembra: con los rangos por defecto todos suman 100 y la media de cada capacidad ronda 33,3', () => {
  const m = mundoMudo({ capacidades: 'absolutas', columnas: 128, filas: 64, densidadInicial: 0.5 }, 5);
  sembrar(m);
  assert.ok(m.N > 3500);
  let sa = 0, sf = 0, sd = 0;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.ataque[i] >= 0 && m.fotosintesis[i] >= 0 && m.defensa[i] >= 0);
    assert.ok(Math.abs(m.ataque[i] + m.fotosintesis[i] + m.defensa[i] - 100) < 1e-9);
    sa += m.ataque[i]; sf += m.fotosintesis[i]; sd += m.defensa[i];
  }
  for (const s of [sa, sf, sd]) assert.ok(Math.abs(s / m.N - 100 / 3) < 1.5, `media ${s / m.N}`);
  verificarEstado(m);
});

test('siembra: con ataqueInicialMax = 0 y defensaInicialMax = 0 todos son plantas puras', () => {
  const m = mundoMudo({ capacidades: 'absolutas', densidadInicial: 0.5, ataqueInicialMax: 0, defensaInicialMax: 0 }, 5);
  sembrar(m);
  assert.ok(m.N > 100);
  for (let i = 0; i < m.N; i++) {
    assert.equal(m.ataque[i], 0);
    assert.equal(m.defensa[i], 0);
    assert.equal(m.fotosintesis[i], 100);
  }
});

test('siembra: los rangos estrechos se respetan', () => {
  const m = mundoMudo({
    capacidades: 'absolutas', columnas: 64, filas: 32, densidadInicial: 0.5,
    ataqueInicialMin: 20, ataqueInicialMax: 30, defensaInicialMin: 10, defensaInicialMax: 15,
  }, 5);
  sembrar(m);
  assert.ok(m.N > 500);
  let minA = 1e9, maxA = -1e9;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.ataque[i] >= 20 && m.ataque[i] <= 30, `ataque ${m.ataque[i]}`);
    assert.ok(m.defensa[i] >= 10 && m.defensa[i] <= 15, `defensa ${m.defensa[i]}`);
    cerca(m.fotosintesis[i], 100 - m.ataque[i] - m.defensa[i]);
    minA = Math.min(minA, m.ataque[i]); maxA = Math.max(maxA, m.ataque[i]);
  }
  assert.ok(minA < 21 && maxA > 29, 'el rango se recorre entero');
});

test('siembra: validar ordena mínimos y máximos y no deja que los dos mínimos sumen más de 100', () => {
  const p = validar({
    ataqueInicialMin: 60, ataqueInicialMax: 20, defensaInicialMin: 90, defensaInicialMax: 40,
    umbralParentescoInicialMin: 30, umbralParentescoInicialMax: 5,
  });
  assert.ok(p.ataqueInicialMin <= p.ataqueInicialMax);
  assert.ok(p.defensaInicialMin <= p.defensaInicialMax);
  assert.ok(p.umbralParentescoInicialMin <= p.umbralParentescoInicialMax);
  assert.ok(p.ataqueInicialMin + p.defensaInicialMin <= 100, `${p.ataqueInicialMin} + ${p.defensaInicialMin}`);
  const q = validar({ ataqueInicialMin: 70, defensaInicialMin: 60 });
  assert.ok(q.ataqueInicialMin + q.defensaInicialMin <= 100);
  const r = validar({});
  assert.equal(r.capacidades, 'no');
  assert.equal(r.parentesco, 'no');
  assert.equal(r.poblacionArranque, 0);
});

test('siembra con parentesco: cadenas distintas entre sí y umbrales en su rango', () => {
  const m = mundoMudo({
    capacidades: 'absolutas', parentesco: 'si', columnas: 32, filas: 32, densidadInicial: 0.5,
    umbralParentescoInicialMin: 5, umbralParentescoInicialMax: 6,
  }, 5);
  sembrar(m);
  assert.ok(m.N > 400);
  const vistas = new Set();
  let sumaBits = 0;
  for (let i = 0; i < m.N; i++) {
    vistas.add(m.parentesco[i]);
    assert.ok(m.parentesco[i] >= 0 && m.parentesco[i] <= 0xFFFFFFFF && Number.isInteger(m.parentesco[i]));
    assert.ok(m.umbralParentesco[i] >= 5 && m.umbralParentesco[i] <= 6, `umbral ${m.umbralParentesco[i]}`);
  }
  assert.equal(vistas.size, m.N, 'ningún par de sembrados comparte cadena');
  for (let k = 0; k < 300; k++) sumaBits += bitsDistintos(m.parentesco[k], m.parentesco[k + 1]);
  assert.ok(Math.abs(sumaBits / 300 - 16) < 1.5, `grado medio entre extraños ${sumaBits / 300}`);
});

test('siembra: con capacidades = no los organismos son plantas puras sin umbral', () => {
  const m = mundoMudo({ capacidades: 'no', densidadInicial: 0.5 }, 5);
  sembrar(m);
  for (let i = 0; i < m.N; i++) {
    assert.equal(m.ataque[i], 0);
    assert.equal(m.defensa[i], 0);
  }
});

// ---------------------------------------------------------------------------------------------
// 8. Fase de arranque
// ---------------------------------------------------------------------------------------------

test('arranque: con poblacionArranque = P y densidadInicial = 0, sembrar deja exactamente P organismos', () => {
  for (const capacidades of ['no', 'absolutas']) {
    const m = mundoMudo({ capacidades, poblacionArranque: 40, densidadInicial: 0 }, 9);
    sembrar(m);
    assert.equal(m.N, 40, capacidades);
    assert.equal(m.cont.repuestos, 40);
    assert.ok(m.cont.energiaRepuestos > 0);
    cerca(m.cont.energiaRepuestos, energiaTotal(m));
    assert.equal(m.arranque.activo, true);
    verificarEstado(m);
  }
});

test('arranque: con poblacionArranque = 0 no hay arranque', () => {
  const m = mundoMudo({ capacidades: 'absolutas', poblacionArranque: 0, densidadInicial: 0 }, 9);
  assert.equal(m.arranque.activo, false);
  sembrar(m);
  assert.equal(m.N, 0);
  assert.equal(m.cont.repuestos, 0);
  assert.equal(reponerArranque(m), 0);
  avanzar(m, 500);
  assert.equal(m.N, 0);
  assert.equal(m.cont.repuestos, 0);
});

test('arranque: si la población baja de P, al principio del día siguiente se repone hasta P y repuestos lo cuenta', () => {
  const D = 100, P = 8;
  // Tres inmortales (reserva enorme) y cinco sembrados que, sin luz y con gasto, acaban muriendo.
  const m = mundoMudo({ capacidades: 'absolutas', frecuenciaAtaque: 0, poblacionArranque: P, diasEstablesArranque: 100000, mantenimiento: 1, ciclosPorDia: D }, 9);
  for (let c = 0; c < 3; c++) colocar(m, 2, 3 * c, genes({ cap: 1e9 }), 1e9);
  sembrar(m);
  assert.equal(m.N, P);
  assert.equal(m.cont.repuestos, P - 3);
  let hubo = 0;
  for (let k = 1; k <= 12; k++) {
    avanzar(m, D); // llega al ciclo k·D (aún no ha actuado el día k)
    const antes = m.N, repAntes = m.cont.repuestos, eAntes = m.cont.energiaRepuestos, muAntes = m.cont.muertesInanicion;
    avanzar(m, 1);
    // Los viejos pueden morir en ese mismo ciclo, pero ya con la población repuesta hasta P.
    assert.equal(m.N, P - (m.cont.muertesInanicion - muAntes), `día ${k}: tras empezar el día hay P organismos`);
    assert.equal(m.cont.repuestos - repAntes, P - antes, `día ${k}: se reponen justo los que faltaban`);
    if (P > antes) { hubo++; assert.ok(m.cont.energiaRepuestos > eAntes); }
    else assert.equal(m.cont.energiaRepuestos, eAntes);
    avanzar(m, D - 1);
    verificarEstado(m, `día ${k}`);
  }
  assert.ok(hubo >= 4, `debió haber reposiciones (${hubo})`);
  assert.equal(m.arranque.activo, true);
});

test('arranque: si todos mueren, el día siguiente se repone toda la población y no hay extinción', () => {
  const D = 10, P = 20;
  const m = mundoMudo({ capacidades: 'no', poblacionArranque: P, diasEstablesArranque: 100000, mantenimiento: 1000, ciclosPorDia: D, densidadInicial: 0 }, 9);
  sembrar(m);
  assert.equal(m.N, P);
  avanzar(m, 1);
  assert.equal(m.N, 0, 'todos condenados');
  avanzar(m, D - 1);
  for (let k = 1; k <= 5; k++) {
    avanzar(m, 1);
    assert.equal(m.cont.repuestos, (k + 1) * P, `día ${k}`);
    avanzar(m, D - 1);
    assert.equal(m.N, 0);
  }
});

test('arranque: acaba tras diasEstablesArranque días seguidos sin reponer y después ya no se repone', () => {
  const D = 20, P = 6, E = 5;
  const m = mundoMudo({ capacidades: 'no', poblacionArranque: P, diasEstablesArranque: E, ciclosPorDia: D, densidadInicial: 0 }, 9);
  for (let c = 0; c < P; c++) colocar(m, 2, 3 * c, genes({ cap: 1e9 }), 1e9); // no pueden morir
  sembrar(m);
  assert.equal(m.N, P);
  assert.equal(m.cont.repuestos, 0);
  assert.equal(m.arranque.activo, true);
  assert.equal(m.arranque.diaFin, -1);
  avanzar(m, 2 * D);
  assert.equal(m.arranque.activo, true, 'con E = 5 no acaba en los dos primeros días');
  avanzar(m, 20 * D);
  assert.equal(m.arranque.activo, false);
  const fin = m.arranque.diaFin;
  assert.ok(fin >= E - 1 && fin <= E + 1, `diaFin = ${fin}, con E = ${E}`);
  assert.equal(m.cont.repuestos, 0);
  // Ahora los matamos a todos: ya no hay reposición.
  m.p.mantenimiento = 1e12;
  recalcularDerivados(m);
  avanzar(m, 3 * D);
  assert.equal(m.N, 0);
  avanzar(m, 10 * D);
  assert.equal(m.N, 0);
  assert.equal(m.cont.repuestos, 0);
  assert.equal(m.arranque.diaFin, fin, 'diaFin no cambia');
});

test('arranque: una reposición reinicia la cuenta de días estables', () => {
  const D = 20, P = 5, E = 4;
  const m = mundoMudo({ capacidades: 'no', poblacionArranque: P, diasEstablesArranque: E, ciclosPorDia: D, densidadInicial: 0, mantenimiento: 1 }, 9);
  // Todos inmortales menos uno cuyo gasto le deja sin reserva a media simulación.
  for (let c = 0; c < P - 1; c++) colocar(m, 2, 3 * c, genes({ cap: 1e9 }), 1e9);
  colocar(m, 12, 3, genes({ cap: 1e9 }), 2.5 * D); // muere hacia el día 2,5
  sembrar(m);
  assert.equal(m.N, P);
  avanzar(m, 4 * D);
  // El arranque no puede haber acabado: tras morir ese organismo hizo falta reponerlo y la cuenta volvió a 0.
  assert.ok(m.cont.repuestos >= 1, 'se repuso al muerto');
  assert.equal(m.arranque.activo, true, 'la cuenta se reinició con la reposición');
});

// ---------------------------------------------------------------------------------------------
// 9. Invariantes y balance de energía
// ---------------------------------------------------------------------------------------------

const MIXTA = {
  columnas: 32, filas: 16, ganancia: 3, mantenimiento: 0.3, costeCapacidad: 0.0005, costeMovimiento: 0.002,
  mortalidad: 2e-4, densidadInicial: 0.3, frecuenciaAtaque: 0.3, sigmaCapacidades: 5, sigmaUmbralParentesco: 1,
  sigmaVelocidad: 0.05, velocidadInicialMax: 1, fraccionConRumbo: 0.3, fraccionHerederos: 0.3,
};

const VARIANTES = [
  ['absolutas', {}],
  ['proporcionales', {}],
  ['absolutas + parentesco', { parentesco: 'si' }],
  ['proporcionales + parentesco + arranque', { parentesco: 'si', poblacionArranque: 120, diasEstablesArranque: 100000 }],
  ['absolutas + arranque', { poblacionArranque: 100, diasEstablesArranque: 5 }],
];

function balance(m, sembrada) {
  const c = m.cont;
  const esperado = sembrada + c.energiaRepuestos + c.ingreso + c.ingresoPresas
    - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos;
  const escala = Math.max(1, Math.abs(sembrada), c.ingreso, c.gastoFijo, c.energiaMuertos, c.energiaRepuestos);
  assert.ok(Math.abs(energiaTotal(m) - esperado) <= 1e-9 * escala, `balance: ${energiaTotal(m)} ≠ ${esperado} (escala ${escala})`);
}

for (const [nombre, extra] of VARIANTES) {
  test(`invariantes y balance de energía en una simulación mixta: ${nombre}`, () => {
    const capacidades = nombre.startsWith('proporcionales') ? 'proporcionales' : 'absolutas';
    const m = mundoMudo({ ...MIXTA, capacidades, ...extra }, 31);
    sembrar(m);
    const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
    verificarEstado(m, 'inicio');
    for (let k = 0; k < 12; k++) {
      avanzar(m, 400);
      verificarEstado(m, `${nombre} k=${k}`);
      balance(m, sembrada);
    }
    // Comprobamos que la simulación ha hecho cosas.
    assert.ok(m.cont.nacimientos > 0, 'hubo nacimientos');
    assert.ok(m.cont.encuentros > 0, 'hubo encuentros');
    if (extra.poblacionArranque) assert.ok(m.cont.repuestos >= extra.poblacionArranque);
  });
}

test('invariantes: los tres genes suman 100 y no son negativos en todas las generaciones, con σ grande', () => {
  const m = mundoMudo({ ...MIXTA, capacidades: 'absolutas', sigmaCapacidades: 30, poblacionArranque: 150, diasEstablesArranque: 100000 }, 77);
  sembrar(m);
  for (let k = 0; k < 20; k++) {
    avanzar(m, 250);
    for (let i = 0; i < m.N; i++) {
      assert.ok(m.ataque[i] >= 0 && m.fotosintesis[i] >= 0 && m.defensa[i] >= 0);
      assert.ok(Math.abs(m.ataque[i] + m.fotosintesis[i] + m.defensa[i] - 100) < 1e-9);
    }
  }
  assert.ok(m.cont.nacimientos > 200);
});

// ---------------------------------------------------------------------------------------------
// 10. Determinismo, troceo y guardado
// ---------------------------------------------------------------------------------------------

const DET = {
  ...MIXTA, capacidades: 'proporcionales', parentesco: 'si', poblacionArranque: 100, diasEstablesArranque: 100000,
};

function simula(trozos, semilla = 5) {
  const m = mundoMudo(DET, semilla);
  sembrar(m);
  for (const t of trozos) avanzar(m, t);
  return m;
}

test('determinismo: misma semilla y parámetros, mismo resultado', () => {
  const a = simula([3000]);
  const b = simula([3000]);
  assert.deepEqual(instantanea(a), instantanea(b));
  assert.deepEqual(a.arranque, b.arranque);
  contCercana(a.cont, b.cont);
  const c = simula([3000], 6);
  assert.notDeepEqual(instantanea(a).azar, instantanea(c).azar);
});

test('determinismo: trocear avanzar (de golpe, de 100 en 100, de 7 en 7) da el mismo estado, también durante el arranque', () => {
  const total = 6000;
  const entero = simula([total]);
  const de100 = simula(Array(total / 100).fill(100));
  const de7 = simula([...Array(Math.floor(total / 7)).fill(7), total % 7]);
  assert.equal(entero.arranque.activo, true, 'el arranque sigue durante toda la prueba');
  assert.ok(entero.cont.repuestos > 100, 'y repone');
  assert.ok(entero.cont.encuentros > 0);
  const ref = instantanea(entero);
  for (const [nombre, m] of [['100', de100], ['7', de7]]) {
    assert.deepEqual(instantanea(m), ref, `troceado de ${nombre}`);
    assert.deepEqual(m.arranque, entero.arranque);
    contCercana(m.cont, entero.cont);
  }
});

test('guardar y cargar a mitad (también a mitad del arranque) continúa exactamente igual', () => {
  for (const diasEstables of [100000, 3]) {
    const p = { ...DET, diasEstablesArranque: diasEstables };
    const a = mundoMudo(p, 12);
    sembrar(a);
    const ra = new Registro(a);
    avanzarConRegistro(a, ra, 2530); // a mitad de día
    assert.equal(a.arranque.activo, diasEstables === 100000);
    const { mundo: b, registro: rb } = cargarSimulacion(guardarSimulacion(a, ra));
    for (const c of ['ataque', 'fotosintesis', 'defensa', 'parentesco', 'umbralParentesco']) {
      assert.deepEqual(Array.from(b[c].subarray(0, b.N)), Array.from(a[c].subarray(0, a.N)), `${c} sobrevive`);
    }
    assert.deepEqual(b.arranque, a.arranque);
    assert.deepEqual(b.cont, a.cont);
    avanzarConRegistro(a, ra, 2000);
    avanzarConRegistro(b, rb, 2000);
    assert.deepEqual(instantanea(b), instantanea(a), `continuación (diasEstables ${diasEstables})`);
    assert.deepEqual(b.arranque, a.arranque);
    contCercana(b.cont, a.cont);
    assert.deepEqual(Array.from(rb.exportar(['escalares']).escalares.datos), Array.from(ra.exportar(['escalares']).escalares.datos));
    verificarEstado(b, 'cargado');
  }
});

test('guardar y cargar conserva el final del arranque (diaFin)', () => {
  const D = 20;
  const a = mundoMudo({ capacidades: 'no', poblacionArranque: 3, diasEstablesArranque: 4, ciclosPorDia: D, densidadInicial: 0 }, 9);
  for (let c = 0; c < 3; c++) colocar(a, 2, 3 * c, genes({ cap: 1e9 }), 1e9);
  sembrar(a);
  const ra = new Registro(a);
  avanzarConRegistro(a, ra, 12 * D);
  assert.equal(a.arranque.activo, false);
  assert.ok(a.arranque.diaFin >= 0);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, ra));
  assert.deepEqual(b.arranque, a.arranque);
});

// ---------------------------------------------------------------------------------------------
// 11. Estadísticas
// ---------------------------------------------------------------------------------------------

test('estadísticas: los escalares nuevos existen y ataque + fotosíntesis + defensa medias ≈ 100', () => {
  const m = mundoMudo({ ...MIXTA, capacidades: 'absolutas', parentesco: 'si', poblacionArranque: 100, diasEstablesArranque: 100000 }, 41);
  sembrar(m);
  const r = new Registro(m);
  avanzarConRegistro(m, r, 4000);
  r.muestrear(m);
  const e = r.exportar(['escalares']);
  const k = ESCALARES.length;
  const dato = (nombre) => e.escalares.datos[(e.escalares.longitud - 1) * k + indiceEscalar(nombre)];
  for (const nombre of ['ataqueMedia', 'fotosintesisMedia', 'defensaMedia', 'umbralParentescoMedia',
    'muertesDepredacion', 'perdonados', 'ingresoPresas', 'repuestos']) {
    assert.ok(ESCALARES.includes(nombre), `${nombre} está en ESCALARES`);
    assert.ok(Number.isInteger(indiceEscalar(nombre)) && indiceEscalar(nombre) >= 0, nombre);
    assert.ok(Number.isFinite(dato(nombre)), `${nombre} = ${dato(nombre)}`);
  }
  assert.ok(m.N > 0);
  cerca(dato('ataqueMedia') + dato('fotosintesisMedia') + dato('defensaMedia'), 100, 1e-5);
  let sa = 0;
  for (let i = 0; i < m.N; i++) sa += m.ataque[i];
  cerca(dato('ataqueMedia'), sa / m.N, 1e-5);
  const u = dato('umbralParentescoMedia');
  assert.ok(u >= 0 && u <= 33);
  assert.ok(dato('repuestos') >= 0 && dato('muertesDepredacion') >= 0 && dato('perdonados') >= 0 && dato('ingresoPresas') >= 0);
});
