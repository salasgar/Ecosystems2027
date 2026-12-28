// Tests de la reproducción sexual con recombinación y del ambiente que cambia (experimento 23).
// Lo esperado sale de las reglas escritas en la ficha del experimento 23, no de la implementación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearAzar } from '../js/motor/azar.js';
import { recombinar, copiarEntero } from '../js/motor/sexo.js';
import { ambienteAlDia, cambiosDeAmbiente } from '../js/motor/ambiente.js';
import { GENES_LEIDOS, activas, nivelesDe, cromosomaDe, tablaDeCodigo, textoDeLetras } from '../js/motor/cromosoma.js';
import { crearMundo, derivar, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, instantanea, colocar, contCercana } from './ayudas.js';

const BASE = JSON.parse(readFileSync(new URL('../experimentos/23-sexo-en-el-cromosoma/parametros.json', import.meta.url))).parametros;
const L = 40;
const UNOS = '1'.repeat(L);
const DOSES = '2'.repeat(L);
const cromosomas = (m) => Array.from({ length: m.N }, (_, i) => cromosomaDe(m, i));

/**
 * Un mundo quieto en el que solo pasa lo que el test provoque: sin luz, gastos, muertes ni
 * mutaciones. Un fértil con 150 de energía cría una sola vez, en cuanto la casilla que prueba
 * está libre: 60 ciclos bastan de sobra.
 */
function mudo(extra = {}, semilla = 1) {
  return mundoMudo({
    cromosoma: 'si', longitudCromosoma: L, mutacionLetra: 0, sexo: 'siempre', columnas: 12, filas: 8,
    costeCriaFijo: 10, costeCriaProporcional: 0, ...extra,
  }, semilla);
}
const fertil = (letras, extra = {}) => genes({ umbral: 100, reserva: 50, cromosoma: letras, ...extra });
const esteril = (letras) => genes({ cromosoma: letras });

/** Arcos seguidos (dando la vuelta) de letras iguales a `letra`. */
const arcos = (texto, letra) => [...texto].filter((x, k) => x === letra && texto[(k + texto.length - 1) % texto.length] !== letra).length;

// --- Recombinar -------------------------------------------------------------------

test('recombinar: la cría lleva un solo arco de la pareja y el resto del progenitor, y de media la mitad', () => {
  const est = crearAzar(5);
  const largos = new Map();
  const sitios = new Array(L).fill(0);
  let suma = 0;
  const VECES = 20000;
  for (let v = 0; v < VECES; v++) {
    const letras = Uint8Array.from([...UNOS, ...DOSES], Number);
    const cambios = recombinar(letras, 0, L, L, est);
    const cria = textoDeLetras(letras, 0, L);
    assert.equal(textoDeLetras(letras, L, L), DOSES, 'la pareja no cambia');
    const dePareja = [...cria].filter((x) => x === '2').length;
    assert.equal(dePareja, cambios);
    assert.ok(dePareja >= 1 && dePareja <= L - 1, 'los dos ponen algo');
    assert.equal(arcos(cria, '2'), 1);
    largos.set(dePareja, (largos.get(dePareja) ?? 0) + 1);
    [...cria].forEach((x, k) => { if (x === '2') sitios[k]++; });
    suma += dePareja;
  }
  assert.equal(largos.size, L - 1, 'salen todos los largos');
  assert.ok(Math.abs(suma / VECES / L - 0.5) < 0.01);
  for (const s of sitios) assert.ok(Math.abs(s / VECES - 0.5) < 0.03, 'ningún sitio del cromosoma pasa más que otro');
});

test('recombinar: dos cromosomas iguales dan el mismo', () => {
  const letras = Uint8Array.from([...UNOS, ...UNOS], Number);
  assert.equal(recombinar(letras, 0, L, L, crearAzar(1)), 0);
  assert.equal(textoDeLetras(letras, 0, L), UNOS);
});

// --- Cruzarse en el mundo -----------------------------------------------------------

test('sexo siempre: la cría mezcla a los dos y la energía la pone quien cría, con el coste del sexo', () => {
  const m = mudo({ costeSexo: 7 });
  const madre = colocar(m, 4, 5, fertil(UNOS), 150);
  const pareja = colocar(m, 4, 6, esteril(DOSES), 80);
  avanzar(m, 60);
  assert.equal(m.N, 3);
  assert.equal(m.energia[madre], 150 - 50 - 10 - 7);
  assert.equal(m.energia[pareja], 80, 'la pareja no pone energía');
  assert.equal(m.energia[2], 50);
  assert.equal(arcos(cromosomaDe(m, 2), '2'), 1);
  assert.equal(arcos(cromosomaDe(m, 2), '1'), 1);
  assert.equal(m.cont.nacimientosSexuales, 1);
  assert.equal(m.cont.gastoSexo, 7);
  assert.equal(m.fundador[2], m.fundador[madre]);
  verificarEstado(m);
});

