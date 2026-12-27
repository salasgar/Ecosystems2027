// Tests de las sustancias en el medio con rutas metabólicas (experimento 32). Lo esperado
// sale de la ficha experimentos/32-nutrientes-y-toxicos/EXPERIMENTO.md. Las simulaciones de
// poblaciones usan la tabla 472, que no está entre las del experimento.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LUZ, ENERGIA, TOXICO, energiaNeta, margenDe, margenEnMedio, medioEn, aporteEn,
  mascaraAlAzar, mascaraDe, cuantasRutas, textoMascara,
} from '../js/motor/rutas.js';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar } from '../js/motor/azar.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { validar, porDefecto } from '../js/motor/parametros.js';
import { fondoSustancias } from '../js/ui/capacidades.js';
import { medirZonas, mediana, viablesPorZona } from '../herramientas/rutas-zonas.mjs';
import { paresAdaptados, veredicto } from '../herramientas/rutas-zonas-informe.mjs';
import { mundoMudo, genes, verificarEstado, colocar, energiaTotal } from './ayudas.js';

const leer = (carpeta) => JSON.parse(readFileSync(new URL(`../experimentos/${carpeta}/parametros.json`, import.meta.url))).parametros;
const BASE17 = leer('17-rutas-metabolicas');
const BASE32 = leer('32-nutrientes-y-toxicos');
const A = 2, B = 3, C = 4;

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);
const mascara = (...rutas) => rutas.reduce((m, r) => (m | (1 << r)) >>> 0, 0);
const reservas = (m, i) => Array.from(m.sustancias.subarray(i * m.intermedias, (i + 1) * m.intermedias));
const estado = (m) => [m.N, ...['energia', 'celda', 'cap'].map((k) => [...m[k].slice(0, m.N)].join()),
  [...m.rutasDe.slice(0, m.N)].join(), [...m.sustancias.slice(0, m.N * m.intermedias)].join(), [...m.azar].join()];

/** Mundo mudo de 24 × 16, a oscuras si no se dice otra cosa, con la tabla hecha a mano. */
function aMano(rutas, extra = {}) {
  const m = mundoMudo({
    rutas: 'si', modoLuz: 'uniforme', inclinacion: 0, ganancia: 0, capacidadRuta: 4, numeroRutas: rutas.length, rutasTestigo: 2,
    costeRuta: 0, mutacionRuta: 0, medio: 'zonas', aporteNutriente: 2, aporteToxico: 1, toxicidad: 0, ...extra,
  });
  rutas.forEach(([reactivo, producto, rendimiento], r) => {
    m.tablaRutas.reactivo[r] = reactivo;
    m.tablaRutas.producto[r] = producto;
    m.tablaRutas.rendimiento[r] = rendimiento;
  });
  return m;
}
/** Uno en cada zona: noroeste, nordeste, suroeste y sudeste. */
const CUATRO = [[3, 4], [3, 20], [12, 4], [12, 20]];
const unoPorZona = (m, rutas, { cap = 1000, energia = 100 } = {}) =>
  CUATRO.forEach(([f, c]) => colocar(m, f, c, genes({ rutas, cap }), energia));

function balance(m, sembrada) {
  const c = m.cont;
  return sembrada + c.energiaRepuestos + c.ingreso + c.ingresoPresas - c.quemaRutas - c.danoToxico
    - c.gastoFijo - c.movimiento - c.testigos - c.reproduccion - c.recorteCria - c.energiaMuertos;
}

// --- Apagado -------------------------------------------------------------------

