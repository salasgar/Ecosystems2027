// Tests de las sustancias repartidas por el tablero (experimento 8, tercera
// parte): tóxicos, nutrientes y las capacidades del cromosoma que los resisten o
// los absorben. Lo esperado sale de las reglas, no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  CAPACIDADES_CROMOSOMA, MAX_SUSTANCIAS, NIVEL_MAXIMO, activas, sustanciasEn, balanceEn, nivelesDe,
  fallosDeCromosoma, leerCromosoma, tablaDeCodigo, textoDeLetras, nivelDe, letrasDeTexto,
} from '../js/motor/cromosoma.js';
import { crearMundo, sembrar, comprobarInvariantes, organismoEn, recalcularDerivados } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { DEFINICIONES, porDefecto, validar } from '../js/motor/parametros.js';
import { campoConRgb } from '../js/trabajador/capacidades.js';
import { ESCALAS_CAPACIDADES, fondoSustancias } from '../js/ui/capacidades.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana, colocar, energiaTotal } from './ayudas.js';

const BASE8 = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/capacidades/parametros.json', import.meta.url))).parametros;

const L = 150;
const SUSTANCIAS = ['toxico1', 'toxico2', 'nutriente1', 'nutriente2'];
const CAMPOS_CASILLA = ['campoToxico1', 'campoToxico2', 'campoNutriente1', 'campoNutriente2'];
const CAMPOS_ORGANISMO = ['sinResistencia1', 'sinResistencia2', 'absorcion1', 'absorcion2'];
const TODO = { toxicos: 2, nutrientes: 2 };

// Las secuencias de las sustancias en la tabla 0.
const SEC = {
  fotosintesis: '10241023100201103',
  toxico1: '10420320030101121',
  toxico2: '04121001200230113',
  nutriente1: '40210230123010110',
  nutriente2: '20142331111200000',
};

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);

/** La secuencia recortada al nivel dado (1 a 14): el código, `nivel − 1` letras buenas y el resto falladas. */
const conNivel = (s, nivel) => [...s].map((c, k) => (k < 3 + nivel ? c : c === '3' ? '2' : '3')).join('');

/**
 * Cromosoma de relleno '3' con la capacidad de cada clave de `niveles` a ese
 * nivel, una cada 30 letras (como mucho cinco). Se comprueba el nivel de las
 * diez, para que ningún empalme con el relleno forme otro código.
 */
function crom(niveles = {}) {
  const v = Array(L).fill('3');
  Object.entries(niveles).filter(([, n]) => n > 0).forEach(([nombre, nivel], t) => {
    const texto = conNivel(SEC[nombre], nivel);
    for (let k = 0; k < texto.length; k++) v[30 * t + 5 + k] = texto[k];
  });
  const s = v.join('');
  const letras = letrasDeTexto(s);
  const tabla = tablaDeCodigo(0);
  // Las 16 primeras: los genes leídos del cromosoma (cromosoma-genes.test.js) están apagados aquí.
  for (const nombre of CAPACIDADES_CROMOSOMA.slice(0, 16)) {
    assert.equal(nivelDe(letras, 0, L, tabla[nombre]), niveles[nombre] ?? 0, `${nombre} en el cromosoma construido`);
  }
  return s;
}

/** Mundo de 16×8 sin ingresos, gastos ni mortalidad, con cromosoma y las sustancias encendidas. */
function mudo(extra = {}, semilla = 1) {
  return mundoMudo({
    columnas: 16, filas: 8, cromosoma: 'si', modoLuz: 'uniforme', inclinacion: 0,
    mutacionLetra: 0, poblacionArranque: 0, ...TODO, ...extra,
  }, semilla);
}

/** Un organismo inmóvil y estéril con esos niveles en la casilla (fila, col). */
function poner(m, fila, col, niveles, energia = 100, extra = {}) {
  const i = colocar(m, fila, col, genes({ cromosoma: crom(niveles), ...extra }), energia);
  assert.ok(i >= 0);
  return i;
}

// Una casilla de cada cuarto en el tablero de 16×8: [fila, columna].
const NO = [1, 2];
const NE = [1, 10];
const SO = [5, 2];
const SE = [5, 10];

/** La base de la simulación corta: tablero pequeño, mucha luz, mucha mutación y todo encendido. */
function vivo(extra = {}, semilla = 7) {
  const m = crearMundo({
    ...BASE8, columnas: 32, filas: 16, longitudCromosoma: L, poblacionArranque: 60, ganancia: 20,
    mutacionLetra: 0.02, mortalidad: 3.5e-5, ...TODO, ...extra,
  }, semilla);
  sembrar(m);
  return m;
}

/**
 * Da a cada vivo, por turno, una de las cuatro capacidades de las sustancias
 * (al azar casi nadie las tiene: sus códigos llevan letras raras).
 */
