// Tests de las capacidades que se añaden al cromosoma circular (experimento 8):
// ataque y defensa, movilidad y capacidad de reproducirse. Lo esperado sale de
// las reglas de la ampliación, no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CAPACIDADES_CROMOSOMA, activas, probabilidadDeCria, velocidadDeMovilidad, cifraMovilidad,
  nivelesDe, fallosDeCromosoma, tablaDeCodigo, probabilidadDelCodigo, textoDeLetras, nivelDe,
  letrasDeTexto, cromosomaDe,
} from '../js/motor/cromosoma.js';
import { crearMundo, sembrar, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { DEFINICIONES, porDefecto } from '../js/motor/parametros.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana, colocar } from './ayudas.js';

const BASE8 = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/parametros.json', import.meta.url))).parametros;

const L = 150;
const DOS32 = 4294967296;
const TODAS = ['fotosintesis', 'neutra', 'ataque', 'defensa', 'movilidad', 'reproduccion'];
// Con las de las sustancias (tercera parte; sus tests están en cromosoma-sustancias.test.js).
const CON_SUSTANCIAS = [...TODAS, 'toxico1', 'toxico2', 'nutriente1', 'nutriente2'];
// Y con los tipos de ataque 2 a 4 (sus tests están en cromosoma-tipos-ataque.test.js).
// Y con los genes que se leen del cromosoma (sus tests están en cromosoma-genes.test.js).
const TABLA_ENTERA = [...CON_SUSTANCIAS, 'ataque2', 'defensa2', 'ataque3', 'defensa3', 'ataque4', 'defensa4',
  'almacen', 'umbral', 'reserva', 'distancia', 'longevidad'];
const APAGADAS = { ataqueCromosoma: 'no', movilidadCromosoma: 'no', reproduccionCromosoma: 'no' };
const ENCENDIDAS = { ataqueCromosoma: 'si', movilidadCromosoma: 'si', reproduccionCromosoma: 'si' };

// Las secuencias de la tabla 0.
const SEC = {
  fotosintesis: '10241023100201103',
  neutra: '40120130211002031',
  ataque: '02140020011131230',
  defensa: '42101100103200123',
  movilidad: '12041303220100011',
  reproduccion: '12403101001213020',
};

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);

/** El código de la secuencia seguido de 13 letras que fallan todas: nivel 1. */
const soloCodigo = (s) => s.slice(0, 4) + [...s.slice(4)].map((c) => (c === '3' ? '2' : '3')).join('');

/**
 * Cromosoma de relleno '3' con los trozos dados, uno cada 30 letras. `niveles`
 * dice el nivel que tiene que tener cada capacidad (las que no se citan, 0): se
 * comprueba, para que ningún empalme con el relleno forme otro código.
 */
function crom(trozos, niveles) {
  const v = Array(L).fill('3');
  trozos.forEach((texto, t) => { for (let k = 0; k < texto.length; k++) v[30 * t + 5 + k] = texto[k]; });
  const s = v.join('');
  const letras = letrasDeTexto(s);
  const tabla = tablaDeCodigo(0);
  for (const nombre of TODAS) {
    assert.equal(nivelDe(letras, 0, L, tabla[nombre]), niveles[nombre] ?? 0, `${nombre} en el cromosoma construido`);
  }
  return s;
}

/** Mundo sin ingresos, gastos ni mortalidad, con cromosoma y crías idénticas. */
function mudo(extra = {}, semilla = 1) {
  return mundoMudo({
    columnas: 32, filas: 16, cromosoma: 'si', modoLuz: 'uniforme', inclinacion: 0,
    mutacionLetra: 0, poblacionArranque: 0, ...extra,
  }, semilla);
}

/** La base de la simulación corta: tablero pequeño, mucha luz y mucha mutación. */
function vivo(extra = {}, semilla = 7) {
  const m = crearMundo({
    ...BASE8, columnas: 32, filas: 16, poblacionArranque: 60, ganancia: 20,
    mutacionLetra: 0.02, mortalidad: 3.5e-5, ...ENCENDIDAS, ...extra,
  }, semilla);
  sembrar(m);
  return m;
}

