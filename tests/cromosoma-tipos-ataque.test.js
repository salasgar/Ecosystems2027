// Tests de los varios tipos de ataque leídos del cromosoma circular (experimento 8),
// cada uno con su defensa. Lo esperado sale de la regla de la ficha («Opción: varios
// tipos de ataque»), no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ATAQUES, DEFENSAS, CAPACIDADES_CROMOSOMA, activas, tiposDeAtaque, tablaDeCodigo, textoDeLetras, letrasDeTexto, nivelDe, nivelesDe,
} from '../js/motor/cromosoma.js';
import { crearMundo, sembrar, organismoEn } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { Registro, avanzarConRegistro, indiceEscalar, ESCALARES } from '../js/motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { DEFINICIONES, porDefecto } from '../js/motor/parametros.js';
import { campoConRgb, histogramaTriangulo } from '../js/trabajador/capacidades.js';
import { ESCALAS_CAPACIDADES, tiposEnCromosoma, detalleCapacidades } from '../js/ui/capacidades.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana, colocar } from './ayudas.js';

const BASE = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/capacidades/parametros.json', import.meta.url))).parametros;
const L = 180;
const TABLA = tablaDeCodigo(0);
const LAS_16 = CAPACIDADES_CROMOSOMA.slice(0, 16); // sin los genes leídos del cromosoma (cromosoma-genes.test.js)
const SEC = Object.fromEntries(CAPACIDADES_CROMOSOMA.map((n) => [n, textoDeLetras(TABLA[n])]));

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);
/** Nivel 1: el código y ninguna letra de nivel acertada. */
const soloCodigo = (s) => s.slice(0, 4) + [...s.slice(4)].map((c) => (c === '3' ? '1' : '3')).join('');

/** Cromosoma con las capacidades dadas ({ nombre: 14 o 1 }), y ninguna más. */
function crom(niveles) {
  const v = Array(L).fill('3');
  Object.entries(niveles).forEach(([nombre, nivel], t) => {
    const s = nivel === 14 ? SEC[nombre] : soloCodigo(SEC[nombre]);
    for (let k = 0; k < s.length; k++) v[22 * t + 2 + k] = s[k];
  });
  const letras = letrasDeTexto(v.join(''));
  for (const nombre of LAS_16) assert.equal(nivelDe(letras, 0, L, TABLA[nombre]), niveles[nombre] ?? 0, `${nombre} en el cromosoma construido`);
  return v.join('');
}

function mudo(extra = {}, semilla = 1) {
  return mundoMudo({
    columnas: 32, filas: 16, cromosoma: 'si', ataqueCromosoma: 'si', tiposAtaqueCromosoma: 4, longitudCromosoma: L,
    modoLuz: 'uniforme', inclinacion: 0, mutacionLetra: 0, frecuenciaAtaque: 1, ...extra,
  }, semilla);
}

function vivo(extra = {}, semilla = 7) {
  const m = crearMundo({
    ...BASE, columnas: 32, filas: 16, poblacionArranque: 60, ganancia: 20, mutacionLetra: 0.02,
    longitudCromosoma: 150, tiposAtaqueCromosoma: 3, ...extra,
  }, semilla);
  sembrar(m);
  return m;
}

/** Un atacante y una presa vecinos durante unos ciclos. */
function pelea(atacante, presa, extra = {}, semilla = 1, ciclos = 400) {
  const m = mudo(extra, semilla);
  colocar(m, 5, 5, genes({ cromosoma: crom(atacante) }), 100);
  colocar(m, 5, 6, genes({ cromosoma: crom(presa) }), 100);
  avanzar(m, ciclos);
  return m;
}

// --- Parámetros y tabla ------------------------------------------------------

test('parámetros: los dos nuevos existen, vienen como con un solo tipo y los recorta su rango', () => {
  const tipos = DEFINICIONES.find((d) => d.clave === 'tiposAtaqueCromosoma');
  assert.deepEqual([tipos.grupo, tipos.defecto, tipos.min, tipos.max, tipos.entero, tipos.cambio], ['cromosoma', 1, 1, ATAQUES.length, true, 'reiniciar']);
  assert.equal(porDefecto().usoAtaques, 'azar');
  assert.equal(crearMundo({ ...BASE, tiposAtaqueCromosoma: 9 }).p.tiposAtaqueCromosoma, 4);
});

