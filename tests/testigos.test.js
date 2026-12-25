import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { colocar, crearMundo, sembrar, cambiarParametros, TESTIGO_DE } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { DEFINICIONES } from '../js/motor/parametros.js';
import { avanzarConRegistro, ESCALARES, GENES, indiceEscalar } from '../js/motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion, empaquetar } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, energiaTotal } from './ayudas.js';

// Salvo el último bloque, todos con un testigo por gen (testigos = cinco), que es
// donde hay algo que comprobar; con «uno» (por defecto) solo existe el de la
// velocidad, gratis, y el motor hace lo mismo que antes de los testigos (lo
// comprueba tests/replicabilidad.test.js).
const CINCO = { testigos: 'cinco' };

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);

test('testigos: el de la velocidad paga k·t³·peso² cada ciclo y no mueve al organismo', () => {
  const k = 1e-5, t = 2, a = 0.1, c = 10, C = 1000;
  const m = mundoMudo({ ...CINCO, costeMovimiento: k, pesoCapacidad: a, pesoBase: c });
  const i = colocar(m, 8, 5, genes({ vel: 0, cap: C, testigoVel: t }), 100);
  const antes = [m.x[i], m.y[i], m.celda[i]];
  avanzar(m, 1);
  const coste = k * t ** 3 * (100 + a * C + c) ** 2;
  cerca(m.cont.testigos, coste);
  cerca(m.energia[i], 100 - coste);
  assert.equal(m.cont.movimiento, 0);
  assert.equal(m.cont.saltos, 0);
  avanzar(m, 50);
  assert.deepEqual([m.x[i], m.y[i], m.celda[i]], antes);
});

test('testigos: el de la velocidad cuesta lo mismo que una velocidad igual', () => {
  const p = { costeMovimiento: 1e-5, mantenimiento: 0.3 };
  const conGen = mundoMudo({ ...CINCO, ...p });
  const conTestigo = mundoMudo({ ...CINCO, ...p });
  const i = colocar(conGen, 8, 5, genes({ vel: 1.5 }), 400);
  const j = colocar(conTestigo, 8, 5, genes({ testigoVel: 1.5 }), 400);
  for (let ciclo = 0; ciclo < 30; ciclo++) {
    avanzar(conGen, 1);
    avanzar(conTestigo, 1);
    cerca(conTestigo.energia[j], conGen.energia[i], 1e-12, `ciclo ${ciclo}`);
  }
  cerca(conTestigo.cont.testigos, conGen.cont.movimiento, 1e-12);
});

test('testigos: el de la capacidad paga b·T cada ciclo y no deja almacenar más', () => {
  const m = mundoMudo({ ...CINCO, ganancia: 5, mantenimiento: 0.5, costeCapacidad: 0.01, diaInicial: 267 });
  // Fila 15 en día polar: ingresa 5 en todos los ciclos.
  const i = colocar(m, 15, 1, genes({ cap: 200, testigoCap: 300 }), 100);
  avanzar(m, 10);
  cerca(m.cont.testigos, 10 * 0.01 * 300);
  cerca(m.cont.gastoFijo, 10 * (0.5 + 0.01 * 200));
  cerca(m.cont.gastoCapacidad, 10 * 0.01 * 200);
  cerca(m.energia[i], 100 + 10 * (5 - 0.5 - 2 - 3));
  avanzar(m, 2000);
  assert.ok(m.energia[i] <= 200, 'el tope sigue siendo su capacidad, no la del testigo');
  verificarEstado(m);
});

test('testigos: el de la capacidad pesa como ella al saltar', () => {
  const k = 1e-5, v = 2, a = 0.1, c = 10, C = 1000, T = 400;
  const m = mundoMudo({ ...CINCO, costeMovimiento: k, pesoCapacidad: a, pesoBase: c });
  const i = colocar(m, 8, 5, genes({ vel: v, cap: C, testigoCap: T }), 100);
  avanzar(m, 1);
  const sinTestigo = k * v ** 3 * (100 + a * C + c) ** 2;
  const conTestigo = k * v ** 3 * (100 + a * (C + T) + c) ** 2;
  cerca(m.cont.movimiento, sinTestigo);
  cerca(m.cont.testigos, conTestigo - sinTestigo);
  cerca(m.energia[i], 100 - conTestigo);
});

