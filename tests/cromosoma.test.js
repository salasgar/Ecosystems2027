// Tests del cromosoma circular (experimento 8). Lo esperado sale de la ficha
// experimentos/08-cromosoma-circular/EXPERIMENTO.md, no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LETRAS, FRECUENCIAS, LARGO_CODIGO, LARGO_NIVEL, NIVEL_MAXIMO, PRIMA_MINIMA, CIFRA_POR_NIVEL,
  letraAlAzar, letrasDeTexto, textoDeLetras, tablaDeCodigo, probabilidadDelCodigo,
  nivelDe, posicionDe, nivelViable, mutarCromosoma, cromosomaDe, nivelFotosintesis, nivelNeutra,
  distanciaGenetica, distanciaAlAzar,
} from '../js/motor/cromosoma.js';
import { crearMundo, sembrar, recalcularDerivados, reponerArranque } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar } from '../js/motor/azar.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { validar, porDefecto } from '../js/motor/parametros.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana, colocar, energiaTotal } from './ayudas.js';

const BASE8 = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/parametros.json', import.meta.url))).parametros;

// Las secuencias de la ficha.
const FOTO = '10241023100201103';
const NEUTRA = '40120130211002031';
const L = 150;
const FREC = [0.40, 0.30, 0.20, 0.09, 0.01];

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);

/** Cromosoma de `largo` letras con relleno (sin códigos) y los trozos dados puestos en sus posiciones (dando la vuelta). */
function crom(trozos = [], largo = L, relleno = '3') {
  const v = Array(largo).fill(relleno);
  for (const [pos, texto] of trozos) for (let k = 0; k < texto.length; k++) v[(pos + k) % largo] = texto[k];
  return v.join('');
}

/** Lectura ingenua de la regla de la nota. */
function nivelIngenuo(texto, secuencia) {
  const n = texto.length;
  let mejor = 0;
  for (let i = 0; i < n; i++) {
    const leida = Array.from({ length: 17 }, (_, k) => texto[(i + k) % n]);
    if (leida.slice(0, 4).join('') !== secuencia.slice(0, 4)) continue;
    let puntos = 1, prima = 1;
    for (let k = 4; k < 17 && prima >= 0.01; k++) {
      if (leida[k] === secuencia[k]) puntos += prima;
      else prima *= 0.5;
    }
    mejor = Math.max(mejor, puntos);
  }
  return mejor;
}

const nivel = (texto, secuencia = FOTO) => nivelDe(letrasDeTexto(texto), 0, texto.length, letrasDeTexto(secuencia));

/** Las 13 letras de nivel, falladas en las posiciones indicadas. */
function nivelCon(fallos) {
  return FOTO.slice(4).split('').map((c, k) => (fallos.includes(k) ? (c === '3' ? '2' : '3') : c)).join('');
}

function mundo8(extra = {}, semilla = 1) {
  return crearMundo({ ...BASE8, columnas: 24, filas: 16, poblacionArranque: 40, ...extra }, semilla);
}

function mudo8(extra = {}, semilla = 1) {
  return mundoMudo({ cromosoma: 'si', modoLuz: 'uniforme', inclinacion: 0, ...extra }, semilla);
}

const todos = (m) => Array.from({ length: m.N }, (_, i) => i);
const cromosomas = (m) => todos(m).map((i) => cromosomaDe(m, i));

// --- Nivel ------------------------------------------------------------------

test('nivel: constantes de la ficha', () => {
  assert.equal(LETRAS, 5);
  assert.deepEqual(FRECUENCIAS, FREC);
  assert.equal(LARGO_CODIGO, 4);
  assert.equal(LARGO_NIVEL, 13);
  assert.equal(NIVEL_MAXIMO, 14);
  assert.equal(PRIMA_MINIMA, 0.01);
  assert.equal(CIFRA_POR_NIVEL, 100 / 14);
});

test('nivel: el ejemplo de la nota vale 6,25', () => {
  assert.equal(nivel(crom([[20, '10241043100101103']])), 6.25);
});

test('nivel: sin código 0, solo el código 1, las 17 letras 14', () => {
  assert.equal(nivel(crom()), 0);
  assert.equal(nivel(crom([[5, '102']])), 0, 'código incompleto');
  assert.equal(nivel(crom([[5, '1034' + FOTO.slice(4)]])), 0, 'código con un fallo');
  assert.equal(nivel(crom([[5, '1024' + nivelCon([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])]])), 1);
  assert.equal(nivel(crom([[5, FOTO]])), 14);
});