function repartirSustancias(m) {
  for (let i = 0; i < m.N; i++) {
    m.cromosoma.set(letrasDeTexto(SEC[SUSTANCIAS[i % 4]]), i * m.largoCromosoma + 100);
    leerCromosoma(m, i);
  }
  recalcularDerivados(m);
}

/** Lo derivado de cada vivo, contrastado con lo que se lee de su cromosoma con `nivelDe`. */
function comprobarCifras(m, etiqueta = '') {
  const tabla = m.tablaCodigo;
  for (let i = 0; i < m.N; i++) {
    const nivel = (nombre) => nivelDe(m.cromosoma, i * m.largoCromosoma, m.largoCromosoma, tabla[nombre]);
    const de = `organismo ${i} ${etiqueta}`;
    if (m.sinResistencia1 !== null) {
      assert.equal(m.sinResistencia1[i], 1 - nivel('toxico1') / 14, de);
      assert.equal(m.sinResistencia2[i], m.p.toxicos >= 2 ? 1 - nivel('toxico2') / 14 : 1, de);
    }
    if (m.absorcion1 !== null) {
      assert.equal(m.absorcion1[i], nivel('nutriente1') / 14, de);
      assert.equal(m.absorcion2[i], m.p.nutrientes >= 2 ? nivel('nutriente2') / 14 : 0, de);
    }
    assert.deepEqual(fallosDeCromosoma(m, i), [], de);
  }
}

/** El estado entero, con lo del cromosoma y lo de las sustancias. */
function estado(m) {
  const s = {
    ...instantanea(m),
    cromosoma: Array.from(m.cromosoma.subarray(0, m.N * m.largoCromosoma)),
    fundador: Array.from(m.fundador.subarray(0, m.N)),
  };
  for (const c of ['cria', 'umbralCria', ...CAMPOS_ORGANISMO]) if (m[c] !== null) s[c] = Array.from(m[c].subarray(0, m.N));
  for (const c of CAMPOS_CASILLA) if (m[c] !== null) s[c] = Array.from(m[c]);
  return s;
}

// --- Parámetros, listas y tabla del código -----------------------------------

test('parámetros: los cinco de las sustancias existen y vienen apagados', () => {
  const esperados = { toxicos: 0, costeToxico: 1, nutrientes: 0, gananciaNutriente: 1, repartoSustancias: 'zonas' };
  for (const [clave, defecto] of Object.entries(esperados)) {
    const d = DEFINICIONES.find((x) => x.clave === clave);
    assert.ok(d, `falta ${clave}`);
    assert.equal(d.grupo, 'cromosoma', clave);
    assert.equal(porDefecto()[clave], defecto, clave);
  }
  assert.equal(MAX_SUSTANCIAS, 2);
});

// Las diez primeras de la tabla; detrás van las de los tipos de ataque 2 a 4 (cromosoma-tipos-ataque.test.js).
const LAS_DIEZ = CAPACIDADES_CROMOSOMA.slice(0, 10);

test('activas: las capacidades de las sustancias, solo las encendidas y detrás de las demás', () => {
  const base = { ataqueCromosoma: 'no', movilidadCromosoma: 'no', reproduccionCromosoma: 'no' };
  const dos = ['fotosintesis', 'neutra'];
  for (let t = 0; t <= 2; t++) {
    for (let n = 0; n <= 2; n++) {
      const esperado = [...dos, ...['toxico1', 'toxico2'].slice(0, t), ...['nutriente1', 'nutriente2'].slice(0, n)];
      assert.deepEqual(activas({ ...base, toxicos: t, nutrientes: n }), esperado, `${t} tóxicos, ${n} nutrientes`);
    }
  }
  assert.deepEqual(activas({ ataqueCromosoma: 'si', movilidadCromosoma: 'si', reproduccionCromosoma: 'si', ...TODO }), LAS_DIEZ);
});

test('tabla: con 0, las cuatro secuencias de las sustancias', () => {
  const t = tablaDeCodigo(0);
  for (const nombre of SUSTANCIAS) assert.equal(textoDeLetras(t[nombre]), SEC[nombre], nombre);
});

test('tabla: añadir las de las sustancias no cambia las seis primeras', () => {
  const antes = {
    fotosintesis: SEC.fotosintesis,
    neutra: '40120130211002031',
    ataque: '02140020011131230',
    defensa: '42101100103200123',
    movilidad: '12041303220100011',
    reproduccion: '12403101001213020',
  };
  const t = tablaDeCodigo(0);
  for (const [nombre, s] of Object.entries(antes)) assert.equal(textoDeLetras(t[nombre]), s, nombre);
});