test('sexo siempre: sin nadie cerca la cría es asexual y no paga el sexo; con más radio, encuentra pareja', () => {
  for (const [radioPareja, sexuales] of [[1, 0], [2, 0], [3, 1]]) {
    const m = mudo({ costeSexo: 7, radioPareja });
    colocar(m, 4, 5, fertil(UNOS), 150);
    colocar(m, 4, 8, esteril(DOSES), 80); // a tres casillas
    avanzar(m, 60);
    assert.equal(m.N, 3);
    assert.equal(m.cont.nacimientosSexuales, sexuales, `radio ${radioPareja}`);
    assert.equal(m.energia[0], 90 - 7 * sexuales);
    if (!sexuales) assert.equal(cromosomaDe(m, 2), UNOS);
  }
});

test('sexo siempre: la pareja también se busca al otro lado de la costura del tablero, y no más allá del polo', () => {
  const m = mudo();
  colocar(m, 0, 0, fertil(UNOS), 150);
  colocar(m, 0, 11, esteril(DOSES), 80);
  avanzar(m, 60);
  assert.equal(m.cont.nacimientosSexuales, 1);
});

test('sexo siempre: todos los vecinos son igual de probables', () => {
  const veces = [0, 0, 0];
  for (let s = 1; s <= 900; s++) {
    const m = mudo({}, s);
    colocar(m, 4, 5, fertil(UNOS), 150);
    ['0', '2', '3'].forEach((x, k) => colocar(m, 3 + k, 6, esteril(x.repeat(L)), 80));
    avanzar(m, 60);
    const cria = cromosomaDe(m, 4);
    veces[['0', '2', '3'].findIndex((x) => cria.includes(x))]++;
  }
  for (const v of veces) assert.ok(Math.abs(v - 300) < 60, `${veces}`);
});

test('coste del sexo: si no le llega, no cría en ese ciclo ni gasta nada', () => {
  const m = mudo({ costeSexo: 100 });
  colocar(m, 4, 5, fertil(UNOS), 150);
  colocar(m, 4, 6, esteril(DOSES), 80);
  avanzar(m, 5);
  assert.equal(m.N, 2);
  assert.equal(m.energia[0], 150);
  assert.equal(m.cont.nacimientosSexuales, 0);
});

test('coste del sexo: quien no puede pagarlo tampoco cría gratis con un vecino que no quiere', () => {
  const m = mudo({ sexo: 'gen', parejaSexo: 'dispuesta', costeSexo: 100 });
  colocar(m, 4, 5, fertil(conGen(m)), 150);
  colocar(m, 4, 6, esteril('0'.repeat(L)), 80); // sin el gen: nunca acepta
  avanzar(m, 200);
  assert.equal(m.N, 2);
  const rico = mudo({ sexo: 'gen', parejaSexo: 'dispuesta', costeSexo: 100 });
  colocar(rico, 4, 5, fertil(conGen(rico)), 165); // le llega: el vecino no quiere y la cría es asexual y gratis
  colocar(rico, 4, 6, esteril('0'.repeat(L)), 80);
  avanzar(rico, 60);
  assert.equal(rico.N, 3);
  assert.equal(rico.energia[0], 165 - 60);
  assert.equal(rico.cont.nacimientosSexuales, 0);
});

test('mezcla entera (control): la cría es igual a uno de los dos, la mitad de las veces a cada uno', () => {
  const est = crearAzar(9);
  let dePareja = 0;
  for (let v = 0; v < 4000; v++) {
    const letras = Uint8Array.from([...UNOS, ...DOSES], Number);
    const cambios = copiarEntero(letras, 0, L, L, est);
    const cria = textoDeLetras(letras, 0, L);
    assert.ok(cria === UNOS || cria === DOSES);
    assert.equal(cambios, cria === DOSES ? L : 0);
    if (cria === DOSES) dePareja++;
  }
  assert.ok(Math.abs(dePareja / 4000 - 0.5) < 0.03);
});

test('longitudes distintas: no se recombina, la cría es asexual y no paga', () => {
  const m = mudo({ costeSexo: 7, mutacionLongitud: 1e-9, longitudMaxima: 60 });
  colocar(m, 4, 5, fertil(UNOS), 150);
  colocar(m, 4, 6, esteril('2'.repeat(L + 1)), 80);
  avanzar(m, 60);
  assert.equal(cromosomaDe(m, 2), UNOS);
  assert.equal(m.energia[0], 90);
  assert.equal(m.cont.nacimientosSexuales, 0);
});

// --- El sexo como gen ------------------------------------------------------------------

/** Cromosoma de L letras con las `cuantas` primeras letras del gen del sexo y lo demás de ceros. */
const conGen = (m, cuantas = 17) => textoDeLetras(m.tablaCodigo.sexo).slice(0, cuantas).padEnd(L, '0');

