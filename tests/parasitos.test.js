// Tests de los parásitos con un hospedador modelo (experimento 24). Lo esperado sale de las
// reglas de la ficha experimentos/24-parasitos/EXPERIMENTO.md, no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sembrar, crearMundo, comprobarInvariantes, organismoEn } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { infectar, distanciaAlModelo, energiaDeParasitos, infectados, parasitosDe } from '../js/motor/parasitos.js';
import { MODOS_PARASITOS, campoDeParasitos } from '../js/trabajador/parasitos.js';
import { ESCALAS_PARASITOS, detalleParasitos } from '../js/ui/parasitos.js';
import { mundoMudo, genes, instantanea, contCercana, colocar, energiaTotal, verificarEstado } from './ayudas.js';

const BASE24 = JSON.parse(readFileSync(new URL('../experimentos/24-parasitos/parametros.json', import.meta.url))).parametros;
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);

const L = 20;
const CERO = '0'.repeat(L);
/** Cromosoma con las `k` primeras letras cambiadas respecto a CERO. */
const con = (k) => '1'.repeat(k) + '0'.repeat(L - k);

/** Mundo mudo (nadie gana, gasta, cría ni muere) con cromosomas de 20 letras y parásitos que no mutan ni se siembran solos. */
const mudo = (extra = {}, semilla = 1) => mundoMudo({
  cromosoma: 'si', longitudCromosoma: L, mutacionLetra: 0, parasitos: 'si', parasitosIniciales: 0,
  umbralInfeccion: 0.25, energiaCriaParasito: 50, sigmaRobo: 0, mutacionModelo: 0, ...extra,
}, semilla);
const poner = (m, fila, col, cromosoma = CERO, energia = 100, extra = {}) => colocar(m, fila, col, genes({ cromosoma, ...extra }), energia);
const marcados = (m) => { m.parasitos.sembrados = true; return m; }; // los parásitos se ponen a mano

// --- Apagado -----------------------------------------------------------------

test('parásitos: por defecto no hay, y sin cromosoma no puede haberlos', () => {
  assert.equal(validar({}).parasitos, 'no');
  assert.equal(validar({ parasitos: 'si' }).parasitos, 'no');
  assert.equal(validar({ parasitos: 'si', cromosoma: 'si' }).parasitos, 'si');
  assert.equal(mundoMudo().parasitos, null);
});

test('parásitos: encendidos pero sin ninguno, el mundo es el mismo número a número', () => {
  const p = { ...BASE24, columnas: 24, filas: 16, poblacionArranque: 60, ganancia: 10 };
  const correr = (extra) => { const m = crearMundo({ ...p, ...extra }, 5); sembrar(m); avanzar(m, 20000); return m; };
  const sin = correr({ parasitos: 'no' });
  const vacio = correr({ parasitos: 'si', parasitosIniciales: 0 });
  assert.ok(sin.cont.nacimientos > 300, 'hay población');
  assert.deepEqual(instantanea(vacio), instantanea(sin));
  assert.deepEqual(Array.from(vacio.cromosoma.subarray(0, vacio.N * 150)), Array.from(sin.cromosoma.subarray(0, sin.N * 150)));
});

// --- Robar -------------------------------------------------------------------

test('parásitos: roban en cada ciclo su parte de la energía que tenga el hospedador', () => {
  const m = marcados(mudo());
  const h = poner(m, 5, 5);
  const libre = poner(m, 10, 10);
  const s = infectar(m, h, { robo: 0.1 });
  avanzar(m, 1);
  cerca(m.energia[h], 90); cerca(m.parasitos.reserva[s], 10);
  avanzar(m, 2);
  cerca(m.energia[h], 100 * 0.9 ** 3); cerca(m.parasitos.reserva[s], 100 - 100 * 0.9 ** 3);
  assert.equal(m.energia[libre], 100);
  cerca(m.cont.robado, 100 - 72.9);
});

test('parásitos: con cantidad fija roban siempre lo mismo, y nunca más de lo que hay', () => {
  const m = marcados(mudo({ tipoRobo: 'cantidad', energiaCriaParasito: 1000 }));
  const h = poner(m, 5, 5, CERO, 20);
  const s = infectar(m, h, { robo: 7 });
  avanzar(m, 2);
  cerca(m.energia[h], 6);
  avanzar(m, 1);
  assert.equal(m.energia[h], 0);
  cerca(m.parasitos.reserva[s], 20);
});

