// Carroña (experimento 28): js/motor/carrona.js y sus enganches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar, colocar, comprobarInvariantes, energiaTotal, cambiarParametros, reponerArranque, organismoEn } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { intentarAtaque, numeroDeParejas, nacerConCapacidades } from '../js/motor/capacidades.js';
import { carronaTotal, comerCarrona, descomponer, dejarCarrona } from '../js/motor/carrona.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { DEFINICIONES, validar } from '../js/motor/parametros.js';
import { clavesVisibles, colorConSentido } from '../js/ui/visibles.js';
import { MODOS_CARRONA, campoDeCarrona } from '../js/trabajador/carrona.js';
import { detalleCarrona, ESCALAS_CARRONA } from '../js/ui/carrona.js';

const ficha = JSON.parse(readFileSync(new URL('../experimentos/28-carrona/parametros.json', import.meta.url), 'utf8')).parametros;
const base = { ...ficha, columnas: 16, filas: 16, poblacionArranque: 40, cuerpoCarrona: 20 };
// Un mundo casi parado: sin luz, sin gasto, sin muertes al azar y sin ataques.
const quieto = { ...base, poblacionArranque: 0, densidadInicial: 0, ganancia: 0, mantenimiento: 0, costeCapacidad: 0, mortalidad: 0, frecuenciaAtaque: 0, descomposicion: 0, cuerpoCarrona: 0 };
const genes = (x = {}) => ({ vel: 0, cap: 1000, umbral: 900, reserva: 50, ataque: 0, defensa: 0, neutra: 0, carronero: 0, ...x });
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);
const suma = (v) => Array.from(v).reduce((a, b) => a + b, 0);

test('carroña: apagada no hay nada, y las demás opciones del grupo no cambian nada', () => {
  const correr = (extra) => {
    const m = crearMundo({ ...base, carrona: 'no', ...extra }, 5);
    sembrar(m);
    avanzar(m, 5000);
    return m;
  };
  const a = correr({});
  const b = correr({ fraccionCarrona: 0.3, cuerpoCarrona: 7, descomposicion: 0.5, exponenteCarronero: 3 });
  assert.equal(a.carrona, null);
  assert.equal(a.carronero, null);
  assert.deepEqual(Array.from(a.azar), Array.from(b.azar));
  assert.equal(a.N, b.N);
  assert.equal(energiaTotal(a), energiaTotal(b));
  assert.equal(a.cont.carronaGenerada, 0);
});

test('carroña: se apaga sola sin reparto de capacidades, con cromosoma y con cadena trófica', () => {
  assert.equal(validar(base).carrona, 'si');
  for (const extra of [{ capacidades: 'no' }, { cromosoma: 'si' }, { cadenaTrofica: 'si' }]) assert.equal(validar({ ...base, ...extra }).carrona, 'no');
});

test('carroña: quien se come a otro gana lo mismo que sin ella, y queda lo que no gana más el cuerpo', () => {
  const pelea = (extra) => {
    const m = crearMundo({ ...quieto, combate: 'determinista', ...extra }, 1);
    const a = colocar(m, 5, 5, genes({ ataque: 50 }), 100);
    const b = colocar(m, 5, 6, genes(), 80);
    m.nMuertosCiclo = 0;
    const E = intentarAtaque(m, a, 4, 5, 5, 100, 1000, 0, m.azar); // la vecina 4 es la del este
    assert.equal(m.celda[b], -1);
    return [m, E];
  };
  const [sin, E0] = pelea({ carrona: 'no' });
  const [con, E1] = pelea({ cuerpoCarrona: 30 });
  const [mitad] = pelea({ cuerpoCarrona: 30, fraccionCarrona: 0.5 });
  assert.equal(E0, 140);
  assert.equal(E1, E0);
  assert.equal(sin.carrona, null);
  assert.equal(con.carrona[5 * 16 + 6], 40 + 30);
  assert.equal(mitad.carrona[5 * 16 + 6], 35);
  assert.equal(con.cazaDe[0], 40);
  // Lo que no le cabe a quien se lo come también queda.
  const m = crearMundo({ ...quieto, combate: 'determinista' }, 1);
  colocar(m, 5, 5, genes({ ataque: 50, cap: 110 }), 100);
  colocar(m, 5, 6, genes(), 80);
  m.nMuertosCiclo = 0;
  assert.equal(intentarAtaque(m, 0, 4, 5, 5, 100, 110, 0, m.azar), 110);
  assert.equal(m.carrona[5 * 16 + 6], 70);
});