test('el gen del sexo: mismas letras que la capacidad sin efecto, y no se estorba con ninguna otra', () => {
  const m = mudo({ sexo: 'gen' });
  const tabla = tablaDeCodigo(0);
  const sexo = textoDeLetras(m.tablaCodigo.sexo);
  const orden = (t) => [...t].sort().join('');
  const neutra = textoDeLetras(tabla.neutra);
  assert.equal(orden(sexo.slice(0, 4)), orden(neutra.slice(0, 4)));
  assert.equal(orden(sexo.slice(4)), orden(neutra.slice(4)));
  assert.equal(sexo, '21040013310121002'); // la de siempre: los resultados del experimento dependen de ella
  for (const [nombre, letras] of Object.entries(tabla)) {
    if (GENES_LEIDOS.some((g) => g.nombre === nombre)) continue; // con esas cinco no se puede
    const otra = textoDeLetras(letras);
    assert.ok(!otra.includes(sexo.slice(0, 4)) && !sexo.includes(otra.slice(0, 4)), nombre);
  }
  assert.ok(!('sexo' in tabla), 'la tabla común no se toca');
  assert.deepEqual(activas(m.p), ['fotosintesis', 'neutra', 'sexo']);
});

test('el gen del sexo: la fracción de crías sexuales es la de su nivel, y sin el gen no hay ninguna', () => {
  const probar = (cromosoma, extra = {}) => {
    let sexuales = 0;
    let nivel;
    for (let s = 1; s <= 600; s++) {
      const m = mudo({ sexo: 'gen', ...extra }, s);
      const letras = cromosoma(m);
      colocar(m, 4, 5, fertil(letras), 150);
      colocar(m, 4, 6, esteril('0'.repeat(L)), 80);
      nivel = nivelesDe(m, 0).sexo;
      avanzar(m, 60);
      sexuales += m.cont.nacimientosSexuales;
      verificarEstado(m);
    }
    return [nivel, sexuales / 600];
  };
  assert.deepEqual(probar(() => '0'.repeat(L)), [0, 0]);
  const [entero, siempre] = probar((m) => conGen(m));
  assert.ok(Math.abs(entero - 14) < 1e-9);
  assert.equal(siempre, 1);
  const [medio, aveces] = probar((m) => conGen(m, 10));
  assert.ok(medio > 1 && medio < 14);
  assert.ok(Math.abs(aveces - medio / 14) < 0.07, `${aveces} frente a ${medio / 14}`);
  // «Dispuesta»: esa pareja no tiene el gen, así que nunca acepta.
  assert.equal(probar((m) => conGen(m), { parejaSexo: 'dispuesta' })[1], 0);
});

test('pareja dispuesta: si los dos tienen el gen entero, siempre se cruzan', () => {
  const m = mudo({ sexo: 'gen', parejaSexo: 'dispuesta' });
  colocar(m, 4, 5, fertil(conGen(m)), 150);
  colocar(m, 4, 6, esteril(conGen(m)), 80);
  avanzar(m, 60);
  assert.equal(m.cont.nacimientosSexuales, 1);
  assert.equal(cromosomaDe(m, 2), conGen(m));
});

// --- Apagado, y guardar y cargar -----------------------------------------------------------

const PEQUENO = { ...BASE, sexo: 'no', columnas: 24, filas: 12, poblacionArranque: 30, ganancia: 20, mortalidad: 3e-4 };
function correr(extra, dias = 120, semilla = 3) {
  const m = crearMundo({ ...PEQUENO, ...extra }, semilla);
  sembrar(m);
  avanzar(m, dias * 100);
  return m;
}
const estado = (m) => ({ ...instantanea(m), cromosomas: cromosomas(m) });

test('con sexo = no, los demás parámetros del sexo no cambian nada', () => {
  assert.deepEqual(estado(correr({ costeSexo: 20, radioPareja: 3, parejaSexo: 'dispuesta', letrasAmbiente: 4 })), estado(correr({})));
});

test('mundos enteros con sexo: invariantes, y guardar y cargar sigue igual', () => {
  for (const extra of [
    { sexo: 'siempre' }, { sexo: 'siempre', mezclaSexo: 'entero' }, { sexo: 'siempre', costeSexo: 25, radioPareja: 2 }, { sexo: 'gen' },
    { sexo: 'gen', parejaSexo: 'dispuesta', aniosAmbiente: 0.1, letrasAmbiente: 2 }, { aniosAmbiente: 0.1 },
  ]) {
    const m = correr(extra);
    assert.ok(m.N > 20, JSON.stringify(extra));
    verificarEstado(m, JSON.stringify(extra));
    const { mundo: otro } = cargarSimulacion(guardarSimulacion(m, null));
    assert.deepEqual(otro.tablaCodigo, m.tablaCodigo);
    avanzar(m, 7000);
    avanzar(otro, 7000);
    assert.deepEqual(estado(otro), estado(m), JSON.stringify(extra));
    contCercana(otro.cont, m.cont);
    verificarEstado(otro);
  }
});