// Con otras semillas, la capacidad que no sale barajando se sortea letra a letra
// (ver `secuenciaExtra`): las mismas letras para las diez solo se piden con 0, 1 y 2.
test('tabla: con 0, 1 y 2 las diez tienen las mismas letras en otro orden', () => {
  const orden = (s) => s.split('').sort().join('');
  for (let semilla = 0; semilla <= 2; semilla++) {
    const t = tablaDeCodigo(semilla);
    const f = textoDeLetras(t.fotosintesis);
    for (const nombre of LAS_DIEZ) {
      const s = textoDeLetras(t[nombre]);
      assert.equal(s.length, 17);
      assert.equal(orden(s.slice(0, 4)), orden(f.slice(0, 4)), `código de ${nombre}, semilla ${semilla}`);
      assert.equal(orden(s.slice(4)), orden(f.slice(4)), `nivel de ${nombre}, semilla ${semilla}`);
    }
  }
});

test('tabla: diez códigos distintos y ninguno dentro de otra secuencia al derecho (semillas 0 a 30)', () => {
  for (let semilla = 0; semilla <= 30; semilla++) {
    const t = tablaDeCodigo(semilla);
    const s = LAS_DIEZ.map((n) => textoDeLetras(t[n]));
    assert.equal(s.length, 10);
    assert.equal(new Set(s.map((x) => x.slice(0, 4))).size, 10, `códigos repetidos, semilla ${semilla}`);
    for (let a = 0; a < 10; a++) {
      for (let b = 0; b < 10; b++) {
        if (a !== b) assert.ok(!s[b].includes(s[a].slice(0, 4)), `semilla ${semilla}: el de ${LAS_DIEZ[a]} dentro de ${LAS_DIEZ[b]}`);
      }
    }
  }
});

// --- Dónde está cada sustancia -----------------------------------------------

const hayDe = (toxico1, toxico2, nutriente1, nutriente2) => ({ toxico1, toxico2, nutriente1, nutriente2 });

test('sustanciasEn: con dos de cada, los cuatro cuartos', () => {
  const p = { ...TODO, repartoSustancias: 'zonas' };
  assert.deepEqual(sustanciasEn(p, 0, 0, 16, 8), hayDe(0, 0, 1, 1));   // noroeste
  assert.deepEqual(sustanciasEn(p, 0, 15, 16, 8), hayDe(1, 0, 0, 1));  // nordeste
  assert.deepEqual(sustanciasEn(p, 7, 0, 16, 8), hayDe(0, 1, 1, 0));   // suroeste
  assert.deepEqual(sustanciasEn(p, 7, 15, 16, 8), hayDe(1, 1, 0, 0));  // sureste
  // La frontera: la columna n/2 ya es este y la fila m/2 ya es sur.
  assert.deepEqual(sustanciasEn(p, 3, 7, 16, 8), hayDe(0, 0, 1, 1));
  assert.deepEqual(sustanciasEn(p, 4, 8, 16, 8), hayDe(1, 1, 0, 0));
});

test('sustanciasEn: con una de cada, y con ninguna', () => {
  const una = { toxicos: 1, nutrientes: 1, repartoSustancias: 'zonas' };
  const nada = { toxicos: 0, nutrientes: 0 };
  for (const [f, c] of [NO, NE, SO, SE]) {
    const este = c >= 8 ? 1 : 0;
    assert.deepEqual(sustanciasEn(una, f, c, 16, 8), hayDe(este, 0, 1 - este, 0), `fila ${f}, columna ${c}`);
    for (const repartoSustancias of ['zonas', 'uniforme']) {
      assert.deepEqual(sustanciasEn({ ...nada, repartoSustancias }, f, c, 16, 8), hayDe(0, 0, 0, 0));
    }
  }
});

test('sustanciasEn: reparto uniforme, 0,5 de cada sustancia encendida en todas partes', () => {
  for (let f = 0; f < 8; f++) {
    for (let c = 0; c < 16; c++) {
      assert.deepEqual(sustanciasEn({ ...TODO, repartoSustancias: 'uniforme' }, f, c, 16, 8), hayDe(0.5, 0.5, 0.5, 0.5));
      assert.deepEqual(sustanciasEn({ toxicos: 1, nutrientes: 0, repartoSustancias: 'uniforme' }, f, c, 16, 8), hayDe(0.5, 0, 0, 0));
    }
  }
});

test('sustanciasEn: con columnas y filas impares la frontera está en c ≥ n/2 y f ≥ m/2', () => {
  const p = { ...TODO, repartoSustancias: 'zonas' };
  // n = 9: n/2 = 4,5, así que el este son las columnas 5 a 8; m = 11: el sur, las filas 6 a 10.
  for (let f = 0; f < 11; f++) {
    for (let c = 0; c < 9; c++) {
      const este = c >= 5 ? 1 : 0;
      const sur = f >= 6 ? 1 : 0;
      assert.deepEqual(sustanciasEn(p, f, c, 9, 11), hayDe(este, sur, 1 - este, 1 - sur), `fila ${f}, columna ${c}`);
    }
  }
});