test('apagado por defecto: ni medio, ni daño, y los otros parámetros nuevos no cambian nada', () => {
  assert.equal(porDefecto().medio, 'no');
  assert.equal(porDefecto().probRutaInicial, 0.5);
  const correr = (extra) => {
    const m = crearMundo({ ...BASE17, columnas: 24, filas: 16, semillaRutas: 101, ganancia: 20, ...extra }, 7);
    sembrar(m);
    avanzar(m, 1500);
    return m;
  };
  const a = correr({});
  assert.equal(a.medio, null);
  assert.equal(a.cont.danoToxico, 0);
  assert.deepEqual(estado(correr({ aporteNutriente: 50, aporteToxico: 50, toxicidad: 3 })), estado(a));
  // Y sin rutas, `medio` no hace nada aunque se pida.
  const sin = (extra) => { const m = crearMundo({ columnas: 24, filas: 16, ...extra }, 7); sembrar(m); avanzar(m, 300); return [m.N, [...m.energia.slice(0, m.N)].join(), [...m.azar].join()]; };
  assert.deepEqual(sin({ medio: 'zonas' }), sin({}));
});

// --- El reparto ----------------------------------------------------------------

test('zonas: A al oeste, B al este y C en la mitad sur; por igual: la mitad de cada una', () => {
  const p = { rutas: 'si', medio: 'zonas' };
  assert.deepEqual(CUATRO.map(([f, c]) => medioEn(p, f, c, 24, 16)), [{ A: 1, B: 0, C: 0 }, { A: 0, B: 1, C: 0 }, { A: 1, B: 0, C: 1 }, { A: 0, B: 1, C: 1 }]);
  assert.deepEqual(medioEn(p, 7, 11, 24, 16), { A: 1, B: 0, C: 0 });
  assert.deepEqual(medioEn(p, 8, 12, 24, 16), { A: 0, B: 1, C: 1 });
  for (const [f, c] of CUATRO) assert.deepEqual(medioEn({ rutas: 'si', medio: 'uniforme' }, f, c, 24, 16), { A: 0.5, B: 0.5, C: 0.5 });
  assert.deepEqual(medioEn({ rutas: 'si', medio: 'no' }, 12, 4, 24, 16), { A: 0, B: 0, C: 0 });
  // En el tablero entero entra lo mismo de las dos maneras.
  const total = (medio) => { const s = [0, 0, 0]; for (let f = 0; f < 16; f++) for (let c = 0; c < 24; c++) { const h = medioEn({ rutas: 'si', medio }, f, c, 24, 16); s[0] += h.A; s[1] += h.B; s[2] += h.C; } return s; };
  assert.deepEqual(total('zonas'), total('uniforme'));
});

test('lo que entra: cada uno, lo de su casilla en cada ciclo, hasta su capacidad, tenga rutas o no', () => {
  for (const rutas of [0, mascara(0)]) {
    const m = aMano([[LUZ, ENERGIA, 1]]);
    unoPorZona(m, rutas, { cap: 100 });
    avanzar(m, 1);
    assert.deepEqual([0, 1, 2, 3].map((i) => reservas(m, i)), [[2, 0, 0, 0], [0, 2, 0, 0], [2, 0, 1, 0], [0, 2, 1, 0]]);
    avanzar(m, 9);
    assert.deepEqual(reservas(m, 3), [0, 20, 10, 0]);
    avanzar(m, 200);
    assert.deepEqual(reservas(m, 3), [0, 100, 100, 0]);
    assert.deepEqual([0, 1, 2, 3].map((i) => m.energia[i]), [100, 100, 100, 100]);
  }
});

test('las rutas usan en un ciclo lo que entró en el anterior', () => {
  const m = aMano([[A, ENERGIA, 0.5]]);
  unoPorZona(m, mascara(0));
  avanzar(m, 1);
  assert.equal(m.energia[0], 100);
  avanzar(m, 1);
  assert.equal(m.energia[0], 101);
  avanzar(m, 10);
  assert.equal(m.energia[0], 111);
  assert.equal(m.energia[1], 100); // en el este no hay A
  assert.equal(m.cont.ingreso, 22);
});

// --- El tóxico -----------------------------------------------------------------

test('tóxico: cuesta en cada ciclo toxicidad × lo que se llevaba al empezarlo, y solo en el sur', () => {
  const m = aMano([[LUZ, ENERGIA, 1]], { toxicidad: 0.02 });
  unoPorZona(m, 0);
  avanzar(m, 10); // al empezar los ciclos llevaba 0, 1, 2 … 9
  cerca(m.energia[2], 100 - 0.02 * 45);
  cerca(m.energia[3], 100 - 0.02 * 45);
  assert.equal(m.energia[0], 100);
  assert.equal(m.energia[1], 100);
  cerca(m.cont.danoToxico, 2 * 0.02 * 45);
});

