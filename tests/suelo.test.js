// Suelo que hacen los muertos (experimento 30): la regla en mundos montados a mano, la cuenta
// del suelo y de la energía, y guardar y cargar.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { crearMundo, sembrar, colocar, comprobarInvariantes, energiaTotal, organismoEn } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { cuentaDelSuelo, cogerSuelo, primeraColumnaNueva } from '../js/motor/suelo.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { MODOS_SUELO, campoDeSuelo } from '../js/trabajador/suelo.js';
import { detalleSuelo, ESCALAS_SUELO } from '../js/ui/suelo.js';
import { clavesVisibles, colorConSentido } from '../js/ui/visibles.js';
import { instantanea, contCercana } from './ayudas.js';

const FICHA = JSON.parse(readFileSync(new URL('../experimentos/30-sucesion-ecologica/parametros.json', import.meta.url), 'utf8')).parametros;
const P = { ...FICHA, columnas: 24, filas: 16 };
const GENES = { vel: 0, cap: 120, umbral: 1000, reserva: 60, pide: 0.5, testigoPide: 0.5 }; // con este umbral no cría
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('suelo: coge primero de la roca y luego del suelo, y lo que coge le deja aprovechar más luz', () => {
  const m = crearMundo({ ...P, sueloInicial: 10, mortalidad: 0 }, 1);
  const i = colocar(m, 8, 3, GENES, 50);
  const c = 8 * 24 + 3;
  avanzar(m, 1);
  // Llegan 2,75; sin suelo aprovecha 1,1; coge 0,1 de la roca y 0,4 del suelo; gasta 1 + 0,5·0,5.
  cerca(m.energia[i], 50 + 1.1 + 0.5 - 1.25);
  cerca(m.suelo.cantidad[c], 9.6);
  cerca(m.suelo.cuerpo[i], 0.5);
  cerca(m.cont.gastoPedir, 0.25);
  cerca(m.cont.gastoCapacidad, 0);
});

test('suelo: en la roca pelada solo coge lo que suelta la roca, y pedir más le cuesta igual', () => {
  const m = crearMundo({ ...P, mortalidad: 0 }, 1);
  const i = colocar(m, 8, 20, GENES, 50); // tierra nueva
  avanzar(m, 1);
  cerca(m.energia[i], 50 + 1.1 + 0.1 - 1.25);
  assert.equal(m.suelo.cantidad[8 * 24 + 20], 0);
});

test('suelo: no coge más de lo que le sirve, ni aprovecha más luz de la que llega', () => {
  const m = crearMundo({ ...P, sueloInicial: 10 }, 1);
  const i = colocar(m, 8, 3, { ...GENES, pide: 5 }, 50);
  const c = 8 * 24 + 3;
  assert.equal(cogerSuelo(m, i, c, 0), 0); // de noche, nada
  assert.equal(m.suelo.cuerpo[i], 0);
  const gana = cogerSuelo(m, i, c, 2.75);
  assert.ok(gana <= 2.75);
  cerca(gana, 2.75);
  cerca(m.suelo.cuerpo[i], 1.65);
});

test('suelo: al morir deja su parte en la casilla y el resto se pierde; una casilla vacía no cambia', () => {
  const m = crearMundo({ ...P, mortalidad: 0, restosSuelo: 0.2, restosTierraNueva: 0.75, sueloInicial: 0, pedirInicialMax: 5 }, 1);
  colocar(m, 8, 20, { ...GENES, pide: 4 }, 5); // pierde 1 + 2 − 1,2 = 1,8 por ciclo: muere en el tercero
  avanzar(m, 3);
  assert.equal(m.N, 0);
  cerca(m.suelo.cantidad[8 * 24 + 20], 0.75 * 0.3);
  cerca(cuentaDelSuelo(m).perdido, 0.25 * 0.3);
  colocar(m, 8, 2, { ...GENES, pide: 4 }, 5); // en la tierra vieja, la otra parte
  avanzar(m, 3);
  cerca(m.suelo.cantidad[8 * 24 + 2], 0.2 * 0.3);
  const antes = m.suelo.cantidad.slice();
  avanzar(m, 50);
  assert.deepEqual(m.suelo.cantidad, antes);
});

test('suelo: quien pide menos que restosDesde no deja nada', () => {
  const m = crearMundo({ ...P, mortalidad: 0, sueloInicial: 0, luzSinSuelo: 0, restosDesde: 0.2 }, 1);
  colocar(m, 8, 2, { ...GENES, pide: 0.1 }, 1.5); // coge 0,1 por ciclo y muere en el segundo
  colocar(m, 8, 20, { ...GENES, pide: 0.3 }, 1.5);
  avanzar(m, 2);
  assert.equal(m.N, 0);
  assert.equal(m.suelo.cantidad[8 * 24 + 2], 0);
  cerca(m.suelo.cantidad[8 * 24 + 20], 0.9 * 0.2);
  assert.deepEqual(comprobarInvariantes(m), []);
});