// --- Campos por casilla ------------------------------------------------------

test('campos: cada casilla vale costeToxico o gananciaNutriente donde hay sustancia, y la mitad con «uniforme»', () => {
  for (const repartoSustancias of ['zonas', 'uniforme']) {
    const m = mudo({ columnas: 9, filas: 11, costeToxico: 3, gananciaNutriente: 5, repartoSustancias });
    for (const c of CAMPOS_CASILLA) assert.equal(m[c].length, 99, c);
    for (let f = 0; f < 11; f++) {
      for (let c = 0; c < 9; c++) {
        const k = f * 9 + c;
        const tiene = CAMPOS_CASILLA.map((campo) => m[campo][k]);
        const este = c >= 5;
        const sur = f >= 6;
        const debe = repartoSustancias === 'uniforme'
          ? [1.5, 1.5, 2.5, 2.5]
          : [este ? 3 : 0, sur ? 3 : 0, este ? 0 : 5, sur ? 0 : 5];
        assert.deepEqual(tiene, debe, `${repartoSustancias}, fila ${f}, columna ${c}`);
      }
    }
  }
});

test('campos: con todo apagado son null, y cada clase se enciende por separado', () => {
  const nada = mudo({ toxicos: 0, nutrientes: 0 });
  for (const c of [...CAMPOS_CASILLA, ...CAMPOS_ORGANISMO]) assert.equal(nada[c], null, c);
  const soloToxicos = mudo({ nutrientes: 0 });
  assert.equal(soloToxicos.campoNutriente1, null);
  assert.equal(soloToxicos.absorcion1, null);
  assert.ok(soloToxicos.campoToxico1 instanceof Float64Array);
  const soloNutrientes = mudo({ toxicos: 0 });
  assert.equal(soloNutrientes.campoToxico1, null);
  assert.equal(soloNutrientes.sinResistencia1, null);
  assert.ok(soloNutrientes.campoNutriente1 instanceof Float64Array);
});

test('por organismo: sinResistencia y absorción salen del nivel', () => {
  const m = mudo();
  const i = poner(m, ...NO, { toxico1: 14, toxico2: 7, nutriente1: 1, nutriente2: 10 });
  assert.equal(m.sinResistencia1[i], 0);
  cerca(m.sinResistencia2[i], 1 - 7 / 14);
  cerca(m.absorcion1[i], 1 / 14);
  cerca(m.absorcion2[i], 10 / 14);
  const j = poner(m, ...NE, {});
  assert.deepEqual(CAMPOS_ORGANISMO.map((c) => m[c][j]), [1, 1, 0, 0]);
  verificarEstado(m);
});

test('por organismo: la segunda sustancia apagada no se lee aunque el cromosoma la lleve', () => {
  const m = mudo({ toxicos: 1, nutrientes: 1 });
  const i = poner(m, ...SE, { toxico2: 14, nutriente2: 14 });
  assert.equal(m.sinResistencia2[i], 1);
  assert.equal(m.absorcion2[i], 0);
  assert.ok(m.campoToxico2.every((v) => v === 0));
  assert.ok(m.campoNutriente2.every((v) => v === 0));
  verificarEstado(m);
});

test('nivelesDe y organismoEn: niveles enteros de 0 a 14 de las sustancias encendidas', () => {
  for (let nivel = 0; nivel <= NIVEL_MAXIMO; nivel++) {
    const m = mudo();
    const niveles = { toxico1: nivel, toxico2: 14 - nivel, nutriente1: nivel, nutriente2: 14 - nivel };
    const i = poner(m, ...NO, niveles);
    const leidos = nivelesDe(m, i);
    for (const nombre of SUSTANCIAS) assert.equal(leidos[nombre], niveles[nombre], `${nombre}, nivel ${nivel}`);
    const o = organismoEn(m, m.celda[i]);
    assert.deepEqual([o.resistencia1, o.resistencia2, o.absorcion1, o.absorcion2], [nivel, 14 - nivel, nivel, 14 - nivel]);
  }
  const apagado = mudo({ toxicos: 0, nutrientes: 0 });
  const i = poner(apagado, ...NO, { toxico1: 14 });
  const o = organismoEn(apagado, apagado.celda[i]);
  for (const clave of ['resistencia1', 'resistencia2', 'absorcion1', 'absorcion2']) assert.ok(!(clave in o), clave);
  for (const nombre of SUSTANCIAS) assert.ok(!(nombre in nivelesDe(apagado, i)), nombre);
  const uno = mudo({ toxicos: 1, nutrientes: 1 });
  const j = poner(uno, ...NO, { toxico1: 5, toxico2: 14 });
  assert.equal(nivelesDe(uno, j).toxico1, 5);
  assert.ok(!('toxico2' in nivelesDe(uno, j)));
  assert.ok(!('nutriente2' in nivelesDe(uno, j)));
  assert.equal(organismoEn(uno, uno.celda[j]).resistencia2, 0);
});

