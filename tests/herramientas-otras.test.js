// Tests de las cuentas de las demás herramientas de medida: cromosoma.mjs
// (experimento 8, primera parte), cadena.mjs (4), rutas.mjs y rutas-maneras.mjs
// (17), desplazamiento.mjs (1) y latitud.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { medir as medirCromosoma, genFinal, primerNacido, programa as cromosoma } from '../herramientas/cromosoma.mjs';
import { mediana as medianaCadena, resumen, programa as cadena } from '../herramientas/cadena.mjs';
import { medir as medirRutas, mediana as medianaRutas, media as mediaRutas, programa as rutas } from '../herramientas/rutas.mjs';
import { bits, combinaciones, minimosDe, crearEvaluador } from '../herramientas/rutas-maneras.mjs';
import { programa as desplazamiento, resumen as resumenDesplazamiento } from '../herramientas/desplazamiento.mjs';
import { programa as latitud } from '../herramientas/latitud.mjs';
import { tablaDeRutas, energiaNeta } from '../js/motor/rutas.js';
import { tablaDeCodigo, textoDeLetras } from '../js/motor/cromosoma.js';
import { crearAzar } from '../js/motor/azar.js';
import { PLANTA, HERBIVORO, ERRANTE, HEREDERO } from '../js/motor/mundo.js';
import { mundoMudo, genes, colocar } from './ayudas.js';
import { salidaDe, carpetaTemporal, cerca, leerCsv } from './herramientas-ayudas.js';

const carpeta = carpetaTemporal();
const parametrosDe = (e) => new URL(`../experimentos/${e}/parametros.json`, import.meta.url).pathname;
const PEQUENO = ['columnas=16', 'filas=16', 'diasPorAnio=10'];

async function columnasDelCsv(programa, argumentos) {
  const csv = join(carpeta, `${Math.random().toString(36).slice(2)}.csv`);
  await salidaDe(() => programa([...argumentos, '--hilos', '1', '--salida', csv]));
  const { cabecera, filas } = leerCsv(readFileSync(csv, 'utf8'));
  assert.ok(filas.length >= 2, 'hay filas');
  for (const f of filas) assert.equal(f.length, cabecera.length);
}

test('cromosoma: niveles, viables, linaje mayor y primer nacido', async () => {
  const L = 150;
  const tabla = tablaDeCodigo(0);
  const bueno = '3'.repeat(5) + textoDeLetras(tabla.fotosintesis) + '3'.repeat(L - 22);
  const vacio = '3'.repeat(L);
  const m = mundoMudo({ columnas: 16, filas: 16, cromosoma: 'si', longitudCromosoma: L, mutacionLetra: 0, ganancia: 4, mantenimiento: 1 });
  [bueno, bueno, vacio, vacio].forEach((c, k) => colocar(m, 2 * k, 2, genes({ cromosoma: c, fundador: k < 3 ? 7 : 9 }), 100));
  const r = medirCromosoma(m, crearAzar(1));
  cerca(r.nivelF, 7);
  cerca(r.maxF, 14);
  cerca(r.viables, 0.5);
  cerca(r.conF, 0.5);
  assert.equal(r.fundadores, 2);
  assert.equal(r.fundadorMayor, 7);
  cerca(r.fraccionMayor, 0.75);
  const g = genFinal(m);
  assert.equal(g.posicion, 5);
  assert.equal(g.nivel, 14);
  assert.ok(g.aciertos.every((a) => a === 1));
  // El primer nacido es el que no está donde su referencia de linaje.
  m.nacimiento[2] = 5; m.yRef[2] = m.y[2] + 1;
  m.nacimiento[1] = 3; // colocado, no nacido
  assert.deepEqual(primerNacido(m, 1), { fundador: 7, nivel: 0 });
  await columnasDelCsv(cromosoma, ['--parametros', parametrosDe('08-cromosoma-circular'), ...PEQUENO, '--semillas', '1', '--anios', '1']);
});

test('cadena: censo y medianas de los genes por nivel y modalidad', async () => {
  assert.equal(medianaCadena([3, 1, 2]), 2);
  assert.equal(medianaCadena([4, 1]), 2.5);
  assert.ok(Number.isNaN(medianaCadena([])));
  const m = mundoMudo({ columnas: 16, filas: 16, cadenaTrofica: 'si' });
  colocar(m, 1, 1, genes({ nivel: PLANTA }), 100);
  [0.1, 0.2, 0.9].forEach((vel, k) => colocar(m, 3, 2 * k, genes({ nivel: HERBIVORO, especie: ERRANTE, vel }), 100));
  colocar(m, 5, 1, genes({ nivel: HERBIVORO, especie: HEREDERO, vel: 0.5, fidelidad: 0.8 }), 100);
  const r = resumen(m); // plantas, H-err, H-her, H-tra, H-giro, C-…
  assert.deepEqual(r.map((x) => x.n), [1, 3, 1, 0, 0, 0, 0, 0, 0]);
  cerca(r[1].vel, 0.2);
  cerca(r[2].fid, 0.8);
  await columnasDelCsv(cadena, ['--parametros', parametrosDe('04-depredadores'), ...PEQUENO, '--semillas', '1', '--anios', '1']);
});