test('carroña: el que muere de hambre no deja reserva, solo su cuerpo; el que muere al azar, las dos cosas', () => {
  for (const cuerpo of [0, 12]) {
    const m = crearMundo({ ...quieto, mantenimiento: 5, cuerpoCarrona: cuerpo }, 1);
    colocar(m, 3, 3, genes(), 7);
    avanzar(m, 1);
    assert.equal(m.carrona[3 * 16 + 3], 0);
    avanzar(m, 1);
    assert.equal(m.N, 0);
    assert.equal(m.carrona[3 * 16 + 3], cuerpo);
  }
  const m = crearMundo({ ...quieto, mortalidad: 0.1, cuerpoCarrona: 12 }, 2);
  for (const c of [3, 4]) colocar(m, 3, c, genes(), 60);
  while (m.N === 2) avanzar(m, 1);
  assert.equal(m.cont.muertesAzar, 1);
  cerca(suma(m.carrona), 72);
});

test('carroña: en cada bocado se come la parte (G/100)^s, sin pasar de la capacidad', () => {
  for (const s of [1, 2, 3.5]) {
    const m = crearMundo({ ...quieto, exponenteCarronero: s }, 3);
    const i = colocar(m, 8, 8, genes({ carronero: 40, cap: 1e6 }), 10);
    m.carrona.fill(100);
    cerca(comerCarrona(m, i, 8, 8, 10, 1e6, m.azar), 10 + 100 * 0.4 ** s);
    cerca(m.carronaDe[i], 100 * 0.4 ** s);
    cerca(suma(m.carrona), 25600 - 100 * 0.4 ** s);
    assert.equal(comerCarrona(m, i, 8, 8, 10, 11, m.azar), 11);
  }
});

test('carroña: prueba por igual su casilla y las 8 vecinas, y nunca otra, también en los bordes', () => {
  const m = crearMundo({ ...quieto }, 4);
  const i = colocar(m, 0, 0, genes({ carronero: 100, cap: 1e12 }), 10);
  const veces = new Map();
  for (let k = 0; k < 18000; k++) {
    m.carrona.fill(1);
    comerCarrona(m, i, 0, 0, 10, 1e12, m.azar);
    const c = m.carrona.indexOf(0);
    veces.set(c, (veces.get(c) ?? 0) + 1);
  }
  assert.deepEqual([...veces.keys()].sort((a, b) => a - b), [-1, 0, 1, 15, 16, 17, 31]); // -1: se salía por el polo
  assert.ok(veces.get(-1) > 5700 && veces.get(-1) < 6300, `${veces.get(-1)}`);
  for (const c of [0, 1, 15, 16, 17, 31]) assert.ok(veces.get(c) > 1800 && veces.get(c) < 2200, `${c}: ${veces.get(c)}`);
});

test('carroña: se descompone la parte que toca en cada ciclo y la cuenta cuadra', () => {
  const m = crearMundo({ ...quieto, descomposicion: 0.1 }, 1);
  dejarCarrona(m, 7, 200);
  dejarCarrona(m, 9, -3); // muerto de hambre, sin cuerpo: nada
  descomponer(m);
  descomponer(m);
  cerca(m.carrona[7], 162);
  assert.equal(m.carrona[9], 0);
  for (let k = 0; k < 500; k++) descomponer(m);
  assert.equal(m.carrona[7], 0);
  cerca(m.cont.carronaDescompuesta, 200);
});