test('testigos: el de la reserva paga el coste proporcional y no da nada a la cría', () => {
  const reserva = 50, T = 80, fijo = 10, prop = 0.1, E0 = 500;
  const m = mundoMudo({ ...CINCO, costeCriaFijo: fijo, costeCriaProporcional: prop });
  const p = colocar(m, 8, 10, genes({ umbral: 100, reserva, testigoReserva: T }), E0);
  avanzar(m, 1);
  assert.equal(m.N, 2);
  const h = 1 - p;
  cerca(m.energia[h], reserva);
  cerca(m.energia[p], E0 - reserva - (fijo + prop * reserva) - prop * T);
  cerca(m.cont.reproduccion, fijo + prop * reserva);
  cerca(m.cont.testigos, prop * T);
  assert.equal(m.testigoReserva[h], T);
});

test('testigos: si no llega para pagar también al testigo de la reserva, no se reproduce', () => {
  // Pide 80 + 20 + 0,1·80 = 108, y el testigo 0,1·100 = 10 más.
  const justo = mundoMudo({ ...CINCO, costeCriaFijo: 20 });
  colocar(justo, 8, 10, genes({ umbral: 50, reserva: 80, testigoReserva: 100 }), 117);
  avanzar(justo, 10);
  assert.equal(justo.cont.nacimientos, 0);
  const sobra = mundoMudo({ ...CINCO, costeCriaFijo: 20 });
  colocar(sobra, 8, 10, genes({ umbral: 50, reserva: 80, testigoReserva: 100 }), 119);
  avanzar(sobra, 1);
  assert.equal(sobra.cont.nacimientos, 1);
});

test('testigos: el del umbral no cuesta nada ni cambia cuándo se reproduce', () => {
  const p = { mantenimiento: 1, costeCapacidad: 0.001, costeMovimiento: 1e-5, costeCriaFijo: 10, mortalidad: 1e-4, ganancia: 3 };
  const a = mundoMudo({ ...CINCO, ...p }, 5);
  const b = mundoMudo({ ...CINCO, ...p }, 5);
  for (let c = 0; c < 24; c += 2) {
    colocar(a, 8, c, genes({ vel: 0.3, umbral: 120, reserva: 40 }), 300);
    colocar(b, 8, c, genes({ vel: 0.3, umbral: 120, reserva: 40, testigoUmbral: 5000 }), 300);
  }
  avanzar(a, 600);
  avanzar(b, 600);
  assert.equal(b.cont.testigos, 0);
  assert.ok(a.cont.nacimientos > 0);
  assert.equal(b.N, a.N);
  assert.deepEqual(Array.from(b.energia.subarray(0, b.N)), Array.from(a.energia.subarray(0, a.N)));
  assert.deepEqual(Array.from(b.celda.subarray(0, b.N)), Array.from(a.celda.subarray(0, a.N)));
});

test('testigos: con todos a 0 no se paga nada', () => {
  // Sin mutación de la velocidad: su testigo suma una normal y podría salir de 0.
  const m = crearMundo({ ...CINCO, columnas: 32, filas: 16, densidadInicial: 0, sigmaVelocidad: 0 }, 3);
  for (let f = 2; f < 14; f += 2) for (let c = 0; c < 32; c += 2) {
    colocar(m, f, c, genes({ vel: 0.2, cap: 800, umbral: 150, reserva: 60 }), 300);
  }
  avanzar(m, 3000);
  assert.ok(m.cont.nacimientos > 0);
  assert.equal(m.cont.testigos, 0);
  for (let i = 0; i < m.N; i++) {
    assert.equal(m.testigoCap[i], 0);
    assert.equal(m.testigoUmbral[i], 0);
    assert.equal(m.testigoReserva[i], 0);
  }
});