test('rutas: recuentos, mínimas y el mismo balance que el motor', async () => {
  assert.equal(bits(0b10110), 3);
  assert.equal(combinaciones(5, 2), 10);
  assert.deepEqual(minimosDe([[0b111, 3, 1], [0b001, 1, 2], [0b110, 2, 3], [0b011, 2, 1]]).map((x) => x[0]), [0b001, 0b110]);
  const tabla = tablaDeRutas(88, 6, 24);
  const evalua = crearEvaluador(tabla, 4);
  for (const mascara of [0xffffff, 0x0f0f0f, 0x35a1c7, 0]) cerca(evalua(mascara, 3), energiaNeta(tabla, mascara, 3, 4));
  assert.equal(medianaRutas([4, NaN, 1, 3]), 3);
  assert.equal(mediaRutas([4, NaN, 2]), 3);
  await columnasDelCsv(rutas, ['--parametros', parametrosDe('17-rutas-metabolicas'), ...PEQUENO, 'numeroRutas=12', '--tablas', '88', '--semillas', '1', '--anios', '1']);
});

test('rutas: manera de la población, la que lleva más de la mitad', () => {
  const m = mundoMudo({ columnas: 16, filas: 16, rutas: 'si', numeroRutas: 24, rutasTestigo: 4, ganancia: 6, semillaRutas: 88 });
  [0b011, 0b111, 0b100].forEach((g, k) => colocar(m, 2 * k, 2, genes({ rutas: g, fundador: k }), 100));
  const r = medirRutas(m, [0b011, 0b100, 0b1000], new Map());
  assert.equal(r.manera, 0);
  assert.deepEqual(r.conManera.map((x) => Math.round(3 * x)), [2, 2, 0]);
  cerca(r.rutas, 2);
  cerca(r.fraccionMayor, 1 / 3);
});

test('desplazamiento: las muertes medidas cuadran entre el total y las semillas', async () => {
  const salida = await salidaDe(() => desplazamiento(['--parametros', parametrosDe('01-coste-de-moverse'), ...PEQUENO,
    '--semillas', '1,2', '--anios', '2', '--medida', '1', '--hilos', '1']));
  const porSemilla = [...salida.matchAll(/semilla \d: (\d+) \(/g)].map((x) => Number(x[1]));
  const total = Number(salida.match(/TODOS: (\d+) organismos/)[1]);
  assert.equal(porSemilla.length, 2);
  assert.equal(total, porSemilla[0] + porSemilla[1]);
});

test('latitud: periodos de diez años y bandas desde el ecuador', async () => {
  const json = join(carpeta, 'latitud.json');
  await salidaDe(() => latitud(['columnas=16', 'filas=16', 'diasPorAnio=4', 'ciclosPorDia=10', '--anios', '12', '--salida', json]));
  const r = JSON.parse(readFileSync(json, 'utf8'));
  assert.deepEqual(r.periodos.map((p) => p.nombre), ['inicio', 'años 1-10', 'años 11-12']);
  assert.deepEqual(r.periodos[0].bandas.map((b) => [b.latMin, b.latMax]), [[0, 22.5], [22.5, 45], [45, 67.5], [67.5, 90]]);
});

test('latitud: si la población se extingue a mitad de década, lo medido hasta entonces se guarda', async () => {
  const json = join(carpeta, 'extinta.json');
  // Sin luz: se mueren de hambre en menos de trece años (reserva ≤ 500, gasto 1 por ciclo, 40 ciclos al año).
  await salidaDe(() => latitud(['columnas=16', 'filas=16', 'diasPorAnio=4', 'ciclosPorDia=10', 'ganancia=0',
    'mantenimiento=1', 'costeCriaFijo=1000000', '--anios', '30', '--salida', json]));
  const r = JSON.parse(readFileSync(json, 'utf8'));
  assert.equal(r.extinguida, true);
  assert.ok(r.periodos.length >= 2, `periodos: ${r.periodos.map((p) => p.nombre).join(', ')}`);
  assert.match(r.periodos.at(-1).nombre, /^años (1|11)-\d+$/);
});

test('desplazamiento: neto, latitud, camino y cambios de casilla de dos muertes contadas a mano', async () => {
  // Uno se va 3 columnas y 4 filas (neto 5) andando 12; el otro no se mueve del sitio neto pero anda 18.
  const d = {
    dx: [3, 0], dy: [-4, 0], camino: [12, 18], cambios: [6, 0], edad: [100, 300], vel: [0.5, 0], inanicion: [1, 0], especie: [0, 0],
  };
  const salida = await salidaDe(() => resumenDesplazamiento('PRUEBA', d, [0, 1], { ciclosPorDia: 10, filas: 90 }));
  assert.match(salida, /vida \(días\): +media 20 /);
  assert.match(salida, /inanición: +50 %/);
  assert.match(salida, /\n +media 2\.5 +mediana 5 .*máximo 5\n/);
  assert.match(salida, /solo en latitud: +media 2 filas = 4°/);
  assert.match(salida, /camino recorrido \(casillas\): media 15 /);
  assert.match(salida, /cambios de casilla: +media 3 +no salen de su casilla: 50 %/);
});