test('nivel: cada fallo deja la prima en la mitad', () => {
  for (let f = 1; f <= 6; f++) {
    const fallos = Array.from({ length: f }, (_, k) => k); // los f primeros
    assert.equal(nivel(crom([[0, '1024' + nivelCon(fallos)]])), 1 + (13 - f) / 2 ** f, `${f} fallos`);
  }
  assert.equal(nivel(crom([[0, '1024' + nivelCon([12])]])), 13, 'fallar la última no quita prima a las anteriores');
});

test('nivel: a la séptima letra fallada se deja de contar', () => {
  // Siete fallos seguidos y seis aciertos detrás: no suman nada.
  assert.equal(nivel(crom([[0, '1024' + nivelCon([0, 1, 2, 3, 4, 5, 6])]])), 1);
  // Seis fallos y siete aciertos: 1 + 7/64.
  assert.equal(nivel(crom([[0, '1024' + nivelCon([0, 1, 2, 3, 4, 5])]])), 1 + 7 / 64);
});

test('nivel: el cromosoma es circular', () => {
  for (const pos of [L - 1, L - 2, L - 3, L - 4, L - 10, L - 16]) {
    const t = crom([[pos, FOTO]]);
    assert.equal(nivel(t), 14, `gen que empieza en ${pos}`);
    assert.equal(posicionDe(letrasDeTexto(t), 0, L, letrasDeTexto(FOTO)), pos);
  }
  assert.equal(posicionDe(letrasDeTexto(crom()), 0, L, letrasDeTexto(FOTO)), -1);
});

test('nivel: lee solo el trozo del array que ocupa el cromosoma', () => {
  const tres = letrasDeTexto(crom([], L) + crom([[L - 3, FOTO]]) + crom([], L));
  const s = letrasDeTexto(FOTO);
  assert.equal(nivelDe(tres, 0, L, s), 0);
  assert.equal(nivelDe(tres, L, L, s), 14);
  assert.equal(nivelDe(tres, 2 * L, L, s), 0);
});

test('nivel: con dos copias vale la de más nivel, en cualquier orden', () => {
  const mala = '10241043100101103'; // 6,25
  assert.equal(nivel(crom([[10, mala], [80, FOTO]])), 14);
  assert.equal(nivel(crom([[10, FOTO], [80, mala]])), 14);
  assert.equal(nivel(crom([[10, mala], [80, '1024' + nivelCon([0, 1, 2, 3, 4, 5, 6])]])), 6.25);
});

test('nivel: solo se lee hacia delante', () => {
  const alReves = FOTO.split('').reverse().join('');
  const t = crom([[30, alReves]]);
  assert.equal(nivel(t), nivelIngenuo(t, FOTO));
  assert.ok(nivel(t) < 14);
});

test('nivel: coincide con una lectura ingenua en cromosomas al azar y con genes estropeados', () => {
  const est = crearAzar(7);
  let conCodigo = 0;
  for (let r = 0; r < 600; r++) {
    const largo = r % 3 === 0 ? 20 : L;
    const v = Array.from({ length: largo }, () => letraAlAzar(est));
    if (r % 2 === 0) { // se inserta un gen con algunos cambios
      const pos = (r * 37) % largo;
      const s = r % 4 === 0 ? FOTO : NEUTRA;
      for (let k = 0; k < 17; k++) v[(pos + k) % largo] = k >= 4 && letraAlAzar(est) === 0 ? letraAlAzar(est) : Number(s[k]);
    }
    const t = v.join('');
    for (const s of [FOTO, NEUTRA]) {
      const esperado = nivelIngenuo(t, s);
      assert.equal(nivel(t, s), esperado, `${s} en ${t}`);
      if (esperado > 0) conCodigo++;
    }
  }
  assert.ok(conCodigo > 300);
});

test('nivel viable: 28,28/ganancia con la base', () => {
  cerca(nivelViable(BASE8, 500), 28.28 / 4);
});

// --- Tabla del código -------------------------------------------------------

test('tabla: con 0, las secuencias de la ficha', () => {
  const t = tablaDeCodigo(0);
  assert.equal(textoDeLetras(t.fotosintesis), FOTO);
  assert.equal(textoDeLetras(t.neutra), NEUTRA);
  cerca(probabilidadDelCodigo(t.fotosintesis), 0.3 * 0.4 * 0.2 * 0.01);
  cerca(probabilidadDelCodigo(t.neutra), 0.3 * 0.4 * 0.2 * 0.01);
});