// --- El coste del tóxico -----------------------------------------------------

test('tóxico: un ciclo cuesta costeToxico · (1 − nivel/14) solo donde está', () => {
  // [casilla, niveles, pérdida esperada con costeToxico = 3]
  const casos = [
    [NO, {}, 0],
    [NE, {}, 3],
    [NE, { toxico1: 14 }, 0],
    [NE, { toxico1: 7 }, 1.5],
    [NE, { toxico1: 1 }, 3 * (13 / 14)],
    [NE, { toxico2: 14 }, 3],             // la resistencia al otro no sirve
    [SO, {}, 3],
    [SO, { toxico2: 14 }, 0],
    [SO, { toxico2: 10 }, 3 * (4 / 14)],
    [SO, { toxico1: 14 }, 3],
    [SE, {}, 6],
    [SE, { toxico1: 14, toxico2: 14 }, 0],
    [SE, { toxico1: 7, toxico2: 4 }, 1.5 + 3 * (10 / 14)],
  ];
  for (const [casilla, niveles, perdida] of casos) {
    const m = mudo({ nutrientes: 0, costeToxico: 3 });
    const i = poner(m, ...casilla, niveles);
    avanzar(m, 1);
    const de = `${casilla} ${JSON.stringify(niveles)}`;
    assert.ok(Math.abs(m.energia[i] - (100 - perdida)) < 1e-12, `${de}: ${m.energia[i]} ≠ ${100 - perdida}`);
    cerca(m.cont.gastoToxicos, perdida);
    cerca(m.cont.gastoFijo, perdida);
    assert.equal(m.cont.gastoCapacidad, 0, de);
    verificarEstado(m);
  }
});

test('tóxico: va en gastoFijo junto al mantenimiento, ciclo tras ciclo, y puede matar', () => {
  const m = mudo({ nutrientes: 0, costeToxico: 3, mantenimiento: 1 });
  const i = poner(m, ...NE, { toxico1: 7 }, 100);
  avanzar(m, 10);
  cerca(m.energia[i], 100 - 10 * (1 + 1.5));
  cerca(m.cont.gastoToxicos, 15);
  cerca(m.cont.gastoFijo, 25);
  avanzar(m, 100);
  assert.equal(m.N, 0);
  assert.equal(m.cont.muertesInanicion, 1);
  cerca(energiaTotal(m), 100 - m.cont.gastoFijo - m.cont.energiaMuertos);
});

test('control uniforme: sin resistencias se pierde costeToxico/2 por tóxico en cualquier casilla', () => {
  for (const toxicos of [1, 2]) {
    for (const casilla of [NO, NE, SO, SE]) {
      const m = mudo({ toxicos, nutrientes: 0, costeToxico: 3, repartoSustancias: 'uniforme' });
      const i = poner(m, ...casilla, {});
      avanzar(m, 4);
      cerca(m.energia[i], 100 - 4 * 1.5 * toxicos);
      cerca(m.cont.gastoToxicos, 4 * 1.5 * toxicos);
    }
  }
});

// --- La ganancia del nutriente -----------------------------------------------

test('nutriente: un ciclo da gananciaNutriente · nivel/14 solo donde está', () => {
  const casos = [
    [NO, {}, 0],
    [NO, { nutriente1: 14 }, 5],
    [NO, { nutriente2: 14 }, 5],
    [NO, { nutriente1: 7, nutriente2: 1 }, 2.5 + 5 / 14],
    [NE, { nutriente1: 14 }, 0],
    [NE, { nutriente2: 4 }, 5 * (4 / 14)],
    [SO, { nutriente1: 10 }, 5 * (10 / 14)],
    [SO, { nutriente2: 14 }, 0],
    [SE, { nutriente1: 14, nutriente2: 14 }, 0],
  ];
  for (const [casilla, niveles, ganancia] of casos) {
    const m = mudo({ toxicos: 0, gananciaNutriente: 5 });
    const i = poner(m, ...casilla, niveles);
    avanzar(m, 1);
    const de = `${casilla} ${JSON.stringify(niveles)}`;
    assert.ok(Math.abs(m.energia[i] - (100 + ganancia)) < 1e-12, `${de}: ${m.energia[i]} ≠ ${100 + ganancia}`);
    cerca(m.cont.ingresoNutrientes, ganancia);
    cerca(m.cont.ingreso, ganancia);
    assert.equal(m.cont.desperdicio, 0, de);
    verificarEstado(m);
  }
});