test('carroña: es una cifra más del reparto: se siembra, muta en pareja con las demás y todas suman 100', () => {
  const p = validar(base);
  assert.equal(numeroDeParejas(p), 10); // A, F, D, sin efecto y carroñera
  assert.equal(numeroDeParejas({ ...p, carrona: 'no' }), 6);
  const m = crearMundo(base, 1);
  colocar(m, 0, 0, genes({ ataque: 20, defensa: 20, neutra: 20, carronero: 20 }), 100);
  cerca(m.fotosintesis[0], 20);
  let cambia = 0;
  let total = 0;
  const veces = 20000;
  for (let k = 0; k < veces; k++) {
    nacerConCapacidades(m, 0, 1, m.azar);
    cerca(m.ataque[1] + m.defensa[1] + m.neutra[1] + m.carronero[1] + m.fotosintesis[1], 100);
    if (m.carronero[1] !== 20) cambia++;
    total += m.carronero[1] - 20;
  }
  assert.ok(Math.abs(cambia / veces - 0.4) < 0.015, `${cambia / veces}`);
  assert.ok(Math.abs(total / veces) < 0.05);
});

test('carroña: al simular, los invariantes y el balance de energía cuadran', () => {
  for (const extra of [{}, { exponenteCarronero: 2, descomposicion: 0.001 }, { modoLuz: 'binaria', inclinacion: 23.44 }]) {
    const m = crearMundo({ ...base, ...extra }, 9);
    sembrar(m);
    for (let k = 0; k < 8; k++) {
      avanzar(m, 700);
      assert.deepEqual(comprobarInvariantes(m), []);
    }
    const c = m.cont;
    assert.ok(c.ingresoCarrona > 0 && c.muertesDepredacion > 0);
    cerca(energiaTotal(m), c.energiaRepuestos + c.ingreso + c.ingresoPresas + c.ingresoCarrona
      - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos, 1e-7);
    cerca(c.carronaGenerada, c.ingresoCarrona + c.carronaDescompuesta + carronaTotal(m), 1e-7);
    // Lo que ha ingresado cada uno en su vida: nunca negativo, y no más que lo de todos juntos.
    assert.ok(suma(m.luzGanada.subarray(0, m.N)) <= c.ingreso);
    assert.ok(suma(m.carronaDe.subarray(0, m.N)) <= c.ingresoCarrona * (1 + 1e-9));
    assert.ok(suma(m.propiaDe.subarray(0, m.N)) > 0 && suma(m.restosDe.subarray(0, m.N)) > suma(m.altosDe.subarray(0, m.N)));
  }
});

test('carroña: sin que quede nada (fracción 0), la cifra carroñera no hace nada', () => {
  // Da lo mismo cuánto se descomponga y cuánto rinda la cifra: el mundo es el mismo.
  const correr = (extra) => {
    const m = crearMundo({ ...base, fraccionCarrona: 0, ...extra }, 5);
    sembrar(m);
    avanzar(m, 5000);
    assert.equal(m.cont.carronaGenerada, 0);
    return m;
  };
  const a = correr({});
  const b = correr({ exponenteCarronero: 3, descomposicion: 0.9 });
  assert.deepEqual(Array.from(a.azar), Array.from(b.azar));
  assert.equal(energiaTotal(a), energiaTotal(b));
});

test('carroña: la cría empieza con sus ingresos a cero y la marca de su progenitor', () => {
  const m = crearMundo({ ...quieto }, 6);
  colocar(m, 8, 8, genes({ umbral: 100, cap: 5000, carronero: 30 }), 1000);
  m.marcaCarrona[0] = 7;
  m.luzGanada[0] = 5; m.cazaDe[0] = 6; m.carronaDe[0] = 8;
  while (m.N === 1) avanzar(m, 1);
  assert.equal(m.marcaCarrona[1], 7);
  assert.deepEqual([m.luzGanada[1], m.cazaDe[1], m.carronaDe[1]], [0, 0, 0]);
  assert.deepEqual([m.luzGanada[0], m.cazaDe[0], m.carronaDe[0]], [5, 6, 8]);
});

