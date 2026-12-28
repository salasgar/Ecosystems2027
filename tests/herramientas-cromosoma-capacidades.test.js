// Tests de las cuentas de herramientas/cromosoma-capacidades.mjs (experimento 8,
// segunda y tercera parte). Mundos de juguete y series de muestras hechas a mano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  media, errorTipico, margen, medir, calcularTasas, medidasDelResumen, resumirMuestras, programa,
} from '../herramientas/cromosoma-capacidades.mjs';
import { activas, distanciaGenetica, tablaDeCodigo, textoDeLetras, letrasDeTexto, nivelDe } from '../js/motor/cromosoma.js';
import { crearAzar } from '../js/motor/azar.js';
import { mundoMudo, genes, colocar } from './ayudas.js';
import { salidaDe, carpetaTemporal, cerca, leerCsv } from './herramientas-ayudas.js';

const carpeta = carpetaTemporal();
const L = 150;
const tabla = tablaDeCodigo(0);
const SEC = Object.fromEntries(['fotosintesis', 'ataque'].map((c) => [c, textoDeLetras(tabla[c])]));
/** El código seguido de 13 letras que fallan todas: nivel 1. */
const soloCodigo = (s) => s.slice(0, 4) + [...s.slice(4)].map((c) => (c === '3' ? '2' : '3')).join('');

/** Cromosoma de relleno «3» con los trozos dados, uno cada 30 letras; se comprueban los niveles. */
function crom(trozos, niveles) {
  const v = Array(L).fill('3');
  trozos.forEach((texto, t) => { for (let k = 0; k < texto.length; k++) v[30 * t + 5 + k] = texto[k]; });
  const s = v.join('');
  for (const c of ['fotosintesis', 'ataque', 'defensa', 'neutra']) assert.equal(nivelDe(letrasDeTexto(s), 0, L, tabla[c]), niveles[c] ?? 0, c);
  return s;
}

const PLANTA = crom([SEC.fotosintesis], { fotosintesis: 14 });
const MIXTO = crom([SEC.fotosintesis, SEC.ataque], { fotosintesis: 14, ataque: 14 });
const CAZADOR = crom([soloCodigo(SEC.fotosintesis), SEC.ataque], { fotosintesis: 1, ataque: 14 });
const DEBIL = crom([soloCodigo(SEC.fotosintesis)], { fotosintesis: 1 });
const VACIO = crom([], {});

/** Con luz 4 y mantenimiento 1, cubre gastos quien tiene fotosíntesis de más de 7. */
function mundoCon(cromosomas, extra = {}) {
  const m = mundoMudo({
    columnas: 16, filas: 16, cromosoma: 'si', longitudCromosoma: L, mutacionLetra: 0, ganancia: 4,
    mantenimiento: 1, ataqueCromosoma: 'si', ...extra,
  });
  cromosomas.forEach((c, k) => colocar(m, 2 * k, 2, genes({ cromosoma: c }), 100));
  return m;
}
const medirMundo = (m) => medir(m, crearAzar(1), activas(m.p));

test('medir: papeles (planta, mixto, cazador), tipos por letras y número efectivo', () => {
  const m = medirMundo(mundoCon([PLANTA, PLANTA, MIXTO, CAZADOR, DEBIL, VACIO]));
  assert.equal(m.N, 6);
  cerca(m.plantas, 2 / 6);
  cerca(m.mixtos, 1 / 6);
  cerca(m.cazadores, 1 / 6);
  // Tipo: letras F, A, D según las capacidades con nivel mayor que 0.
  assert.deepEqual(m.tipos.map(([t, fr]) => [t, +(fr * 6).toFixed(9)]), [['F--', 3], ['FA-', 2], ['---', 1]]);
  cerca(m.tiposEfectivos, 36 / (9 + 4 + 1));
  assert.equal(m.tiposPresentes, 3);
  assert.equal(m.conviven, 1);
  cerca(m.nivel.fotosintesis, (14 + 14 + 14 + 1 + 1 + 0) / 6);
  cerca(m.con.fotosintesis, 5 / 6);
  cerca(m.con.ataque, 2 / 6);
});

test('media y error típico: dejan fuera lo que no es número y dividen por n − 1', () => {
  assert.equal(media([1, NaN, 3]), 2);
  assert.ok(Number.isNaN(media([])));
  cerca(errorTipico([1, 2, 3]), 1 / Math.sqrt(3));
  assert.ok(Number.isNaN(errorTipico([5])));
  assert.equal(margen([0.1, 0.2, 0.3], true), '20 ± 5.8 %');
});

/** Muestra con los contadores acumulados del motor. */
const muestra = (dia, c = {}) => ({
  dia, N: 10, depredacion: 0, inanicion: 0, azar: 0, ingreso: 0, ingresoPresas: 0, nacimientos: 0, encuentros: 0, perdonados: 0, peleas: 0,
  peleas2: 0, peleas3: 0, peleas4: 0, muertes2: 0, muertes3: 0, muertes4: 0, nivel: {}, con: {}, ...c,
});