test('tabla: mismas letras en otro orden y ningún código dentro de la otra secuencia (semillas 0 a 30)', () => {
  const orden = (s) => s.split('').sort().join('');
  const vistas = new Set();
  for (let semilla = 0; semilla <= 30; semilla++) {
    const t = tablaDeCodigo(semilla);
    const f = textoDeLetras(t.fotosintesis), n = textoDeLetras(t.neutra);
    vistas.add(f);
    assert.equal(f.length, 17);
    assert.equal(n.length, 17);
    assert.equal(orden(n.slice(0, 4)), orden(f.slice(0, 4)), `código, semilla ${semilla}`);
    assert.equal(orden(n.slice(4)), orden(f.slice(4)), `nivel, semilla ${semilla}`);
    for (const [codigo, otra] of [[f.slice(0, 4), n], [n.slice(0, 4), f]]) {
      assert.ok(!otra.includes(codigo), `semilla ${semilla}: ${codigo} en ${otra}`);
      assert.ok(!otra.split('').reverse().join('').includes(codigo), `semilla ${semilla}: ${codigo} en ${otra} al revés`);
    }
  }
  assert.ok(vistas.size > 25, 'semillas distintas dan secuencias distintas');
});

test('tabla: misma semilla, misma tabla; y no toca el generador del mundo', () => {
  assert.deepEqual(tablaDeCodigo(12345), tablaDeCodigo(12345));
  const m = mundo8();
  const antes = Array.from(m.azar);
  tablaDeCodigo(987654);
  assert.deepEqual(Array.from(m.azar), antes);
  assert.deepEqual(Array.from(mundo8({ semillaCodigo: 424242 }).azar), antes);
});

// --- Letras y mutación ------------------------------------------------------

test('letras al azar: 40/30/20/9/1', () => {
  const est = crearAzar(3);
  const n = 200000, cuenta = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) cuenta[letraAlAzar(est)]++;
  for (let l = 0; l < 5; l++) {
    const sigma = Math.sqrt(FREC[l] * (1 - FREC[l]) / n);
    assert.ok(Math.abs(cuenta[l] / n - FREC[l]) < 5 * sigma, `letra ${l}: ${cuenta[l] / n}`);
  }
});

test('mutación: con mu = 0 no cambia nada ni gasta azar', () => {
  const est = crearAzar(3);
  const antes = Array.from(est);
  const v = letrasDeTexto(crom([[0, FOTO]]));
  const copia = v.slice();
  assert.equal(mutarCromosoma(v, 0, L, 0, est), 0);
  assert.deepEqual(v, copia);
  assert.deepEqual(Array.from(est), antes);
});

test('mutación: con mu = 1 se resortean todas las letras, y devuelve las que quedan distintas', () => {
  const est = crearAzar(5);
  const cuenta = [0, 0, 0, 0, 0];
  const R = 400;
  for (let r = 0; r < R; r++) {
    const v = new Uint8Array(3 * L).fill(4);
    const cambios = mutarCromosoma(v, L, L, 1, est);
    let distintas = 0;
    for (let k = 0; k < 3 * L; k++) {
      if (k < L || k >= 2 * L) assert.equal(v[k], 4, 'no toca fuera del cromosoma');
      else { cuenta[v[k]]++; if (v[k] !== 4) distintas++; }
    }
    assert.equal(cambios, distintas);
  }
  for (let l = 0; l < 5; l++) assert.ok(Math.abs(cuenta[l] / (R * L) - FREC[l]) < 0.01, `letra ${l}`);
});

test('mutación: la tasa por posición es mu · (1 − f de la letra que había), también en los extremos', () => {
  const est = crearAzar(11);
  const mu = 0.05, R = 40000;
  for (const [letra, f] of [[4, 0.01], [0, 0.40]]) {
    const porPos = new Array(40).fill(0);
    let total = 0;
    for (let r = 0; r < R; r++) {
      const v = new Uint8Array(40).fill(letra);
      const cambios = mutarCromosoma(v, 0, 40, mu, est);
      let d = 0;
      for (let k = 0; k < 40; k++) if (v[k] !== letra) { porPos[k]++; d++; }
      assert.equal(cambios, d);
      total += d;
    }
    const p = mu * (1 - f);
    assert.ok(Math.abs(total / (R * 40) - p) < 0.02 * p, `media ${total / (R * 40)} ≠ ${p}`);
    for (const k of [0, 1, 20, 38, 39]) assert.ok(Math.abs(porPos[k] / R - p) < 6 * Math.sqrt(p / R), `posición ${k}: ${porPos[k] / R}`);
  }
});

