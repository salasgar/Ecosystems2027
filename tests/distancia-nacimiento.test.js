// Distancia de nacimiento como gen heredable (distanciaHeredable = si).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMundo, sembrar, colocar, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { Registro, avanzarConRegistro, indiceEscalar, GENES } from '../js/motor/estadisticas.js';
import { estadoDeMundo, mundoDeEstado } from '../js/motor/serializar.js';
import { mundoMudo } from './ayudas.js';

const CON = { distanciaHeredable: 'si' };

/** Un progenitor en el centro de un tablero vacío; devuelve dónde nace su cría. */
function criaDe(distCria, semilla, extra = {}) {
  const m = mundoMudo({ ...CON, columnas: 64, filas: 64, costeCriaFijo: 0, costeCriaProporcional: 0, ...extra }, semilla);
  colocar(m, 32, 32, { vel: 0, cap: 1000, umbral: 100, reserva: 50, distCria }, 200);
  avanzar(m, 1);
  return m;
}

test('distancia heredable: la cría nace a la distancia del gen y la hereda', () => {
  for (let semilla = 1; semilla <= 40; semilla++) {
    const m = criaDe(10, semilla);
    assert.equal(m.N, 2);
    const d = Math.hypot(m.x[1] - m.x[0], m.y[1] - m.y[0]);
    assert.ok(Math.abs(d - 10) < 1e-9, `distancia ${d}`);
    assert.equal(m.distCria[1], 10); // sigmaLog = 0 en el mundo mudo
    assert.equal(m.testigoDistCria[1], 10);
    assert.deepEqual(comprobarInvariantes(m), []);
  }
});

test('distancia heredable: con distancia 1 nace en una de las 8 casillas vecinas', () => {
  const vistas = new Set();
  for (let semilla = 1; semilla <= 200; semilla++) {
    const m = criaDe(1, semilla);
    if (m.N < 2) continue; // puede caer en la casilla del progenitor, ocupada
    const df = m.fila[1] - m.fila[0];
    const dc = m.col[1] - m.col[0];
    assert.ok(Math.max(Math.abs(df), Math.abs(dc)) === 1, `(${df}, ${dc})`);
    vistas.add(`${df},${dc}`);
  }
  assert.equal(vistas.size, 8);
});

test('distancia heredable: al mutar no baja de 1 y el testigo muta aparte', () => {
  const m = mundoMudo({ ...CON, sigmaLog: 0.5, columnas: 64, filas: 64, costeCriaFijo: 0, costeCriaProporcional: 0, densidadInicial: 0.1 }, 3);
  sembrar(m);
  avanzar(m, 500);
  let distintos = 0;
  for (let i = 0; i < m.N; i++) {
    assert.ok(m.distCria[i] >= 1 && m.testigoDistCria[i] >= 1);
    if (m.distCria[i] !== m.testigoDistCria[i]) distintos++;
  }
  assert.ok(distintos > 0);
  assert.deepEqual(comprobarInvariantes(m), []);
});

test('distancia heredable: estadísticas, y guardar y seguir da lo mismo', () => {
  const nuevo = () => {
    const m = crearMundo({ ...CON, columnas: 32, filas: 16 }, 5);
    sembrar(m);
    return m;
  };
  const a = nuevo();
  const registro = new Registro(a);
  avanzarConRegistro(a, registro, 200);
  const datos = registro.exportar(['escalares', 'genes']);
  assert.ok(JSON.stringify(datos.genes.distCria) !== JSON.stringify(datos.genes.testigoDistCria));
  assert.ok(indiceEscalar('distCriaMedia') >= 0 && GENES.some((g) => g.clave === 'distCria'));
  const b = mundoDeEstado(estadoDeMundo(a));
  avanzar(a, 200);
  avanzar(b, 200);
  assert.equal(b.N, a.N);
  assert.deepEqual(b.distCria.slice(0, b.N), a.distCria.slice(0, a.N));
});

test('distancia heredable: apagada o con cadena trófica, el gen no existe', () => {
  for (const p of [{}, { ...CON, cadenaTrofica: 'si' }]) {
    const m = crearMundo({ ...p, columnas: 32, filas: 16 }, 5);
    sembrar(m);
    avanzar(m, 100);
    for (let i = 0; i < m.N; i++) assert.equal(m.distCria[i] + m.testigoDistCria[i], 0);
  }
});
