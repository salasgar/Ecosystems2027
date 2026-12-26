// Tests de herramientas/genealogia-cromosoma.mjs y analizar-genealogia.mjs (las
// genealogías del experimento 8 y del artículo de los callejones). Las entradas del
// análisis se escriben a mano: pocas muestras con organismos de papel conocido.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { programa as analizar } from '../herramientas/analizar-genealogia.mjs';
import { programa as genealogia } from '../herramientas/genealogia-cromosoma.mjs';
import { umbralesPorFila } from '../herramientas/viable.mjs';
import { tablaDeCodigo, nivelDe } from '../js/motor/cromosoma.js';
import { crearMundo } from '../js/motor/mundo.js';
import { salidaDe, carpetaTemporal, cerca } from './herramientas-ayudas.js';

const carpeta = carpetaTemporal();
const L = 150;
const BASE = {
  columnas: 16, filas: 16, cromosoma: 'si', longitudCromosoma: L, ataqueCromosoma: 'si', movilidadCromosoma: 'si',
  reproduccionCromosoma: 'si', ganancia: 4, mantenimiento: 1, costeCapacidad: 0, modoLuz: 'uniforme', diasPorAnio: 356,
};

/** Organismo de papel: niveles de fotosíntesis, ataque y defensa, casilla y antepasado en la muestra anterior. */
const org = (F, A, D, padre = -1, fila = 8) => ({ F, A, D, padre, fila });

/** Escribe una genealogía a mano, con las muestras separadas un año. */
function escribir(nombre, muestras, parametros = {}) {
  const dir = join(carpeta, nombre);
  mkdirSync(dir);
  const p = crearMundo({ ...BASE, ...parametros }, 1).p;
  const todos = muestras.flat();
  const niveles = new Uint8Array(6 * todos.length);
  todos.forEach((o, g) => { niveles.set([10 * o.F, 10 * o.A, 10 * o.D, 0, 0, 0], 6 * g); });
  const binario = (v) => Buffer.from(v.buffer);
  writeFileSync(join(dir, 'genealogia.bin'), binario(Int32Array.from(todos, (o) => o.padre)));
  writeFileSync(join(dir, 'celdas.bin'), binario(Int32Array.from(todos, (o) => o.fila * p.columnas)));
  writeFileSync(join(dir, 'niveles.bin'), binario(niveles));
  writeFileSync(join(dir, 'cromosomas.bin'), Buffer.alloc(L * todos.length, 3));
  const conFundador = todos.some((o) => o.fundador !== undefined);
  if (conFundador) writeFileSync(join(dir, 'fundadores.bin'), binario(Int32Array.from(todos, (o) => o.fundador ?? 0)));
  writeFileSync(join(dir, 'indice.json'), JSON.stringify({
    semilla: 1, muestra: p.diasPorAnio, parametros: p, fundadores: conFundador,
    muestras: muestras.map((m, t) => ({ dia: t * p.diasPorAnio, N: m.length, muertesDepredacion: t * 30, muertesAzar: t * 60, muertesInanicion: t * 10 })),
  }));
  return dir;
}

async function analiza(dir, extra = []) {
  const json = join(dir, 'salida.json');
  await salidaDe(() => analizar(['--entrada', dir, '--desde', '0.5', '--arbol', '0', '--json', json, ...extra]));
  return JSON.parse(readFileSync(json, 'utf8'));
}

/** 60 cazadores (30 con ataque 3 y 30 con 5), 20 plantas con defensa 0, 10 con defensa 3 y 10 sin nada. */
const poblacion = (padre) => [
  ...Array.from({ length: 30 }, () => org(0, 3, 0)), ...Array.from({ length: 30 }, () => org(0, 5, 0)),
  ...Array.from({ length: 20 }, () => org(14, 0, 0)), ...Array.from({ length: 10 }, () => org(14, 0, 3)),
  ...Array.from({ length: 10 }, () => org(0, 0, 0)),
].map((o, i) => ({ ...o, padre: padre ? i : -1 }));

test('clases, defensa que protege (la mediana del ataque de los cazadores), convivencia y herencia', async () => {
  const d = await analiza(escribir('clases', [poblacion(false), poblacion(true), poblacion(true)]));
  assert.equal(d.viable, 7);
  // cazadores, expuestas, protegidas, ni luz ni ataque, sin decidir
  assert.deepEqual(d.serie[1].c, [60, 20, 10, 10, 0]);
  assert.equal(d.serie[1].u, 3, 'con defensa 3 ya no puede la mitad');
  cerca(d.serie[1].dep, 30 / 100);
  assert.deepEqual(d.medias, [0.6, 0.2, 0.1, 0.1, 0]);
  assert.equal(d.convivencia, 1);
  // Con genealogía identidad, los descendientes siguen en su grupo.
  assert.deepEqual(d.consistencia[1].M[0], [60, 0, 0, 0]);
  assert.deepEqual(d.consistencia[1].M[1], [0, 20, 0, 0]);
  assert.deepEqual(d.consistencia[1].azar, [0.6, 0.2, 0.1, 0.1]);
});