// --- Traducción al motor ----------------------------------------------------

test('traducción: las cifras salen del cromosoma; ataque y defensa valen 0', () => {
  const m = mudo8();
  const texto = crom([[L - 5, '10241043100101103'], [50, NEUTRA]]);
  const i = colocar(m, 2, 2, genes({ cromosoma: texto, ataque: 30, defensa: 30, fotosintesis: 40 }), 100);
  assert.equal(cromosomaDe(m, i), texto);
  cerca(m.fotosintesis[i], (100 * nivelIngenuo(texto, FOTO)) / 14);
  cerca(m.neutra[i], (100 * nivelIngenuo(texto, NEUTRA)) / 14);
  cerca(nivelFotosintesis(m, i), 6.25);
  cerca(nivelNeutra(m, i), 14);
  assert.equal(m.ataque[i], 0);
  assert.equal(m.defensa[i], 0);
  assert.equal(m.fundador[i], 0);
  assert.equal(m.nFundadores, 1);
  const j = colocar(m, 2, 4, genes({ cromosoma: letrasDeTexto(texto), fundador: 0 }), 100);
  assert.equal(cromosomaDe(m, j), texto);
  assert.equal(m.fundador[j], 0);
  assert.equal(m.nFundadores, 1);
  const k = colocar(m, 2, 6, genes(), 100);
  assert.match(cromosomaDe(m, k), /^[0-4]{150}$/);
  assert.equal(m.fundador[k], 1);
  assert.equal(m.nFundadores, 2);
  verificarEstado(m);
});

test('traducción: con luz uniforme recibe ganancia/2 · nivel/14 por ciclo; la capacidad sin efecto no da nada', () => {
  const m = mudo8({ ganancia: 4 });
  const casos = [
    [crom([[0, FOTO]]), 14],
    [crom([[L - 2, '10241043100101103']]), 6.25],
    [crom([[7, '1024' + nivelCon([0, 1, 2, 3, 4, 5, 6])]]), 1],
    [crom([[7, NEUTRA]]), 0],
    [crom(), 0],
  ];
  casos.forEach(([texto], k) => colocar(m, 3, 3 * k, genes({ cromosoma: texto }), 100));
  avanzar(m, 1);
  casos.forEach(([, n], k) => cerca(m.energia[k], 100 + 2 * n / 14));
  avanzar(m, 49);
  casos.forEach(([, n], k) => cerca(m.energia[k], 100 + 100 * n / 14));
  cerca(m.cont.ingreso, casos.reduce((a, [, n]) => a + 100 * n / 14, 0));
});

// --- Herencia ----------------------------------------------------------------

/** Mundo con varios fundadores de nivel 14 (cromosomas distintos) que crían. */
function cria(extra, semilla = 2) {
  const m = mundo8({ poblacionArranque: 0, mortalidad: 0, ...extra }, semilla);
  const textos = [];
  for (let k = 0; k < 4; k++) {
    const t = crom([[10 * k, FOTO], [90, NEUTRA.slice(0, 6 + k)]], L, String(k === 1 ? 2 : k === 2 ? 0 : 3));
    textos.push(t);
    colocar(m, 8, 6 * k, genes({ cromosoma: t, cap: 500, umbral: 180, reserva: 70 }), 180);
  }
  return { m, textos };
}

test('herencia: con mutacionLetra = 0 la cría lleva el cromosoma y el fundador del progenitor', () => {
  const { m, textos } = cria({ mutacionLetra: 0 });
  avanzar(m, 1500);
  assert.ok(m.cont.nacimientos > 50, `nacimientos ${m.cont.nacimientos}`);
  for (let i = 0; i < m.N; i++) assert.equal(cromosomaDe(m, i), textos[m.fundador[i]], `organismo ${i}`);
  assert.equal(m.nFundadores, 4);
  verificarEstado(m);
});