test('activas: cada tipo añade un ataque y su defensa, y solo con el ataque encendido', () => {
  const p = { ataqueCromosoma: 'si', movilidadCromosoma: 'no', reproduccionCromosoma: 'no', toxicos: 0, nutrientes: 0 };
  const uno = ['fotosintesis', 'neutra', 'ataque', 'defensa'];
  assert.deepEqual(activas({ ...p, tiposAtaqueCromosoma: 1 }), uno);
  assert.deepEqual(activas({ ...p, tiposAtaqueCromosoma: 3 }), [...uno, 'ataque2', 'defensa2', 'ataque3', 'defensa3']);
  assert.deepEqual(activas({ ...p, ataqueCromosoma: 'no', tiposAtaqueCromosoma: 3 }), ['fotosintesis', 'neutra']);
  assert.equal(tiposDeAtaque({ ...p, ataqueCromosoma: 'no', tiposAtaqueCromosoma: 3 }), 0);
  assert.deepEqual(activas({ ...p, movilidadCromosoma: 'si', reproduccionCromosoma: 'si', toxicos: 2, nutrientes: 2, tiposAtaqueCromosoma: 4 }), LAS_16);
});

test('tabla 0: las 16 secuencias tienen las mismas letras en otro orden', () => {
  const orden = (s) => [...s].sort().join('');
  for (const nombre of LAS_16) {
    assert.equal(orden(SEC[nombre].slice(0, 4)), orden(SEC.fotosintesis.slice(0, 4)), nombre);
    assert.equal(orden(SEC[nombre].slice(4)), orden(SEC.fotosintesis.slice(4)), nombre);
  }
});

test('tabla: 16 códigos distintos y ninguno dentro de otra secuencia al derecho (semillas 0 a 30)', () => {
  for (let semilla = 0; semilla <= 30; semilla++) {
    const t = tablaDeCodigo(semilla);
    const s = LAS_16.map((n) => textoDeLetras(t[n]));
    assert.equal(new Set(s.map((x) => x.slice(0, 4))).size, 16, `semilla ${semilla}`);
    s.forEach((x, a) => s.forEach((y, b) => { if (a !== b) assert.ok(!y.includes(x.slice(0, 4)), `semilla ${semilla}: ${LAS_16[a]} en ${LAS_16[b]}`); }));
  }
});

// --- El combate --------------------------------------------------------------

test('cada defensa sirve solo contra el ataque de su tipo (los 16 cruces)', () => {
  for (const usoAtaques of ['azar', 'mejor']) {
    for (let a = 0; a < 4; a++) {
      for (let d = 0; d < 4; d++) {
        const m = pelea({ [ATAQUES[a]]: 14 }, { [DEFENSAS[d]]: 14 }, { usoAtaques });
        const etiqueta = `ataque ${a + 1} contra defensa ${d + 1}, ${usoAtaques}`;
        assert.ok(m.cont.encuentros > 0, etiqueta);
        assert.equal(m.cont.muertesDepredacion, a === d ? 0 : 1, etiqueta);
        for (let k = 2; k <= 4; k++) {
          assert.equal(m.cont[`muertesTipo${k}`], a !== d && k === a + 1 ? 1 : 0, etiqueta);
          assert.equal(m.cont[`peleasTipo${k}`], k === a + 1 ? m.cont.encuentros : 0, etiqueta);
        }
      }
    }
  }
});

test('gana solo el ataque estrictamente mayor que la defensa de su tipo', () => {
  assert.equal(pelea({ ataque3: 1 }, { defensa3: 1 }).cont.muertesDepredacion, 0);
  assert.equal(pelea({ ataque3: 14 }, { defensa3: 1 }).cont.muertesDepredacion, 1);
  assert.equal(pelea({ ataque3: 1 }, {}).cont.muertesDepredacion, 1);
});

test('una presa con todas las defensas está a salvo; si le falta una, no', () => {
  const armado = { ataque: 14, ataque2: 14, ataque3: 14, ataque4: 14 };
  const todas = { defensa: 14, defensa2: 14, defensa3: 14, defensa4: 14 };
  for (const usoAtaques of ['azar', 'mejor']) {
    assert.equal(pelea(armado, todas, { usoAtaques }).cont.muertesDepredacion, 0, usoAtaques);
    for (const falta of DEFENSAS) {
      const { [falta]: _, ...resto } = todas;
      assert.equal(pelea(armado, resto, { usoAtaques }).cont.muertesDepredacion, 1, `${usoAtaques}, sin ${falta}`);
    }
  }
});

