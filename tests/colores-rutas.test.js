// Tests de los colores del mapa por rutas metabólicas (experimento 17).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MODOS_RUTAS, colorDeRutas, campoDeRutas, combinacionesCorrientes } from '../js/trabajador/rutas.js';
import { ESCALAS_RUTAS } from '../js/ui/rutas.js';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar, porDefecto } from '../js/motor/parametros.js';

const FICHA = JSON.parse(readFileSync(new URL('../experimentos/17-rutas-metabolicas/parametros.json', import.meta.url)));
function mundo17() {
  const m = crearMundo(validar(FICHA.parametros), FICHA.semilla);
  sembrar(m);
  return m;
}
const mascara = (...rutas) => rutas.reduce((m, r) => (m | (1 << r)) >>> 0, 0);
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

test('el Worker, las escalas y el selector ofrecen los mismos modos', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.deepEqual(Object.keys(ESCALAS_RUTAS), MODOS_RUTAS);
  for (const modo of MODOS_RUTAS) assert.ok(html.includes(`<option value="${modo}" data-rutas="si">`), modo);
});

test('el color es un entero que cabe en un Float32 y no se confunde con las casillas vacías', () => {
  for (let k = 0; k < 20000; k++) {
    const c = colorDeRutas(Math.imul(k, 2654435761) >>> 0);
    assert.ok(Number.isInteger(c) && c >= 0 && c <= 0xffffff, String(c));
    assert.equal(Math.fround(c), c);
    const [r, g, b] = rgb(c);
    assert.ok(Math.hypot(r - 226, g - 223, b - 214) > 60, `${k}: ${rgb(c)}`);
  }
});

test('ganar o perder una ruta cambia el color', () => {
  const base = mascara(9, 15, 18);
  for (let r = 0; r < 24; r++) assert.notEqual(colorDeRutas((base ^ (1 << r)) >>> 0), colorDeRutas(base));
});

test('los testigos no cuentan, y las casillas vacías quedan en NaN', () => {
  const m = mundo17();
  m.rutasDe[0] = mascara(9, 15, 18);
  m.rutasDe[1] = mascara(9, 15, 18, 24, 26); // las mismas y dos testigos
  m.rutasDe[2] = mascara(9, 15, 17, 18);
  const colores = campoDeRutas(m, 'rutas', new Float32Array(m.n * m.m));
  assert.equal(colores[m.celda[0]], colores[m.celda[1]]);
  assert.notEqual(colores[m.celda[0]], colores[m.celda[2]]);
  const cuantas = campoDeRutas(m, 'numeroRutas', new Float32Array(m.n * m.m));
  assert.deepEqual([0, 1, 2].map((i) => cuantas[m.celda[i]]), [3, 3, 4]);
  assert.equal(cuantas.filter((v) => !Number.isNaN(v)).length, m.N);
});

test('las combinaciones más corrientes: orden, parte de la población y cuántas hay', () => {
  const m = mundo17();
  for (let i = 0; i < m.N; i++) m.rutasDe[i] = i < 50 ? mascara(1, 2) : i < 80 ? mascara(1, 25) : i < 90 ? 0 : mascara(3);
  const { distintas, lista } = combinacionesCorrientes(m, 3);
  assert.equal(distintas, 4);
  assert.deepEqual(lista.map((c) => c.rutas), ['1, 2', '3', '1']);
  assert.deepEqual(lista.map((c) => c.parte), [50 / m.N, (m.N - 90) / m.N, 30 / m.N]);
  assert.equal(lista[0].color, colorDeRutas(mascara(1, 2)));
});

test('sin rutas metabólicas no hay nada que pintar', () => {
  const m = crearMundo(validar({ ...porDefecto(), columnas: 16, filas: 8 }), 1);
  sembrar(m);
  assert.equal(combinacionesCorrientes(m), null);
  assert.ok(campoDeRutas(m, 'rutas', new Float32Array(m.n * m.m)).every(Number.isNaN));
});

test('pintar no cambia la simulación', () => {
  const a = mundo17();
  const b = mundo17();
  for (let d = 0; d < 5; d++) {
    campoDeRutas(a, 'rutas', new Float32Array(a.n * a.m));
    combinacionesCorrientes(a);
    avanzar(a, 100);
    avanzar(b, 100);
  }
  assert.equal(a.N, b.N);
  assert.deepEqual(a.rutasDe.slice(0, a.N), b.rutasDe.slice(0, b.N));
  assert.deepEqual(a.energia.slice(0, a.N), b.energia.slice(0, b.N));
});
