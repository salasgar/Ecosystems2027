// Cadena trófica (experimento 4): plantas que lanzan semillas, herbívoros que se
// las comen y carnívoros que cazan herbívoros de las casillas vecinas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearMundo, sembrar, colocar, introducir, reponer, censoCadena, energiaTotal,
  PLANTA, HERBIVORO, CARNIVORO, ERRANTE, HEREDERO, POR_TRAMOS, CON_GIRO,
} from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { porDefecto } from '../js/motor/parametros.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, instantanea } from './ayudas.js';

/** Totales por nivel: [plantas, herbívoros, carnívoros]. */
const niveles = (m) => censoCadena(m).map((fila) => fila.reduce((a, b) => a + b, 0));
const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} ≠ ${b}`);
const mudo = (extra = {}, semilla = 1) => mundoMudo({
  cadenaTrofica: 'si', mantenimientoHerbivoro: 0, mantenimientoCarnivoro: 0, ...extra,
}, semilla);
const planta = (extra = {}) => genes({ nivel: PLANTA, ...extra });
const herbivoro = (extra = {}) => genes({ nivel: HERBIVORO, ...extra });
const carnivoro = (extra = {}) => genes({ nivel: CARNIVORO, ...extra });

test('cadena: una planta y un animal comparten casilla; dos animales no', () => {
  const m = mudo();
  assert.ok(colocar(m, 5, 5, planta(), 10) >= 0);
  assert.ok(colocar(m, 5, 5, herbivoro(), 10) >= 0);
  assert.equal(colocar(m, 5, 5, carnivoro(), 10), -1);
  assert.equal(colocar(m, 5, 5, planta(), 10), -1);
  verificarEstado(m);
});

test('cadena: el herbívoro se come entera la planta de su casilla', () => {
  const m = mudo({ eficienciaHerbivoro: 0.5 });
  colocar(m, 5, 5, planta(), 100);
  colocar(m, 5, 6, planta(), 100); // vecina: no se la come
  const h = colocar(m, 5, 5, herbivoro(), 50);
  avanzar(m, 1);
  assert.deepEqual(niveles(m), [1, 1, 0]);
  const i = m.rejillaAnimal[5 * m.n + 5];
  assert.ok(i >= 0);
  cerca(m.energia[i], 50 + 0.5 * 100);
  assert.equal(m.cont.plantasComidas, 1);
  cerca(m.cont.comida, 50);
  assert.equal(m.rejilla[5 * m.n + 5], -1);
  assert.ok(m.rejilla[5 * m.n + 6] >= 0);
  verificarEstado(m);
  void h;
});

test('cadena: lo que no le cabe al herbívoro se pierde', () => {
  const m = mudo({ eficienciaHerbivoro: 1 });
  colocar(m, 5, 5, planta(), 500);
  colocar(m, 5, 5, herbivoro({ cap: 120 }), 100);
  avanzar(m, 1);
  const i = m.rejillaAnimal[5 * m.n + 5];
  assert.equal(m.energia[i], 120);
  cerca(m.cont.comida, 20);
});

test('cadena: los animales no reciben luz; las plantas sí', () => {
  const m = mudo({ ganancia: 3, inclinacion: 0, diaInicial: 0 });
  const p = colocar(m, 8, 1, planta({ cap: 1e6 }), 1000);
  colocar(m, 8, 3, herbivoro({ cap: 1e6 }), 1000);
  avanzar(m, 100);
  assert.ok(m.energia[p] > 1000);
  assert.equal(m.energia[m.rejillaAnimal[8 * m.n + 3]], 1000);
});

test('cadena: con fuerza enorme el carnívoro caza al herbívoro vecino y paga el intento', () => {
  const m = mudo({ eficienciaCarnivoro: 0.8, costeAtaque: 2 });
  colocar(m, 5, 5, carnivoro({ fuerza: 1e12 }), 100);
  colocar(m, 6, 6, herbivoro(), 50); // en diagonal: es vecino
  avanzar(m, 1);
  assert.deepEqual(niveles(m), [0, 0, 1]);
  const c = m.rejillaAnimal[5 * m.n + 5];
  cerca(m.energia[c], 100 - 2 + 0.8 * 50);
  assert.equal(m.cont.ataques, 1);
  assert.equal(m.cont.cazas, 1);
  cerca(m.cont.ataque, 2);
  verificarEstado(m);
});

test('cadena: con fuerza 0 no caza nunca, pero cada intento cuesta', () => {
  const m = mudo({ costeAtaque: 1 });
  colocar(m, 5, 5, carnivoro({ fuerza: 0 }), 100);
  colocar(m, 5, 6, herbivoro(), 50);
  avanzar(m, 10);
  assert.deepEqual(niveles(m), [0, 1, 1]);
  assert.equal(m.cont.ataques, 10);
  assert.equal(m.cont.cazas, 0);
  cerca(m.energia[m.rejillaAnimal[5 * m.n + 5]], 90);
});

test('cadena: sin herbívoro al lado no ataca ni paga; no ataca a carnívoros ni a plantas', () => {
  const m = mudo({ costeAtaque: 1 });
  colocar(m, 5, 5, carnivoro({ fuerza: 1e12 }), 100);
  colocar(m, 5, 6, carnivoro({ fuerza: 1e12 }), 100);
  colocar(m, 5, 4, planta(), 100);
  colocar(m, 5, 8, herbivoro(), 50); // a dos casillas: no es vecino
  avanzar(m, 5);
  assert.deepEqual(niveles(m), [1, 1, 2]);
  assert.equal(m.cont.ataques, 0);
});

test('cadena: si no puede pagar el intento, no ataca', () => {
  const m = mudo({ costeAtaque: 5 });
  colocar(m, 5, 5, carnivoro({ fuerza: 1e12 }), 4);
  colocar(m, 5, 6, herbivoro(), 50);
  avanzar(m, 1);
  assert.equal(m.cont.ataques, 0);
  assert.deepEqual(niveles(m), [0, 1, 1]);
});

test('cadena: la probabilidad de cazar es F/(1+F)', () => {
  for (const F of [1, 3]) {
    let ataques = 0;
    let cazas = 0;
    for (let semilla = 1; semilla <= 4; semilla++) {
      const m = mudo({ columnas: 64, filas: 32, costeAtaque: 0 }, semilla);
      // Parejas aisladas: carnívoro y herbívoro vecinos, separadas por tres casillas.
      for (let f = 1; f < 32; f += 3) {
        for (let c = 0; c < 64; c += 4) {
          colocar(m, f, c, carnivoro({ fuerza: F }), 100);
          colocar(m, f, c + 1, herbivoro(), 50);
        }
      }
      avanzar(m, 1);
      ataques += m.cont.ataques;
      cazas += m.cont.cazas;
    }
    const esperada = F / (1 + F);
    const sd = Math.sqrt((esperada * (1 - esperada)) / ataques);
    assert.equal(ataques, 4 * 11 * 16);
    assert.ok(Math.abs(cazas / ataques - esperada) < 4 * sd, `F=${F}: ${cazas / ataques} frente a ${esperada}`);
  }
});

test('cadena: el carnívoro elige al azar entre sus presas vecinas', () => {
  const vistas = new Set();
  for (let semilla = 1; semilla <= 40; semilla++) {
    const m = mudo({ costeAtaque: 0 }, semilla);
    colocar(m, 5, 5, carnivoro({ fuerza: 1e12 }), 100);
    colocar(m, 4, 5, herbivoro(), 50);
    colocar(m, 6, 5, herbivoro(), 50);
    colocar(m, 5, 6, herbivoro(), 50);
    avanzar(m, 1);
    for (const celda of [4 * m.n + 5, 6 * m.n + 5, 5 * m.n + 6]) if (m.rejillaAnimal[celda] === -1) vistas.add(celda);
  }
  assert.equal(vistas.size, 3);
});

test('cadena: rebote en los polos para los que tienen rumbo', () => {
  // Rumbo −π/2: hacia el norte (filas decrecientes). Velocidad 1: una fila por ciclo.
  const base = { costeMovimiento: 1e-12 };
  const g = herbivoro({ vel: 1, especie: HEREDERO, rumbo: -Math.PI / 2, fidelidad: 1 });
  const sin = mudo({ ...base, rebotePolos: 'no' });
  colocar(sin, 2, 3, g, 100);
  avanzar(sin, 5);
  assert.equal(sin.fila[0], 0); // se queda pegado al polo

  const con = mudo({ ...base, rebotePolos: 'si' });
  colocar(con, 2, 3, g, 100);
  avanzar(con, 2); // filas 1 y 0
  assert.equal(con.fila[0], 0);
  avanzar(con, 1); // rebota: vuelve a la fila 1, ahora hacia el sur
  assert.equal(con.fila[0], 1);
  cerca(Math.sin(con.rumbo[0]), 1);
  avanzar(con, 3);
  assert.equal(con.fila[0], 4);
  verificarEstado(con);
});

test('cadena: un errante que se sale por el polo no rebota', () => {
  const m = mudo({ costeMovimiento: 1e-12, rebotePolos: 'si' });
  colocar(m, 0, 3, herbivoro({ vel: 0.3, especie: ERRANTE }), 100);
  avanzar(m, 200);
  verificarEstado(m);
  assert.equal(m.rumbo[0], 0);
});

test('cadena: la semilla cae a la distancia d y se paga c·d^k además de la cría', () => {
  const d = 3, c = 2, k = 1.5;
  const m = mudo({ costeSemilla: c, expSemilla: k, costeCriaFijo: 10, costeCriaProporcional: 0.1 });
  const i = colocar(m, 8, 10, planta({ umbral: 1, reserva: 50, distSemilla: d }), 500);
  const x0 = m.x[i], y0 = m.y[i];
  avanzar(m, 1);
  const coste = 50 + 10 + 0.1 * 50 + c * Math.pow(d, k);
  cerca(m.energia[i], 500 - coste);
  assert.equal(m.cont.semillas, 1);
  if (m.N === 2) {
    let dx = m.x[1] - x0;
    if (dx > m.n / 2) dx -= m.n;
    if (dx < -m.n / 2) dx += m.n;
    cerca(Math.hypot(dx, m.y[1] - y0), d, 1e-9, 'distancia');
    assert.equal(m.distSemilla[1], d); // sigmaLog = 0 en el mundo mudo
    assert.equal(m.vel[1], 0);
    assert.equal(m.nivel[1], PLANTA);
  } else {
    assert.equal(m.cont.semillasPerdidas, 50); // se salió por un polo
  }
  verificarEstado(m);
});

test('cadena: la semilla que cae en casilla ocupada se pierde, pero se paga', () => {
  const m = mudo({ columnas: 8, filas: 8, costeSemilla: 1, expSemilla: 1 });
  for (let f = 0; f < 8; f++) for (let c = 0; c < 8; c++) colocar(m, f, c, planta({ distSemilla: 2 }), 10);
  const i = m.rejilla[4 * 8 + 4];
  m.umbral[i] = 1;
  m.energia[i] = 500;
  m.cap[i] = 1000;
  avanzar(m, 1);
  assert.equal(m.N, 64);
  assert.equal(m.cont.semillas, 1);
  assert.equal(m.cont.nacimientos, 0);
  cerca(m.cont.semillasPerdidas, 50);
  cerca(m.energia[i], 500 - (50 + 10 + 5 + 2));
});

test('cadena: la muerte al azar solo cuenta los vecinos de la misma capa', () => {
  const m = mudo({ mortalidad: 0.01 });
  const p = colocar(m, 5, 5, planta(), 100);
  for (const [f, c] of [[4, 4], [4, 5], [4, 6], [5, 4], [5, 6], [6, 4], [6, 5], [6, 6]]) colocar(m, f, c, herbivoro(), 100);
  avanzar(m, 2000);
  assert.ok(m.rejilla[5 * m.n + 5] >= 0, 'la planta sigue viva');
  assert.ok(m.cont.muertesAzar > 0, 'los animales, que sí tienen vecinos, mueren');
  void p;
});

/** Parámetros de una cadena trófica pequeña y viva, para probar el conjunto. */
function cadenaViva(extra = {}) {
  return {
    ...porDefecto(),
    columnas: 48, filas: 24, cadenaTrofica: 'si', rebotePolos: 'si',
    mantenimiento: 0.4, densidadInicial: 0.5,
    densidadHerbivoros: 0.06, densidadCarnivoros: 0.03,
    fraccionHerederosAnimales: 0.25, fraccionTramosAnimales: 0.25, fraccionGiroAnimales: 0.25,
    mantenimientoHerbivoro: 0.5, mantenimientoCarnivoro: 0.5,
    costeAtaque: 0.5, sigmaVelocidad: 0.05, sigmaFidelidad: 0.05,
    ...extra,
  };
}

test('cadena: la energía cuadra, con plantas, herbívoros, carnívoros y animales añadidos en marcha', () => {
  const m = crearMundo(cadenaViva(), 3);
  sembrar(m);
  const inicial = energiaTotal(m);
  const censo0 = censoCadena(m);
  const vivas = [censo0[0][0], ...censo0[1].filter((_, e) => e !== 1), ...censo0[2].filter((_, e) => e !== 1)];
  assert.ok(vivas.every((x) => x > 0), `hay de todas las especies: ${JSON.stringify(censo0)}`);
  for (let tanda = 0; tanda < 30; tanda++) {
    avanzar(m, 200);
    if (tanda === 10) assert.ok(introducir(m, CARNIVORO, 0.01) > 0);
    verificarEstado(m, `tanda ${tanda}`);
    const c = m.cont;
    const esperada = inicial + c.introducido + c.ingreso + c.comida - c.gastoFijo - c.movimiento
      - c.reproduccion - c.recorteCria - c.energiaMuertos - c.semillasPerdidas - c.ataque;
    const total = energiaTotal(m);
    assert.ok(Math.abs(total - esperada) <= 1e-7 * Math.max(1, Math.abs(total)), `tanda ${tanda}: ${total} ≠ ${esperada}`);
  }
  assert.ok(m.cont.plantasComidas > 0 && m.cont.ataques > 0 && m.cont.semillas > 0);
  for (let i = 0; i < m.N; i++) if (m.nivel[i] === PLANTA) assert.equal(m.vel[i], 0);
});

test('cadena: misma semilla, misma simulación; guardar y cargar continúa igual', () => {
  const a = crearMundo(cadenaViva(), 5);
  const b = crearMundo(cadenaViva(), 5);
  sembrar(a);
  sembrar(b);
  avanzar(a, 1500);
  avanzar(b, 1500);
  assert.deepEqual(instantanea(a), instantanea(b));
  const { mundo: c } = cargarSimulacion(guardarSimulacion(a, null));
  verificarEstado(c);
  avanzar(a, 1500);
  avanzar(c, 1500);
  assert.deepEqual(instantanea(a), instantanea(c));
});

test('cadena: «por tramos» mantiene el rumbo n ciclos y luego sortea otro', () => {
  const m = mudo({ columnas: 200, filas: 100, costeMovimiento: 1e-12 });
  colocar(m, 50, 100, herbivoro({ vel: 0.5, especie: POR_TRAMOS, rumbo: 0.3, tramo: 10 }), 100);
  const rumbos = [];
  for (let c = 0; c < 35; c++) { avanzar(m, 1); rumbos.push(m.rumbo[0]); }
  // Ciclos 0-9: el rumbo con que nació; en el 10, el 20 y el 30 cambia.
  for (let c = 0; c < 10; c++) assert.equal(rumbos[c], 0.3, `ciclo ${c}`);
  for (const desde of [10, 20, 30]) {
    assert.notEqual(rumbos[desde], rumbos[desde - 1]);
    for (let c = desde; c < Math.min(desde + 10, 35); c++) assert.equal(rumbos[c], rumbos[desde]);
  }
  verificarEstado(m);
});

test('cadena: «con giro» gira su rumbo con la desviación de su gen; con giro 0 va recto', () => {
  const m = mudo({ columnas: 400, filas: 400, costeMovimiento: 1e-12 });
  colocar(m, 200, 200, herbivoro({ vel: 0.01, especie: CON_GIRO, rumbo: 1, giro: 0.1 }), 100);
  colocar(m, 100, 100, herbivoro({ vel: 0.01, especie: CON_GIRO, rumbo: 1, giro: 0 }), 100);
  const giros = [];
  let antes = m.rumbo[0];
  for (let c = 0; c < 4000; c++) {
    avanzar(m, 1);
    const i = m.giro[0] > 0 ? 0 : 1;
    giros.push(m.rumbo[i] - antes);
    antes = m.rumbo[i];
    assert.equal(m.rumbo[1 - i], 1);
  }
  const media = giros.reduce((a, b) => a + b, 0) / giros.length;
  const sd = Math.sqrt(giros.reduce((a, b) => a + (b - media) ** 2, 0) / giros.length);
  assert.ok(Math.abs(sd - 0.1) < 0.005, `desviación ${sd}`);
  assert.ok(Math.abs(media) < 0.01, `media ${media}`);
});

test('cadena: las crías de «por tramos» y «con giro» nacen con rumbo al azar y su gen mutado', () => {
  const m = mudo({ columnas: 40, filas: 40, sigmaLog: 0.1, sigmaGiro: 0.05 });
  colocar(m, 10, 10, herbivoro({ especie: POR_TRAMOS, rumbo: 0.5, tramo: 100, umbral: 1, reserva: 10 }), 1000);
  colocar(m, 30, 30, herbivoro({ especie: CON_GIRO, rumbo: 0.5, giro: 0.2, umbral: 1, reserva: 10 }), 1000);
  avanzar(m, 20);
  const tramos = [];
  const giros = [];
  for (let i = 2; i < m.N; i++) {
    if (m.especie[i] === POR_TRAMOS) tramos.push(m.tramo[i]);
    if (m.especie[i] === CON_GIRO) giros.push(m.giro[i]);
    assert.notEqual(m.rumbo[i], 0.5);
  }
  assert.ok(tramos.length > 3 && giros.length > 3);
  assert.ok(tramos.some((v) => v !== 100) && tramos.every((v) => v > 50 && v < 200));
  assert.ok(giros.some((v) => v !== 0.2) && giros.every((v) => v >= 0 && v < 0.5));
  verificarEstado(m);
});

// --- Reposición en el arranque.

/** Mundo mudo con animales estériles (la energía inicial, recortada a la capacidad, no llega al umbral). */
const conArranque = (extra = {}, semilla = 1) => mudo({
  densidadHerbivoros: 0.02, densidadCarnivoros: 0,
  fraccionHerederosAnimales: 0.5, fraccionTramosAnimales: 0, fraccionGiroAnimales: 0.25,
  capacidadAnimalInicialMin: 100, capacidadAnimalInicialMax: 600,
  umbralAnimalInicialMin: 1e6, umbralAnimalInicialMax: 1e6,
  diasArranque: 3, minimoArranque: 10, ...extra,
}, semilla);

test('cadena: apagada por defecto, la reposición no hace nada', () => {
  assert.equal(porDefecto().diasArranque, 0);
  const m = conArranque({ diasArranque: 0 });
  sembrar(m);
  const antes = censoCadena(m);
  avanzar(m, 300);
  assert.deepEqual(censoCadena(m), antes);
  assert.equal(m.cont.repuestos, 0);
  assert.deepEqual(m.finArranque, [-1, -1, -1]);
});

test('cadena: en el arranque, cada especie de animal por debajo del mínimo se repone hasta él', () => {
  const m = conArranque();
  sembrar(m);
  const N0 = m.N;
  const inicial = energiaTotal(m);
  assert.ok(N0 < 30, `pocos sembrados: ${N0}`);
  avanzar(m, 1);
  const censo = censoCadena(m);
  // Las modalidades sembradas (errantes, herederos y con giro), hasta 10; «por tramos», que no
  // se sembró, no aparece; ni carnívoros, que no los hay.
  assert.deepEqual(censo[HERBIVORO], [10, 0, 10, 0, 10]);
  assert.deepEqual(censo[CARNIVORO], [0, 0, 0, 0, 0]);
  assert.equal(m.cont.repuestos, 30 - N0);
  // Su energía entra por `introducido`: en un mundo mudo, es lo único que cambia.
  cerca(energiaTotal(m), inicial + m.cont.introducido, 1e-9);
  // Genes nuevos de los rangos iniciales.
  const p = m.p;
  for (let i = N0; i < m.N; i++) {
    assert.equal(m.nivel[i], HERBIVORO);
    assert.ok(m.cap[i] >= 100 && m.cap[i] <= 600);
    assert.ok(m.vel[i] >= p.velocidadAnimalInicialMin && m.vel[i] <= p.velocidadAnimalInicialMax);
    if (m.especie[i] === HEREDERO) assert.ok(m.fidelidad[i] >= 0 && m.fidelidad[i] <= 1);
    if (m.especie[i] === CON_GIRO) assert.ok(m.giro[i] >= p.giroInicialMin && m.giro[i] <= p.giroInicialMax);
  }
  // Por encima del mínimo no se toca nada.
  avanzar(m, 299);
  assert.equal(m.cont.repuestos, 30 - N0);
  verificarEstado(m);
});

test('cadena: en el arranque, las plantas también se reponen hasta el mínimo, por muchos animales que haya', () => {
  const m = conArranque({
    densidadInicial: 1e-9, densidadHerbivoros: 0.5, distanciaInicialMin: 2, distanciaInicialMax: 5,
  });
  sembrar(m);
  const total = (censo) => censo.map((fila) => fila.reduce((a, b) => a + b, 0));
  const [plantas0, herbivoros0] = total(censoCadena(m));
  assert.equal(plantas0, 0);
  assert.ok(herbivoros0 > 100, `herbívoros: ${herbivoros0}`);
  const N0 = m.N;
  reponer(m);
  assert.deepEqual(total(censoCadena(m)), [10, herbivoros0, 0]);
  for (let i = N0; i < m.N; i++) {
    assert.equal(m.nivel[i], PLANTA);
    assert.equal(m.vel[i], 0);
    assert.ok(m.distSemilla[i] >= 2 && m.distSemilla[i] <= 5);
  }
  assert.equal(reponer(m), 0, 'con el mínimo cumplido no se añade a nadie');
  verificarEstado(m);
  m.t = m.finArranque[PLANTA];
  assert.equal(reponer(m), 0, 'acabado el arranque no se repone');
});

test('cadena: si no se siembran plantas, no se reponen', () => {
  const m = conArranque({ densidadInicial: 0 });
  sembrar(m);
  assert.equal(m.finArranque[PLANTA], -1);
  reponer(m);
  assert.deepEqual(censoCadena(m)[PLANTA], [0, 0, 0, 0, 0]);
});

test('cadena: la reposición es al empezar cada día del arranque, y después ya no', () => {
  // Mueren todos en el primer ciclo de cada día: cada día del arranque se reponen los 30.
  const m = conArranque({ mantenimientoHerbivoro: 1e6 });
  sembrar(m);
  const N0 = m.N;
  avanzar(m, 50);
  assert.equal(m.N, 0);
  avanzar(m, 250);
  assert.equal(m.cont.repuestos, 3 * 30 - N0);
  avanzar(m, 1000);
  assert.equal(m.cont.repuestos, 3 * 30 - N0, 'el día 3 ya no se repone');
  assert.equal(m.N, 0);
});

test('cadena: los carnívoros se reponen solo si los hay, desde que se introducen', () => {
  const m = conArranque({ diasArranque: 2, fuerzaInicialMax: 0 }); // fuerza 0: no cazan
  sembrar(m);
  assert.deepEqual(m.finArranque, [-1, 200, -1]);
  avanzar(m, 150);
  assert.deepEqual(censoCadena(m)[CARNIVORO], [0, 0, 0, 0, 0]);
  introducir(m, CARNIVORO, 1e-9); // abre su arranque aunque no añada ninguno
  assert.deepEqual(m.finArranque, [-1, 200, 350]);
  const herbivoros = censoCadena(m)[HERBIVORO];
  avanzar(m, 100); // día 2: el arranque de los herbívoros ha acabado; el de los carnívoros, no
  assert.deepEqual(censoCadena(m)[CARNIVORO], [10, 0, 10, 0, 10]);
  assert.deepEqual(censoCadena(m)[HERBIVORO], herbivoros);
  verificarEstado(m);
});

test('cadena: con reposición, la energía cuadra y guardar y cargar en pleno arranque continúa igual', () => {
  const a = crearMundo(cadenaViva({ diasArranque: 10, minimoArranque: 40 }), 4);
  sembrar(a);
  const inicial = energiaTotal(a);
  avanzar(a, 250);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
  assert.deepEqual(b.finArranque, a.finArranque);
  for (let tanda = 0; tanda < 12; tanda++) {
    avanzar(a, 100);
    avanzar(b, 100);
    verificarEstado(a, `tanda ${tanda}`);
    const c = a.cont;
    const esperada = inicial + c.introducido + c.ingreso + c.comida - c.gastoFijo - c.movimiento
      - c.reproduccion - c.recorteCria - c.energiaMuertos - c.semillasPerdidas - c.ataque;
    const total = energiaTotal(a);
    assert.ok(Math.abs(total - esperada) <= 1e-7 * Math.max(1, Math.abs(total)), `tanda ${tanda}: ${total} ≠ ${esperada}`);
  }
  assert.ok(a.cont.repuestos > 0);
  assert.deepEqual(instantanea(a), instantanea(b));
});