test('con menos de 50 cazadores no se decide qué defensa protege', async () => {
  const pocos = [...Array.from({ length: 49 }, () => org(0, 3, 0)), org(14, 0, 5)];
  const d = await analiza(escribir('pocos', [pocos, pocos]));
  assert.deepEqual(d.serie[0].c, [49, 0, 0, 0, 1]);
  assert.equal(d.serie[0].u, null);
});

test('linajes: las crías cazadoras de un cazador siguen en su linaje', async () => {
  const t0 = [org(14, 0, 0)];
  const t1 = [org(0, 3, 0, 0), org(0, 3, 0, 0)]; // dos hijos cazadores de la misma planta: un linaje
  const t2 = [org(0, 3, 0, 0), org(0, 3, 0, 1)];
  const d = await analiza(escribir('linajes', [t0, t1, t2]));
  assert.equal(d.linajes.total, 1);
});

test('genealogia-cromosoma: escribe una ficha por muestra y archivos del tamaño que toca', async () => {
  const dir = join(carpeta, 'mundo');
  await salidaDe(() => genealogia(['--salida', dir, '--anios', '0.5', '--muestra', '10', 'columnas=16', 'filas=16', 'diasPorAnio=40',
    'cromosoma=si', 'longitudCromosoma=150', 'ataqueCromosoma=si', 'movilidadCromosoma=si', 'reproduccionCromosoma=si',
    'poblacionArranque=50', 'ganancia=4']));
  const J = JSON.parse(readFileSync(join(dir, 'indice.json'), 'utf8'));
  assert.deepEqual(J.muestras.map((m) => m.dia), [0, 10, 20]);
  const total = J.muestras.reduce((a, m) => a + m.N, 0);
  assert.equal(readFileSync(join(dir, 'genealogia.bin')).length, 4 * total);
  assert.equal(readFileSync(join(dir, 'celdas.bin')).length, 4 * total);
  assert.equal(readFileSync(join(dir, 'cromosomas.bin')).length, 150 * total);
});

// Fotosíntesis 10 y ataque: en el ecuador cubre gastos; en la fila polar, no.
const polarYEcuador = () => {
  const muestra = [org(10, 5, 0, -1, 0), org(10, 5, 0, -1, 8)];
  return [muestra, muestra.map((o, i) => ({ ...o, padre: i }))];
};

test('con luz por latitud, por defecto «vive de la luz» se decide con el umbral del ecuador, como en el artículo', async () => {
  const d = await analiza(escribir('latitud-ecuador', polarYEcuador(), { modoLuz: 'elevacion' }));
  // cazadores, expuestas, protegidas, ni luz ni ataque, sin decidir
  assert.deepEqual(d.serie[1].c, [0, 0, 0, 0, 2]);
  assert.equal(d.umbralLuz, undefined);
});

test('con --umbral-luz fila, «vive de la luz» se decide con la luz de su fila', async () => {
  const d = await analiza(escribir('latitud-fila', polarYEcuador(), { modoLuz: 'elevacion' }), ['--umbral-luz', 'fila']);
  assert.deepEqual(d.serie[1].c, [1, 0, 0, 0, 1]);
  assert.equal(d.umbralLuz, 'fila');
});

test('--umbral-luz fila: la energía de presas sale de `cazaFila`; si la genealogía no la trae, avisa y no la calcula', async () => {
  const dir = escribir('presas-fila', polarYEcuador(), { modoLuz: 'elevacion' });
  const indice = join(dir, 'indice.json');
  const J = JSON.parse(readFileSync(indice, 'utf8'));
  const caza = (e) => ({ presas: [0, e, 0], energia: [0, e, 0], defensa: [0, 1, 2].map(() => Array(15).fill(0)) });
  J.muestras.forEach((m, t) => Object.assign(m, { caza: caza(100 * t), ingreso: 50 * t, desperdicio: 0 }));
  writeFileSync(indice, JSON.stringify(J));
  let salida;
  const json = join(dir, 'salida.json');
  const orden = ['--entrada', dir, '--desde', '0.5', '--arbol', '0', '--json', json, '--umbral-luz', 'fila'];
  salida = await salidaDe(() => analizar(orden));
  assert.match(salida, /no se calcula.*volver a simularla/);
  assert.equal(JSON.parse(readFileSync(json, 'utf8')).energia, undefined);
  J.muestras.forEach((m, t) => Object.assign(m, { cazaFila: caza(7 * t) }));
  writeFileSync(indice, JSON.stringify(J));
  await salidaDe(() => analizar(orden));
  assert.deepEqual(JSON.parse(readFileSync(json, 'utf8')).energia.presasPorAtacante, [0, 7, 0]);
});

