// Tests de la longitud del cromosoma que cambia (experimento 19). Lo esperado sale de
// ESPECIFICACION.md («Longitud que cambia» y «Coste por letra»).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LARGO_MINIMO, CIFRA_POR_NIVEL, letrasDeTexto, textoDeLetras, tablaDeCodigo, nivelDe, posicionDe, nivelViable, balanceEn,
  mutarLongitud, cromosomaDe, letrasUtiles, letraAlAzar, distanciaDeEdicion, distanciaGenetica, activas,
} from '../js/motor/cromosoma.js';
import { crearMundo, sembrar, recalcularDerivados, mutarLongitudEnVida } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar } from '../js/motor/azar.js';
import { guardarSimulacion, cargarSimulacion, estadoDeMundo, mundoDeEstado } from '../js/motor/serializar.js';
import { validar, porDefecto } from '../js/motor/parametros.js';
import { Registro, avanzarConRegistro, indiceEscalar } from '../js/motor/estadisticas.js';
import { repartoDelGenoma, genomaMedio } from '../js/motor/genoma.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana, colocar } from './ayudas.js';

const leer = (r) => JSON.parse(readFileSync(new URL(`../experimentos/08-cromosoma-circular/${r}`, import.meta.url))).parametros;
const BASE8 = leer('parametros.json');
const CAPACIDADES = leer('capacidades/parametros.json');
const FOTO = '10241023100201103';
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} ≠ ${b}`);
const cromosomas = (m) => Array.from({ length: m.N }, (_, i) => cromosomaDe(m, i));
const estado = (m) => ({ ...instantanea(m), cromosomas: cromosomas(m), letras: Array.from(m.letras.subarray(0, m.N)) });

/** Un mundo pequeño, con mucha luz y mucho recambio, en que la longitud cambia. */
function mundo19(extra = {}, semilla = 3) {
  const m = crearMundo({
    ...CAPACIDADES, columnas: 32, filas: 16, poblacionArranque: 40, ganancia: 12, mortalidad: 2e-4,
    longitudCromosoma: 60, mutacionLetra: 0.005, mutacionLongitud: 0.01, costeLetra: 0.002, longitudMaxima: 90, ...extra,
  }, semilla);
  sembrar(m);
  return m;
}

// --- La mutación ---------------------------------------------------------------

test('mutarLongitud: con probabilidad 0 no toca nada ni gasta azar', () => {
  const est = crearAzar(1);
  const antes = Array.from(est);
  const v = letrasDeTexto('0123401234');
  assert.deepEqual(mutarLongitud(v, 0, 10, 10, 0, est), [10, 0]);
  assert.deepEqual(Array.from(est), antes);
  assert.equal(textoDeLetras(v), '0123401234');
});

test('mutarLongitud: con un solo cambio, o falta una letra o sobra una, y las demás siguen en orden', () => {
  const est = crearAzar(7);
  const original = '01234012340123401234';
  let borrados = 0, insertados = 0;
  const sitios = new Set();
  for (let k = 0; k < 20000; k++) {
    const v = new Uint8Array(3 + 40 + 2).fill(9); // con vecinos a los lados que no se pueden pisar
    v.set(letrasDeTexto(original), 3);
    const [largo, cambios] = mutarLongitud(v, 3, 20, 40, 0.02, est);
    assert.deepEqual([v[0], v[1], v[2], v[43], v[44]], [9, 9, 9, 9, 9]);
    if (cambios !== 1) continue;
    const texto = textoDeLetras(v, 3, largo);
    const [corto, largoT] = largo === 19 ? [texto, original] : [original, texto];
    assert.equal(largoT.length, corto.length + 1);
    let q = 0;
    while (q < corto.length && corto[q] === largoT[q]) q++;
    assert.equal(corto.slice(q), largoT.slice(q + 1), `${original} → ${texto}`);
    sitios.add(q);
    if (largo === 19) borrados++; else insertados++;
  }
  assert.ok(borrados > 2000 && insertados > 2000);
  assert.ok(Math.abs(borrados - insertados) < 5 * Math.sqrt(borrados + insertados), `${borrados} borrados y ${insertados} inserciones`);
  assert.ok(sitios.size >= 19, 'en cualquier sitio');
});

test('mutarLongitud: tantos cambios como dice la probabilidad, y la longitud no se mueve de media', () => {
  const est = crearAzar(11);
  let cambios = 0, suma = 0;
  const veces = 20000;
  for (let k = 0; k < veces; k++) {
    const [largo, c] = mutarLongitud(new Uint8Array(400), 0, 100, 400, 0.03, est);
    cambios += c;
    suma += largo - 100;
  }
  assert.ok(Math.abs(cambios / veces - 3) < 0.06, `${cambios / veces} cambios por copia`);
  assert.ok(Math.abs(suma / veces) < 0.06, `${suma / veces} letras de media`);
});

test('mutarLongitud: no baja del mínimo ni pasa del máximo', () => {
  const est = crearAzar(5);
  let largo = 6;
  let menor = 99, mayor = 0;
  const v = new Uint8Array(9);
  for (let k = 0; k < 5000; k++) {
    [largo] = mutarLongitud(v, 0, largo, 9, 0.5, est);
    menor = Math.min(menor, largo);
    mayor = Math.max(mayor, largo);
  }
  assert.deepEqual([menor, mayor], [LARGO_MINIMO, 9]);
});

// --- Leer cromosomas de cualquier longitud ----------------------------------------

test('nivelDe: un cromosoma de menos de 17 letras se lee dando las vueltas que haga falta', () => {
  const sec = letrasDeTexto(FOTO);
  for (const texto of ['1024', '10241', '102410231', '1024102310020110', FOTO, `${FOTO}3`]) {
    const n = texto.length;
    // Lectura ingenua: el mismo texto repetido, desde el primer código.
    let esperado = 0;
    for (let i = 0; i < n; i++) {
      const leida = Array.from({ length: 17 }, (_, k) => texto[(i + k) % n]).join('');
      if (!leida.startsWith('1024')) continue;
      let puntos = 1, prima = 1;
      for (let k = 4; k < 17 && prima >= 0.01; k++) if (leida[k] === FOTO[k]) puntos += prima; else prima /= 2;
      esperado = Math.max(esperado, puntos);
    }
    assert.equal(nivelDe(letrasDeTexto(texto), 0, n, sec), esperado, texto);
  }
  assert.equal(nivelDe(sec, 0, 17, sec), 14);
});

test('letrasUtiles: 17 por capacidad, sin contar dos veces las compartidas ni la que no hace nada', () => {
  const m = mundoMudo({ cromosoma: 'si', ataqueCromosoma: 'si', longitudCromosoma: 60, mutacionLongitud: 0.01, longitudMaxima: 100 });
  const tabla = tablaDeCodigo(0);
  const caps = activas(m.p);
  const poner = (c, texto) => colocar(m, 0, c, genes({ cromosoma: texto }), 1);
  const ataque = textoDeLetras(tabla.ataque);
  const casos = [
    ['3'.repeat(30), 0],
    [FOTO + '3'.repeat(20), 17],
    [`${FOTO}33${textoDeLetras(tabla.neutra)}`, 17],
    [`${FOTO}33${ataque}3`, 34],
    [FOTO.slice(5) + '3'.repeat(9) + FOTO.slice(0, 5), 17], // a caballo del final
  ];
  casos.forEach(([texto, esperadas], c) => {
    const i = poner(c, texto);
    assert.equal(m.letras[i], texto.length);
    assert.equal(letrasUtiles(m, i, caps), esperadas, texto);
  });
  // Solapadas: la unión de las posiciones de las dos copias que cuentan.
  const texto = FOTO + ataque.slice(0, 4);
  const i = poner(10, texto);
  const n = texto.length;
  const posiciones = new Set();
  for (const nombre of ['fotosintesis', 'ataque', 'defensa']) {
    const pos = posicionDe(letrasDeTexto(texto), 0, n, tabla[nombre]);
    if (pos >= 0) for (let k = 0; k < 17; k++) posiciones.add((pos + k) % n);
  }
  assert.equal(letrasUtiles(m, i, caps), posiciones.size);
});

test('distancia de edición: casos conocidos, y es la que se usa si la longitud cambia', () => {
  const d = (a, b) => distanciaDeEdicion(letrasDeTexto(a), letrasDeTexto(b));
  assert.equal(d('01234', '01234'), 0);
  assert.equal(d('01234', '0234'), 1);
  assert.equal(d('01234', '012134'), 1);
  assert.equal(d('01234', '11230'), 2);
  assert.equal(d('0000', '1111'), 4);
  const m = mundoMudo({ cromosoma: 'si', longitudCromosoma: 20, mutacionLongitud: 0.01 });
  colocar(m, 0, 0, genes({ cromosoma: '0123401234' }), 1);
  colocar(m, 0, 1, genes({ cromosoma: '123401234' }), 1);
  cerca(distanciaGenetica(m, 0, 1), 0.1);
});

// --- El coste -------------------------------------------------------------------

test('coste por letra: cada organismo paga por ciclo costeLetra por sus letras, y se apunta aparte', () => {
  const m = mundoMudo({ cromosoma: 'si', longitudCromosoma: 50, mutacionLongitud: 0.01, costeLetra: 0.01, mantenimiento: 0.5, costeCapacidad: 1e-4 });
  const i = colocar(m, 2, 2, genes({ cromosoma: '3'.repeat(40), cap: 1000 }), 500);
  const j = colocar(m, 8, 8, genes({ cromosoma: '3'.repeat(120), cap: 1000 }), 500);
  cerca(m.gastoFijo[i], 0.5 + 0.1 + 0.4);
  cerca(m.gastoFijo[j], 0.5 + 0.1 + 1.2);
  avanzar(m, 10);
  cerca(m.energia[i], 500 - 10);
  cerca(m.energia[j], 500 - 18);
  cerca(m.cont.gastoCromosoma, 16);
  cerca(m.cont.gastoCapacidad, 2);
  cerca(m.cont.gastoFijo, 28);
  // Cambiar el coste en marcha se nota al recalcular los derivados.
  m.p.costeLetra = 0;
  recalcularDerivados(m);
  cerca(m.gastoFijo[i], 0.6);
});

test('coste por letra: también con la longitud fija, y nivelViable y balanceEn lo cuentan', () => {
  const p = validar({ ...BASE8, costeLetra: 0.002 });
  cerca(nivelViable(p, 500), (1.01 + 0.3) * 7);
  cerca(nivelViable(p, 500, 50), (1.01 + 0.1) * 7);
  cerca(balanceEn(p, { fotosintesis: 14 }, 500, { toxico1: 0, toxico2: 0, nutriente1: 0, nutriente2: 0 }, 100), 2 - 1.01 - 0.2);
  const m = mundoMudo({ cromosoma: 'si', longitudCromosoma: 50, costeLetra: 0.01 });
  colocar(m, 0, 0, genes({ cromosoma: '3'.repeat(50) }), 100);
  avanzar(m, 4);
  cerca(m.energia[0], 98);
});

// --- En marcha ------------------------------------------------------------------

test('la longitud se hereda, cambia, y todo sigue siendo coherente', () => {
  const m = mundo19();
  avanzar(m, 8000);
  verificarEstado(m);
  assert.ok(m.cont.nacimientos > 300);
  const largos = Array.from(m.letras.subarray(0, m.N));
  assert.ok(new Set(largos).size > 3, `longitudes: ${[...new Set(largos)]}`);
  for (let i = 0; i < m.N; i++) {
    assert.equal(cromosomaDe(m, i).length, m.letras[i]);
    cerca(m.gastoFijo[i], m.p.mantenimiento + m.p.costeCapacidad * m.cap[i] + m.p.costeLetra * m.letras[i]);
    cerca(m.fotosintesis[i], CIFRA_POR_NIVEL * nivelDe(letrasDeTexto(cromosomaDe(m, i)), 0, m.letras[i], m.tablaCodigo.fotosintesis));
  }
});

test('determinismo: trocear avanzar da lo mismo', () => {
  const a = mundo19();
  const b = mundo19();
  avanzar(a, 4000);
  for (let k = 0; k < 400; k++) avanzar(b, 10);
  assert.deepEqual(estado(b), estado(a));
  contCercana(b.cont, a.cont);
});

test('guardar y cargar continúa exactamente igual, y un archivo antiguo sin longitudes se entiende', () => {
  const a = mundo19();
  avanzar(a, 4000);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
  assert.deepEqual(estado(b), estado(a));
  avanzar(a, 1500);
  avanzar(b, 1500);
  assert.deepEqual(estado(b), estado(a));
  verificarEstado(b);
  const c = mundo19({ mutacionLongitud: 0, costeLetra: 0 });
  avanzar(c, 3000);
  const e = estadoDeMundo(c);
  delete e.letras;
  for (const clave of ['mutacionLongitud', 'costeLetra', 'longitudMaxima']) delete e.p[clave];
  const d = mundoDeEstado(e);
  assert.deepEqual(estado(d), estado(c));
  verificarEstado(d);
});

test('sin herencia, cada cría lleva un cromosoma de la longitud del principio', () => {
  const m = mundo19({ herenciaCromosoma: 'no', ganancia: 60 });
  avanzar(m, 4000);
  assert.ok(m.cont.nacimientos > 0);
  for (let i = 0; i < m.N; i++) assert.equal(m.letras[i], 60);
});

test('apagado: el sitio reservado no cambia nada, y sin gasto de azar', () => {
  assert.deepEqual([porDefecto().mutacionLongitud, porDefecto().costeLetra], [0, 0]);
  const a = mundo19({ mutacionLongitud: 0, costeLetra: 0 });
  const b = mundo19({ mutacionLongitud: 0, costeLetra: 0, longitudMaxima: 700 });
  avanzar(a, 3000);
  avanzar(b, 3000);
  assert.equal(b.largoCromosoma, 60);
  assert.deepEqual(estado(b), estado(a));
  assert.equal(a.cont.gastoCromosoma, 0);
  for (let i = 0; i < a.N; i++) assert.equal(a.letras[i], 60);
});

test('validar: el máximo nunca es menor que las letras del principio', () => {
  assert.equal(validar({ longitudCromosoma: 1500 }).longitudMaxima, 1500);
  assert.equal(validar({ longitudCromosoma: 60, longitudMaxima: 80 }).longitudMaxima, 80);
});

test('se puede empezar con solo 5 letras, y el mundo sigue siendo coherente', () => {
  assert.equal(validar({ longitudCromosoma: 5 }).longitudCromosoma, 5);
  assert.equal(validar({ longitudCromosoma: 4 }).longitudCromosoma, 5);
  const m = mundo19({ longitudCromosoma: 5, mutacionLongitud: 0.05 });
  assert.equal(m.p.longitudCromosoma, 5);
  avanzar(m, 3000);
  verificarEstado(m);
  assert.ok(m.N > 0);
  assert.ok(Array.from(m.letras.subarray(0, m.N)).some((n) => n > 5));
});

test('colocar: con longitud variable vale cualquier longitud permitida; con la fija, solo la del parámetro', () => {
  const m = mundoMudo({ cromosoma: 'si', longitudCromosoma: 20, mutacionLongitud: 0.01, longitudMaxima: 40 });
  assert.throws(() => colocar(m, 0, 0, genes({ cromosoma: '102' }), 1), /letras/);
  assert.throws(() => colocar(m, 1, 0, genes({ cromosoma: '1'.repeat(41) }), 1), /letras/);
  const fija = mundoMudo({ cromosoma: 'si', longitudCromosoma: 20 });
  assert.throws(() => colocar(fija, 0, 0, genes({ cromosoma: '1'.repeat(21) }), 1), /letras/);
});

test('estadísticas: letras media, mínima y máxima, y el gasto en letras separado del de seguir vivo', () => {
  const m = mundo19();
  const r = new Registro(m);
  avanzarConRegistro(m, r, 3001);
  const { datos, canales, longitud } = r.escalares.copia();
  const ultimo = (nombre) => datos[(longitud - 1) * canales + indiceEscalar(nombre)];
  assert.ok(ultimo('letrasMinima') <= ultimo('letrasMedia') && ultimo('letrasMedia') <= ultimo('letrasMaxima'));
  assert.ok(ultimo('gastoCromosoma') > 0);
  cerca(ultimo('gastoBase'), m.p.mantenimiento, 1e-5);
});

// --- La regla por individuo y ciclo (mutacionLongitudCiclo) ---------------------------

const POR_CICLO = { mutacionLongitud: 0, mutacionLongitudCiclo: 0.0005 };

/** Si `largo` es `corto` con una letra más en algún sitio. */
const sobraUna = (corto, largo) => {
  let q = 0;
  while (q < corto.length && corto[q] === largo[q]) q++;
  return largo.length === corto.length + 1 && corto.slice(q) === largo.slice(q + 1);
};

test('por ciclo: a cada individuo le toca con esa probabilidad, tenga las letras que tenga, y es una letra de más o de menos', () => {
  const m = mundoMudo({ cromosoma: 'si', longitudCromosoma: 20, mutacionLongitudCiclo: 0.1, longitudMaxima: 400 });
  const corto = '01234'.repeat(4), largo = '01234'.repeat(40);
  for (let c = 0; c < 10; c++) colocar(m, 0, c, genes({ cromosoma: c % 2 ? largo : corto }), 1);
  const veces = 20000;
  const cambios = [0, 0], suma = [0, 0];
  const sitios = new Set();
  for (let k = 0; k < veces; k++) {
    mutarLongitudEnVida(m, m.N, m.azar);
    for (let i = 0; i < m.N; i++) {
      const original = i % 2 ? largo : corto;
      const d = m.letras[i] - original.length;
      if (d === 0) continue;
      const ahora = cromosomaDe(m, i);
      assert.ok(d === 1 ? sobraUna(original, ahora) : sobraUna(ahora, original), `${original} → ${ahora}`);
      cambios[i % 2]++;
      suma[i % 2] += d;
      if (i % 2 === 0) { let q = 0; while (q < 20 && ahora[q] === original[q]) q++; sitios.add(q); }
      m.cromosoma.set(letrasDeTexto(original), i * m.largoCromosoma);
      m.letras[i] = original.length;
    }
  }
  const esperados = 5 * veces * 0.1;
  for (const k of [0, 1]) {
    assert.ok(Math.abs(cambios[k] - esperados) < 5 * Math.sqrt(esperados), `${cambios[k]} cambios y se esperaban ${esperados}`);
    assert.ok(Math.abs(suma[k]) < 5 * Math.sqrt(cambios[k]), `balance ${suma[k]}: insertar y borrar, igual de probables`);
  }
  assert.ok(sitios.size >= 19, 'en cualquier sitio');
});

test('por ciclo: cambia al propio organismo en vida, con sus cifras y su gasto, sin que nazca nadie', () => {
  const m = mundoMudo({ cromosoma: 'si', longitudCromosoma: 40, mutacionLongitudCiclo: 0.05, longitudMaxima: 100, costeLetra: 0.01, mantenimiento: 0.5 });
  for (let c = 0; c < 8; c++) colocar(m, 4, c, genes({ cromosoma: FOTO + '3'.repeat(23), cap: 1e6 }), 1e5);
  const cifras = Array.from(m.fotosintesis.subarray(0, 8));
  avanzar(m, 400);
  assert.equal(m.N, 8);
  assert.equal(m.cont.nacimientos, 0);
  assert.ok(Array.from(m.letras.subarray(0, 8)).some((n) => n !== 40));
  assert.notDeepEqual(Array.from(m.fotosintesis.subarray(0, 8)), cifras);
  for (let i = 0; i < 8; i++) cerca(m.gastoFijo[i], m.p.mantenimiento + m.p.costeCapacidad * m.cap[i] + 0.01 * m.letras[i]);
  verificarEstado(m);
});

test('por ciclo: no baja del mínimo ni pasa del máximo', () => {
  const m = mundoMudo({ cromosoma: 'si', longitudCromosoma: 20, mutacionLongitudCiclo: 1, longitudMaxima: 21 });
  colocar(m, 0, 0, genes({ cromosoma: '01234' }), 1);
  let menor = 99, mayor = 0;
  for (let k = 0; k < 20000; k++) {
    mutarLongitudEnVida(m, 1, m.azar);
    menor = Math.min(menor, m.letras[0]);
    mayor = Math.max(mayor, m.letras[0]);
  }
  assert.deepEqual([menor, mayor], [LARGO_MINIMO, 21]);
});

test('por ciclo: se hereda, trocear avanzar da lo mismo, y guardar y cargar continúa igual', () => {
  const a = mundo19(POR_CICLO);
  avanzar(a, 9000);
  const b = mundo19(POR_CICLO);
  for (let k = 0; k < 900; k++) avanzar(b, 10);
  assert.deepEqual(estado(b), estado(a));
  const { mundo: c } = cargarSimulacion(guardarSimulacion(a, null));
  avanzar(a, 3000);
  avanzar(c, 3000);
  assert.deepEqual(estado(c), estado(a));
  verificarEstado(a);
  assert.ok(a.cont.nacimientos > 300);
  assert.ok(new Set(a.letras.subarray(0, a.N)).size > 3);
});

// Calculada con el motor anterior a la regla por ciclo (commit 3cd49dd), con Node 26.5.0.
const HUELLA = { N: 155, azar: [1356574388, -1853675454, -2045567870, 363552], nacimientos: 413, letras: 9327 };

test('regla antigua: da lo mismo, número a número, que antes de añadir la regla por ciclo', () => {
  const m = mundo19();
  avanzar(m, 6000);
  let suma = 0;
  for (let i = 0; i < m.N; i++) suma += m.letras[i];
  assert.deepEqual({ N: m.N, azar: Array.from(m.azar), nacimientos: m.cont.nacimientos, letras: suma }, HUELLA);
});

// --- ADN basura y genes que se solapan -------------------------------------------

/** Un organismo con ese cromosoma, en un mundo con las cinco capacidades. */
function conCromosoma(cromosoma, extra = {}) {
  const m = mundoMudo({
    cromosoma: 'si', longitudCromosoma: 20, mutacionLongitud: 0.01, longitudMaxima: 80,
    ataqueCromosoma: 'si', movilidadCromosoma: 'si', reproduccionCromosoma: 'si', ...extra,
  });
  colocar(m, 0, 0, genes({ cromosoma }), 1);
  return m;
}

test('genoma: un gen entero y letras sueltas: 17 letras codifican una capacidad y las demás son basura', () => {
  assert.deepEqual(repartoDelGenoma(conCromosoma(FOTO + '0'.repeat(13)), 0), [13, 17, 0, 0]);
  assert.deepEqual(repartoDelGenoma(conCromosoma('0'.repeat(25)), 0), [25, 0, 0, 0]);
  // Con el gen partido por el final del cromosoma, que es circular, sale lo mismo.
  assert.deepEqual(repartoDelGenoma(conCromosoma(FOTO.slice(9) + '0'.repeat(13) + FOTO.slice(0, 9)), 0), [13, 17, 0, 0]);
});

test('genoma: una copia repetida y el gen sin efecto son basura', () => {
  assert.deepEqual(repartoDelGenoma(conCromosoma(FOTO + FOTO), 0), [17, 17, 0, 0]);
  const neutra = textoDeLetras(tablaDeCodigo(0).neutra);
  assert.deepEqual(repartoDelGenoma(conCromosoma(FOTO + neutra), 0), [17, 17, 0, 0]);
});

test('genoma: donde dos genes se solapan, las letras codifican dos capacidades; con tres, tres', () => {
  // El código de la defensa, cinco letras después del de la fotosíntesis: comparten 12.
  const tabla = tablaDeCodigo(0);
  const codigo = (c) => textoDeLetras(tabla[c], 0, 4);
  const dos = `${FOTO.slice(0, 5)}${codigo('defensa')}${'0'.repeat(31)}`;
  assert.deepEqual(repartoDelGenoma(conCromosoma(dos), 0), [40 - 22, 10, 12, 0]);
  const tres = `${FOTO.slice(0, 5)}${codigo('defensa')}0${codigo('reproduccion')}${'0'.repeat(26)}`;
  // Empiezan en 0, 5 y 10: 0-4 una, 5-9 dos, 10-16 tres, 17-21 dos, 22-26 una.
  assert.deepEqual(repartoDelGenoma(conCromosoma(tres), 0), [40 - 27, 10, 10, 7]);
});

test('genoma: en un cromosoma más corto que el gen, cada letra cuenta una vez', () => {
  assert.deepEqual(repartoDelGenoma(conCromosoma(FOTO.slice(0, 10)), 0), [0, 10, 0, 0]);
});

test('genoma: lo mismo que buscar gen a gen, con cromosomas al azar de 4 a 600 letras y 14 capacidades', () => {
  const m = mundoMudo({
    columnas: 16, filas: 8, cromosoma: 'si', longitudCromosoma: 20, mutacionLongitud: 0.01, longitudMaxima: 600, ataqueCromosoma: 'si',
    tiposAtaqueCromosoma: 4, movilidadCromosoma: 'si', reproduccionCromosoma: 'si', toxicos: 2, nutrientes: 2,
  });
  const caps = activas(m.p).filter((c) => c !== 'neutra');
  const est = crearAzar(5);
  let repetidos = 0;
  for (let i = 0; i < 60; i++) {
    const largo = i < 20 ? 4 + i : 20 + 10 * (i - 2);
    colocar(m, Math.floor(i / m.n), i % m.n, genes({ cromosoma: Array.from({ length: largo }, () => letraAlAzar(est)) }), 1);
    const veces = new Array(largo).fill(0);
    for (const c of caps) {
      const pos = posicionDe(m.cromosoma, i * m.largoCromosoma, largo, m.tablaCodigo[c]);
      if (pos >= 0) for (let k = 0; k < Math.min(17, largo); k++) veces[(pos + k) % largo]++;
      const texto = cromosomaDe(m, i) + cromosomaDe(m, i).slice(0, 3);
      if (texto.split(textoDeLetras(m.tablaCodigo[c], 0, 4)).length > 2) repetidos++;
    }
    assert.deepEqual(repartoDelGenoma(m, i), [0, 1, 2, 3].map((k) => veces.filter((v) => (k < 3 ? v === k : v >= 3)).length), `${largo} letras`);
  }
  assert.ok(repetidos > 0, 'algún gen está repetido');
});

test('genoma: la basura es lo que no cuenta letrasUtiles, y medir no cambia el mundo', () => {
  const m = mundo19();
  avanzar(m, 4000);
  assert.ok(m.N > 0);
  const antes = estado(m);
  let basura = 0;
  for (let i = 0; i < m.N; i++) {
    const r = repartoDelGenoma(m, i);
    assert.equal(r.reduce((a, b) => a + b, 0), m.letras[i]);
    assert.equal(r[0], m.letras[i] - letrasUtiles(m, i, activas(m.p)));
    basura += r[0] / m.letras[i] / m.N;
  }
  const medio = genomaMedio(m);
  cerca(medio[0], basura);
  cerca(medio.reduce((a, b) => a + b, 0), 1);
  assert.deepEqual(estado(m), antes);
});

test('estadísticas: el reparto del genoma está en las series, y sin longitud que cambie queda sin dato', () => {
  const canales4 = ['genomaBasura', 'genomaUna', 'genomaDos', 'genomaTres'];
  const ultimos = (extra) => {
    const m = mundo19(extra);
    const r = new Registro(m);
    avanzarConRegistro(m, r, 3000);
    const { datos, canales, longitud } = r.escalares.copia();
    return canales4.map((nombre) => datos[(longitud - 1) * canales + indiceEscalar(nombre)]);
  };
  const con = ultimos();
  assert.ok(con[1] > 0);
  cerca(con.reduce((a, b) => a + b, 0), 1, 1e-6);
  assert.ok(ultimos({ mutacionLongitud: 0 }).every(Number.isNaN));
});

test('por ciclo, con los genes leídos del cromosoma: si baja la capacidad, la energía que no cabe se pierde y queda apuntada', () => {
  const leidos = { almacenCromosoma: 'si', umbralCromosoma: 'si', reservaCromosoma: 'si', distanciaCromosoma: 'si', longevidadCromosoma: 'si' };
  const sec = textoDeLetras(tablaDeCodigo(0).almacen);
  const m = mundoMudo({ cromosoma: 'si', ...leidos, almacenSinCodigo: 300, almacenNivelMaximo: 1000, longitudCromosoma: 40, mutacionLongitudCiclo: 0.02, longitudMaxima: 60 });
  for (let c = 0; c < 8; c++) colocar(m, 4, c, genes({ cromosoma: sec + '3'.repeat(23) }), 1000);
  const suma = () => m.energia.subarray(0, m.N).reduce((a, b) => a + b, 0);
  assert.equal(suma(), 8000);
  for (let k = 0; k < 200; k++) mutarLongitudEnVida(m, m.N, m.azar);
  assert.ok(suma() < 8000, 'alguno ha perdido capacidad');
  cerca(m.cont.recorteCria, 8000 - suma());
  verificarEstado(m);
  // En marcha, con todo a la vez.
  for (const extra of [{}, { rutas: 'si', costeLetra: 0 }, { aniosAmbiente: 0.05 }]) {
    const w = mundo19({ ...POR_CICLO, mutacionLongitudCiclo: 0.002, ...leidos, ...extra });
    for (let k = 0; k < 12; k++) { avanzar(w, 250); verificarEstado(w); }
    assert.ok(w.N > 0);
  }
});