test('testigos: cada uno muta igual que su gen y solo él', () => {
  const m = mundoMudo({ ...CINCO, sigmaVelocidad: 0.5, sigmaLog: 0.3, costeCriaFijo: 0, costeCriaProporcional: 0 }, 4);
  const g = genes({ vel: 1, cap: 1000, umbral: 10, reserva: 20, testigoVel: 1, testigoCap: 1000, testigoUmbral: 10, testigoReserva: 20 });
  const padres = [];
  for (let c = 0; c < 24; c += 3) for (let f = 1; f < 15; f += 3) padres.push(colocar(m, f, c, g, 500));
  avanzar(m, 1);
  const crias = [];
  for (let i = 0; i < m.N; i++) if (m.nacimiento[i] === 0 && !padres.includes(i)) crias.push(i);
  assert.ok(crias.length > 10);
  // Los que mutan multiplicando: el logaritmo del cociente tiene media 0 y desviación sigmaLog.
  for (const gen of ['cap', 'umbral', 'reserva']) {
    for (const clave of [gen, TESTIGO_DE[gen]]) {
      const ln = crias.map((i) => Math.log(m[clave][i] / g[clave]));
      const media = ln.reduce((x, y) => x + y, 0) / ln.length;
      const desv = Math.sqrt(ln.reduce((x, y) => x + (y - media) ** 2, 0) / ln.length);
      assert.ok(Math.abs(media) < 0.2 && desv > 0.15 && desv < 0.45, `${clave}: media ${media}, desviación ${desv}`);
    }
    // Gen y testigo no mutan a la vez con el mismo número.
    assert.ok(crias.some((i) => m[gen][i] / g[gen] !== m[TESTIGO_DE[gen]][i] / g[TESTIGO_DE[gen]]));
  }
  for (const i of crias) assert.ok(m.vel[i] >= 0 && m.testigoVel[i] >= 0);
  assert.ok(crias.some((i) => m.vel[i] !== m.testigoVel[i]));
});

test('testigos: la población sembrada los lleva en el rango de su gen', () => {
  const m = crearMundo({ ...CINCO, columnas: 32, filas: 16 }, 11);
  sembrar(m);
  const p = m.p;
  assert.ok(m.N > 50);
  let iguales = 0;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.testigoVel[i] >= p.velocidadInicialMin && m.testigoVel[i] <= p.velocidadInicialMax);
    assert.ok(m.testigoCap[i] >= p.capacidadInicialMin * 0.999 && m.testigoCap[i] <= p.capacidadInicialMax * 1.001);
    assert.ok(m.testigoUmbral[i] >= p.umbralInicialMin * 0.999 && m.testigoUmbral[i] <= p.umbralInicialMax * 1.001);
    assert.ok(m.testigoReserva[i] >= p.reservaInicialMin * 0.999 && m.testigoReserva[i] <= p.reservaInicialMax * 1.001);
    if (m.testigoCap[i] === m.cap[i]) iguales++;
  }
  assert.equal(iguales, 0, 'cada testigo se sortea aparte de su gen');
});

test('testigos: la contabilidad cuadra con testigos caros', () => {
  const m = crearMundo({
    ...CINCO, columnas: 32, filas: 16, costeCapacidad: 2e-4, costeMovimiento: 5e-4, ganancia: 3,
    costeCriaProporcional: 0.3,
  }, 21);
  sembrar(m);
  const e0 = energiaTotal(m);
  avanzar(m, 5000);
  const c = m.cont;
  assert.ok(c.testigos > 0 && c.nacimientos > 0 && m.N > 0);
  const esperado = e0 + c.ingreso - c.gastoFijo - c.movimiento - c.testigos - c.reproduccion - c.recorteCria - c.energiaMuertos;
  assert.ok(Math.abs(energiaTotal(m) - esperado) / Math.max(c.ingreso, 1) < 1e-9, `${energiaTotal(m)} ≠ ${esperado}`);
  verificarEstado(m);
});