test('calcularTasas: cada muestra da lo ocurrido desde la anterior', () => {
  const lista = [muestra(0), muestra(20, { depredacion: 1, azar: 6, inanicion: 3, ingreso: 30, ingresoPresas: 10, nacimientos: 40 })];
  calcularTasas(lista, false);
  assert.ok(Number.isNaN(lista[0].fraccionDepredacion));
  cerca(lista[1].fraccionDepredacion, 0.1);
  assert.equal(lista[1].brote, 0);
  cerca(lista[1].fraccionPresas, 0.25);
  cerca(lista[1].nacimientosPorDia, 2);
});

test('resumirMuestras: solo las muestras del intervalo (a, b] con organismos', () => {
  const lista = [muestra(10), muestra(20), muestra(30), muestra(40)].map((m, k) => ({ ...m, N: [100, 2, 4, 0][k] }));
  const r = resumirMuestras(lista, 1, 4, 10, [['N', (m) => m.N]]);
  assert.equal(r.N, 3);
});

test('medidasDelResumen: ocupación de cada zona, organismos entre casillas', () => {
  const medidas = medidasDelResumen({ caps: ['fotosintesis'], tiposAtaque: 0, haySustancias: true, conArmas: false, zonas: [{ casillas: 100 }] });
  const lista = [20, 40].map((n, k) => ({ ...muestra(10 * (k + 1)), zonas: [{ n, nivel: { fotosintesis: 7 } }] }));
  const r = resumirMuestras(lista, 0, 10, 10, medidas);
  cerca(r['zona0.ocupacion'], 0.3);
  cerca(r['zona0.nivel.fotosintesis'], 7);
});

test('CSV: tantas columnas en cada fila como nombres en la cabecera (con sustancias, armas y tres tipos)', async () => {
  const csv = join(carpeta, 'serie.csv');
  const base = new URL('../experimentos/08-cromosoma-circular/parametros.json', import.meta.url).pathname;
  await salidaDe(() => programa(['--parametros', base, 'columnas=16', 'filas=16', 'diasPorAnio=40', 'ataqueCromosoma=si', 'toxicos=1',
    'nutrientes=1', 'tiposAtaqueCromosoma=3', '--semillas', '1', '--anios', '1', '--muestra', '10', '--hilos', '1', '--armas', '1', '--salida', csv]));
  const { cabecera, filas } = leerCsv(readFileSync(csv, 'utf8'));
  assert.ok(filas.length >= 4);
  for (const f of filas) assert.equal(f.length, cabecera.length);
  assert.equal(new Set(cabecera).size, cabecera.length, 'sin nombres repetidos');
});

test('resumen: muertes por depredación y energía de presas del periodo, totales entre totales', () => {
  // Primer tramo: 10 muertes, 1 comido. Segundo: 100 muertes, 90 comidos.
  const lista = [muestra(0), muestra(20, { depredacion: 1, azar: 9, ingreso: 9, ingresoPresas: 1 }),
    muestra(40, { depredacion: 91, azar: 19, ingreso: 19, ingresoPresas: 91 })];
  calcularTasas(lista, false);
  const medidas = medidasDelResumen({ caps: [], tiposAtaque: 0, haySustancias: false, conArmas: false, zonas: [] });
  const r = resumirMuestras(lista, 0, 1, 40, medidas);
  cerca(r.fraccionDepredacion, 91 / 110);
  cerca(r.fraccionPresas, 91 / 110);
});

test('resumen: las muertes del tramo en que se extingue la población también cuentan', () => {
  const lista = [muestra(0), muestra(20, { azar: 10 }), muestra(40, { azar: 10, depredacion: 10, N: 0 })];
  calcularTasas(lista, false);
  const medidas = medidasDelResumen({ caps: [], tiposAtaque: 0, haySustancias: false, conArmas: false, zonas: [] });
  cerca(resumirMuestras(lista, 0, 1, 40, medidas).fraccionDepredacion, 0.5);
});

test('medir: quien ni cubre gastos ni ataca se cuenta aparte, y las cuatro clases suman 1', () => {
  const m = medirMundo(mundoCon([PLANTA, PLANTA, MIXTO, CAZADOR, DEBIL, VACIO]));
  cerca(m.nada, 2 / 6);
  cerca(m.plantas + m.mixtos + m.cazadores + m.nada, 1);
});

test('margen: si a alguna semilla le falta la cifra (extinguida), se dice de cuántas es la media', () => {
  assert.equal(margen([1, 2, 3, NaN]), '2 ± 0.58 (n = 3 de 4)');
  assert.equal(margen([NaN, NaN]), '— ± —', 'una medida que no existe no lleva aviso');
});