/** Las cifras de cada vivo, contrastadas con lo que se lee de su cromosoma con `nivelDe`. */
function comprobarCifras(m, etiqueta = '') {
  const tabla = m.tablaCodigo;
  for (let i = 0; i < m.N; i++) {
    const nivel = (nombre) => nivelDe(m.cromosoma, i * m.largoCromosoma, m.largoCromosoma, tabla[nombre]);
    const de = `organismo ${i} ${etiqueta}`;
    cerca(m.fotosintesis[i], (100 * nivel('fotosintesis')) / 14);
    cerca(m.neutra[i], (100 * nivel('neutra')) / 14);
    cerca(m.ataque[i], m.p.ataqueCromosoma === 'si' ? (100 * nivel('ataque')) / 14 : 0);
    cerca(m.defensa[i], m.p.ataqueCromosoma === 'si' ? (100 * nivel('defensa')) / 14 : 0);
    if (m.p.movilidadCromosoma === 'si') {
      cerca(m.vel[i], (m.p.velocidadCromosoma * nivel('movilidad')) / 14);
      cerca(m.kv3[i], m.p.costeMovimiento * m.vel[i] ** 3);
    }
    if (m.p.reproduccionCromosoma === 'si') {
      const q = m.p.probCriaSinCodigo + (1 - m.p.probCriaSinCodigo) * (nivel('reproduccion') / 14);
      cerca(m.cria[i], (100 * nivel('reproduccion')) / 14);
      cerca(m.umbralCria[i], q * DOS32);
    }
    assert.deepEqual(fallosDeCromosoma(m, i), [], de);
  }
}

// --- Parámetros y listas -----------------------------------------------------

test('parámetros: los cinco nuevos existen y vienen apagados', () => {
  const esperados = {
    ataqueCromosoma: 'no', movilidadCromosoma: 'no', velocidadCromosoma: 0.5,
    reproduccionCromosoma: 'no', probCriaSinCodigo: 0.002,
  };
  for (const [clave, defecto] of Object.entries(esperados)) {
    const d = DEFINICIONES.find((x) => x.clave === clave);
    assert.ok(d, `falta ${clave}`);
    assert.equal(d.grupo, 'cromosoma', clave);
    assert.equal(d.defecto, defecto, clave);
    assert.equal(porDefecto()[clave], defecto, clave);
  }
});

test('activas: según lo encendido, en el orden de la tabla', () => {
  assert.deepEqual(CAPACIDADES_CROMOSOMA, TABLA_ENTERA);
  assert.deepEqual(activas(APAGADAS), ['fotosintesis', 'neutra']);
  assert.deepEqual(activas(porDefecto()), ['fotosintesis', 'neutra']);
  assert.deepEqual(activas(ENCENDIDAS), TODAS);
  assert.deepEqual(activas({ ...APAGADAS, ataqueCromosoma: 'si' }), ['fotosintesis', 'neutra', 'ataque', 'defensa']);
  assert.deepEqual(activas({ ...APAGADAS, movilidadCromosoma: 'si' }), ['fotosintesis', 'neutra', 'movilidad']);
  assert.deepEqual(activas({ ...APAGADAS, reproduccionCromosoma: 'si' }), ['fotosintesis', 'neutra', 'reproduccion']);
});