test('parásitos: quien roba más de lo que el hospedador puede perder lo mata, y muere con él', () => {
  const m = marcados(mudo({ mantenimiento: 1, tipoRobo: 'cantidad', energiaCriaParasito: 1000 }));
  const h = poner(m, 5, 5, CERO, 10);
  poner(m, 9, 9, CERO, 100);
  infectar(m, h, { robo: 4 });
  avanzar(m, 1); // 10 − 4 − 1 = 5
  cerca(m.energia[h], 5);
  avanzar(m, 1); // 5 − 4 − 1 = 0: aguanta justo
  assert.equal(m.N, 2);
  avanzar(m, 1);
  assert.equal(m.N, 1);
  assert.equal(m.parasitos.vivos, 0);
  assert.equal(m.cont.muertesParasitos, 1);
  assert.equal(m.cont.muertesInfectados, 1);
  cerca(m.cont.energiaParasitosMuertos, 8);
  assert.equal(infectados(m), 0);
  verificarEstado(m);
});

// --- Criar e infectar ----------------------------------------------------------

test('parásitos: al juntar la energía de una cría, la cría entra en un vecino que encaje', () => {
  const m = marcados(mudo());
  const a = poner(m, 5, 5);
  const b = poner(m, 5, 6);
  const lejos = poner(m, 5, 8);
  const s = infectar(m, a, { robo: 0.3, reserva: 25, testigoRobo: 0.02 });
  avanzar(m, 1); // 25 + 30 = 55 ≥ 50: gasta 50
  assert.deepEqual([m.parasitos.hay[a], m.parasitos.hay[b], m.parasitos.hay[lejos]], [1, 1, 0]);
  cerca(m.parasitos.reserva[s], 5);
  const [hija] = parasitosDe(m, b);
  assert.equal(hija.modelo, CERO);
  assert.equal(hija.robo, 0.3);
  assert.equal(hija.testigoRobo, 0.02);
  assert.equal(m.cont.criasParasitos, 1);
  verificarEstado(m);
});

test('parásitos: infectan si la diferencia con su modelo es menor que el umbral, no si es igual', () => {
  // Umbral 0,25 de 20 letras: con 4 letras distintas encaja y con 5, no.
  for (const [k, entra] of [[0, 1], [4, 1], [5, 0], [12, 0]]) {
    const m = marcados(mudo());
    const a = poner(m, 5, 5);
    const b = poner(m, 6, 6, con(k));
    infectar(m, a, { robo: 0.5, reserva: 0 });
    avanzar(m, 1);
    assert.equal(m.parasitos.hay[b], entra, `${k} letras distintas`);
    assert.equal(m.cont.criasParasitos, entra);
    assert.equal(m.cont.criasParasitosPerdidas, 1 - entra);
    cerca(m.parasitos.reserva[a], 0); // el coste se paga igual
  }
});

test('parásitos: lo que se compara es el modelo del parásito, no el cromosoma de su hospedador', () => {
  const m = marcados(mudo());
  const a = poner(m, 5, 5, con(4));
  const igualQueElHospedador = poner(m, 5, 6, con(8)); // a 4 letras de su hospedador y a 8 del modelo
  const igualQueElModelo = poner(m, 5, 4, CERO);
  const s = infectar(m, a, { robo: 0.5, modelo: CERO });
  cerca(distanciaAlModelo(m, s, a), 0.2);
  avanzar(m, 1);
  assert.equal(m.parasitos.hay[igualQueElHospedador], 0);
  assert.equal(m.parasitos.hay[igualQueElModelo], 1);
});

test('parásitos: con umbral 1 infectan a cualquiera que tenga alguna letra igual', () => {
  const m = marcados(mudo({ umbralInfeccion: 1 }));
  const a = poner(m, 5, 5);
  const b = poner(m, 5, 6, con(19));
  infectar(m, a, { robo: 0.5 });
  avanzar(m, 1);
  assert.equal(m.parasitos.hay[b], 1);
});

test('parásitos: en un hospedador lleno no entra otro; si caben dos, sí', () => {
  for (const M of [1, 2]) {
    const m = marcados(mudo({ parasitosPorHospedador: M }));
    const a = poner(m, 5, 5);
    const b = poner(m, 5, 6);
    infectar(m, a, { robo: 0.5 });
    infectar(m, b, { robo: 1e-6 });
    avanzar(m, 1);
    assert.equal(m.parasitos.hay[b], M);
    assert.equal(m.cont.criasParasitosPerdidas, M === 1 ? 1 : 0);
    assert.equal(infectar(m, b, { robo: 0.1 }), -1);
    verificarEstado(m);
  }
});