test('tóxico: quien lo gasta según entra solo paga el de un ciclo; también daña el que sale de las propias rutas', () => {
  const m = aMano([[C, 5, 0.5], [LUZ, C, 1]], { toxicidad: 0.02, ganancia: 2 });
  colocar(m, 12, 4, genes({ rutas: mascara(0) }), 100);
  colocar(m, 3, 4, genes({ rutas: mascara(1) }), 100); // en el norte, se lo fabrica
  avanzar(m, 11);
  cerca(m.energia[0], 100 - 0.02 * 10);
  cerca(m.energia[1], 100 - 0.02 * 55);
});

test('tóxico: mata a quien no puede con él, sin energía negativa, y el balance cuadra', () => {
  const m = aMano([[LUZ, ENERGIA, 1]], { toxicidad: 1, mantenimiento: 0.1 });
  unoPorZona(m, 0, { energia: 20 });
  const sembrada = energiaTotal(m);
  for (let k = 0; k < 20; k++) {
    avanzar(m, 1);
    cerca(energiaTotal(m), balance(m, sembrada));
    verificarEstado(m);
  }
  assert.equal(m.N, 2);
  assert.equal(m.cont.muertesInanicion, 2);
});

// --- El cálculo frente a la simulación -------------------------------------------

test('régimen estacionario: lo que gana cada uno en su zona es lo que dice margenEnMedio', () => {
  const est = crearAzar(9);
  let acumulan = 0, gastan = 0;
  for (let tabla = 401; tabla <= 408; tabla++) {
    const cap = 1e5;
    const p = { rutas: 'si', modoLuz: 'uniforme', inclinacion: 0, ganancia: 4, semillaRutas: tabla, medio: 'zonas', aporteNutriente: 2, aporteToxico: 1, toxicidad: 1e-4, mantenimiento: 0.3, costeRuta: 0.05, costeCapacidad: 1e-6 };
    const m = mundoMudo(p);
    const puestos = [];
    for (let k = 0; k < 24; k++) {
      const [f, c] = CUATRO[k & 3];
      const mask = mascaraAlAzar(est, 28, 0.2);
      const i = colocar(m, f + (k >> 2) % 3, c + (k >> 2) % 4, genes({ rutas: mask, cap }), 5e4);
      puestos.push([i, mask, medioEn(m.p, f, c, 24, 16)]);
    }
    avanzar(m, 1200);
    const antes = puestos.map(([i]) => m.energia[i]);
    const llevaba = puestos.map(([i]) => reservas(m, i)[C - 2]);
    avanzar(m, 100);
    puestos.forEach(([i, mask, hay], k) => {
      const real = (m.energia[i] - antes[k]) / 100;
      const ahora = reservas(m, i)[C - 2];
      const texto = `tabla ${tabla}, ${textoMascara(mask, 24, 4)}`;
      if (Math.abs(ahora - llevaba[k]) < 1e-6) { // el tóxico, estable: el margen, tal cual
        cerca(real, margenEnMedio(m.p, m.tablaRutas, mask, cap, hay), 1e-6);
        gastan++;
      } else { // aún se está llenando: la fórmula, con lo que lleva dentro y no con la reserva llena
        const lleno = margenEnMedio(m.p, m.tablaRutas, mask, cap, hay);
        // Dentro del ciclo k-ésimo paga lo que llevaba al empezarlo: de media, casi la mitad de los dos extremos.
        const medio = (llevaba[k] + ahora - (ahora - llevaba[k]) / 100) / 2;
        assert.ok(Math.abs(real - (lleno + m.p.toxicidad * (cap - medio))) < 1e-6, `${texto}: ${real}`);
        acumulan++;
      }
    });
  }
  assert.ok(gastan > 50 && acumulan > 20, `${gastan} estables y ${acumulan} que acumulan`);
});