test('usoAtaques: «mejor» acierta a la primera con el tipo que la presa no para; «azar» reparte por igual entre los que tiene', () => {
  const armado = crom({ ataque: 14, ataque2: 14, ataque4: 14 });
  const presa = crom({ defensa: 14, defensa2: 14 }); // solo entra el 4
  let azar = 0;
  const N = 600;
  for (let semilla = 1; semilla <= N; semilla++) {
    const primero = (usoAtaques) => {
      const m = mudo({ usoAtaques, columnas: 8, filas: 8 }, semilla);
      colocar(m, 5, 5, genes({ cromosoma: armado }), 100);
      colocar(m, 5, 6, genes({ cromosoma: presa }), 100);
      while (m.cont.encuentros === 0) avanzar(m, 1);
      assert.equal(m.cont.peleasTipo3, 0, 'no usa un ataque que no tiene');
      return m.cont.muertesTipo4;
    };
    if (semilla <= 50) assert.equal(primero('mejor'), 1);
    azar += primero('azar');
  }
  // Binomial(600, 1/3): 5 desviaciones típicas.
  assert.ok(Math.abs(azar / N - 1 / 3) < 5 * Math.sqrt((1 / 3) * (2 / 3) / N), `usa el 4 en ${azar} de ${N}`);
});

test('«mejor»: entre dos ataques que ganan, el de más diferencia', () => {
  const m = pelea({ ataque: 1, ataque2: 14 }, {}, { usoAtaques: 'mejor' });
  assert.equal(m.cont.muertesTipo2, 1);
  const n = pelea({ ataque: 14, ataque2: 14 }, { defensa: 1 }, { usoAtaques: 'mejor' });
  assert.equal(n.cont.muertesTipo2, 1);
});

test('sin ningún ataque no se ataca, y elegir no gasta azar si solo se tiene uno', () => {
  assert.equal(pelea({ defensa2: 14 }, {}).cont.encuentros, 0);
  const presa = { defensa3: 14 };
  const azar = pelea({ ataque3: 14 }, presa, { usoAtaques: 'azar' });
  const mejor = pelea({ ataque3: 14 }, presa, { usoAtaques: 'mejor' });
  assert.deepEqual(instantanea(azar), instantanea(mejor));
});

test('combate al azar: el sorteo usa las cifras del tipo elegido', () => {
  // Contra defensa del mismo tipo y nivel gana la mitad de las veces: alguna de las 400 entra.
  assert.equal(pelea({ ataque4: 14 }, { defensa4: 14 }, { combate: 'azar' }).cont.muertesTipo4, 1);
});

test('el parentesco sigue perdonando con cualquier tipo', () => {
  const m = mudo({ parentesco: 'si' });
  colocar(m, 5, 5, genes({ cromosoma: crom({ ataque3: 14 }), parentesco: 1, umbralParentesco: 5 }), 100);
  colocar(m, 5, 6, genes({ cromosoma: crom({}), parentesco: 0 }), 100);
  avanzar(m, 300);
  assert.ok(m.cont.perdonados > 0 && m.cont.perdonados === m.cont.encuentros);
  assert.equal(m.cont.peleasTipo3, 0);
});

// --- Con un tipo, nada cambia; con varios, todo es coherente ------------------

test('con un solo tipo, el uso de los ataques no cambia nada y no hay más cifras', () => {
  const [a, b] = ['azar', 'mejor'].map((usoAtaques) => {
    const m = vivo({ tiposAtaqueCromosoma: 1, usoAtaques });
    avanzar(m, 6000);
    return m;
  });
  assert.equal(a.ataques, null);
  assert.ok(a.cont.muertesDepredacion > 0);
  assert.deepEqual(instantanea(a), instantanea(b));
  for (let i = 0; i < a.N; i++) assert.equal(a.ataque2[i] + a.defensa2[i], 0);
});

test('simulación con tres tipos: invariantes, compactación, herencia y contadores por tipo', () => {
  for (const usoAtaques of ['azar', 'mejor']) {
    const m = vivo({ usoAtaques });
    for (let k = 0; k < 8; k++) { avanzar(m, 1500); verificarEstado(m, `${usoAtaques}, tanda ${k}`); }
    const c = m.cont;
    assert.ok(c.nacimientos > 100 && c.muertesTipo2 > 0 && c.muertesTipo3 > 0, 'hay nacimientos y se usan los tres tipos');
    assert.ok(c.muertesTipo2 + c.muertesTipo3 <= c.muertesDepredacion);
    assert.equal(c.peleasTipo4 + c.muertesTipo4, 0);
    for (let i = 0; i < m.N; i++) {
      const niveles = nivelesDe(m, i);
      for (const nombre of activas(m.p)) cerca(niveles[nombre], nivelDe(m.cromosoma, i * 150, 150, TABLA[nombre]));
      assert.ok(!('ataque4' in niveles));
    }
  }
});