test('parásitos: dos en el mismo hospedador roban los dos', () => {
  const m = marcados(mudo({ parasitosPorHospedador: 2, energiaCriaParasito: 1000 }));
  const a = poner(m, 5, 5);
  const s1 = infectar(m, a, { robo: 0.1 });
  const s2 = infectar(m, a, { robo: 0.5 });
  avanzar(m, 1);
  cerca(m.parasitos.reserva[s1], 10);
  cerca(m.parasitos.reserva[s2], 45);
  cerca(m.energia[a], 45);
});

test('parásitos: el radio de contagio, la vuelta al cilindro y los polos', () => {
  const llega = (radio, [f, c], [ff, cc]) => {
    const m = marcados(mudo({ radioContagio: radio }));
    infectar(m, poner(m, f, c), { robo: 0.5 });
    const b = poner(m, ff, cc);
    avanzar(m, 1);
    return m.parasitos.hay[b];
  };
  assert.equal(llega(1, [5, 5], [6, 4]), 1);
  assert.equal(llega(1, [5, 5], [7, 5]), 0);
  assert.equal(llega(2, [5, 5], [7, 5]), 1);
  assert.equal(llega(1, [5, 0], [5, 23]), 1, 'la columna 23 es vecina de la 0');
  assert.equal(llega(1, [0, 5], [15, 5]), 0, 'los polos no se tocan');
});

test('parásitos: entre varios vecinos que encajan elige al azar, todos por igual', () => {
  const cuenta = [0, 0, 0];
  for (let semilla = 1; semilla <= 900; semilla++) {
    const m = marcados(mudo({}, semilla));
    infectar(m, poner(m, 5, 5), { robo: 0.5 });
    const v = [[4, 4], [5, 6], [6, 5]].map(([f, c]) => poner(m, f, c));
    poner(m, 4, 5, con(10)); // este no encaja: no cuenta
    avanzar(m, 1);
    v.forEach((h, k) => { cuenta[k] += m.parasitos.hay[h]; });
  }
  assert.equal(cuenta[0] + cuenta[1] + cuenta[2], 900);
  for (const c of cuenta) assert.ok(Math.abs(c - 300) < 60, String(cuenta)); // 4 desviaciones típicas
});

// --- Herencia y mutación ---------------------------------------------------------

test('parásitos: el modelo de la cría muta letra a letra, y es el que decide si encaja', () => {
  // Con mutación 1 todas las letras se vuelven a sortear: la cría encaja con un vecino igual que su padre solo por azar.
  let entran = 0;
  for (let semilla = 1; semilla <= 100; semilla++) {
    const m = marcados(mudo({ mutacionModelo: 1 }, semilla));
    infectar(m, poner(m, 5, 5), { robo: 0.5 });
    const b = poner(m, 5, 6);
    avanzar(m, 1);
    entran += m.parasitos.hay[b];
    verificarEstado(m); // comprueba también que el que ha entrado encaja
  }
  assert.ok(entran < 5, `${entran} de 100`); // hacen falta 16 ceros de 20, con probabilidad 0,4 cada uno
});

test('parásitos: el robo y su testigo mutan por separado, con la misma dispersión, sin salirse del rango', () => {
  const logs = [[], []];
  for (let semilla = 1; semilla <= 1500; semilla++) {
    const m = marcados(mudo({ sigmaRobo: 0.2 }, semilla));
    infectar(m, poner(m, 5, 5), { robo: 0.5, testigoRobo: 0.01 });
    const b = poner(m, 5, 6);
    avanzar(m, 1);
    const [q] = parasitosDe(m, b);
    logs[0].push(Math.log(q.robo / 0.5));
    logs[1].push(Math.log(q.testigoRobo / 0.01));
    assert.ok(q.robo <= 1);
  }
  for (const v of logs) {
    const media = v.reduce((a, b) => a + b, 0) / v.length;
    const sigma = Math.sqrt(v.reduce((a, b) => a + (b - media) ** 2, 0) / v.length);
    assert.ok(Math.abs(media) < 0.03, `media ${media}`);
    assert.ok(Math.abs(sigma - 0.2) < 0.02, `sigma ${sigma}`);
  }
  const productos = logs[0].reduce((s, x, k) => s + x * logs[1][k], 0) / 1500;
  assert.ok(Math.abs(productos) / 0.04 < 0.1, 'sin correlación');
});