test('testigos: guardar y cargar los conserva', () => {
  const m = crearMundo({ ...CINCO, columnas: 32, filas: 16 }, 6);
  sembrar(m);
  avanzar(m, 300);
  const { mundo: copia } = cargarSimulacion(guardarSimulacion(m, null));
  for (const t of Object.values(TESTIGO_DE)) {
    assert.deepEqual(Array.from(copia[t].subarray(0, copia.N)), Array.from(m[t].subarray(0, m.N)), t);
  }
  avanzar(m, 200);
  avanzar(copia, 200);
  assert.deepEqual(Array.from(copia.energia.subarray(0, copia.N)), Array.from(m.energia.subarray(0, m.N)));
});

test('testigos: con costeTestigos = no son gratis y no cambian nada', () => {
  const p = { mantenimiento: 1, costeCapacidad: 0.001, costeMovimiento: 1e-5, costeCriaFijo: 10, mortalidad: 1e-4, ganancia: 3, costeTestigos: 'no' };
  const sin = mundoMudo({ ...CINCO, ...p }, 5);
  const con = mundoMudo({ ...CINCO, ...p }, 5);
  for (let c = 0; c < 24; c += 2) {
    colocar(sin, 8, c, genes({ vel: 0.3, umbral: 120, reserva: 40 }), 300);
    colocar(con, 8, c, genes({ vel: 0.3, umbral: 120, reserva: 40, testigoVel: 2, testigoCap: 5000, testigoUmbral: 9, testigoReserva: 700 }), 300);
  }
  avanzar(sin, 600);
  avanzar(con, 600);
  assert.equal(con.cont.testigos, 0);
  assert.ok(sin.cont.nacimientos > 0);
  assert.equal(con.N, sin.N);
  assert.deepEqual(Array.from(con.energia.subarray(0, con.N)), Array.from(sin.energia.subarray(0, sin.N)));
  assert.deepEqual(Array.from(con.celda.subarray(0, con.N)), Array.from(sin.celda.subarray(0, sin.N)));
  assert.equal(con.cont.movimiento, sin.cont.movimiento);
  assert.equal(con.cont.reproduccion, sin.cont.reproduccion);
  // Gratis, pero siguen heredándose.
  assert.ok(Array.from(con.testigoCap.subarray(0, con.N)).every((v) => v === 5000));
});

test('testigos: el coste se puede quitar y poner con la simulación en marcha', () => {
  const m = mundoMudo({ ...CINCO, costeCapacidad: 0.01 });
  const i = colocar(m, 8, 1, genes({ cap: 1000, testigoCap: 300 }), 500);
  avanzar(m, 10);
  cerca(m.energia[i], 500 - 10 * (10 + 3));
  assert.deepEqual(cambiarParametros(m, { costeTestigos: 'no' }, DEFINICIONES).aplicados, ['costeTestigos']);
  avanzar(m, 10);
  cerca(m.energia[i], 500 - 10 * (10 + 3) - 10 * 10);
  cambiarParametros(m, { costeTestigos: 'si' }, DEFINICIONES);
  avanzar(m, 10);
  cerca(m.energia[i], 500 - 20 * (10 + 3) - 10 * 10);
  cerca(m.cont.testigos, 20 * 3);
});