test('herencia: sin herencia (control) las crías no se parecen al progenitor', () => {
  const { m, textos } = cria({ herenciaCromosoma: 'no' });
  let suma = 0, n = 0;
  const vistos = new Set(textos);
  for (let k = 0; k < 40; k++) {
    avanzar(m, 40);
    for (let i = 0; i < m.N; i++) {
      const t = cromosomaDe(m, i);
      if (vistos.has(t)) continue;
      vistos.add(t);
      const padre = textos[m.fundador[i]]; // los que crían son los fundadores (nivel 14)
      let d = 0;
      for (let q = 0; q < L; q++) if (t[q] !== padre[q]) d++;
      suma += d / L;
      n++;
    }
    verificarEstado(m);
  }
  assert.ok(n > 8, `crías observadas ${n}`);
  // Distancia esperada de un cromosoma al azar a uno dado: 1 − frecuencia de cada letra del dado.
  let esperada = 0;
  for (const t of textos) for (const c of t) esperada += 1 - FREC[Number(c)];
  esperada /= 4 * L;
  assert.ok(Math.abs(suma / n - esperada) < 0.07, `distancia ${suma / n}, esperada ≈ ${esperada}`);
});

test('herencia: con mucha mutación y mortalidad, las cifras de cada uno son siempre las de su cromosoma', () => {
  const { m } = cria({ mutacionLetra: 0.02, mortalidad: 2e-4 }, 4);
  for (let k = 0; k < 6; k++) {
    avanzar(m, 300);
    for (let i = 0; i < m.N; i++) {
      const t = cromosomaDe(m, i);
      cerca(m.fotosintesis[i], (100 * nivelIngenuo(t, FOTO)) / 14);
      cerca(m.neutra[i], (100 * nivelIngenuo(t, NEUTRA)) / 14);
      assert.equal(m.ataque[i], 0);
      assert.equal(m.defensa[i], 0);
    }
    verificarEstado(m, `k=${k}`);
  }
  assert.ok(m.cont.nacimientos > 100);
  assert.ok(m.cont.muertesAzar + m.cont.muertesInanicion > 0, 'hubo muertes (compactación)');
  assert.ok(new Set(cromosomas(m)).size > 4);
});

test('distancia genética: fracción de posiciones distintas; entre dos al azar 70,2 %', () => {
  cerca(distanciaAlAzar(), 1 - (0.16 + 0.09 + 0.04 + 0.0081 + 0.0001));
  const m = mundo8({ poblacionArranque: 80 });
  sembrar(m);
  let suma = 0, pares = 0;
  for (let i = 0; i < m.N; i++) {
    for (let j = i + 1; j < m.N; j++) { suma += distanciaGenetica(m, i, j); pares++; }
  }
  assert.ok(Math.abs(suma / pares - 0.7018) < 0.01, `media ${suma / pares}`);
  assert.equal(distanciaGenetica(m, 3, 3), 0);
});

// --- Reposición --------------------------------------------------------------

test('reposición: al sembrar hay poblacionArranque organismos al azar, todos fundadores distintos y sin clones', () => {
  const m = mundo8();
  sembrar(m);
  assert.equal(m.N, 40);
  assert.equal(m.cont.repuestos, 40);
  assert.equal(m.cont.clonados, 0);
  assert.equal(m.nFundadores, 40);
  assert.equal(new Set(m.fundador.subarray(0, m.N)).size, 40);
  cerca(m.cont.energiaRepuestos, 40 * 180);
  for (let i = 0; i < m.N; i++) {
    cerca(m.energia[i], 180);
    cerca(m.cap[i], 500);
    cerca(m.umbral[i], 180);
    cerca(m.reserva[i], 70);
    assert.equal(m.vel[i], 0);
  }
  verificarEstado(m);
});

test('reposición: al sembrar no se clona aunque haya densidadInicial > 0 (la ficha: «se completa con organismos al azar»)', () => {
  const m = mundo8({ densidadInicial: 0.05 });
  sembrar(m);
  assert.equal(m.cont.clonados, 0);
  assert.equal(m.N, 40);
});

/**
 * P = 40: cuarenta al azar, que mueren el día 0 (mantenimiento alto), y tres que no mueren,
 * puestos después de sembrar (fundadores 40, 41 y 42). Deja el mundo al final del día 0.
 */
function conInmortales(extra = {}) {
  const m = mundo8({ ganancia: 0, mantenimiento: 5, ciclosPorDia: 100, diasEstablesArranque: 100000, mortalidad: 0, ...extra }, 8);
  sembrar(m);
  const textos = [crom([[0, FOTO]]), crom([[30, NEUTRA]], L, '2'), crom([[60, FOTO]], L, '0')];
  let k = 0;
  for (let c = 0; k < 3; c++) {
    const i = colocar(m, 2, c, genes({ cromosoma: textos[k], cap: 2e9 + k, umbral: 1e9 + k, reserva: 70 + k }), 1e9);
    if (i >= 0) k++;
  }
  avanzar(m, 100);
  assert.equal(m.N, 3, 'al final del día 0 solo quedan los tres');
  return { m, textos };
}