test('parásitos: la cría del hospedador nace sin ellos, salvo con transmisión vertical', () => {
  for (const vertical of [0, 1]) {
    const m = marcados(mudo({ transmisionVertical: vertical, energiaCriaParasito: 1e6, costeCriaFijo: 0, costeCriaProporcional: 0 }));
    const a = poner(m, 5, 5, CERO, 200, { umbral: 150, reserva: 100 });
    infectar(m, a, { robo: 1e-6 });
    avanzar(m, 12);
    assert.equal(m.N, 2);
    assert.equal(m.parasitos.hay[1], vertical);
    assert.equal(m.parasitos.generacion[1], 1);
    verificarEstado(m);
  }
});

// --- La aparición ------------------------------------------------------------------

test('parásitos: aparecen el año dicho, tantos como se diga, cada uno con el cromosoma de su hospedador', () => {
  const m = mudo({ parasitosIniciales: 7, anioParasitos: 1, diasPorAnio: 10, ciclosPorDia: 10, energiaCriaParasito: 1e6, roboInicialMin: 0.001, roboInicialMax: 0.01 });
  for (let c = 0; c < 20; c++) poner(m, 3, c, con(c));
  avanzar(m, 100);
  assert.equal(m.parasitos.vivos, 0, 'el año 1 empieza en el ciclo 100');
  avanzar(m, 1);
  assert.equal(m.parasitos.vivos, 7);
  assert.equal(m.cont.parasitosSembrados, 7);
  for (let i = 0; i < m.N; i++) {
    for (const q of parasitosDe(m, i)) {
      assert.equal(q.distancia, 0);
      assert.ok(q.robo >= 0.001 && q.robo <= 0.01 && q.testigoRobo >= 0.001 && q.testigoRobo <= 0.01);
      assert.notEqual(q.robo, q.testigoRobo);
    }
  }
  avanzar(m, 500);
  assert.equal(m.parasitos.vivos, 7, 'solo aparecen una vez');
});

test('parásitos: no aparecen durante la fase de arranque', () => {
  const m = crearMundo({ ...BASE24, columnas: 24, filas: 16, poblacionArranque: 60, ganancia: 20, anioParasitos: 0, diasEstablesArranque: 30 }, 3);
  sembrar(m);
  while (m.arranque.activo) { assert.equal(m.parasitos.vivos, 0); avanzar(m, 100); }
  avanzar(m, 100);
  assert.ok(m.cont.parasitosSembrados > 0);
});

// --- En una población -----------------------------------------------------------------

const POBLACION = { ...BASE24, columnas: 24, filas: 16, poblacionArranque: 60, ganancia: 10, anioParasitos: 0.2, parasitosIniciales: 20, umbralInfeccion: 0.3, mutacionLetra: 0.002, mutacionModelo: 0.002, energiaCriaParasito: 10, roboInicialMax: 0.005 };

for (const [nombre, extra] of [
  ['un parásito por hospedador', {}],
  ['varios por hospedador y transmisión vertical', { parasitosPorHospedador: 3, transmisionVertical: 0.3, radioContagio: 2, roboInicialMax: 0.0006 }],
  ['cantidad fija y longitud variable', { tipoRobo: 'cantidad', roboInicialMin: 0.1, roboInicialMax: 1, mutacionLongitud: 0.001, longitudMaxima: 200 }],
]) {
  test(`parásitos: en una población cuadran la energía y el estado (${nombre})`, () => {
    const m = crearMundo({ ...POBLACION, ...extra }, 11);
    sembrar(m);
    for (let k = 0; k < 12; k++) { avanzar(m, 2500); verificarEstado(m, `tramo ${k}`); }
    const c = m.cont;
    assert.ok(c.criasParasitos > 60, `${c.criasParasitos} crías de parásito`);
    assert.ok(c.muertesInfectados > 50);
    const cuadra = (a, b) => assert.ok(Math.abs(a - b) <= 1e-10 * c.ingreso, `${a} ≠ ${b}`); // lo que han movido las cuentas
    cuadra(energiaTotal(m), c.energiaRepuestos + c.ingreso - c.gastoFijo - c.movimiento - c.testigos - c.reproduccion - c.recorteCria - c.energiaMuertos - c.robado);
    cuadra(energiaDeParasitos(m), c.robado + c.energiaParasitosSembrados - c.gastoCriasParasitos - c.energiaParasitosMuertos);
    assert.equal(m.parasitos.vivos, c.parasitosSembrados + c.criasParasitos - c.muertesParasitos);
  });
}

