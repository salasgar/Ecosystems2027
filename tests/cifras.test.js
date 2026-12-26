// El reparto de cada capacidad en la población y su media por latitud. Lo esperado se
// calcula aparte, organismo a organismo, leyendo los niveles de su cromosoma.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validar } from '../js/motor/parametros.js';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { nivelesDe } from '../js/motor/cromosoma.js';
import { CIFRAS, cifrasEn, escalaDeCifras, intervaloDeCifra, medianaDeCifra } from '../js/motor/cifras.js';
import { Registro, avanzarConRegistro } from '../js/motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion, empaquetar, desempaquetar } from '../js/motor/serializar.js';
import { graficaConSentido } from '../js/ui/visibles-graficas.js';

const ficha = (carpeta) => JSON.parse(readFileSync(new URL(`../experimentos/${carpeta}/parametros.json`, import.meta.url), 'utf8')).parametros;
const PEQUENO = { columnas: 32, filas: 16, ciclosPorDia: 40, poblacionArranque: 80 };
const TODO = validar({
  ...ficha('08-cromosoma-circular/capacidades'), ...PEQUENO, ataqueCromosoma: 'si', tiposAtaqueCromosoma: 4,
  reproduccionCromosoma: 'si', longevidadCromosoma: 'si', toxicos: 2, nutrientes: 2, modoLuz: 'binaria',
});
const REPARTO = validar({ ...ficha('06-ataque-fotosintesis-defensa'), ...PEQUENO, tiposAtaque: 'dos', caracteristicaNeutra: 'si' });

function correr(p, dias) {
  const mundo = crearMundo(p, 11);
  sembrar(mundo);
  const registro = new Registro(mundo);
  avanzarConRegistro(mundo, registro, dias * p.ciclosPorDia);
  registro.muestrear(mundo); // la última muestra, la del estado de ahora
  assert.ok(mundo.N > 10);
  return { mundo, registro };
}

const cerca = (a, b, que) => assert.ok(Math.abs(a - b) < 1e-3, `${que}: ${a} ≠ ${b}`);

/** Compara la última muestra con lo que sale de `cifraDe(i, clave)`. */
function comprobarUltima({ mundo, registro }, cifraDe) {
  const s = registro.exportar(['genes', 'reciente']);
  const n = s.escalaCifras.intervalos;
  const B = s.bandas;
  assert.deepEqual(Object.keys(s.repartos), cifrasEn(mundo.p).map((c) => c.clave));
  for (const clave of Object.keys(s.repartos)) {
    const reparto = new Array(n).fill(0);
    const suma = new Array(B).fill(0);
    const cuenta = new Array(B).fill(0);
    for (let i = 0; i < mundo.N; i++) {
      const cifra = cifraDe(i, clave);
      reparto[intervaloDeCifra(cifra, s.escalaCifras)] += 1 / mundo.N;
      const b = Math.floor((mundo.fila[i] * B) / mundo.m);
      suma[b] += cifra;
      cuenta[b]++;
    }
    const r = s.repartos[clave];
    reparto.forEach((v, k) => cerca(r.datos[(r.longitud - 1) * n + k], v, `${clave}, intervalo ${k}`));
    const l = s.reciente[clave];
    for (let b = 0; b < B; b++) {
      const v = l.datos[(l.longitud - 1) * B + b];
      if (cuenta[b] === 0) assert.ok(Number.isNaN(v), `${clave}, banda ${b} vacía`);
      else cerca(v, suma[b] / cuenta[b], `${clave}, banda ${b}`);
    }
  }
}

test('cifras: con todo encendido en el cromosoma, reparto y latitud salen de los niveles de cada organismo', () => {
  const corrida = correr(TODO, 6);
  assert.equal(cifrasEn(TODO).length, CIFRAS.length);
  const niveles = Array.from({ length: corrida.mundo.N }, (_, i) => nivelesDe(corrida.mundo, i));
  comprobarUltima(corrida, (i, clave) => {
    assert.ok(niveles[i][clave] !== undefined, clave);
    return (niveles[i][clave] * 100) / 14;
  });
});

test('cifras: con las 100 unidades repartidas, las cifras son las de cada organismo', () => {
  const corrida = correr(REPARTO, 6);
  assert.deepEqual(cifrasEn(REPARTO).map((c) => c.clave), ['fotosintesis', 'ataque', 'defensa', 'ataque2', 'defensa2', 'neutra']);
  comprobarUltima(corrida, (i, clave) => corrida.mundo[clave][i]);
});