test('reposición: al día siguiente entran n al azar y n clones de los que estaban vivos', () => {
  const { m, textos } = conInmortales({ mutacionLetra: 0 });
  const antes = m.N, rep = m.cont.repuestos, clon = m.cont.clonados, E = m.cont.energiaRepuestos, F = m.nFundadores;
  const viejos = cromosomas(m).map((t, i) => ({ t, f: m.fundador[i] }));
  const n = 40 - antes;
  assert.ok(n > 0, `faltan ${n}`);
  avanzar(m, 1);
  assert.equal(m.cont.repuestos - rep, n);
  assert.equal(m.cont.clonados - clon, n);
  assert.equal(m.N, antes + 2 * n);
  assert.equal(m.nFundadores - F, n, 'cada organismo al azar es un fundador nuevo; los clones no');
  const clones = todos(m).slice(antes).filter((i) => m.fundador[i] < F);
  assert.equal(clones.length, n);
  for (const i of clones) {
    const origen = viejos.find((v) => v.f === m.fundador[i]);
    assert.ok(origen, 'el clon copia a uno que estaba vivo antes de reponer');
    assert.equal(cromosomaDe(m, i), origen.t);
  }
  const clonesDeInmortal = clones;
  for (const i of clonesDeInmortal) {
    const k = m.fundador[i] - 40;
    assert.equal(cromosomaDe(m, i), textos[k]);
    assert.deepEqual([m.cap[i], m.umbral[i], m.reserva[i], m.vel[i]], [2e9 + k, 1e9 + k, 70 + k, 0]);
  }
  assert.ok(new Set(clonesDeInmortal.map((i) => m.fundador[i])).size === 3, 'se eligen al azar, con repetición');
  // Energía: cada uno entra con su umbral.
  let entrada = n * 180;
  for (const i of clones) entrada += m.umbral[i];
  cerca(m.cont.energiaRepuestos - E, entrada);
  verificarEstado(m);
});

test('reposición: con clonesArranque = no solo entran organismos al azar', () => {
  const { m } = conInmortales({ clonesArranque: 'no' });
  const antes = m.N, rep = m.cont.repuestos;
  avanzar(m, 1);
  assert.equal(m.cont.clonados, 0);
  assert.equal(m.cont.repuestos - rep, 40 - antes);
  assert.equal(m.N, 40);
});

test('reposición: el clon muta como en un nacimiento; sin herencia, lleva uno al azar con el mismo fundador', () => {
  for (const [extra, min, max] of [[{ mutacionLetra: 0.05 }, 0.01, 0.07], [{ herenciaCromosoma: 'no' }, 0.55, 0.8]]) {
    const { m, textos } = conInmortales(extra);
    const antes = m.N, F = m.nFundadores;
    avanzar(m, 1);
    const clones = todos(m).slice(antes).filter((i) => m.fundador[i] < F);
    assert.ok(clones.length > 10);
    let d = 0;
    for (const i of clones) {
      const t = cromosomaDe(m, i), o = textos[m.fundador[i] - 40];
      for (let q = 0; q < L; q++) if (t[q] !== o[q]) d++;
    }
    d /= clones.length * L;
    assert.ok(d > min && d < max, `distancia ${d}`);
    assert.ok(m.nFundadores > F);
    verificarEstado(m);
  }
});

test('reposición: si no queda nadie vivo no hay clones', () => {
  const m = mundo8({ ganancia: 0, mantenimiento: 1000, diasEstablesArranque: 100000 });
  sembrar(m);
  avanzar(m, 100);
  assert.equal(m.N, 0);
  const rep = m.cont.repuestos, clon = m.cont.clonados;
  avanzar(m, 1);
  assert.equal(m.cont.repuestos - rep, 40);
  assert.equal(m.cont.clonados, clon);
});