test('parásitos: guardar y cargar continúa igual que sin parar', () => {
  const m = crearMundo({ ...POBLACION, parasitosPorHospedador: 2 }, 12);
  sembrar(m);
  avanzar(m, 15000);
  assert.ok(m.parasitos.vivos > 0);
  const { mundo: otro } = cargarSimulacion(guardarSimulacion(m, null));
  avanzar(m, 6000);
  avanzar(otro, 6000);
  assert.deepEqual(instantanea(otro), instantanea(m));
  contCercana(otro.cont, m.cont);
  for (let i = 0; i < m.N; i++) assert.deepEqual(parasitosDe(otro, i), parasitosDe(m, i));
  assert.deepEqual(comprobarInvariantes(otro), []);
});

test('parásitos: la ficha de un organismo dice los que lleva', () => {
  const m = marcados(mudo());
  const a = poner(m, 5, 5);
  assert.deepEqual(organismoEn(m, m.celda[a]).parasitos, []);
  infectar(m, a, { robo: 0.1, reserva: 3 });
  const [q] = organismoEn(m, m.celda[a]).parasitos;
  assert.equal(q.modelo, CERO);
  assert.equal(q.reserva, 3);
});

// --- Mortalidad sin contar vecinas ------------------------------------------------------

test('vecinas mínimas: con 0, un organismo aislado no muere por azar; con 8, muere como si estuviera rodeado', () => {
  const vivos = (vecinasMinimas) => {
    const m = mundoMudo({ columnas: 200, filas: 100, mortalidad: 1e-3, vecinasMinimas });
    for (let f = 0; f < 100; f += 3) for (let c = 0; c < 198; c += 3) colocar(m, f, c, genes(), 100);
    const antes = m.N;
    avanzar(m, 100);
    return [m.N, antes];
  };
  const [n0, antes] = vivos(0);
  assert.equal(n0, antes);
  // Probabilidad 8 · 0,001 por ciclo durante 100 ciclos: quedan 0,992^100 = 0,448.
  const [n8] = vivos(8);
  assert.ok(Math.abs(n8 / antes - 0.992 ** 100) < 0.05, `${n8} de ${antes}`);
  const [n4] = vivos(4);
  assert.ok(Math.abs(n4 / antes - 0.996 ** 100) < 0.05, `${n4} de ${antes}`);
});

test('el Worker, las escalas y el selector ofrecen el mismo color de parásitos, y enseña quién está infectado', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.deepEqual(Object.keys(ESCALAS_PARASITOS), MODOS_PARASITOS);
  for (const modo of MODOS_PARASITOS) assert.ok(html.includes(`<option value="${modo}">`), modo);
  const p = JSON.parse(readFileSync(new URL('../experimentos/24-parasitos/parametros.json', import.meta.url))).parametros;
  const m = crearMundo({ ...p, columnas: 32, filas: 16, poblacionArranque: 0, densidadInicial: 0.5, umbralInfeccion: 1, anioParasitos: 0, parasitosIniciales: 60 }, 5);
  sembrar(m);
  avanzar(m, 1);
  assert.ok(m.parasitos.vivos > 0);
  const antes = Array.from(m.azar);
  const campo = campoDeParasitos(m, new Float32Array(32 * 16));
  assert.deepEqual(Array.from(m.azar), antes);
  const cuenta = (f) => Array.from(campo).filter(f).length;
  assert.equal(cuenta((v) => v > 0), infectados(m));
  assert.equal(cuenta((v) => v === 0), m.N - infectados(m));
  assert.ok(cuenta((v) => v > 0) > 0 && Math.max(...Array.from(campo).filter((v) => v >= 0)) < ESCALAS_PARASITOS.parasitos.categorias.length);
  const enfermo = campo.findIndex((v) => v > 0);
  assert.match(detalleParasitos(organismoEn(m, enfermo), m.p), /un parásito: le roba el .* % de la energía en cada ciclo/);
  assert.match(detalleParasitos(organismoEn(m, campo.findIndex((v) => v === 0)), m.p), /sin parásitos/);
});