test('nivelesDe: solo las capacidades encendidas, de 0 a 14', () => {
  const texto = crom(TODAS.map((n) => (n === 'neutra' ? soloCodigo(SEC[n]) : SEC[n])).slice(0, 5), {
    fotosintesis: 14, neutra: 1, ataque: 14, defensa: 14, movilidad: 14,
  });
  const casos = [APAGADAS, ENCENDIDAS, { ...APAGADAS, ataqueCromosoma: 'si' }, { ...APAGADAS, movilidadCromosoma: 'si' }, { ...APAGADAS, reproduccionCromosoma: 'si' }];
  const todos = { fotosintesis: 14, neutra: 1, ataque: 14, defensa: 14, movilidad: 14, reproduccion: 0 };
  for (const extra of casos) {
    const m = mudo(extra);
    const i = colocar(m, 2, 2, genes({ cromosoma: texto }), 100);
    const niveles = nivelesDe(m, i);
    assert.deepEqual(Object.keys(niveles), activas(extra), JSON.stringify(extra));
    for (const nombre of activas(extra)) cerca(niveles[nombre], todos[nombre]);
  }
});

// --- Tabla del código --------------------------------------------------------

test('tabla: con 0, las seis secuencias fijadas', () => {
  const t = tablaDeCodigo(0);
  assert.deepEqual(Object.keys(t).sort(), [...TABLA_ENTERA].sort());
  for (const nombre of TODAS) {
    assert.ok(t[nombre] instanceof Uint8Array, nombre);
    assert.equal(textoDeLetras(t[nombre]), SEC[nombre], nombre);
  }
});

test('tabla: con 0, 1 y 2 las seis tienen las mismas letras en otro orden y la misma probabilidad', () => {
  const orden = (s) => s.split('').sort().join('');
  for (let semilla = 0; semilla <= 2; semilla++) {
    const t = tablaDeCodigo(semilla);
    const f = textoDeLetras(t.fotosintesis);
    for (const nombre of TODAS) {
      const s = textoDeLetras(t[nombre]);
      assert.equal(s.length, 17);
      assert.equal(orden(s.slice(0, 4)), orden(f.slice(0, 4)), `código de ${nombre}, semilla ${semilla}`);
      assert.equal(orden(s.slice(4)), orden(f.slice(4)), `nivel de ${nombre}, semilla ${semilla}`);
      cerca(probabilidadDelCodigo(t[nombre]), probabilidadDelCodigo(t.fotosintesis));
    }
  }
});

test('tabla: códigos distintos y ninguno dentro de otra secuencia, ni al revés (semillas 0 a 30)', () => {
  for (let semilla = 0; semilla <= 30; semilla++) {
    const t = tablaDeCodigo(semilla);
    const s = TODAS.map((n) => textoDeLetras(t[n]));
    assert.equal(new Set(s.map((x) => x.slice(0, 4))).size, 6, `códigos repetidos, semilla ${semilla}`);
    for (let a = 0; a < 6; a++) {
      for (let b = 0; b < 6; b++) {
        if (a === b) continue;
        const codigo = s[a].slice(0, 4);
        assert.ok(!s[b].includes(codigo), `semilla ${semilla}: el de ${TODAS[a]} dentro de ${TODAS[b]}`);
        assert.ok(![...s[b]].reverse().join('').includes(codigo), `semilla ${semilla}: el de ${TODAS[a]} dentro de ${TODAS[b]} al revés`);
      }
    }
  }
});

test('tabla: añadir capacidades no cambia la fotosíntesis de las semillas 1 a 6', () => {
  const antes = ['13021010322000023', '31010020110202011', '11200001002311000', '20001203021022001', '32020000101202000', '23220431111230110'];
  antes.forEach((s, k) => assert.equal(textoDeLetras(tablaDeCodigo(k + 1).fotosintesis), s, `semilla ${k + 1}`));
});

// --- Apagado -----------------------------------------------------------------

test('apagado: sin capacidad de reproducirse, mundo.cria y mundo.umbralCria son null', () => {
  const m = mudo();
  colocar(m, 2, 2, genes({ cromosoma: crom([SEC.reproduccion], { reproduccion: 14 }) }), 100);
  assert.equal(m.cria, null);
  assert.equal(m.umbralCria, null);
});