test('trocear avanzar() y guardar a mitad dan la misma simulación', () => {
  const entero = vivo();
  avanzar(entero, 9000);
  const troceado = vivo();
  for (let k = 0; k < 9; k++) avanzar(troceado, 1000);
  const mitad = vivo();
  avanzar(mitad, 4000);
  const { mundo } = cargarSimulacion(guardarSimulacion(mitad, null));
  assert.deepEqual(mundo.ataques.map((v) => Array.from(v.subarray(0, mundo.N))), mitad.ataques.map((v) => Array.from(v.subarray(0, mitad.N))));
  avanzar(mundo, 5000);
  for (const otro of [troceado, mundo]) {
    assert.deepEqual(instantanea(otro).rejilla, instantanea(entero).rejilla);
    assert.deepEqual(Array.from(otro.azar), Array.from(entero.azar));
    contCercana(otro.cont, entero.cont);
    for (let k = 0; k < 3; k++) assert.deepEqual(Array.from(otro.defensas[k].subarray(0, otro.N)), Array.from(entero.defensas[k].subarray(0, entero.N)));
  }
});

test('estadísticas: medias de los tipos 3 y 4, y sin dato los que no hay', () => {
  const m = vivo();
  const r = new Registro(m);
  avanzarConRegistro(m, r, 20 * m.p.ciclosPorDia);
  const e = r.exportar(['escalares']).escalares;
  const dato = (nombre) => e.datos[(e.longitud - 1) * ESCALARES.length + indiceEscalar(nombre)];
  for (const nombre of ['ataque2Media', 'defensa2Media', 'ataque3Media', 'defensa3Media', 'muertesTipo3']) assert.ok(Number.isFinite(dato(nombre)), nombre);
  for (const nombre of ['ataque4Media', 'defensa4Media', 'muertesTipo4']) assert.ok(Number.isNaN(dato(nombre)), nombre);
});

// --- La app ------------------------------------------------------------------

test('mapa: el tipo de más nivel, el color RGB con el mayor y el histograma sin salirse', () => {
  const m = mudo();
  colocar(m, 1, 1, genes({ cromosoma: crom({ ataque: 1, ataque3: 14, defensa2: 1 }) }), 100);
  colocar(m, 1, 5, genes({ cromosoma: crom({}) }), 100);
  const v = new Float32Array(m.n * m.m);
  campoConRgb(m, 'tipoAtaque', v);
  assert.deepEqual([v[m.n + 1], v[m.n + 5], Number.isNaN(v[0])], [3, 0, true]);
  campoConRgb(m, 'tipoDefensa', v);
  assert.deepEqual([v[m.n + 1], v[m.n + 5]], [2, 0]);
  campoConRgb(m, 'rgb', v);
  assert.equal(v[m.n + 1], 255 * 65536 + Math.round(255 / 14));
  cerca(histogramaTriangulo(m).datos.reduce((a, b) => a + b, 0), 1, 1e-6);
  for (const modo of ['tipoAtaque', 'tipoDefensa']) assert.equal(ESCALAS_CAPACIDADES[modo].categorias.length, 5);
  // Con un solo tipo tampoco falla.
  const uno = mudo({ tiposAtaqueCromosoma: 1 });
  colocar(uno, 1, 1, genes({ cromosoma: crom({ ataque: 14 }) }), 100);
  campoConRgb(uno, 'tipoAtaque', v);
  assert.equal(v[uno.n + 1], 1);
});

test('inspector: enseña los niveles de cada tipo; tiposEnCromosoma no cuenta sin cromosoma', () => {
  const m = mudo({ tiposAtaqueCromosoma: 3 });
  colocar(m, 1, 1, genes({ cromosoma: crom({ ataque3: 14, defensa2: 1 }) }), 100);
  const texto = detalleCapacidades(organismoEn(m, m.n + 1), m.p);
  assert.match(texto, /ataque 2: 0,00 · defensa 2: 1,00 · ataque 3: 14,00 · defensa 3: 0,00/);
  assert.doesNotMatch(texto, /ataque 4/);
  assert.equal(tiposEnCromosoma(m.p), 3);
  assert.equal(tiposEnCromosoma({ ...m.p, cromosoma: 'no' }), 0);
  assert.equal(tiposEnCromosoma(null), 0);
});