test('cifras: qué capacidades hay en cada mundo', () => {
  const de = (p) => cifrasEn(validar(p)).map((c) => c.clave).join(' ');
  assert.equal(de(ficha('01-coste-de-moverse')), '');
  assert.equal(de(ficha('04-depredadores')), '');
  assert.equal(de(ficha('17-rutas-metabolicas')), '');
  assert.equal(de(ficha('06-ataque-fotosintesis-defensa')), 'fotosintesis ataque defensa');
  assert.equal(de(ficha('08-cromosoma-circular')), 'fotosintesis neutra');
  assert.ok(de(ficha('08-cromosoma-circular/capacidades')).startsWith('fotosintesis ataque defensa reproduccion'));
});

test('cifras: el intervalo de cada nivel y de los extremos', () => {
  const niveles = escalaDeCifras(TODO);
  for (let k = 0; k <= 14; k++) assert.equal(intervaloDeCifra((k * 100) / 14, niveles), k);
  const seguida = escalaDeCifras(REPARTO);
  assert.deepEqual([0, 3.9, 4, 99.9, 100].map((v) => intervaloDeCifra(v, seguida)), [0, 0, 1, 24, 24]);
});

test('cifras: la mediana', () => {
  const niveles = escalaDeCifras(TODO);
  const hist = new Float32Array(30);
  hist[15] = 0.4; hist[15 + 7] = 0.35; hist[15 + 14] = 0.25; // la segunda columna
  cerca(medianaDeCifra(hist, 15, niveles), 50, 'nivel 7');
  assert.ok(Number.isNaN(medianaDeCifra(hist, 0, niveles)));
  const seguida = escalaDeCifras(REPARTO);
  cerca(medianaDeCifra(new Float32Array(25).fill(1 / 25), 0, seguida), 50, 'reparto uniforme');
  assert.ok(Number.isNaN(medianaDeCifra(new Float32Array(25).fill(NaN), 0, seguida)));
});

test('cifras: guardar y cargar conserva las series; un archivo anterior las deja sin dato y sigue', () => {
  const { mundo, registro } = correr(TODO, 5);
  const archivo = guardarSimulacion(mundo, registro);
  const igual = cargarSimulacion(archivo.slice(0));
  assert.deepEqual(igual.registro.exportar(), registro.exportar());

  // Como lo escribía la versión anterior: sin nada de las capacidades.
  const viejo = desempaquetar(archivo.slice(0));
  delete viejo.registro.repartos;
  for (const parte of ['latitud', 'reciente']) for (const { clave } of CIFRAS) delete viejo.registro[parte][clave];
  const { mundo: m2, registro: r2 } = cargarSimulacion(empaquetar(viejo));
  const antes = r2.exportar();
  for (const { clave } of CIFRAS) {
    assert.ok(antes.repartos[clave].datos.every(Number.isNaN), clave);
    for (const parte of ['latitud', 'reciente']) {
      assert.equal(antes[parte][clave].longitud, antes[parte].vel.longitud);
      assert.ok(antes[parte][clave].datos.every(Number.isNaN), clave);
    }
  }
  avanzarConRegistro(m2, r2, 3 * m2.p.ciclosPorDia);
  avanzarConRegistro(mundo, registro, 3 * mundo.p.ciclosPorDia);
  const a = r2.exportar(), b = registro.exportar();
  assert.deepEqual(a.escalares, b.escalares);
  for (const { clave } of CIFRAS) {
    const n = b.escalaCifras.intervalos;
    assert.equal(a.repartos[clave].longitud, b.repartos[clave].longitud);
    assert.deepEqual(a.repartos[clave].datos.slice(-n), b.repartos[clave].datos.slice(-n));
    assert.deepEqual(a.reciente[clave].datos.slice(-b.bandas), b.reciente[clave].datos.slice(-b.bandas));
  }
});

test('cifras: cada una tiene su gráfica en Genes y en Latitud, y solo se enseña si la hay', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const { clave, hay } of CIFRAS) {
    for (const id of [`g-gen-${clave}`, `g-lat-${clave}`]) assert.equal(html.split(`id="${id}"`).length, 2, id);
    for (const p of [TODO, REPARTO, validar(ficha('01-coste-de-moverse'))]) {
      assert.equal(graficaConSentido(`g-gen-${clave}`, p), hay(p), clave);
    }
    assert.ok(graficaConSentido(`g-lat-${clave}`, TODO), clave);
    assert.ok(!graficaConSentido(`g-lat-${clave}`, validar({ ...REPARTO, modoLuz: 'uniforme' })), clave);
  }
});