test('umbralesPorFila: uniforme, el de siempre; por latitud, lo que da la auditoría del mundo de las 03:32', () => {
  // Los parámetros de ese mundo: eje inclinado 8°, gasto 1,01, luz 25.
  const p = crearMundo({ ...BASE, filas: 180, inclinacion: 8, ganancia: 25, costeCapacidad: 2e-5 }, 1).p;
  const uniforme = umbralesPorFila(p, 500);
  cerca(uniforme[0], 1.131, 0.001);
  assert.ok(uniforme.every((u) => u === uniforme[0]));
  const u = umbralesPorFila({ ...p, modoLuz: 'elevacion' }, 500);
  // Umbral uniforme 1,13 → ecuador 1,14 · 45° 1,59 · 60° 2,20 (cocientes).
  const en = (lat) => (u[90 - lat - 1] + u[90 - lat]) / 2 / uniforme[0];
  cerca(en(0), 1.14 / 1.13, 0.01);
  cerca(en(45), 1.59 / 1.13, 0.01);
  cerca(en(60), 2.20 / 1.13, 0.025); // la auditoría miró la fila de su tablero más cercana a 60°
});

const MUNDO_GENEALOGIA = ['--anios', '0.25', '--muestra', '10', 'columnas=32', 'filas=16', 'diasPorAnio=40', 'cromosoma=si',
  'longitudCromosoma=150', 'ataqueCromosoma=si', 'movilidadCromosoma=si', 'reproduccionCromosoma=si', 'poblacionArranque=400', 'ganancia=4'];

test('genealogia-cromosoma guarda los niveles con precisión de sobra para compararlos con el umbral', async () => {
  const dir = join(carpeta, 'niveles');
  await salidaDe(() => genealogia(['--salida', dir, ...MUNDO_GENEALOGIA]));
  const J = JSON.parse(readFileSync(join(dir, 'indice.json'), 'utf8'));
  const crom = readFileSync(join(dir, 'cromosomas.bin'));
  const b = readFileSync(join(dir, 'niveles.bin'));
  const escala = J.escalaNiveles ?? 10;
  const niveles = escala === 10 ? b : new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const tabla = tablaDeCodigo(J.parametros.semillaCodigo);
  let peor = 0, con = 0;
  for (let g = 0; g < niveles.length / 6; g++) {
    ['fotosintesis', 'ataque', 'defensa'].forEach((c, k) => {
      const real = nivelDe(crom, g * 150, 150, tabla[c]);
      if (real > 0) con++;
      peor = Math.max(peor, Math.abs(niveles[6 * g + k] / escala - real));
    });
  }
  assert.ok(con > 20, `organismos con algún nivel: ${con}`);
  assert.ok(peor <= 0.005 + 1e-9, `error máximo ${peor}`);
});

test('genealogia-cromosoma no acepta una longitud que cambia: guardaría los cromosomas descolocados', async () => {
  const dir = join(carpeta, 'largo');
  await assert.rejects(salidaDe(() => genealogia(['--salida', dir, ...MUNDO_GENEALOGIA, 'mutacionLongitud=0.001', 'longitudMaxima=200'])), /longitud/);
});

test('linajes: dos cazadores sin antepasado y de fundadores distintos son dos linajes', async () => {
  const cazador = (fundador) => ({ ...org(0, 3, 0), fundador });
  const d = await analiza(escribir('sembrados', [[org(14, 0, 0)], [cazador(1), cazador(2)]]));
  assert.equal(d.linajes.total, 2);
});

test('linajes: las crías de un mismo sembrado, también sin antepasado en la muestra anterior, son un linaje', async () => {
  const cazador = (fundador) => ({ ...org(0, 3, 0), fundador });
  const d = await analiza(escribir('hermanos', [[org(14, 0, 0)], [cazador(1), cazador(1), cazador(1)]]));
  assert.equal(d.linajes.total, 1);
});
