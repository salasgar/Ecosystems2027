// Tamaño del cuerpo como gen heredable (tamano = si; experimento 31).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar, colocar, cambiarParametros, campo, energiaTotal, organismoEn } from '../js/motor/mundo.js';
import { recalcularDerivados } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { DEFINICIONES, validar } from '../js/motor/parametros.js';
import { estadoDeMundo, mundoDeEstado } from '../js/motor/serializar.js';
import { costeDeCria } from '../js/motor/tamano.js';
import { SERIES, BASE, tamanoInicial } from '../herramientas/tamano-series.mjs';
import { cuenta, optimo } from '../herramientas/tamano-prediccion.mjs';
import { detalleCuerpo, ESCALAS_CUERPO } from '../js/ui/cuerpo.js';
import { clavesVisibles, colorConSentido } from '../js/ui/visibles.js';
import { mundoMudo, verificarEstado, instantanea } from './ayudas.js';

const ficha = JSON.parse(readFileSync(new URL('../experimentos/31-tamano-superficie-volumen/parametros.json', import.meta.url), 'utf8')).parametros;
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('tamaño: capta como s^a, gasta como s^b y guarda y cría como s^c', () => {
  for (const s of [0.4, 1, 1.7]) {
    const m = crearMundo({ ...ficha, sigmaTamano: 0, mortalidad: 0 }, 1);
    colocar(m, 10, 10, { vel: 0, cap: 1e9, umbral: 0, reserva: 0, tamano: s }, 0);
    const K = 20 + 10 * s ** 3;
    cerca(m.cap[0], 1.2 * K); cerca(m.umbral[0], K); cerca(m.reserva[0], s ** 3); cerca(m.gastoFijo[0], 0.5 * s ** 3);
    avanzar(m, 7);
    cerca(m.energia[0], 7 * (s ** 2 - 0.5 * s ** 3));
  }
});

test('tamaño: un organismo solo cría cuando dice la cuenta, T(s) = K/P', () => {
  for (const s of [0.5, 1, 1.5]) {
    const m = crearMundo({ ...ficha, sigmaTamano: 0, mortalidad: 0 }, 1);
    colocar(m, 10, 10, { vel: 0, cap: 1e9, umbral: 0, reserva: 0, tamano: s }, 0);
    const T = cuenta(ficha).T(s);
    avanzar(m, Math.floor(T) - 1);
    assert.equal(m.cont.nacimientos, 0);
    avanzar(m, 4); // está solo: la primera casilla que mira está libre
    assert.equal(m.cont.nacimientos, 1);
    cerca(m.cont.reproduccion, costeDeCria(ficha, s) - s ** 3);
    assert.equal(m.tamano[1], s);
    verificarEstado(m);
  }
});

test('tamaño: la cría hereda el de su madre mutado, y su testigo con otra mutación igual', () => {
  const difs = { tamano: [], testigoTamano: [] };
  for (let semilla = 1; semilla <= 400; semilla++) {
    const m = crearMundo({ ...ficha, mortalidad: 0 }, semilla);
    colocar(m, 10, 10, { vel: 0, cap: 1e9, umbral: 0, reserva: 0, tamano: 1, testigoTamano: 2 }, 1e9);
    avanzar(m, 1);
    assert.equal(m.N, 2);
    difs.tamano.push(Math.log(m.tamano[1])); difs.testigoTamano.push(Math.log(m.testigoTamano[1] / 2));
    cerca(m.cap[1], 1.2 * costeDeCria(ficha, m.tamano[1]));
  }
  for (const v of Object.values(difs)) {
    const media = v.reduce((a, b) => a + b, 0) / v.length;
    const desv = Math.sqrt(v.reduce((a, b) => a + (b - media) ** 2, 0) / (v.length - 1));
    assert.ok(Math.abs(media) < 0.01 && Math.abs(desv - 0.05) < 0.007, `media ${media}, desviación ${desv}`);
  }
  const r = difs.tamano.reduce((a, x, k) => a + x * difs.testigoTamano[k], 0) / 400 / 0.0025;
  assert.ok(Math.abs(r) < 0.2, `el tamaño y su testigo mutan juntos (${r})`);
});

test('tamaño: por encima del límite de vida, L/M, se muere de hambre', () => {
  const m = crearMundo({ ...ficha, mortalidad: 0 }, 1);
  colocar(m, 10, 10, { vel: 0, cap: 1e9, umbral: 0, reserva: 0, tamano: 2.2 }, 5);
  avanzar(m, 100);
  assert.equal(m.N, 0);
  assert.equal(m.cont.muertesInanicion, 1);
});