test('margenEnMedio: sin sustancias en el medio es margenDe; energiaNeta sin aporte no cambia', () => {
  const p = { ...BASE17, medio: 'no' };
  const m = crearMundo(p, 1);
  const est = crearAzar(3);
  for (let k = 0; k < 30; k++) {
    const g = mascaraAlAzar(est, 28);
    assert.equal(margenEnMedio(m.p, m.tablaRutas, g, 500, { A: 1, B: 1, C: 1 }), margenDe(m.p, m.tablaRutas, g, 500));
    assert.equal(energiaNeta(m.tablaRutas, g & mascaraDe(24), 4, 4, undefined, aporteEn(m.p, { A: 1, B: 1, C: 1 })), energiaNeta(m.tablaRutas, g & mascaraDe(24), 4, 4));
  }
});

// --- Siembra --------------------------------------------------------------------

test('probRutaInicial: la frecuencia pedida en la siembra; 0 y 1, ninguna y todas; con 1/2, como el 17', () => {
  const sembrado = (probRutaInicial) => {
    const m = crearMundo({ ...BASE17, columnas: 64, filas: 64, semillaRutas: 101, poblacionArranque: 3000, probRutaInicial }, 5);
    sembrar(m);
    return m;
  };
  const m = sembrado(0.125);
  let suma = 0;
  for (let i = 0; i < m.N; i++) suma += cuantasRutas(m.rutasDe[i]);
  assert.ok(Math.abs(suma / (28 * m.N) - 0.125) < 0.005, `${suma / (28 * m.N)}`); // 84 000 sorteos: desviación 0,0011
  for (const [prob, valor] of [[0, 0], [1, mascaraDe(28)]]) {
    const q = sembrado(prob);
    for (let i = 0; i < q.N; i++) assert.equal(q.rutasDe[i], valor);
  }
  const est = crearAzar(4), otro = crearAzar(4);
  for (let k = 0; k < 20; k++) assert.equal(mascaraAlAzar(est, 28, 0.5), mascaraAlAzar(otro, 28));
  assert.deepEqual([...est], [...otro]);
});

// --- Poblaciones -----------------------------------------------------------------

/** El mundo del 32 en un tablero pequeño, con la tabla 472. */
function mundo32(extra = {}, semilla = 3) {
  const m = crearMundo({ ...BASE32, columnas: 32, filas: 16, poblacionArranque: 200, semillaRutas: 472, ...extra }, semilla);
  sembrar(m);
  return m;
}

test('población: el balance cuadra y no hay fallos de invariantes, por zonas y por igual', () => {
  for (const medio of ['zonas', 'uniforme']) {
    const m = mundo32({ medio });
    const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
    for (let k = 0; k < 8; k++) {
      avanzar(m, 500);
      cerca(energiaTotal(m), balance(m, sembrada));
      verificarEstado(m, `${medio}, k=${k}`);
    }
    assert.ok(m.cont.danoToxico > 0 && m.cont.ingreso > 0);
  }
});

test('guardar y cargar: la simulación sigue igual, con el medio incluido', () => {
  const a = mundo32();
  avanzar(a, 1000);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
  assert.deepEqual(b.medio, a.medio);
  avanzar(a, 700);
  avanzar(b, 700);
  assert.deepEqual(estado(b), estado(a));
  assert.equal(b.cont.danoToxico, a.cont.danoToxico);
});

test('validar: con sustancias en el medio hacen falta al menos cinco; sin ellas no se toca', () => {
  assert.equal(validar({ ...BASE32, sustancias: 3 }).sustancias, 5);
  assert.equal(validar({ ...BASE17, sustancias: 3 }).sustancias, 3);
});

// --- Interfaz y medidas ------------------------------------------------------------

test('fondo del mapa: cuatro colores por zonas, uno por igual, y ninguno con el medio apagado', () => {
  const colores = (p) => new Set([0, 1, 2, 3].map((k) => [...fondoSustancias(p, 2, 2).slice(3 * k, 3 * k + 3)].join())).size;
  assert.equal(colores(BASE32), 4);
  assert.equal(colores({ ...BASE32, medio: 'uniforme' }), 1);
  assert.equal(colores({ ...BASE32, aporteToxico: 0 }), 2);
  assert.equal(fondoSustancias(BASE17, 2, 2), null);
});