test('nutriente: no pasa del tope de la reserva y ingresoNutrientes solo cuenta lo que entra', () => {
  const m = mudo({ toxicos: 0, gananciaNutriente: 1 });
  const i = poner(m, ...NO, { nutriente1: 14 }, 99.75, { cap: 100 });
  avanzar(m, 1);
  assert.equal(m.energia[i], 100);
  cerca(m.cont.ingreso, 0.25);
  cerca(m.cont.ingresoNutrientes, 0.25);
  cerca(m.cont.desperdicio, 0.75);
  avanzar(m, 5);
  assert.equal(m.energia[i], 100);
  cerca(m.cont.ingresoNutrientes, 0.25);
  cerca(m.cont.desperdicio, 5.75);
  verificarEstado(m);
});

test('nutriente: se suma a la luz; si no cabe todo, a cada uno le toca su parte', () => {
  for (const [energia, entra, deNutriente] of [[50, 3, 1], [98.5, 1.5, 0.5]]) {
    const m = mudo({ toxicos: 0, ganancia: 4, gananciaNutriente: 1 });
    const i = poner(m, ...NO, { fotosintesis: 14, nutriente1: 14 }, energia, { cap: 100 });
    avanzar(m, 1);
    cerca(m.energia[i], energia + entra);
    cerca(m.cont.ingreso, entra);
    cerca(m.cont.ingresoNutrientes, deNutriente);
    cerca(m.cont.desperdicio, 3 - entra);
    verificarEstado(m);
  }
});

test('control uniforme: con la absorción entera se gana la mitad por nutriente en cualquier casilla', () => {
  for (const casilla of [NO, NE, SO, SE]) {
    const m = mudo({ toxicos: 0, gananciaNutriente: 3, repartoSustancias: 'uniforme' });
    const i = poner(m, ...casilla, { nutriente1: 14, nutriente2: 14 });
    avanzar(m, 4);
    cerca(m.energia[i], 100 + 4 * 3);
    cerca(m.cont.ingresoNutrientes, 12);
  }
});

// --- balanceEn ---------------------------------------------------------------

test('balanceEn: luz más nutrientes, menos el gasto de vivir y los tóxicos', () => {
  const p = { ganancia: 4, gananciaNutriente: 3, mantenimiento: 1, costeCapacidad: 0.001, costeToxico: 2 };
  const nada = hayDe(0, 0, 0, 0);
  const todo = hayDe(1, 1, 1, 1);
  // Sin niveles: solo gastos.
  cerca(balanceEn(p, {}, 500, nada), -1.5);
  cerca(balanceEn(p, {}, 500, todo), -1.5 - 4);
  // Solo luz.
  cerca(balanceEn(p, { fotosintesis: 14 }, 500, nada), 2 - 1.5);
  cerca(balanceEn(p, { fotosintesis: 7 }, 0, nada), 1 - 1);
  // Nutrientes, solo los que haya.
  cerca(balanceEn(p, { nutriente1: 14, nutriente2: 7 }, 0, hayDe(0, 0, 1, 1)), 3 + 1.5 - 1);
  cerca(balanceEn(p, { nutriente1: 14, nutriente2: 7 }, 0, hayDe(0, 0, 0, 1)), 1.5 - 1);
  // Tóxicos según lo que falte de resistencia.
  cerca(balanceEn(p, { toxico1: 14, toxico2: 7 }, 0, hayDe(1, 1, 0, 0)), -1 - 1);
  cerca(balanceEn(p, { toxico1: 14 }, 0, hayDe(0, 1, 0, 0)), -1 - 2);
  // Todo junto, y con media cantidad de cada (control).
  const niveles = { fotosintesis: 14, toxico1: 7, toxico2: 0, nutriente1: 7, nutriente2: 14 };
  cerca(balanceEn(p, niveles, 500, todo), 2 + 4.5 - 1.5 - 3);
  cerca(balanceEn(p, niveles, 500, hayDe(0.5, 0.5, 0.5, 0.5)), 2 + 2.25 - 1.5 - 1.5);
});

test('balanceEn: coincide con lo que cambia la reserva en un ciclo', () => {
  const m = mudo({ ganancia: 4, mantenimiento: 1, costeCapacidad: 0.001, costeToxico: 2, gananciaNutriente: 3 });
  const niveles = { fotosintesis: 14, toxico1: 7, nutriente1: 4, nutriente2: 10 };
  const vivos = [NO, NE, SO, SE].map((casilla) => ({ casilla, i: poner(m, ...casilla, niveles, 100, { cap: 500 }) }));
  avanzar(m, 1);
  for (const { casilla: [f, c], i } of vivos) {
    cerca(m.energia[i] - 100, balanceEn(m.p, niveles, 500, sustanciasEn(m.p, f, c, m.n, m.m)));
  }
});