test('carroña: se anota si la que se come es de presas propias, de presas ajenas o de otros muertos', () => {
  const m = crearMundo({ ...quieto, exponenteCarronero: 1 }, 3);
  colocar(m, 5, 5, genes({ carronero: 50, cap: 1e6 }), 100); // 0, de G alta
  colocar(m, 5, 7, genes({ carronero: 10, cap: 1e6 }), 100); // 1, de G baja
  const aqui = 5 * 16 + 6; // la casilla entre los dos
  const come = (i) => { // hasta que pruebe esa casilla; las demás están vacías
    const antes = m.carronaDe[i];
    while (m.carronaDe[i] === antes) comerCarrona(m, i, 5, i === 0 ? 5 : 7, 0, 1e6, m.azar);
    return m.carronaDe[i] - antes;
  };
  const cuentas = (i) => [m.propiaDe[i], m.dudosaDe[i], m.altosDe[i], m.restosDe[i], m.carronaDe[i]];
  const igual = (a, b) => a.forEach((v, k) => cerca(v, b[k]));
  dejarCarrona(m, aqui, 300, 0); // la mata 0
  dejarCarrona(m, aqui, 100); // y otro muere solo
  cerca(come(0), 200); // la mitad: tres cuartas partes son de su presa
  igual(cuentas(0), [150, 0, 150, 150, 200]);
  cerca(come(1), 20); // y para 1 es toda ajena
  igual(cuentas(1), [0, 0, 15, 15, 20]);
  descomponer(m);
  dejarCarrona(m, aqui, 180, 1); // ahora mata 1: quedaban 180, 135 de la presa de 0
  cerca(come(1), 36);
  igual(cuentas(1), [18, 0, 15 + 13.5, 15 + 31.5, 56]);
  cerca(come(0), 162);
  igual(cuentas(0), [150 + 60.75, 0, 150 + 60.75, 150 + 141.75, 362]);
  // Caben ocho autores por casilla: con el noveno se borra el que menos tenía, y lo suyo queda dudoso.
  const otra = 9 * 16 + 9;
  for (let k = 0; k < 9; k++) { colocar(m, 12, k, genes({ carronero: 0, cap: 1e6 }), 100); dejarCarrona(m, otra, 10 * (k + 1), 2 + k); }
  cerca(m.parteDudosa[otra], 10 / 450);
  cerca(suma(m.parteAutor.subarray(8 * otra, 8 * otra + 8)) + m.parteDudosa[otra], m.parteCaza[otra]);
  assert.deepEqual(comprobarInvariantes(m).filter((f) => !f.includes('la carroña no cuadra')), []);
});

test('carroña: guardar y cargar continúa igual, y las dos ramas de una bifurcación salen del mismo estado', () => {
  const m = crearMundo(base, 11);
  sembrar(m);
  avanzar(m, 4000);
  const guardado = guardarSimulacion(m, null);
  const copia = cargarSimulacion(guardado).mundo;
  const sin = cargarSimulacion(guardado).mundo;
  assert.deepEqual(Array.from(copia.carrona), Array.from(m.carrona));
  assert.deepEqual(cambiarParametros(sin, { fraccionCarrona: 0 }, DEFINICIONES).aplicados, ['fraccionCarrona']);
  for (const x of [m, copia, sin]) avanzar(x, 4000);
  assert.deepEqual(Array.from(copia.azar), Array.from(m.azar));
  assert.equal(energiaTotal(copia), energiaTotal(m));
  for (const c of ['carronaDe', 'propiaDe', 'dudosaDe', 'restosDe', 'altosDe', 'numeroCarrona']) assert.deepEqual(Array.from(copia[c].subarray(0, m.N)), Array.from(m[c].subarray(0, m.N)), c);
  for (const c of ['parteCaza', 'parteAltos', 'parteDudosa', 'parteAutor', 'autor']) assert.deepEqual(Array.from(copia[c]), Array.from(m[c]), c);
  assert.equal(new Set(m.numeroCarrona.subarray(0, m.N)).size, m.N); // un número para cada uno
  assert.deepEqual(comprobarInvariantes(sin), []);
  assert.ok(sin.cont.carronaGenerada < m.cont.carronaGenerada);
});