test('reposición: el balance de energía cuadra durante el arranque y después', () => {
  const m = mundo8({ mutacionLetra: 0.01, diasEstablesArranque: 100000 }, 3);
  sembrar(m);
  colocar(m, 0, 0, genes({ cromosoma: crom([[0, FOTO]]), cap: 500, umbral: 180, reserva: 70 }), 180);
  const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
  for (let k = 0; k < 8; k++) {
    avanzar(m, 400);
    const c = m.cont;
    const esperado = sembrada + c.energiaRepuestos + c.ingreso + c.ingresoPresas
      - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos;
    cerca(energiaTotal(m), esperado);
    verificarEstado(m, `k=${k}`);
  }
  assert.ok(m.cont.clonados > 0);
  assert.ok(m.cont.nacimientos > 0);
});

// --- Fin del arranque ---------------------------------------------------------

test('arranque: con cromosoma no acaba sin ningún nacimiento, por muchos días sin reponer que pasen', () => {
  const m = mundo8({ ganancia: 0, mantenimiento: 0, costeCapacidad: 0, mortalidad: 0, ciclosPorDia: 10, diasEstablesArranque: 3 });
  sembrar(m);
  avanzar(m, 500);
  assert.equal(m.cont.nacimientos, 0);
  assert.equal(m.arranque.activo, true);
  assert.ok(m.arranque.diasSinReponer > 3);
});

test('arranque: con cromosoma acaba cuando además ha nacido alguien, y después no repone', () => {
  const m = mundo8({ poblacionArranque: 6, ciclosPorDia: 20, diasEstablesArranque: 5, mortalidad: 0 });
  for (let k = 0; k < 6; k++) colocar(m, 8, 4 * k, genes({ cromosoma: crom([[0, FOTO]]), cap: 500, umbral: 180, reserva: 70 }), 180);
  sembrar(m);
  avanzar(m, 40 * 20);
  assert.ok(m.cont.nacimientos > 0);
  assert.equal(m.arranque.activo, false);
  assert.ok(m.arranque.diaFin > 0);
  assert.equal(m.cont.repuestos, 0);
  m.p.mantenimiento = 1e12;
  recalcularDerivados(m);
  avanzar(m, 200);
  assert.equal(m.N, 0);
  assert.equal(m.cont.repuestos, 0);
  assert.equal(m.cont.clonados, 0);
});

test('arranque: el nacimiento tiene que ser posterior a la última reposición', () => {
  const m = mundo8({ poblacionArranque: 10, diasEstablesArranque: 3, clonesArranque: 'no' });
  sembrar(m);
  m.cont.nacimientos = 7; // nacimientos anteriores a la reposición
  m.p.poblacionArranque = 12;
  assert.equal(reponerArranque(m), 2);
  for (let d = 0; d < 10; d++) reponerArranque(m);
  assert.equal(m.arranque.activo, true);
  m.cont.nacimientos++;
  reponerArranque(m);
  assert.equal(m.arranque.activo, false);
});

// --- Apagado por defecto y validación ------------------------------------------

test('apagado: por defecto no hay cromosoma y sus parámetros no cambian nada', () => {
  assert.equal(porDefecto().cromosoma, 'no');
  const comun = {
    columnas: 32, filas: 16, ganancia: 3, mantenimiento: 0.3, mortalidad: 2e-4, densidadInicial: 0.3,
    sigmaVelocidad: 0.05, velocidadInicialMax: 1, costeMovimiento: 0.002,
  };
  const otros = { mutacionLetra: 0.3, herenciaCromosoma: 'no', clonesArranque: 'no', semillaCodigo: 9, longitudCromosoma: 40 };
  for (const extra of [{}, { capacidades: 'absolutas', frecuenciaAtaque: 0.3, sigmaCapacidades: 5, poblacionArranque: 100, diasEstablesArranque: 5 }]) {
    const a = mundoMudo({ ...comun, ...extra }, 21);
    const b = mundoMudo({ ...comun, ...extra, ...otros, cromosoma: 'no' }, 21);
    sembrar(a);
    sembrar(b);
    avanzar(a, 2500);
    avanzar(b, 2500);
    assert.equal(a.cromosoma, null);
    assert.equal(b.cromosoma, null);
    assert.deepEqual(instantanea(b), instantanea(a));
    assert.deepEqual(b.arranque, a.arranque);
    contCercana(b.cont, a.cont);
    assert.equal(a.cont.clonados, 0);
    assert.ok(a.cont.nacimientos > 0);
  }
});