test('apagado: sin ataqueCromosoma nadie tiene ataque ni defensa ni se come a nadie', () => {
  const m = mudo({ frecuenciaAtaque: 1 });
  const a = colocar(m, 5, 5, genes({ cromosoma: crom([SEC.ataque, SEC.defensa], { ataque: 14, defensa: 14 }) }), 100);
  colocar(m, 5, 6, genes({ cromosoma: crom([], {}) }), 100);
  assert.equal(m.ataque[a], 0);
  assert.equal(m.defensa[a], 0);
  avanzar(m, 500);
  assert.equal(m.N, 2);
  assert.equal(m.cont.muertesDepredacion, 0);
  verificarEstado(m);
});

test('apagado: sin movilidadCromosoma la velocidad es la que se le dé, tenga lo que tenga el cromosoma', () => {
  const m = mudo();
  const i = colocar(m, 2, 2, genes({ cromosoma: crom([SEC.movilidad], { movilidad: 14 }), vel: 0.3 }), 100);
  const j = colocar(m, 2, 6, genes({ cromosoma: crom([], {}), vel: 0.3 }), 100);
  assert.equal(m.vel[i], 0.3);
  assert.equal(m.vel[j], 0.3);
});

// --- Ataque y defensa --------------------------------------------------------

/** Atacante y presa vecinos, con los cromosomas dados, probando todos los ciclos. */
function pelea(textoA, textoB, ciclos, extra = {}) {
  const m = mudo({ ataqueCromosoma: 'si', frecuenciaAtaque: 1, ...extra });
  const a = colocar(m, 5, 5, genes({ cromosoma: textoA }), 100);
  const b = colocar(m, 5, 6, genes({ cromosoma: textoB }), 100);
  const cifras = { ataque: m.ataque[a], defensaPresa: m.defensa[b] };
  avanzar(m, ciclos);
  return { m, cifras };
}

test('ataque entero contra presa sin defensa: se la come y gana su reserva por el aprovechamiento', () => {
  const { m, cifras } = pelea(crom([SEC.ataque], { ataque: 14 }), crom([], {}), 500);
  cerca(cifras.ataque, 100);
  assert.equal(cifras.defensaPresa, 0);
  assert.equal(m.cont.muertesDepredacion, 1);
  assert.equal(m.N, 1);
  cerca(m.cont.ingresoPresas, m.p.aprovechamientoPresa * 100);
  cerca(m.energia[0], 100 + m.p.aprovechamientoPresa * 100);
  verificarEstado(m);
});

test('ataque: el atacante no pasa de su capacidad', () => {
  const m = mudo({ ataqueCromosoma: 'si', frecuenciaAtaque: 1, aprovechamientoPresa: 1 });
  colocar(m, 5, 5, genes({ cromosoma: crom([SEC.ataque], { ataque: 14 }), cap: 120 }), 100);
  colocar(m, 5, 6, genes({ cromosoma: crom([], {}) }), 100);
  avanzar(m, 500);
  assert.equal(m.cont.muertesDepredacion, 1);
  cerca(m.energia[0], 120);
});

test('ataque 14 contra defensa 14: no es estrictamente mayor y nunca se la come', () => {
  const { m, cifras } = pelea(crom([SEC.ataque], { ataque: 14 }), crom([SEC.defensa], { defensa: 14 }), 2000);
  cerca(cifras.ataque, 100);
  cerca(cifras.defensaPresa, 100);
  assert.equal(m.N, 2);
  assert.equal(m.cont.muertesDepredacion, 0);
  assert.equal(m.cont.ingresoPresas, 0);
  assert.ok(m.cont.encuentros > 0, 'llegó a encontrarla');
});

test('ataque parcial (solo el código, nivel 1): basta contra defensa 0 y no contra defensa 1', () => {
  const atacante = crom([soloCodigo(SEC.ataque)], { ataque: 1 });
  const sin = pelea(atacante, crom([], {}), 500);
  cerca(sin.cifras.ataque, 100 / 14);
  assert.equal(sin.m.cont.muertesDepredacion, 1);
  const con = pelea(atacante, crom([soloCodigo(SEC.defensa)], { defensa: 1 }), 2000);
  cerca(con.cifras.defensaPresa, 100 / 14);
  assert.equal(con.m.cont.muertesDepredacion, 0);
});

