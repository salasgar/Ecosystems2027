// Tests de los genes que se pueden leer del cromosoma circular: almacenamiento,
// umbral de reproducción, energía para la cría, distancia de nacimiento y longevidad.
// Lo esperado sale de las reglas (en línea recta del valor sin el código al del nivel
// 14), no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CAPACIDADES_CROMOSOMA, activas, tablaDeCodigo, textoDeLetras, letrasDeTexto, nivelDe, nivelesDe, probabilidadDelCodigo,
} from '../js/motor/cromosoma.js';
import { crearMundo, sembrar, organismoEn, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { avisos, porDefecto, validar } from '../js/motor/parametros.js';
import { mundoMudo, genes, verificarEstado, instantanea, colocar } from './ayudas.js';

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../experimentos/${ruta}/parametros.json`, import.meta.url))).parametros;
const BASE8 = leer('08-cromosoma-circular');
const BASE19 = leer('19-longitud-del-cromosoma');

const L = 150;
const GENES = ['almacen', 'umbral', 'reserva', 'distancia', 'longevidad'];
const OPCION = {
  almacen: 'almacenCromosoma', umbral: 'umbralCromosoma', reserva: 'reservaCromosoma', distancia: 'distanciaCromosoma', longevidad: 'longevidadCromosoma',
};
const CAMPO = { almacen: 'cap', umbral: 'umbral', reserva: 'reserva', distancia: 'distCria', longevidad: 'riesgo' };
const TODOS = Object.fromEntries(GENES.map((g) => [OPCION[g], 'si']));
// Valores sin el código y con las 17 letras, distintos de los de por defecto.
const RANGOS = {
  almacenSinCodigo: 300, almacenNivelMaximo: 1000, umbralSinCodigo: 250, umbralNivelMaximo: 120,
  reservaSinCodigo: 40, reservaNivelMaximo: 110, distanciaSinCodigo: 1, distanciaNivelMaximo: 5, riesgoNivelMaximo: 0.25,
};
const EXTREMOS = { almacen: [300, 1000], umbral: [250, 120], reserva: [40, 110], distancia: [1, 5], longevidad: [1, 0.25] };
const TABLA = tablaDeCodigo(0);
const SEC = Object.fromEntries(CAPACIDADES_CROMOSOMA.map((n) => [n, textoDeLetras(TABLA[n])]));
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);

/** El código seguido de 13 letras que fallan todas: nivel 1. */
const soloCodigo = (s, relleno) => s.slice(0, 4) + [...s.slice(4)].map((c) => (c === relleno ? String((Number(c) + 1) % 5) : relleno)).join('');

/**
 * Cromosoma con esas capacidades (nivel 1 o 14), una cada 25 letras. El resto es una
 * sola letra repetida: la primera con la que ningún empalme forme otro código.
 */
function crom(niveles = {}) {
  for (const relleno of '34012') {
    const v = Array(L).fill(relleno);
    Object.entries(niveles).forEach(([nombre, nivel], t) => {
      const texto = nivel === 14 ? SEC[nombre] : soloCodigo(SEC[nombre], relleno);
      for (let k = 0; k < texto.length; k++) v[25 * t + 3 + k] = texto[k];
    });
    const s = v.join('');
    if (CAPACIDADES_CROMOSOMA.every((c) => nivelDe(letrasDeTexto(s), 0, L, TABLA[c]) === (niveles[c] ?? 0))) return s;
  }
  throw new Error(`No sale un cromosoma con ${JSON.stringify(niveles)}`);
}

/** Mundo sin ingresos, gastos ni mortalidad, con las crías idénticas. */
const mudo = (extra = {}, semilla = 1) => mundoMudo({
  columnas: 32, filas: 32, cromosoma: 'si', modoLuz: 'uniforme', inclinacion: 0, mutacionLetra: 0, poblacionArranque: 0, ...RANGOS, ...extra,
}, semilla);

function vivo(base, extra = {}, semilla = 7) {
  const m = crearMundo({
    ...base, columnas: 32, filas: 16, poblacionArranque: 60, ganancia: 20, mutacionLetra: 0.02, mortalidad: 3.5e-4, ...RANGOS, ...TODOS, ...extra,
  }, semilla);
  sembrar(m);
  return m;
}

/** Cada gen encendido, contrastado con el nivel que se lee de sus letras. */
function comprobarGenes(m, etiqueta) {
  for (let i = 0; i < m.N; i++) {
    for (const g of GENES) {
      const nivel = nivelDe(m.cromosoma, i * m.largoCromosoma, m.letras[i], m.tablaCodigo[g]);
      const [sin, maximo] = EXTREMOS[g];
      cerca(m[CAMPO[g]][i], sin + ((maximo - sin) * nivel) / 14);
    }
    cerca(m.gastoFijo[i], m.p.mantenimiento + m.p.costeCapacidad * m.cap[i] + m.p.costeLetra * m.letras[i]);
  }
  verificarEstado(m, etiqueta);
}

test('parámetros: las cinco opciones vienen apagadas, y los experimentos 8 y 19 también', () => {
  for (const g of GENES) for (const p of [porDefecto(), BASE8, BASE19]) assert.equal(p[OPCION[g]], 'no', OPCION[g]);
});

test('activas: cada opción añade su capacidad al final', () => {
  for (const g of GENES) assert.deepEqual(activas({ [OPCION[g]]: 'si' }), ['fotosintesis', 'neutra', g]);
  assert.deepEqual(CAPACIDADES_CROMOSOMA.slice(16), GENES);
  assert.deepEqual(activas({
    ...TODOS, ataqueCromosoma: 'si', movilidadCromosoma: 'si', reproduccionCromosoma: 'si', toxicos: 2, nutrientes: 2, tiposAtaqueCromosoma: 4,
  }), CAPACIDADES_CROMOSOMA);
});

test('tabla: los códigos nuevos no aparecen en ninguna otra secuencia ni al contrario (semillas 0 a 30)', () => {
  for (let semilla = 0; semilla <= 30; semilla++) {
    const t = tablaDeCodigo(semilla);
    const s = CAPACIDADES_CROMOSOMA.map((n) => textoDeLetras(t[n]));
    assert.equal(new Set(s.map((x) => x.slice(0, 4))).size, 21, `semilla ${semilla}`);
    s.forEach((x, a) => s.forEach((y, b) => { if (a !== b) assert.ok(!y.includes(x.slice(0, 4)), `semilla ${semilla}: ${a} en ${b}`); }));
  }
});

test('tabla 0: los códigos nuevos son casi igual de probables que el de la fotosíntesis', () => {
  const orden = (s) => [...s].sort().join('');
  for (const g of GENES) {
    const razon = probabilidadDelCodigo(TABLA[g]) / probabilidadDelCodigo(TABLA.fotosintesis);
    assert.ok(razon > 0.9 && razon < 1.1, `${g}: ${razon}`);
    assert.equal(orden(SEC[g].slice(4)), orden(SEC.fotosintesis.slice(4)), g);
  }
});

test('cada gen vale lo de «sin el código», lo del nivel 1 y lo del nivel máximo', () => {
  for (const g of GENES) {
    const m = mudo({ [OPCION[g]]: 'si' });
    const [sin, maximo] = EXTREMOS[g];
    [[{}, 0], [{ [g]: 1 }, 1], [{ [g]: 14 }, 14]].forEach(([niveles, nivel], k) => {
      const i = colocar(m, 2, 3 * k, genes({ cromosoma: crom(niveles) }), 100);
      cerca(m[CAMPO[g]][i], sin + ((maximo - sin) * nivel) / 14);
      assert.equal(nivelesDe(m, i)[g], nivel);
      assert.equal(organismoEn(m, m.celda[i]).niveles[g], nivel);
    });
    assert.deepEqual(comprobarInvariantes(m), []);
  }
});

test('apagados: el gen es el de siempre aunque el cromosoma lleve su código', () => {
  const m = mudo();
  const i = colocar(m, 2, 2, genes({ cap: 777, umbral: 555, reserva: 33, cromosoma: crom({ almacen: 14, umbral: 14, reserva: 14, longevidad: 14 }) }), 100);
  assert.deepEqual([m.cap[i], m.umbral[i], m.reserva[i], m.distCria[i], m.riesgo], [777, 555, 33, 0, null]);
  assert.equal(organismoEn(m, m.celda[i]).niveles, undefined);
});

test('almacenamiento: nadie empieza con más energía de la que cabe, y el gasto es el de su capacidad', () => {
  const m = mudo({ almacenCromosoma: 'si', costeCapacidad: 0.01, mantenimiento: 1 });
  const poco = colocar(m, 2, 2, genes({ cap: 5000, cromosoma: crom() }), 900);
  const mucho = colocar(m, 5, 2, genes({ cap: 10, cromosoma: crom({ almacen: 14 }) }), 900);
  assert.equal(m.energia[poco], 300);
  assert.equal(m.energia[mucho], 900);
  cerca(m.gastoFijo[poco], 4);
  cerca(m.gastoFijo[mucho], 11);
});

test('umbral y energía para la cría: cría quien pasa de su umbral, y la cría recibe lo que dice el cromosoma', () => {
  const extra = { umbralCromosoma: 'si', reservaCromosoma: 'si' };
  const criar = (niveles, energia) => {
    const m = mudo(extra);
    colocar(m, 10, 10, genes({ cromosoma: crom(niveles) }), energia);
    avanzar(m, 1);
    return m;
  };
  assert.equal(criar({}, 200).N, 1, 'con 200 no llega al umbral de 250');
  const pronto = criar({ umbral: 14 }, 200);
  assert.equal(pronto.N, 2, 'con el umbral en 120, sí');
  assert.equal(pronto.energia[1], 40);
  cerca(pronto.energia[0], 200 - 40 - 10 - 4); // dote, coste fijo y 10 % de la dote
  const generoso = criar({ umbral: 14, reserva: 14 }, 200);
  assert.equal(generoso.energia[1], 110);
  cerca(generoso.energia[0], 200 - 110 - 10 - 11);
});

test('almacenamiento: la cría no recibe más de lo que le cabe, y lo que sobra se anota', () => {
  const m = mudo({ almacenCromosoma: 'si', almacenSinCodigo: 60, almacenNivelMaximo: 1000, herenciaCromosoma: 'no' }, 3);
  colocar(m, 10, 10, genes({ umbral: 150, reserva: 100, cromosoma: crom({ almacen: 14 }) }), 400);
  avanzar(m, 1);
  assert.equal(m.N, 2);
  assert.equal(m.energia[1], Math.min(100, m.cap[1]));
  assert.ok(m.cap[1] < 1000, 'la cría lleva un cromosoma nuevo al azar');
  cerca(m.cont.recorteCria, 100 - m.energia[1]);
});

test('distancia: las crías nacen a las casillas que dice el cromosoma del progenitor', () => {
  for (const [niveles, distancia] of [[{}, 1], [{ distancia: 14 }, 5]]) {
    let nacidas = 0;
    for (let semilla = 1; semilla <= 30; semilla++) {
      const m = mudo({ distanciaCromosoma: 'si' }, semilla);
      colocar(m, 16, 16, genes({ umbral: 150, reserva: 50, cromosoma: crom(niveles) }), 160);
      avanzar(m, 1);
      if (m.N < 2) continue; // cayó en la casilla del progenitor
      nacidas++;
      cerca(Math.hypot(m.x[1] - m.x[0], m.y[1] - m.y[0]), distancia);
    }
    assert.ok(nacidas >= 10, `${nacidas} crías a distancia ${distancia}`);
  }
});

test('longevidad: el riesgo de morir al azar es el que deja el nivel, y no gasta azar de más', () => {
  // Tablero lleno (8 vecinos) y un solo ciclo con mortalidad alta: cada uno muere con probabilidad 8·μ·riesgo.
  const muertes = (longevidadCromosoma, niveles, riesgoNivelMaximo = 0.25) => {
    let total = 0;
    let casos = 0;
    for (let semilla = 1; semilla <= 10; semilla++) {
      const m = mudo({ longevidadCromosoma, riesgoNivelMaximo, mortalidad: 0.05 }, semilla);
      const cromosoma = crom(niveles);
      for (let f = 0; f < 32; f++) for (let c = 0; c < 32; c++) colocar(m, f, c, genes({ cromosoma }), 100);
      avanzar(m, 1);
      total += m.cont.muertesAzar;
      casos += 1024;
    }
    return total / casos;
  };
  const normal = muertes('no', { longevidad: 14 });
  assert.equal(muertes('si', {}), normal, 'sin el código, lo mismo que con la opción apagada');
  const razon = muertes('si', { longevidad: 14 }) / normal;
  assert.ok(Math.abs(razon - 0.25) < 0.05, `razón ${razon}`);
  assert.equal(muertes('si', { longevidad: 14 }, 0), 0);
});

test('con todo encendido: genes y cromosoma cuadran en cada tramo, con la longitud fija y cambiante', () => {
  const vistos = Object.fromEntries(GENES.map((g) => [g, new Set()])); // valores de cada gen, en los dos mundos
  for (const [nombre, base] of [['8', BASE8], ['19', BASE19]]) {
    const m = vivo(base, { longitudCromosoma: 400, poblacionArranque: 200, costeLetra: 0.0005 }); // largos: salen todos los códigos
    for (let k = 0; k < 6; k++) {
      avanzar(m, 500);
      comprobarGenes(m, `experimento ${nombre}, tramo ${k}`);
      for (const g of GENES) for (let i = 0; i < m.N; i++) vistos[g].add(m[CAMPO[g]][i]);
    }
    assert.ok(m.cont.nacimientos > 100 && m.cont.muertesAzar > 10, `nacen ${m.cont.nacimientos}, mueren ${m.cont.muertesAzar}`);
  }
  for (const g of GENES) assert.ok(vistos[g].size > 1, `${g}: siempre el mismo valor`);
});

test('guardar y cargar: sigue exactamente igual', () => {
  const m = vivo(BASE19);
  avanzar(m, 1500);
  const { mundo: copia } = cargarSimulacion(guardarSimulacion(m, null));
  assert.deepEqual(Array.from(copia.riesgo.subarray(0, copia.N)), Array.from(m.riesgo.subarray(0, m.N)));
  avanzar(m, 1000);
  avanzar(copia, 1000);
  assert.deepEqual(instantanea(copia), instantanea(m));
  comprobarGenes(copia, 'tras cargar');
});

test('aviso: si sin los códigos no se puede criar nunca', () => {
  const con = (extra) => avisos(validar({ ...BASE8, ...extra })).some((a) => a.includes('bloquear el arranque'));
  assert.equal(con({}), false);
  assert.equal(con(TODOS), false, 'con los valores por defecto, no');
  assert.equal(con({ almacenCromosoma: 'si', almacenSinCodigo: 100 }), true);
  assert.equal(con({ umbralCromosoma: 'si', umbralSinCodigo: 600 }), true);
});