test('validar: con cromosoma = si se fijan los parámetros que dice la ficha', () => {
  const p = validar({
    cromosoma: 'si', capacidades: 'proporcionales', caracteristicaNeutra: 'no', parentesco: 'si',
    tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', cadenaTrofica: 'si',
  });
  assert.equal(p.capacidades, 'absolutas');
  assert.equal(p.caracteristicaNeutra, 'si');
  assert.equal(p.parentesco, 'no');
  assert.equal(p.tiposAtaque, 'uno');
  assert.equal(p.eleccionAtaque, 'fija');
  assert.equal(p.cadenaTrofica, 'no');
  const d = porDefecto();
  assert.deepEqual(
    [d.longitudCromosoma, d.mutacionLetra, d.herenciaCromosoma, d.clonesArranque, d.semillaCodigo],
    [150, 0.002, 'si', 'si', 0],
  );
});

// --- Determinismo --------------------------------------------------------------

function det(trozos, semilla = 5, extra = {}) {
  const m = mundo8({ mutacionLetra: 0.01, ganancia: 6, mortalidad: 2e-4, diasEstablesArranque: 100000, ...extra }, semilla);
  sembrar(m);
  colocar(m, 0, 0, genes({ cromosoma: crom([[0, FOTO]]), cap: 500, umbral: 180, reserva: 70 }), 180);
  for (const t of trozos) avanzar(m, t);
  return m;
}

const estado = (m) => ({
  ...instantanea(m),
  cromosomas: cromosomas(m),
  fundador: Array.from(m.fundador.subarray(0, m.N)),
  nFundadores: m.nFundadores,
  arranque: { ...m.arranque },
});

test('determinismo: misma semilla, mismo resultado, con sus cromosomas y fundadores', () => {
  const a = det([3000]);
  assert.ok(a.cont.nacimientos > 0 && a.cont.clonados > 0);
  assert.deepEqual(estado(det([3000])), estado(a));
  assert.notDeepEqual(estado(det([3000], 6)).cromosomas, estado(a).cromosomas);
});

test('determinismo: trocear avanzar da el mismo estado', () => {
  for (const extra of [{}, { diasEstablesArranque: 3 }]) {
    const ref = det([3000], 5, extra);
    for (const [nombre, trozos] of [['100', Array(30).fill(100)], ['7', [...Array(428).fill(7), 4]]]) {
      const m = det(trozos, 5, extra);
      assert.deepEqual(estado(m), estado(ref), `de ${nombre} en ${nombre} ${JSON.stringify(extra)}`);
      contCercana(m.cont, ref.cont);
    }
  }
});

test('guardar y cargar a mitad continúa exactamente igual', () => {
  for (const extra of [{}, { diasEstablesArranque: 3 }, { semillaCodigo: 17 }]) {
    const a = det([1530], 12, extra);
    const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
    assert.deepEqual(estado(b), estado(a), 'recién cargado');
    assert.deepEqual(b.tablaCodigo, a.tablaCodigo);
    avanzar(a, 1500);
    avanzar(b, 1500);
    assert.deepEqual(estado(b), estado(a), JSON.stringify(extra));
    contCercana(b.cont, a.cont);
    verificarEstado(b);
  }
});

// --- Replicabilidad ----------------------------------------------------------

// Como tests/replicabilidad.test.js con los experimentos 1-3: la base del experimento, un
// rato en un tablero pequeño, tiene que dar lo mismo que cuando se guardó (2026-12-25,
// Node 26.5.0). Con luz 20 y arranque de 30 para que en 6000 ciclos haya reposición, clones,
// nacimientos y fin del arranque. `letras` resume los cromosomas de todos los vivos.
test('replicabilidad: el experimento 8 da lo mismo que cuando se guardó', () => {
  const m = crearMundo({ ...BASE8, columnas: 32, filas: 16, poblacionArranque: 30, ganancia: 20 }, 7);
  sembrar(m);
  avanzar(m, 6000);
  let letras = 0;
  for (let k = 0; k < m.N * m.largoCromosoma; k++) letras = (Math.imul(letras, 31) + m.cromosoma[k]) | 0;
  assert.deepEqual({
    N: m.N,
    azar: Array.from(m.azar),
    nacimientos: m.cont.nacimientos,
    muertes: m.cont.muertesInanicion + m.cont.muertesAzar,
    repuestos: m.cont.repuestos,
    clonados: m.cont.clonados,
    fundadores: m.nFundadores,
    letras,
    arranqueActivo: m.arranque.activo,
  }, {
    N: 223,
    azar: [1660403543, 964355251, -557688161, 39420],
    nacimientos: 204,
    muertes: 155,
    repuestos: 117,
    clonados: 57,
    fundadores: 117,
    letras: -930303041,
    arranqueActivo: false,
  });
});