test('carroña: los clones del arranque llevan la cifra carroñera del organismo que copian', () => {
  // Los clones solo existen con cromosoma o con rutas, y con cromosoma no hay carroña.
  const rutas = JSON.parse(readFileSync(new URL('../experimentos/17-rutas-metabolicas/parametros.json', import.meta.url), 'utf8')).parametros;
  const p = { ...rutas, columnas: 16, filas: 16, capacidades: 'absolutas', caracteristicaNeutra: 'si', cadenaTrofica: 'no', carrona: 'si', poblacionArranque: 40, clonesArranque: 'si' };
  const m = crearMundo(p, 3);
  assert.notEqual(m.carrona, null);
  for (let k = 0; k < 10; k++) colocar(m, k, k, genes({ carronero: 37 }), 500);
  reponerArranque(m);
  assert.ok(m.cont.clonados > 0);
  const deClones = Array.from(m.carronero.slice(m.N - m.cont.clonados, m.N));
  assert.ok(deClones.every((g) => g === 37), String(deClones));
  assert.deepEqual(comprobarInvariantes(m), []);
});

test('carroña: el panel enseña sus parámetros solo si está encendida, y el interruptor solo si puede encenderse', () => {
  const visibles = (p) => ['carrona', 'cuerpoCarrona', 'exponenteCarronero'].map((k) => clavesVisibles(validar({ ...base, ...p })).has(k));
  assert.deepEqual(visibles({}), [true, true, true]);
  assert.deepEqual(visibles({ carrona: 'no' }), [true, false, false]);
  assert.deepEqual(visibles({ cromosoma: 'si' }), [false, false, false]);
  assert.deepEqual(visibles({ cadenaTrofica: 'si' }), [false, false, false]);
});

test('carroña: el mapa enseña la cifra carroñera y la carroña de cada casilla, y la ficha, de qué ha vivido', () => {
  const m = crearMundo(quieto, 1);
  const i = colocar(m, 4, 3, genes({ carronero: 40 }), 50);
  const c = 4 * 16 + 3;
  m.carrona[c] = 12;
  m.luzGanada[i] = 10; m.cazaDe[i] = 30; m.carronaDe[i] = 60;
  const mapa = (mundo, modo) => campoDeCarrona(mundo, modo, new Float32Array(16 * 16));
  assert.deepEqual([mapa(m, 'carronero')[c], mapa(m, 'carronaCasilla')[c]], [40, 12]);
  assert.ok(Number.isNaN(mapa(m, 'carronero')[0]));
  assert.equal(mapa(m, 'carronaCasilla')[0], 0);
  assert.equal(detalleCarrona(organismoEn(m, c)), ' · cifra carroñera 40 · ha vivido de luz 10 %, caza 30 % y carroña 60 % · carroña de la casilla 12');
  assert.equal(detalleCarrona({ vel: 1 }), '');
  const apagada = { ...quieto, carrona: 'no' };
  assert.deepEqual(Object.keys(ESCALAS_CARRONA), MODOS_CARRONA);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const modo of MODOS_CARRONA) {
    assert.ok(mapa(crearMundo(apagada, 1), modo).every(Number.isNaN));
    assert.ok(html.includes(`<option value="${modo}">`));
    assert.deepEqual([colorConSentido(modo, quieto), colorConSentido(modo, apagada)], [true, false]);
  }
});

test('carroña: con el trueque (experimento 26) encendido a la vez, los invariantes cuadran y guardar y cargar continúa igual', () => {
  const m = crearMundo({ ...base, trueque: 'si', truequeInicialMax: 1 }, 11);
  sembrar(m);
  avanzar(m, 4000);
  assert.ok(m.carrona !== null && m.trueque !== null && m.N > 0 && m.cont.ingresoCarrona > 0);
  assert.deepEqual(comprobarInvariantes(m), []);
  const otro = cargarSimulacion(guardarSimulacion(m, null)).mundo;
  avanzar(m, 1500);
  avanzar(otro, 1500);
  assert.deepEqual(guardarSimulacion(otro, null), guardarSimulacion(m, null));
  assert.deepEqual(comprobarInvariantes(otro), []);
});