test('tamaño: en una pelea con cifras iguales gana el mayor, y con expFuerza = 0 el tamaño no cuenta', () => {
  const pelea = (extra) => {
    const m = mundoMudo({ tamano: 'si', capacidades: 'absolutas', sigmaCapacidades: 0, frecuenciaAtaque: 1, columnas: 8, filas: 8, ...extra }, 3);
    colocar(m, 3, 3, { vel: 0, cap: 1, umbral: 0, reserva: 0, tamano: 1.1, ataque: 10, defensa: 10 }, 0);
    colocar(m, 3, 4, { vel: 0, cap: 1, umbral: 0, reserva: 0, tamano: 1, ataque: 10, defensa: 10 }, 0);
    avanzar(m, 200);
    return m;
  };
  const m = pelea({});
  assert.equal(m.N, 1); assert.equal(m.tamano[0], 1.1);
  const empate = pelea({ expFuerza: 0 });
  assert.equal(empate.N, 2); assert.ok(empate.cont.encuentros > 0);
});

test('tamaño: todas las series corren, el estado es coherente y la energía cuadra', () => {
  for (const serie of SERIES) {
    for (const arranque of ['p', 'g']) {
      const m = crearMundo({ ...ficha, ...serie.cambios, ...tamanoInicial(serie, arranque), columnas: 24, filas: 16 }, 5);
      sembrar(m);
      const e0 = energiaTotal(m);
      avanzar(m, 1500);
      verificarEstado(m, `${serie.nombre} ${arranque}`);
      const c = m.cont;
      // Lo que ganan las presas ya está en energiaMuertos: ingresoPresas entra aparte.
      const debe = e0 + c.ingreso + c.ingresoPresas - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos - c.testigos;
      cerca(energiaTotal(m), debe, 1e-7);
      assert.equal(c.gastoCapacidad, 0);
    }
  }
});

test('tamaño: guardar y cargar continúa igual, y cambiar un precio en marcha recalcula los cuerpos', () => {
  const a = crearMundo({ ...ficha, columnas: 24, filas: 16 }, 9);
  sembrar(a);
  avanzar(a, 800);
  const b = mundoDeEstado(estadoDeMundo(a));
  avanzar(a, 500); avanzar(b, 500);
  assert.deepEqual(instantanea(b), instantanea(a));
  cambiarParametros(a, { costeCriaFijo: 5 }, DEFINICIONES);
  for (let i = 0; i < a.N; i++) cerca(a.umbral[i], 5 + 10 * a.tamano[i] ** 3);
  avanzar(a, 100);
  verificarEstado(a);
});

test('tamaño: apagado, sus parámetros no cambian nada y sus campos valen 0', () => {
  const corre = (extra) => {
    const m = crearMundo({ columnas: 32, filas: 16, ...extra }, 4);
    sembrar(m); avanzar(m, 2000);
    return m;
  };
  const m = corre({});
  assert.deepEqual(instantanea(corre({ expCaptacion: 1, sigmaTamano: 1, tamanoInicialMin: 3, almacenTamano: 9 })), instantanea(m));
  for (let i = 0; i < m.N; i++) assert.equal(m.tamano[i] + m.testigoTamano[i] + m.captacion[i] + m.fuerzaCuerpo[i], 0);
});

test('tamaño: la cuenta da las raíces de lápiz y papel, y la ficha es la base de las series', () => {
  for (const [clave, valor] of Object.entries(BASE)) assert.equal(ficha[clave], valor, clave);
  const de = (nombre) => optimo(SERIES.find((s) => s.nombre === nombre)).s;
  cerca(de('base'), 1, 1e-5);
  cerca(de('unico-b3'), 4 / 3, 1e-5);
  cerca(de('todo-al-cuadrado'), 4 ** (1 / 3), 1e-5);
  const s = de('gasto-1.5');
  cerca(10 * s ** 3 + 90 * s, 40, 1e-4); // V·L·s³ + 3·M·Cf·s = 2·L·Cf
  assert.ok(Number.isNaN(de('todo-al-cubo')) && Number.isNaN(de('sin-coste-fijo')));
});