// --- Movilidad ---------------------------------------------------------------

test('movilidad: la velocidad sale del cromosoma, no de genes.vel', () => {
  for (const velocidadCromosoma of [0.5, 2]) {
    const m = mudo({ movilidadCromosoma: 'si', velocidadCromosoma, costeMovimiento: 0.001 });
    const casos = [
      [crom([SEC.movilidad], { movilidad: 14 }), 14],
      [crom([soloCodigo(SEC.movilidad)], { movilidad: 1 }), 1],
      [crom([], {}), 0],
    ];
    casos.forEach(([texto, nivel], k) => {
      const i = colocar(m, 3, 4 * k, genes({ cromosoma: texto, vel: 0.3 }), 100);
      cerca(m.vel[i], (velocidadCromosoma * nivel) / 14);
      cerca(m.kv3[i], 0.001 * m.vel[i] ** 3);
      cerca(cifraMovilidad(m, i), (100 * nivel) / 14);
      cerca(velocidadDeMovilidad(m.p, (100 * nivel) / 14), (velocidadCromosoma * nivel) / 14);
    });
    assert.equal(m.vel[0], velocidadCromosoma);
    assert.equal(m.vel[2], 0);
    verificarEstado(m);
  }
});

test('movilidad: la velocidad de la cría sale de su cromosoma mutado, no de la del progenitor', () => {
  // Con mutacionLetra = 1 la cría es un cromosoma nuevo, casi siempre sin el código.
  let crias = 0;
  let distintas = 0;
  for (let semilla = 1; semilla <= 10; semilla++) {
    const m = mudo({ movilidadCromosoma: 'si', mutacionLetra: 1, sigmaVelocidad: 0.3 }, semilla);
    const texto = crom([SEC.movilidad], { movilidad: 14 });
    colocar(m, 8, 8, genes({ cromosoma: texto, umbral: 100, reserva: 50 }), 200);
    avanzar(m, 1);
    for (let i = 0; i < m.N; i++) {
      if (cromosomaDe(m, i) === texto) continue;
      crias++;
      if (m.vel[i] !== 0.5) distintas++;
    }
    comprobarCifras(m, `semilla ${semilla}`);
    verificarEstado(m);
  }
  assert.ok(crias >= 8, `crías ${crias}`);
  assert.ok(distintas >= 8, `con velocidad distinta de la del progenitor: ${distintas}`);
});

test('movilidad: con mutacionLetra = 0 la cría tiene la velocidad de su cromosoma aunque haya sigmaVelocidad', () => {
  const m = mudo({ movilidadCromosoma: 'si', sigmaVelocidad: 0.3 });
  colocar(m, 8, 8, genes({ cromosoma: crom([soloCodigo(SEC.movilidad)], { movilidad: 1 }), umbral: 100, reserva: 50 }), 800);
  avanzar(m, 100);
  assert.ok(m.cont.nacimientos > 3);
  for (let i = 0; i < m.N; i++) cerca(m.vel[i], 0.5 / 14);
  verificarEstado(m);
});

// --- Reproducción ------------------------------------------------------------

test('probabilidadDeCria: de probCriaSinCodigo (cifra 0) a 1 (cifra 100), en línea recta', () => {
  for (const q0 of [0, 0.002, 0.01, 0.5, 1]) {
    const p = { probCriaSinCodigo: q0 };
    cerca(probabilidadDeCria(p, 0), q0);
    cerca(probabilidadDeCria(p, 100), 1);
    for (const cifra of [100 / 14, 25, 50, 90]) cerca(probabilidadDeCria(p, cifra), q0 + (1 - q0) * cifra / 100);
  }
});