// --- Todo encendido ----------------------------------------------------------

test('contabilidad: con todo encendido la energía cuadra y las partes no pasan de sus totales', () => {
  for (const repartoSustancias of ['zonas', 'uniforme']) {
    const m = vivo({ repartoSustancias });
    repartirSustancias(m);
    const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
    for (let k = 0; k < 6; k++) {
      avanzar(m, 400);
      const c = m.cont;
      assert.ok(c.gastoToxicos >= 0 && c.gastoToxicos <= c.gastoFijo, `tóxicos ${c.gastoToxicos} de ${c.gastoFijo}`);
      assert.ok(c.ingresoNutrientes >= 0 && c.ingresoNutrientes <= c.ingreso, `nutrientes ${c.ingresoNutrientes} de ${c.ingreso}`);
      const esperado = sembrada + c.energiaRepuestos + c.ingreso + c.ingresoPresas
        - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos;
      const escala = Math.max(1, c.ingreso, c.gastoFijo, c.energiaRepuestos);
      assert.ok(Math.abs(energiaTotal(m) - esperado) <= 1e-9 * escala, `balance ${energiaTotal(m)} ≠ ${esperado}`);
      verificarEstado(m, `${repartoSustancias} t = ${m.t}`);
    }
    assert.ok(m.cont.gastoToxicos > 0);
    assert.ok(m.cont.ingresoNutrientes > 0);
    assert.ok(m.cont.nacimientos > 0);
  }
});

test('herencia: tras miles de ciclos, lo derivado de cada uno es lo de su cromosoma', () => {
  const m = vivo();
  repartirSustancias(m);
  comprobarCifras(m, 'al sembrar');
  for (let k = 0; k < 8; k++) {
    avanzar(m, 500);
    comprobarCifras(m, `tras ${m.t}`);
    assert.deepEqual(comprobarInvariantes(m), []);
  }
  assert.ok(m.cont.nacimientos > 100, `nacimientos ${m.cont.nacimientos}`);
  assert.ok(m.cont.muertesInanicion + m.cont.muertesDepredacion > 0, 'hubo muertes, y con ellas compactación');
  assert.ok(m.cont.cambiosLogrados > 0, 'hubo movimientos');
  const vivos = (campo, apagado) => m[campo].subarray(0, m.N).filter((v) => v !== apagado).length;
  const conAlgo = vivos('sinResistencia1', 1) + vivos('sinResistencia2', 1) + vivos('absorcion1', 0) + vivos('absorcion2', 0);
  assert.ok(conAlgo > 0, 'queda alguien con alguna de las capacidades de las sustancias');
});

test('herencia: con mutacionLetra = 0 la cría copia las resistencias y absorciones del progenitor', () => {
  const m = mudo({ costeToxico: 0, gananciaNutriente: 0 });
  const niveles = { toxico1: 9, toxico2: 2, nutriente1: 13, nutriente2: 5 };
  poner(m, ...SE, niveles, 800, { umbral: 100, reserva: 50 });
  avanzar(m, 100);
  assert.ok(m.cont.nacimientos > 3);
  for (let i = 0; i < m.N; i++) {
    const leidos = nivelesDe(m, i);
    for (const nombre of SUSTANCIAS) assert.equal(leidos[nombre], niveles[nombre], `${nombre} del organismo ${i}`);
  }
  verificarEstado(m);
});

test('guardar y restaurar: un mundo con sustancias continúa exactamente igual', () => {
  const a = vivo();
  repartirSustancias(a);
  avanzar(a, 1000);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
  assert.deepEqual(estado(b), estado(a), 'recién restaurado');
  const nacidos = a.cont.nacimientos;
  avanzar(a, 1000);
  avanzar(b, 1000);
  assert.ok(a.cont.nacimientos > nacidos, 'hubo nacimientos después de restaurar');
  assert.deepEqual(estado(b), estado(a));
  contCercana(b.cont, a.cont);
  comprobarCifras(b);
  verificarEstado(b);
});

test('determinismo: misma semilla y mismos parámetros con sustancias, mismo estado', () => {
  const a = vivo();
  const b = vivo();
  repartirSustancias(a);
  repartirSustancias(b);
  avanzar(a, 2000);
  avanzar(b, 700);
  avanzar(b, 1300);
  assert.deepEqual(estado(b), estado(a));
  contCercana(b.cont, a.cont);
});

// --- Apagado -----------------------------------------------------------------