test('tamaño: con el cromosoma encendido, el almacén, el umbral y la reserva los fija el tamaño, y guardar y cargar continúa igual', () => {
  const p = validar({ ...ficha, cromosoma: 'si', capacidades: 'absolutas', almacenCromosoma: 'si', umbralCromosoma: 'si', reservaCromosoma: 'si', columnas: 24, filas: 16 });
  for (const clave of ['almacenCromosoma', 'umbralCromosoma', 'reservaCromosoma']) assert.equal(p[clave], 'no', clave);
  const a = crearMundo(p, 9);
  sembrar(a);
  avanzar(a, 300);
  assert.ok(a.N > 0);
  for (let i = 0; i < a.N; i++) cerca(a.umbral[i], costeDeCria(a.p, a.tamano[i]));
  const b = mundoDeEstado(estadoDeMundo(a));
  avanzar(a, 300); avanzar(b, 300);
  assert.deepEqual(instantanea(b), instantanea(a));
  // Sin el gen de tamaño, las lecturas del cromosoma se quedan como estaban.
  assert.equal(validar({ ...p, tamano: 'no', umbralCromosoma: 'si' }).umbralCromosoma, 'si');
});

test('tamaño: con un almacén de 1,2 crías, un cuerpo que gasta mucho por ciclo no llega nunca a criar (la pared de unico-b2.5)', () => {
  // En unico-b2.5 la cría cuesta 30 y caben 36: tras pagar 0,5·s^2,5 quedan 30 o más solo hasta s = 12^(1/2,5) = 2,70.
  const serie = SERIES.find((s) => s.nombre === 'unico-b2.5');
  const crias = (tamano, almacenTamano) => {
    const m = crearMundo({ ...ficha, ...serie.cambios, almacenTamano, sigmaTamano: 0, mortalidad: 0 }, 1);
    colocar(m, 10, 10, { vel: 0, cap: 1e9, umbral: 0, reserva: 0, tamano }, 0);
    avanzar(m, 600);
    assert.ok(m.N > 0);
    return m.cont.nacimientos;
  };
  assert.ok(crias(2.68, 1.2) > 0);
  assert.equal(crias(2.72, 1.2), 0);
  assert.ok(crias(2.72, 2) > 0);
});

test('tamaño: el mapa, la ficha del organismo y el panel lo enseñan solo si el gen está encendido', () => {
  const m = crearMundo({ ...ficha, columnas: 16, filas: 8 }, 1);
  colocar(m, 2, 3, { vel: 0, cap: 1, umbral: 0, reserva: 0, tamano: 1.5, testigoTamano: 0.5 }, 1);
  assert.match(detalleCuerpo(organismoEn(m, 2 * 16 + 3)), /tamaño 1,5 \(testigo 0,5\)$/);
  assert.equal(detalleCuerpo({ vel: 0 }), '');
  assert.equal(campo(m, 'tamano', new Float64Array(128))[2 * 16 + 3], 1.5);
  const sin = validar({ ...ficha, tamano: 'no' });
  for (const modo of Object.keys(ESCALAS_CUERPO)) {
    assert.equal(colorConSentido(modo, m.p), true);
    assert.equal(colorConSentido(modo, sin), false);
  }
  assert.ok(clavesVisibles(m.p).has('expCaptacion') && !clavesVisibles(sin).has('expCaptacion') && clavesVisibles(sin).has('tamano'));
});

test('tamaño: con la luz por zonas, con suelo o con uniones, guardar y cargar continúa igual y los gastos salen lo mismo al nacer que al recalcularlos', () => {
  for (const extra of [{ zonasLuz: 'si' }, { suelo: 'si', sueloInicial: 5, luzSinSuelo: 1 }, { uniones: 'si', apegoInicialMax: 1, capacidades: 'absolutas', frecuenciaAtaque: 0.01, defensaUnida: 'si' }]) {
    const a = crearMundo(validar({ ...ficha, ...extra, costeCriaFijo: 5, mantenimiento: 0.2, columnas: 24, filas: 16 }), 9);
    sembrar(a);
    avanzar(a, 1500);
    const cual = Object.keys(extra)[0];
    assert.ok(a.cont.nacimientos > 50, `${cual}: ${a.cont.nacimientos} nacimientos`);
    verificarEstado(a, cual);
    const b = mundoDeEstado(estadoDeMundo(a));
    avanzar(a, 500); avanzar(b, 500);
    assert.deepEqual(instantanea(b), instantanea(a), cual);
    const antes = [a.gastoFijo, a.umbral, a.cap, a.captacion].map((v) => v.slice(0, a.N));
    recalcularDerivados(a);
    assert.deepEqual([a.gastoFijo, a.umbral, a.cap, a.captacion].map((v) => v.slice(0, a.N)), antes, cual);
  }
});