test('reproducción: la cifra y la probabilidad salen del nivel', () => {
  const m = mudo({ reproduccionCromosoma: 'si', probCriaSinCodigo: 0.01 });
  const casos = [
    [crom([SEC.reproduccion], { reproduccion: 14 }), 14],
    [crom([soloCodigo(SEC.reproduccion)], { reproduccion: 1 }), 1],
    [crom([], {}), 0],
  ];
  casos.forEach(([texto, nivel], k) => {
    const i = colocar(m, 3, 4 * k, genes({ cromosoma: texto }), 100);
    cerca(m.cria[i], (100 * nivel) / 14);
    cerca(m.umbralCria[i], (0.01 + 0.99 * nivel / 14) * DOS32);
  });
  verificarEstado(m);
});

/** Un organismo con fotosíntesis entera, luz de sobra y la reserva ya por encima de su umbral. */
function candidato(conCodigo, extra, semilla = 1) {
  const m = mudo({ reproduccionCromosoma: 'si', ganancia: 4, ...extra }, semilla);
  const texto = conCodigo
    ? crom([SEC.fotosintesis, SEC.reproduccion], { fotosintesis: 14, reproduccion: 14 })
    : crom([SEC.fotosintesis], { fotosintesis: 14 });
  colocar(m, 8, 8, genes({ cromosoma: texto, cap: 500, umbral: 180, reserva: 70 }), 200);
  return m;
}

test('reproducción: con probCriaSinCodigo = 0 y sin el código no cría nunca; con la secuencia entera, enseguida', () => {
  const sin = candidato(false, { probCriaSinCodigo: 0 });
  avanzar(sin, 5000);
  assert.ok(sin.energia[0] > 180);
  assert.equal(sin.cont.nacimientos, 0);
  assert.equal(sin.N, 1);
  const con = candidato(true, { probCriaSinCodigo: 0 });
  avanzar(con, 1);
  assert.equal(con.cont.nacimientos, 1);
  verificarEstado(con);
});

test('reproducción: con probCriaSinCodigo = 0,01 y sin el código, el primer hijo tarda unos 100 ciclos', () => {
  const semillas = 60;
  let suma = 0;
  for (let semilla = 1; semilla <= semillas; semilla++) {
    const m = candidato(false, { probCriaSinCodigo: 0.01 }, semilla);
    let t = 0;
    while (m.cont.nacimientos === 0 && t < 2000) { avanzar(m, 1); t++; }
    assert.ok(m.cont.nacimientos > 0, `semilla ${semilla}: ni un hijo en 2000 ciclos`);
    suma += t;
  }
  const media = suma / semillas;
  assert.ok(media > 40 && media < 250, `media ${media}`);
});

// --- Todo encendido ----------------------------------------------------------

test('encendido: tras sembrar y avanzar, las cifras de cada uno son las de su cromosoma', () => {
  const m = vivo();
  comprobarCifras(m, 'al sembrar');
  assert.deepEqual(comprobarInvariantes(m), []);
  const nacidosAntes = m.cont.nacimientos;
  for (let k = 0; k < 8; k++) {
    avanzar(m, 500);
    comprobarCifras(m, `tras ${m.t}`);
    assert.deepEqual(comprobarInvariantes(m), []);
  }
  assert.ok(m.N > 0);
  assert.ok(m.cont.nacimientos > nacidosAntes + 50, `nacimientos ${m.cont.nacimientos}`);
  assert.ok(m.cont.clonados > 0, 'la reposición del arranque ha puesto clones');
  assert.ok(m.cont.muertesDepredacion > 0, 'ha habido depredación');
});

test('encendido: misma semilla y mismos parámetros, mismo estado', () => {
  const a = vivo();
  const b = vivo();
  avanzar(a, 3000);
  avanzar(b, 1000);
  avanzar(b, 2000);
  assert.equal(b.N, a.N);
  assert.deepEqual(Array.from(b.azar), Array.from(a.azar));
  assert.deepEqual(instantanea(b), instantanea(a));
  contCercana(b.cont, a.cont);
});