test('medirZonas: cada cual en su zona, con lo que le sobraría en las cuatro', () => {
  const m = aMano([[LUZ, ENERGIA, 1], [A, ENERGIA, 1], [B, ENERGIA, 1], [C, ENERGIA, 1], [C, 5, 1]], {
    ganancia: 2, mantenimiento: 1, costeRuta: 0.1, toxicidad: 0.02, capacidadInicialMin: 500, capacidadInicialMax: 500,
  });
  colocar(m, 3, 4, genes({ rutas: mascara(0, 1), cap: 500 }), 100);
  colocar(m, 3, 20, genes({ rutas: mascara(0, 2), cap: 500 }), 100);
  colocar(m, 12, 4, genes({ rutas: mascara(0, 1, 3), cap: 500 }), 100);
  colocar(m, 12, 20, genes({ rutas: mascara(0, 2, 4), cap: 500 }), 100);
  const z = medirZonas(m);
  assert.deepEqual(z.map((q) => q.N), [1, 1, 1, 1]);
  z[0].margenes.forEach((v, k) => cerca(v, [1.8, -0.2, 1.8 - 10, -0.2 - 10][k]));
  z[2].margenes.forEach((v, k) => cerca(v, [1.7, -0.3, 2.7 - 0.02, 0.7 - 0.02][k]));
  assert.deepEqual(z.map((q) => [q.comen, q.destruyen]), [[0, 0], [0, 0], [1, 0], [0, 1]]);
  cerca(z[2].neta - z[2].netaSinC, 1);
  cerca(z[3].neta - z[3].netaSinC, 0);
  // Los cuatro pueden vivir donde están; uno del oeste con el tóxico, no.
  assert.deepEqual(viablesPorZona(m), [1, 1, 1, 1]);
  colocar(m, 12, 6, genes({ rutas: mascara(0, 1), cap: 500 }), 100);
  assert.deepEqual(viablesPorZona(m), [1, 1, 1, 1]);
  colocar(m, 3, 6, genes({ rutas: mascara(0, 1), cap: 500 }), 100);
  assert.deepEqual(viablesPorZona(m), [2, 1, 1, 1]);
});

test('informe: dos zonas ocupadas en que ganan los de casa; veredictos con 7 de 8 y 1 de 8', () => {
  const zona = (N, ...margenes) => ({ N, margenes });
  const dos = (a, b) => [a, b, zona(0, null, null, null, null), zona(0, null, null, null, null)];
  assert.deepEqual(paresAdaptados(dos(zona(50, 1, 0.1), zona(50, 0.5, 1))), [[0, 1]]);
  assert.deepEqual(paresAdaptados(dos(zona(19, 1, 0.1), zona(50, 0.5, 1))), []); // poca gente
  assert.deepEqual(paresAdaptados(dos(zona(50, 1, 0.9), zona(50, 0.5, 1))), []); // en B solo pierden el 10 %
  assert.deepEqual(paresAdaptados(dos(zona(50, 1, 0.8), zona(50, 0.8, 1))), [[0, 1]]); // justo el 20 %
  assert.deepEqual(paresAdaptados(dos(zona(50, -0.1, -5), zona(50, -9, 1))), []); // en su zona no pueden vivir
  const v = (n) => Array.from({ length: 8 }, (_, i) => i < n);
  assert.deepEqual([[7, 1], [8, 0], [7, 2], [6, 0], [2, 0], [1, 0], [0, 8]].map(([a, b]) => veredicto(v(a), v(b))), ['sí', 'sí', 'a veces', 'a veces', 'a veces', 'no', 'no']);
  assert.equal(veredicto(v(8).slice(1), v(0)), 'incompleta');
  assert.equal(mediana([3, 1, 2]), 2);
  assert.equal(mediana([4, 1, 2, 3]), 2.5);
  assert.equal(mediana([]), null);
});
