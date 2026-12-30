// Tests de herramientas/genealogia-cromosoma.mjs y analizar-genealogia.mjs (las
// genealogías del experimento 8 y del artículo de los callejones). Las entradas del
// análisis se escriben a mano: pocas muestras con organismos de papel conocido.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { programa as analizar } from '../herramientas/analizar-genealogia.mjs';
import { programa as genealogia, claseDeAtacante } from '../herramientas/genealogia-cromosoma.mjs';
import { umbralesPorFila } from '../herramientas/viable.mjs';
import { tablaDeCodigo, nivelDe, textoDeLetras, letrasDeTexto, FRECUENCIAS } from '../js/motor/cromosoma.js';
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
function escribir(nombre, muestras, parametros = {}, extra = []) {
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
  writeFileSync(join(dir, 'cromosomas.bin'), Buffer.concat(todos.map((o) => (o.crom ? Buffer.from(letrasDeTexto(o.crom)) : Buffer.alloc(L, 3)))));
  const conFundador = todos.some((o) => o.fundador !== undefined);
  if (conFundador) writeFileSync(join(dir, 'fundadores.bin'), binario(Int32Array.from(todos, (o) => o.fundador ?? 0)));
  writeFileSync(join(dir, 'indice.json'), JSON.stringify({
    semilla: 1, muestra: p.diasPorAnio, parametros: p, fundadores: conFundador,
    muestras: muestras.map((m, t) => ({ dia: t * p.diasPorAnio, N: m.length, muertesDepredacion: t * 30, muertesAzar: t * 60, muertesInanicion: t * 10, ...extra[t] })),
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

const cazadorDe = (fundador, padre = -1) => ({ ...org(0, 3, 0, padre), fundador });
const planta = (padre = -1) => org(14, 0, 0, padre);

/**
 * Tres pasos de planta a cazador, contados a mano: los dos primeros de la muestra 1 (cada uno de
 * una planta) y uno en la muestra 2 (de la planta hija). No lo son: el cazador del arranque y su
 * hijo, los dos sembrados sin antepasado ni los descendientes de ninguno de ellos.
 */
const conPasos = () => [
  [planta(), cazadorDe(9), planta()],
  [cazadorDe(0, 0), cazadorDe(2, 2), cazadorDe(7), cazadorDe(8), cazadorDe(9, 1), planta(0)],
  [cazadorDe(0, 0), cazadorDe(0, 5), cazadorDe(7, 2), cazadorDe(9, 4)],
];

test('--linajes pasos: solo cuenta quien viene de un antepasado que no cazaba', async () => {
  const d = await analiza(escribir('pasos', conPasos()), ['--linajes', 'pasos']);
  assert.equal(d.linajes.pasos, 3);
  assert.equal(d.linajes.sinPaso, 3); // los de los fundadores 7 y 8, y el del cazador del arranque
  assert.equal(d.linajes.total, 6);
});

test('linajes por defecto, como en el artículo: los que no tienen antepasado van juntos', async () => {
  const d = await analiza(escribir('grupos', conPasos()));
  // Muestra 1: antepasados 0, 2, 1 y ninguno. Muestra 2: el de la planta hija.
  assert.equal(d.linajes.total, 5);
  assert.equal(d.linajes.pasos, undefined);
});

const TABLA = tablaDeCodigo(0);
const SEC_F = textoDeLetras(TABLA.fotosintesis), SEC_D = textoDeLetras(TABLA.defensa);
/** Cromosoma de relleno «3» con los trozos puestos donde se dice. */
const cromosoma = (...trozos) => {
  const v = Array(L).fill('3');
  for (const [sitio, texto] of trozos) for (let k = 0; k < texto.length; k++) v[sitio + k] = texto[k];
  return v.join('');
};

test('plantas atrapadas: la defensa cuyo gen pisa al de la fotosíntesis no deja tener las dos cosas', async () => {
  // Las dos secuencias, una 4 letras detrás de la otra: con la defensa entera, de las 13 letras de
  // nivel de la fotosíntesis solo quedan las que casualmente coinciden.
  const coinciden = [...SEC_F.slice(4)].filter((c, k) => c === SEC_D[k]).length;
  assert.ok(1 + coinciden <= 7, `el caso necesita pocas coincidencias y hay ${coinciden}`);
  const pisados = cromosoma([5, SEC_F.slice(0, 4)], [9, SEC_D.slice(0, 4)]);
  const separados = cromosoma([5, SEC_F], [80, SEC_D]);
  const muestra = [
    ...Array.from({ length: 60 }, () => org(0, 14, 0)), // con ataque 14, protege la defensa 14
    ...Array.from({ length: 3 }, () => ({ ...org(14, 0, 0), crom: pisados })),
    { ...org(14, 0, 0), crom: separados },
  ];
  const d = await analiza(escribir('atrapadas', [muestra, muestra.map((o, i) => ({ ...o, padre: i }))]));
  assert.equal(d.serie[1].u, 14);
  cerca(d.atrapadas[0], 3 / 4);
  assert.deepEqual(d.salida[1].M, [[0, 0, 0, 0], [0, 0, 0, 0]]); // sin pareja de muestras a un año dentro del periodo
});

test('vuelta a la luz: probabilidad de que una sola letra mutada devuelva la fotosíntesis que cubre gastos', async () => {
  // Gen de la fotosíntesis con el código y 6 de las 13 letras: nivel 7, y hace falta más de 7.
  const bueno = SEC_F.slice(0, 10);
  const mal = [...SEC_F.slice(10)].map((c) => (c === '3' ? '2' : '3')).join('');
  const s = cromosoma([30, bueno + mal]);
  assert.equal(nivelDe(letrasDeTexto(s), 0, L, TABLA.fotosintesis), 7);
  const cazador = { ...org(7, 5, 0), crom: s };
  const d = await analiza(escribir('vuelta', [[cazador], [{ ...cazador, padre: 0 }]]));
  // Cada una de las 7 letras mal puestas sirve si muta justo a la que toca.
  const prob = crearMundo(BASE, 1).p.mutacionLetra * [...SEC_F.slice(10)].reduce((a, c) => a + FRECUENCIAS[Number(c)], 0);
  assert.equal(d.vueltas[0].n, 1);
  cerca(d.vueltas[0].prob, prob);
  assert.equal(d.vueltas[0].lejos, 0);
});

test('energía de los cazadores que viene de presas: presas entre presas más la luz que pudieron recibir', async () => {
  const cazadores = Array.from({ length: 60 }, () => org(7, 5, 0));
  const muestra = [...cazadores, ...Array.from({ length: 10 }, () => org(14, 0, 0))];
  const p = crearMundo(BASE, 1).p;
  const ciclos = p.diasPorAnio * p.ciclosPorDia;
  const luz = (F, n) => n * (F / 14) * (BASE.ganancia / 2) * ciclos;
  const caza = (e) => ({ presas: [e ? 4 : 0, e ? 6 : 0, e ? 8 : 0], energia: [e, 2 * e, 100 * e], defensa: [0, 1, 2].map(() => Array(15).fill(0)) });
  const e = luz(7, 60); // energía[0] + energía[1] = 3e: tres veces la luz de los cazadores
  const d = await analiza(escribir('presas', [muestra, muestra.map((o, i) => ({ ...o, padre: i }))], {}, [
    { caza: caza(0), ingreso: 0, desperdicio: 0 },
    { caza: caza(e), ingreso: luz(7, 60) + luz(14, 10), desperdicio: 0 },
  ]));
  cerca(d.energia.partePresas, 3 / 4);
  cerca(d.energia.control, 1);
  assert.deepEqual(d.energia.presasPorAtacante, [4, 6, 8]);
});

test('herencia a uno y dos años: se sigue al antepasado todos los pasos, no el número de orden', async () => {
  const base = [...Array.from({ length: 60 }, () => org(0, 5, 0)), ...Array.from({ length: 60 }, () => org(14, 0, 0))];
  const con = (padre) => base.map((o) => ({ ...o, padre }));
  // En la muestra 2 todos descienden del cazador 0 de la 1; en la 3, de la planta 60 de la 2.
  // La muestra 0 queda antes del periodo.
  const d = await analiza(escribir('antepasados', [base, con(-1), con(0), con(60)]));
  assert.deepEqual(d.consistencia[1].M[0], [60, 60, 0, 0]);
  assert.deepEqual(d.consistencia[1].M[1], [60, 60, 0, 0]);
  assert.deepEqual(d.consistencia[2].M[0], [60, 60, 0, 0]);
  assert.deepEqual(d.consistencia[2].M[1], [0, 0, 0, 0]);
});

test('quién caza: sin fotosíntesis, con ella pero insuficiente, o viviendo de la luz', () => {
  assert.deepEqual([0, 3, 7, 7.1, 14].map((f) => claseDeAtacante(f, 7)), [0, 1, 1, 2, 2]);
});

test('genealogia-cromosoma: con luz por latitud apunta también quién caza con el umbral de cada fila', async () => {
  const dir = join(carpeta, 'caza-fila');
  await salidaDe(() => genealogia(['--salida', dir, ...MUNDO_GENEALOGIA, 'modoLuz=elevacion']));
  const { muestras } = JSON.parse(readFileSync(join(dir, 'indice.json'), 'utf8'));
  const u = muestras.at(-1);
  const total = (c) => c.presas.reduce((a, b) => a + b, 0);
  assert.equal(total(u.cazaFila), total(u.caza), 'las mismas presas, repartidas con otro umbral');
});