test('encendido: guardar a mitad y restaurar continúa exactamente igual', () => {
  const a = vivo();
  avanzar(a, 2000);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
  const extras = (m) => ({
    ...instantanea(m),
    cromosoma: Array.from(m.cromosoma.subarray(0, m.N * m.largoCromosoma)),
    fundador: Array.from(m.fundador.subarray(0, m.N)),
    cria: Array.from(m.cria.subarray(0, m.N)),
    umbralCria: Array.from(m.umbralCria.subarray(0, m.N)),
  });
  assert.deepEqual(extras(b), extras(a), 'recién restaurado');
  const nacidos = a.cont.nacimientos;
  avanzar(a, 2000);
  avanzar(b, 2000);
  assert.ok(a.cont.nacimientos > nacidos, 'hubo nacimientos después de restaurar');
  assert.deepEqual(extras(b), extras(a));
  contCercana(b.cont, a.cont);
  comprobarCifras(b);
  verificarEstado(b);
});

// ---------------------------------------------------------------- La entrada propia en el selector de la app
// La segunda parte tiene su opción en el selector: `08-cromosoma-circular/capacidades`, con sus
// parámetros y su descripción en esa subcarpeta.

{
  const { readFileSync, existsSync } = await import('node:fs');
  const { DEFINICIONES, validar } = await import('../js/motor/parametros.js');
  const raizExperimentos = new URL('../experimentos/', import.meta.url);
  const VARIANTE = '08-cromosoma-circular/capacidades';
  const leerJson = (ruta) => JSON.parse(readFileSync(new URL(ruta, raizExperimentos), 'utf8'));

  test('selector: la segunda parte del experimento 8 tiene su opción, con la ficha a la que apunta', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const opcion = html.match(new RegExp(`<option value="${VARIANTE}"[^>]*>`));
    assert.ok(opcion, 'la opción está en index.html');
    const ficha = opcion[0].match(/data-ficha="([^"#]+)#/);
    assert.ok(ficha, 'lleva data-ficha con un apartado');
    assert.ok(existsSync(new URL(ficha[1], raizExperimentos)), ficha[1]);
  });

  test('selector: los parámetros de la segunda parte están completos y solo cambian lo previsto', () => {
    const datos = leerJson(`${VARIANTE}/parametros.json`);
    assert.ok(Number.isInteger(datos.semilla) && datos.semilla >= 0, 'semilla');
    assert.deepEqual(Object.keys(datos.parametros).sort(), DEFINICIONES.map((d) => d.clave).sort());
    assert.deepEqual(validar(datos.parametros), datos.parametros);
    const base = leerJson('08-cromosoma-circular/parametros.json').parametros;
    const distintos = Object.keys(base).filter((k) => base[k] !== datos.parametros[k]).sort();
    assert.deepEqual(distintos, ['ataqueCromosoma', 'columnas', 'filas', 'longitudCromosoma', 'mortalidad',
      'movilidadCromosoma', 'poblacionArranque', 'reproduccionCromosoma']);
    assert.equal(datos.parametros.ataqueCromosoma, 'si');
    assert.equal(datos.parametros.movilidadCromosoma, 'si');
    assert.equal(datos.parametros.reproduccionCromosoma, 'si');
  });

  test('selector: la descripción de la segunda parte no cita archivos que falten', () => {
    const html = readFileSync(new URL(`${VARIANTE}/descripcion.html`, raizExperimentos), 'utf8');
    assert.match(html, /<h3>/, 'empieza con un título');
    assert.match(html, /class="resumen"/, 'lleva el resumen');
    const citados = [...html.matchAll(/\b(?:src|href)="([^"#][^"]*)"/g)].map((m) => m[1]).filter((r) => !/^[a-z]+:/i.test(r));
    assert.ok(citados.length >= 5, 'cita sus imágenes');
    for (const r of citados) assert.ok(existsSync(new URL(`${VARIANTE}/${r}`, raizExperimentos)), r);
  });
}