test('testigos: un archivo del modelo anterior se carga con un solo testigo y sigue igual', () => {
  // tests/datos/simulacion-v1.eco se guardó con el motor de fc3ee28, que tenía un
  // solo testigo, llamado `testigo` (16×8 casillas, 1007 ciclos, 18 organismos).
  const bytes = readFileSync(new URL('./datos/simulacion-v1.eco', import.meta.url));
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const { mundo, registro } = cargarSimulacion(buffer);
  assert.equal(mundo.N, 18);
  assert.equal(mundo.t, 1007);
  assert.equal(mundo.p.testigos, 'uno');
  verificarEstado(mundo);
  cerca(energiaTotal(mundo), 1635.6779691456227, 1e-12);
  // Su testigo pasa a ser el de la velocidad; los otros no existen.
  let suma = 0;
  for (let i = 0; i < mundo.N; i++) {
    suma += mundo.testigoVel[i];
    for (const t of ['testigoCap', 'testigoUmbral', 'testigoReserva', 'testigoFidelidad']) assert.equal(mundo[t][i], 0, t);
  }
  cerca(suma / mundo.N, 0.24415228452480672, 1e-12);
  // La historia se conserva: los canales y los genes que el archivo no traía quedan sin dato.
  const e = registro.exportar();
  assert.equal(e.escalares.canales, ESCALARES.length);
  assert.equal(e.escalares.longitud, 51);
  const canal = (nombre, j) => e.escalares.datos[j * ESCALARES.length + indiceEscalar(nombre)];
  assert.ok(canal('poblacion', 0) > 0 && canal('testigoVelMedia', 0) > 0.1 && canal('velMedia', 50) >= 0);
  assert.ok(Number.isNaN(canal('testigoCapMediana', 0)) && Number.isNaN(canal('gastoTestigos', 10)));
  for (const g of GENES) assert.equal(e.genes[g.clave].longitud, e.genes.vel.longitud, g.clave);
  // Continúa sin pagar nada por los testigos y con la contabilidad cuadrada.
  const e0 = energiaTotal(mundo);
  const antes = { ...mundo.cont };
  avanzarConRegistro(mundo, registro, 2000);
  const c = mundo.cont;
  assert.equal(c.testigos, 0);
  assert.ok(mundo.N > 0 && c.nacimientos > antes.nacimientos);
  const d = (k) => c[k] - antes[k];
  const esperado = e0 + d('ingreso') - d('gastoFijo') - d('movimiento') - d('reproduccion') - d('recorteCria') - d('energiaMuertos');
  assert.ok(Math.abs(energiaTotal(mundo) - esperado) < 1e-6 * Math.max(1, d('ingreso')), `${energiaTotal(mundo)} ≠ ${esperado}`);
  const tras = registro.exportar();
  assert.equal(tras.muestras, 51 + 100, 'la serie sigue donde estaba (aunque se haya resumido al llenarse)');
  const ultimo = (nombre) => tras.escalares.datos[(tras.escalares.longitud - 1) * ESCALARES.length + indiceEscalar(nombre)];
  assert.ok(ultimo('testigoVelMedia') > 0 && Number.isNaN(ultimo('testigoCapMediana')));
  assert.equal(ultimo('gastoTestigos'), 0);
});

test('testigos: con testigos = uno, los nuevos valen 0, no cuestan y no gastan azar', () => {
  const p = { columnas: 32, filas: 16, fraccionHerederos: 0.5, costeCriaProporcional: 0.3 };
  const m = crearMundo(p, 9);
  sembrar(m);
  avanzar(m, 3000);
  assert.ok(m.cont.nacimientos > 0);
  assert.equal(m.cont.testigos, 0);
  for (let i = 0; i < m.N; i++) {
    for (const t of ['testigoCap', 'testigoUmbral', 'testigoReserva', 'testigoFidelidad']) assert.equal(m[t][i], 0, t);
  }
  verificarEstado(m);
});

test('testigos: con uno por gen gratis, la población no paga nada pero el azar es otro', () => {
  const p = { columnas: 32, filas: 16, fraccionHerederos: 0.5 };
  const uno = crearMundo(p, 9);
  const gratis = crearMundo({ ...p, testigos: 'cinco', costeTestigos: 'no' }, 9);
  sembrar(uno);
  sembrar(gratis);
  avanzar(uno, 2000);
  avanzar(gratis, 2000);
  assert.equal(gratis.cont.testigos, 0);
  // Cada cría sortea más números al azar: no es la misma simulación (ver la ayuda del parámetro).
  assert.notDeepEqual(Array.from(gratis.azar), Array.from(uno.azar));
  // El testigo de la fidelidad solo lo llevan los herederos, y en [0, 1].
  let herederos = 0;
  for (let i = 0; i < gratis.N; i++) {
    if (gratis.especie[i] === 2) {
      herederos++;
      assert.ok(gratis.testigoFidelidad[i] >= 0 && gratis.testigoFidelidad[i] <= 1);
    } else assert.equal(gratis.testigoFidelidad[i], 0);
  }
  assert.ok(herederos > 0);
});

test('testigos: una versión de archivo desconocida se rechaza', () => {
  assert.throws(() => cargarSimulacion(empaquetar({ version: 99, mundo: {}, registro: null })), /no reconocida/);
});