test('suelo: no se siembra en la tierra nueva', () => {
  const m = crearMundo(P, 3);
  sembrar(m);
  const frontera = primeraColumnaNueva(m.p);
  assert.equal(frontera, 6);
  assert.ok(m.N > 20);
  for (let i = 0; i < m.N; i++) assert.ok(m.col[i] < frontera);
  for (let c = 0; c < 24 * 16; c++) assert.equal(m.suelo.cantidad[c], c % 24 < 6 ? 1000 : 0);
});

test('suelo: cuadran la cuenta del suelo y la de la energía, y las crías heredan con mutación', () => {
  const m = crearMundo({ ...P, mortalidad: 0.001 }, 4);
  sembrar(m);
  const e0 = energiaTotal(m);
  avanzar(m, 6000);
  assert.deepEqual(comprobarInvariantes(m), []);
  const k = cuentaDelSuelo(m);
  cerca(k.enSuelo + k.enCuerpos, k.inicial + k.deRoca - k.perdido);
  assert.ok(k.restos > 0 && k.delSuelo > 0 && k.perdido > 0);
  const c = m.cont;
  cerca(energiaTotal(m), e0 + c.ingreso - c.gastoFijo - c.reproduccion - c.energiaMuertos - c.recorteCria, 1e-7);
  assert.ok(c.nacimientos > 500);
  let mutados = 0;
  for (let i = 0; i < m.N; i++) if (m.suelo.pide[i] !== m.suelo.origen[i]) mutados++;
  assert.ok(mutados > 0.5 * m.N);
});

test('suelo: sin mutación, cada uno pide lo que pedía el sembrado del que desciende', () => {
  const m = crearMundo({ ...P, mortalidad: 0.001, sigmaPedir: 0 }, 4);
  sembrar(m);
  avanzar(m, 3000);
  for (let i = 0; i < m.N; i++) assert.equal(m.suelo.pide[i], m.suelo.origen[i]);
});

test('suelo: guardar y cargar continúa exactamente igual', () => {
  const m = crearMundo({ ...P, mortalidad: 0.001 }, 5);
  sembrar(m);
  avanzar(m, 1500);
  const { mundo: w } = cargarSimulacion(guardarSimulacion(m, null));
  avanzar(m, 1500);
  avanzar(w, 1500);
  assert.deepEqual(instantanea(w), instantanea(m));
  for (const c of ['cantidad', 'sumas']) assert.deepEqual(w.suelo[c], m.suelo[c]);
  for (const c of ['pide', 'testigo', 'cuerpo', 'linaje']) assert.deepEqual(w.suelo[c].slice(0, w.N), m.suelo[c].slice(0, m.N));
  contCercana(w.cont, m.cont);
});

test('suelo: apagado, los demás parámetros del grupo no cambian nada', () => {
  const uno = crearMundo({ ...P, suelo: 'no' }, 6);
  const otro = crearMundo({ ...P, suelo: 'no', tierraNueva: 0, restosSuelo: 0.1, sigmaPedir: 3, sueloInicial: 7 }, 6);
  for (const m of [uno, otro]) { sembrar(m); avanzar(m, 1500); assert.equal(m.suelo, null); }
  assert.deepEqual(instantanea(uno), instantanea(otro));
});

test('suelo: el mapa, la ficha del organismo y el panel lo enseñan solo con la regla encendida', () => {
  const m = crearMundo({ ...P, sueloInicial: 10, mortalidad: 0 }, 1);
  colocar(m, 8, 3, { ...GENES, testigoPide: 0.25 }, 50);
  const c = 8 * 24 + 3;
  const mapa = (mundo, modo) => campoDeSuelo(mundo, modo, new Float32Array(24 * 16));
  assert.deepEqual([mapa(m, 'pide')[c], mapa(m, 'testigoPide')[c], mapa(m, 'sueloCasilla')[c]], [0.5, 0.25, 10]);
  assert.ok(Number.isNaN(mapa(m, 'pide')[0]));
  assert.equal(mapa(m, 'sueloCasilla')[0], 10); // el suelo se ve también donde no hay nadie
  assert.match(detalleSuelo(organismoEn(m, c)), /pide 0,5 de suelo por ciclo \(testigo 0,25\) · suelo de la casilla 10 · cogido en su vida 0$/);
  assert.equal(detalleSuelo({ vel: 1 }), '');

  const apagada = { ...P, suelo: 'no' };
  assert.ok(MODOS_SUELO.every((modo) => mapa(crearMundo(apagada, 1), modo).every(Number.isNaN)));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.deepEqual(Object.keys(ESCALAS_SUELO), MODOS_SUELO);
  for (const modo of MODOS_SUELO) {
    assert.ok(html.includes(`<option value="${modo}">`));
    assert.deepEqual([colorConSentido(modo, P), colorConSentido(modo, apagada)], [true, false]);
  }
  const visibles = (p) => ['suelo', 'costePedir', 'restosTierraNueva'].map((k) => clavesVisibles(p).has(k));
  assert.deepEqual(visibles(P), [true, true, true]);
  assert.deepEqual(visibles({ ...P, tierraNueva: 0 }), [true, true, false]);
  assert.deepEqual(visibles(apagada), [true, false, false]);
});