test('apagado: sin sustancias, su coste, su ganancia y su reparto no cambian nada', () => {
  const apagadas = { toxicos: 0, nutrientes: 0 };
  const a = vivo(apagadas);
  const b = vivo({ ...apagadas, costeToxico: 77, gananciaNutriente: 33, repartoSustancias: 'uniforme' });
  avanzar(a, 2000);
  avanzar(b, 2000);
  assert.deepEqual(estado(b), estado(a));
  contCercana(b.cont, a.cont);
  assert.equal(a.cont.gastoToxicos, 0);
  assert.equal(a.cont.ingresoNutrientes, 0);
});

test('apagado: leer las sustancias no gasta azar (encendidas sin coste ni ganancia, todo igual)', () => {
  const a = vivo({ toxicos: 0, nutrientes: 0 });
  const b = vivo({ costeToxico: 0, gananciaNutriente: 0 });
  avanzar(a, 2000);
  avanzar(b, 2000);
  const comun = (m) => {
    const s = estado(m);
    for (const c of [...CAMPOS_CASILLA, ...CAMPOS_ORGANISMO]) delete s[c];
    return s;
  };
  assert.deepEqual(comun(b), comun(a));
  contCercana(b.cont, a.cont);
});

// --- La app: color por resistencias y entrada propia en el selector ------------

test('mapa: el color «resistencias» dice cuáles tiene cada organismo, y sin tóxicos no falla', () => {
  const m = vivo({ toxicos: 2 });
  const valores = new Float32Array(m.n * m.m);
  const de = (r1, r2) => {
    m.sinResistencia1[0] = 1 - r1 / 14;
    m.sinResistencia2[0] = 1 - r2 / 14;
    campoConRgb(m, 'resistencias', valores);
    return valores[m.celda[0]];
  };
  assert.deepEqual([de(0, 0), de(1, 0), de(0, 1), de(14, 5)], [0, 1, 2, 3]);
  assert.equal(ESCALAS_CAPACIDADES.resistencias.categorias.length, 4);
  const ocupadas = new Set(m.celda.slice(0, m.N));
  for (let c = 0; c < valores.length; c++) assert.equal(Number.isNaN(valores[c]), !ocupadas.has(c), `casilla ${c}`);
  const sin = vivo({ toxicos: 0, nutrientes: 0 });
  campoConRgb(sin, 'resistencias', valores);
  assert.equal(valores[sin.celda[0]], 0);
});

test('mapa: el fondo teñido distingue las cuatro zonas y no existe sin sustancias', () => {
  const p = { ...BASE8, toxicos: 2, nutrientes: 0, repartoSustancias: 'zonas' };
  const fondo = fondoSustancias(p, 2, 2);
  const colores = [0, 1, 2, 3].map((k) => [...fondo.slice(3 * k, 3 * k + 3)].join());
  assert.equal(new Set(colores).size, 4);
  assert.equal(new Set([0, 1, 2, 3].map((k) => [...fondoSustancias({ ...p, repartoSustancias: 'uniforme' }, 2, 2).slice(3 * k, 3 * k + 3)].join())).size, 1);
  assert.equal(fondoSustancias({ ...p, toxicos: 0 }, 2, 2), null);
});

const VARIANTE = '08-cromosoma-circular/sustancias';
const EXPERIMENTOS = new URL('../experimentos/', import.meta.url);

test('selector: la tercera parte tiene su opción y sus parámetros solo cambian lo previsto', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const opcion = html.match(new RegExp(`<option value="${VARIANTE}"[^>]*>`));
  assert.ok(opcion, 'la opción está en index.html');
  assert.ok(existsSync(new URL(opcion[0].match(/data-ficha="([^"#]+)#/)[1], EXPERIMENTOS)));
  const { semilla, parametros } = JSON.parse(readFileSync(new URL(`${VARIANTE}/parametros.json`, EXPERIMENTOS), 'utf8'));
  assert.equal(semilla, 3);
  assert.deepEqual(Object.keys(parametros).sort(), DEFINICIONES.map((d) => d.clave).sort());
  assert.deepEqual(validar(parametros), parametros);
  const distintos = Object.keys(BASE8).filter((k) => BASE8[k] !== parametros[k]).sort();
  assert.deepEqual(distintos, ['longitudCromosoma', 'mutacionLetra', 'toxicos']);
});

test('selector: la descripción de la tercera parte no cita archivos que falten', () => {
  const html = readFileSync(new URL(`${VARIANTE}/descripcion.html`, EXPERIMENTOS), 'utf8');
  assert.match(html, /<h3>/);
  assert.match(html, /class="resumen"/);
  const citados = [...html.matchAll(/\b(?:src|href)="([^"#][^"]*)"/g)].map((m) => m[1]).filter((r) => !/^[a-z]+:/i.test(r));
  assert.ok(citados.length >= 5, 'cita sus imágenes');
  for (const r of citados) assert.ok(existsSync(new URL(`${VARIANTE}/${r}`, EXPERIMENTOS)), r);
});