// --- El ambiente que cambia -----------------------------------------------------------------

test('ambiente: cambian las letras de nivel que toca, solo en las capacidades útiles y nunca en el código', () => {
  const m = correr({ sexo: 'gen', aniosAmbiente: 1, letrasAmbiente: 3 }, 1);
  const antes = { ...m.tablaCodigo };
  avanzar(m, 355 * 100); // acaba el día 355: el último del primer año
  assert.deepEqual(m.tablaCodigo, antes);
  avanzar(m, 100);
  const distintas = (n) => [...m.tablaCodigo[n]].map((x, k) => (x !== antes[n][k] ? k : -1)).filter((k) => k >= 0);
  for (const nombre of ['fotosintesis', 'reproduccion']) {
    assert.equal(distintas(nombre).length, 3, nombre);
    assert.ok(distintas(nombre).every((k) => k >= 4));
  }
  for (const nombre of ['neutra', 'sexo']) assert.equal(distintas(nombre).length, 0, nombre);
  verificarEstado(m); // las cifras de todos son las que se leen con la tabla nueva
  assert.equal(textoDeLetras(tablaDeCodigo(0).fotosintesis), '10241023100201103', 'la tabla común no se toca');
});

test('ambiente: con la misma semilla cambia igual con sexo que sin él, y con otra semilla, no', () => {
  const con = correr({ sexo: 'siempre', aniosAmbiente: 0.1 }).tablaCodigo;
  assert.deepEqual(correr({ aniosAmbiente: 0.1 }).tablaCodigo, con);
  assert.notDeepEqual(correr({ aniosAmbiente: 0.1 }, 120, 4).tablaCodigo, con);
});

test('ambiente: cuántos cambios ha habido cada día', () => {
  const p = { aniosAmbiente: 2, diasPorAnio: 356 };
  assert.deepEqual([-1, 0, 711, 712, 1423, 1424].map((d) => cambiosDeAmbiente(p, d)), [0, 0, 0, 1, 1, 2]);
  assert.equal(cambiosDeAmbiente({ aniosAmbiente: 0, diasPorAnio: 356 }, 9999), 0);
});

test('ambiente: si la capacidad de almacenar sale del cromosoma, al cambiar se recorta la energía que ya no cabe', () => {
  const m = mudo({ almacenCromosoma: 'si', aniosAmbiente: 1, letrasAmbiente: 4, longitudCromosoma: 60, costeCapacidad: 1e-4 });
  colocar(m, 4, 5, esteril(textoDeLetras(m.tablaCodigo.almacen).padEnd(60, '0')), 50);
  const cap = m.cap[0];
  m.energia[0] = cap; // lleno
  const recorte = m.cont.recorteCria;
  ambienteAlDia(m, 356);
  assert.equal(m.cambiosAmbiente, 1);
  assert.ok(m.cap[0] < cap, `la capacidad baja: ${cap} → ${m.cap[0]}`);
  assert.equal(m.energia[0], m.cap[0]);
  assert.ok(Math.abs(m.cont.recorteCria - recorte - (cap - m.cap[0])) < 1e-9, 'lo que se pierde se apunta');
  const gasto = m.gastoFijo[0];
  derivar(m, 0);
  assert.equal(gasto, m.gastoFijo[0], 'el gasto ya es el de la capacidad nueva');
});

test('el gen del sexo sigue la regla de las copias del mundo (copiasGen)', () => {
  const nivel = (copiasGen) => {
    const m = mudo({ sexo: 'gen', copiasGen, longitudCromosoma: 60 });
    const gen = textoDeLetras(m.tablaCodigo.sexo).slice(0, 7); // código y tres letras buenas
    colocar(m, 4, 5, fertil(`${gen}${'0'.repeat(20)}${gen}`.padEnd(60, '0')), 150);
    return m.probSexo[0] * 14;
  };
  const una = nivel('mejor');
  assert.ok(una >= 4 && una < 7, `una copia: ${una}`);
  assert.ok(Math.abs(nivel('suma') - 2 * una) < 1e-9);
});

test('el gen del sexo no pasa de 14 aunque sus copias se sumen', () => {
  const m = mudo({ sexo: 'gen', copiasGen: 'suma', longitudCromosoma: 60 });
  const gen = textoDeLetras(m.tablaCodigo.sexo);
  colocar(m, 4, 5, fertil(`${gen}${'0'.repeat(10)}${gen}`.padEnd(60, '0')), 150);
  assert.equal(m.probSexo[0], 1);
});