test('carroña: con los recursos que se agotan (experimento 29) a la vez, primero se come de los recursos y después carroña, sin pasar de la capacidad', () => {
  const RECURSOS = { recursos: 3, radioRecurso: 0, voracidadRecurso: 0.3, topeRecurso: 20, exponenteRecursos: 1 };
  const uno = (cap) => {
    const m = crearMundo({ ...quieto, ...RECURSOS, exponenteCarronero: 1 }, 3);
    colocar(m, 8, 8, genes({ carronero: 50, cap, umbral: 1e9, aptitud: [1, 0, 0] }), 10);
    m.carrona.fill(100);
    avanzar(m, 1);
    return m;
  };
  const holgado = uno(1000); // 0,3 · 20 = 6 de los recursos y la mitad de 100 de carroña
  cerca(holgado.energia[0], 10 + 6 + 50);
  cerca(holgado.carronaDe[0], 50);
  cerca(holgado.cont.ingreso, 6);
  assert.equal(holgado.luzGanada[0], 0); // lo de los recursos no se apunta como luz
  const justo = uno(20); // caben 10: los 6 de los recursos y 4 de carroña
  cerca(justo.energia[0], 20);
  cerca(justo.carronaDe[0], 4);
  cerca(justo.recursos.comido[0], 6);
  assert.match(detalleCarrona(organismoEn(justo, 8 * 16 + 8)), /carroña 100 % \(sin contar los recursos que se agotan\)/);
  // Quien ha comido de los recursos y se muere al azar los deja en su carroña, como el resto de su reserva.
  const m = crearMundo({ ...quieto, ...RECURSOS, mortalidad: 0.1 }, 3);
  for (const c of [8, 9]) colocar(m, 8, c, genes({ aptitud: [1, 0, 0] }), 10); // solo se muere al azar quien tiene vecinos
  while (m.N === 2) avanzar(m, 1);
  assert.deepEqual([m.N, m.cont.muertesAzar], [1, 1]);
  assert.ok(suma(m.carrona) > 10);
  cerca(suma(m.carrona) + m.energia[0], 20 + m.recursos.comido[0]);
});

test('carroña: con el trueque (experimento 26) y los recursos (29) encendidos a la vez, los invariantes y el balance cuadran, y guardar y cargar continúa igual', () => {
  for (const extra of [{}, { trueque: 'si', truequeInicialMax: 1 }]) {
    const m = crearMundo({ ...base, recursos: 3, aptitudInicial: 'azar', ...extra }, 11);
    sembrar(m);
    avanzar(m, 4000);
    const c = m.cont;
    assert.ok(m.N > 0 && c.nacimientos > 0 && c.ingresoCarrona > 0 && suma(m.recursos.comido) > 0);
    assert.equal(m.trueque !== null, extra.trueque === 'si');
    assert.deepEqual(comprobarInvariantes(m), []);
    if (!extra.trueque) cerca(energiaTotal(m), c.energiaRepuestos + c.ingreso + c.ingresoPresas + c.ingresoCarrona
      - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos, 1e-7);
    const otro = cargarSimulacion(guardarSimulacion(m, null)).mundo;
    avanzar(m, 1500);
    avanzar(otro, 1500);
    assert.deepEqual(guardarSimulacion(otro, null), guardarSimulacion(m, null));
    assert.deepEqual(comprobarInvariantes(otro), []);
  }
});

test('carroña: el panel enseña a la vez los parámetros del trueque, los recursos y la carroña, cada uno solo si está encendido', () => {
  const claves = ['loteTrueque', 'topeRecurso', 'descomposicion'];
  const visibles = (p) => claves.map((k) => clavesVisibles(validar({ ...base, trueque: 'no', recursos: 0, carrona: 'no', ...p })).has(k));
  assert.deepEqual(visibles({}), [false, false, false]);
  assert.deepEqual(visibles({ trueque: 'si', recursos: 3, carrona: 'si' }), [true, true, true]);
  assert.deepEqual(visibles({ recursos: 3 }), [false, true, false]);
  assert.deepEqual(visibles({ carrona: 'si' }), [false, false, true]);
});