test('medir: quien no vive de nada en ninguna zona no cuenta como un nicho', () => {
  // Las tres plantas sin resistencia viven en las zonas sin tóxico; los tres vacíos, en ninguna.
  const m = medirMundo(mundoCon([PLANTA, PLANTA, PLANTA, VACIO, VACIO, VACIO], { toxicos: 1, costeToxico: 5 }));
  assert.equal(m.nichos.length, 2);
  assert.ok(m.nichos.some(([n]) => n === 'ninguna'));
  cerca(m.nichosEfectivos, 1);
  assert.equal(m.nichosConviven, 0);
  cerca(m.sinNicho, 0.5);
});

test('resumen: el nivel de una zona pesa cada muestra por los organismos que había en ella', () => {
  const medidas = medidasDelResumen({ caps: ['fotosintesis'], tiposAtaque: 0, haySustancias: true, conArmas: false, zonas: [{ casillas: 100 }] });
  const lista = [[1, 14], [9, 4], [0, NaN]].map(([n, nivel], k) => ({ ...muestra(10 * (k + 1)), zonas: [{ n, nivel: { fotosintesis: nivel } }] }));
  cerca(resumirMuestras(lista, 0, 10, 10, medidas)['zona0.nivel.fotosintesis'], (14 + 9 * 4) / 10);
});

/** Con un tóxico en la mitad este del tablero; los organismos, en las columnas que se dicen. */
function mundoConToxico(organismos) {
  const m = mundoMudo({
    columnas: 16, filas: 16, cromosoma: 'si', longitudCromosoma: L, mutacionLetra: 0, ganancia: 4,
    mantenimiento: 1, ataqueCromosoma: 'si', toxicos: 1, costeToxico: 5,
  });
  organismos.forEach(([col, c, fila = 2]) => colocar(m, fila, col, genes({ cromosoma: c }), 100));
  return m;
}

test('zonas: noroeste, noreste, suroeste y sureste, por columna y fila', () => {
  const m = medirMundo(mundoConToxico([[0, PLANTA], [2, PLANTA], [4, PLANTA], [12, PLANTA], [0, PLANTA, 12], [2, PLANTA, 12],
    [8, PLANTA, 12], [10, PLANTA, 12], [12, PLANTA, 12], [14, PLANTA, 12]]));
  assert.deepEqual(m.zonas.map((z) => z.n), [3, 1, 2, 4]);
});

test('sustancias: quién está ajustado a su casilla, a quién le falta, y quién está en su nicho', () => {
  // Una planta sin resistencia vive en el oeste; en el este le falta y allí no puede vivir.
  const m = medirMundo(mundoConToxico([[0, PLANTA], [2, PLANTA], [12, PLANTA]]));
  cerca(m.ajustados, 2 / 3);
  cerca(m.faltos, 1 / 3);
  assert.equal(m.sobrados, 0);
  cerca(m.enSuNicho, 2 / 3);
  cerca(m.anchoNicho, 2); // noroeste y suroeste, las tres
});

test('distancia genética dentro de una zona y entre zonas', () => {
  // Cada zona, un solo cromosoma: dentro, cero; entre, la distancia entre los dos.
  const mundo = mundoConToxico([[0, PLANTA], [2, PLANTA], [4, PLANTA], [12, MIXTO], [14, MIXTO], [10, MIXTO]]);
  const entre = distanciaGenetica(mundo, 0, 3);
  assert.ok(entre > 0);
  const m = medirMundo(mundo);
  assert.equal(m.distanciaDentro, 0);
  cerca(m.distanciaEntre, entre);
});

test('dos tipos conviven si cada uno es al menos el 10 %; con menos, no', () => {
  const de = (mixtos, plantas) => medirMundo(mundoConToxico([
    ...Array.from({ length: mixtos }, (_, k) => [2 * (k % 4), MIXTO, 2 * Math.floor(k / 4)]),
    ...Array.from({ length: plantas }, (_, k) => [2 * (k % 4), PLANTA, 6 + 2 * Math.floor(k / 4)]),
  ])).conviven;
  assert.equal(de(3, 17), 1); // 15 %
  assert.equal(de(1, 19), 0); // 5 %
});

test('brote: al menos la cuarta parte de las muertes del tramo son por depredación', () => {
  const lista = [muestra(0), muestra(20, { depredacion: 3, azar: 7 }), muestra(40, { depredacion: 5, azar: 15 })];
  calcularTasas(lista, false);
  assert.equal(lista[1].brote, 1); // 3 de 10
  assert.equal(lista[2].brote, 0); // 2 de 10
});

test('peleas y comidos de cada tipo de ataque: los del primero son el resto', () => {
  const lista = [muestra(0), muestra(20, { peleas: 100, peleas2: 10, peleas3: 20, peleas4: 30, depredacion: 10, muertes2: 1, muertes3: 2, muertes4: 3 })];
  calcularTasas(lista, false);
  [0.4, 0.1, 0.2, 0.3].forEach((v, k) => {
    cerca(lista[1][`peleasDeTipo${k + 1}`], v);
    cerca(lista[1][`muertesDeTipo${k + 1}`], v);
  });
});
