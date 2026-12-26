import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { exportacion, avisoDeCambios } from '../js/ui/exportacion.js';
import { DEFINICIONES, porDefecto, validar } from '../js/motor/parametros.js';
import { crearMundo, sembrar, cambiarParametros } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { Registro, avanzarConRegistro } from '../js/motor/estadisticas.js';
import { estadoDeMundo, mundoDeEstado, guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';

const enMarcha = () => validar({ ...porDefecto(), ciclosPorDia: 70, diasPorAnio: 356 });
const sinCambios = () => ({ completo: true, cambios: [] });
const exportar = (x) => exportacion({ definiciones: DEFINICIONES, ...x });
const deMundo = (m) => {
  const mundo = structuredClone({ semilla: m.semilla, parametros: m.p, historial: m.historial });
  return exportar({ panel: mundo, mundo });
};

test('exportar parámetros: guarda lo que está en marcha, no lo escrito en el panel', () => {
  const mundo = { semilla: 1, parametros: enMarcha(), historial: sinCambios() };
  const panel = { semilla: 5, parametros: { ...enMarcha(), ciclosPorDia: 30 } };
  const { datos, aviso } = exportar({ panel, mundo });
  assert.equal(datos.semilla, 1);
  assert.deepEqual(datos.parametros, mundo.parametros);
  assert.match(aviso, /no coincide con el panel/);
  assert.match(aviso, /semilla \(en marcha 1, en el panel 5\)/);
  assert.match(aviso, /en marcha 70, en el panel 30/);
});

test('exportar parámetros: sin diferencias ni cambios no avisa, y la lista va vacía', () => {
  const x = { semilla: 3, parametros: enMarcha() };
  assert.deepEqual(exportar({ panel: x, mundo: { ...structuredClone(x), historial: sinCambios() } }), { datos: { ...x, cambios: [] }, aviso: '' });
});

test('exportar parámetros: sin mundo todavía, guarda el panel', () => {
  const panel = { semilla: 2, parametros: enMarcha() };
  assert.deepEqual(exportar({ panel, mundo: null }), { datos: panel, aviso: '' });
});

test('exportar parámetros: con muchas diferencias, el aviso no las nombra todas', () => {
  const mundo = { semilla: 1, parametros: porDefecto(), historial: sinCambios() };
  const parametros = porDefecto();
  const numericas = DEFINICIONES.filter((d) => typeof d.defecto === 'number').slice(0, 11);
  for (const d of numericas) parametros[d.clave] += 1;
  assert.match(exportar({ panel: { semilla: 1, parametros }, mundo }).aviso, /; y 3 más\.$/);
});

const CON_CROMOSOMA = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/parametros.json', import.meta.url), 'utf8'));
const PARTIDA = { ...(CON_CROMOSOMA.parametros ?? CON_CROMOSOMA), columnas: 32, filas: 32 };

/** Simula con tres cambios en marcha, dos de ellos a mitad de un día. */
function conCambios() {
  const m = crearMundo(PARTIDA, 4);
  sembrar(m);
  const D = m.p.ciclosPorDia;
  avanzar(m, 20 * D);
  cambiarParametros(m, { ciclosPorDia: D - 40 }, DEFINICIONES);
  avanzar(m, 1234);
  cambiarParametros(m, { mortalidad: m.p.mortalidad * 3, costeCapacidad: m.p.costeCapacidad + 0.001, columnas: 999 }, DEFINICIONES);
  avanzar(m, 77);
  cambiarParametros(m, { mortalidad: m.p.mortalidad }, DEFINICIONES); // no cambia nada: no se anota
  cambiarParametros(m, { ganancia: m.p.ganancia * 1.1 }, DEFINICIONES);
  return { m, D };
}

test('exportar parámetros: cada cambio en marcha, con su ciclo exacto y su día', () => {
  const { m, D } = conCambios();
  const { datos, aviso } = deMundo(m);
  assert.deepEqual(datos.cambios.map((c) => c.ciclo), [20 * D, 20 * D + 1234, 20 * D + 1311]);
  assert.deepEqual(datos.cambios.map((c) => Object.keys(c.cambios).sort()), [['ciclosPorDia'], ['costeCapacidad', 'mortalidad'], ['ganancia']]);
  assert.deepEqual(datos.cambios[0].cambios, { ciclosPorDia: { de: D, a: D - 40 } });
  assert.equal(datos.cambios[0].dia, 20);
  assert.equal(datos.cambios[1].dia, Number((20 + 1234 / (D - 40)).toFixed(4)));
  assert.equal(datos.cambios[0].anio, Number((20 / m.p.diasPorAnio).toFixed(4)));
  assert.deepEqual(datos.parametros, m.p);
  assert.deepEqual(datos.parametrosIniciales, validar(PARTIDA));
  assert.match(aviso, /los 3 cambios/);
});

test('exportar parámetros: con el archivo se repite la simulación exactamente', () => {
  const { m } = conCambios();
  avanzar(m, 500);
  const archivo = JSON.parse(JSON.stringify(deMundo(m).datos));
  const r = crearMundo(archivo.parametrosIniciales, archivo.semilla);
  sembrar(r);
  for (const c of archivo.cambios) {
    avanzar(r, c.ciclo - r.t);
    cambiarParametros(r, Object.fromEntries(Object.entries(c.cambios).map(([k, v]) => [k, v.a])), DEFINICIONES);
  }
  avanzar(r, m.t - r.t);
  assert.ok(m.N > 0);
  assert.deepEqual(estadoDeMundo(r), estadoDeMundo(m));
});

test('exportar parámetros: el día de cada cambio es el de las series', () => {
  const m = crearMundo(PARTIDA, 4);
  sembrar(m);
  const r = new Registro(m);
  const D = m.p.ciclosPorDia;
  avanzarConRegistro(m, r, 10 * D);
  cambiarParametros(m, { ciclosPorDia: D / 2 }, DEFINICIONES);
  avanzarConRegistro(m, r, 15 * (D / 2));
  cambiarParametros(m, { ganancia: m.p.ganancia + 1 }, DEFINICIONES);
  assert.deepEqual(deMundo(m).datos.cambios.map((c) => c.dia), [10, 25]);
  assert.equal(r.escalares.longitud, 25);
});

test('exportar parámetros: los cambios sobreviven a guardar y cargar la simulación', () => {
  const { m } = conCambios();
  const { mundo } = cargarSimulacion(guardarSimulacion(m, null));
  assert.deepEqual(mundo.historial, m.historial);
  cambiarParametros(mundo, { ganancia: 1 }, DEFINICIONES);
  assert.equal(mundo.historial.cambios.length, 4);
  assert.equal(m.historial.cambios.length, 3);
});

test('exportar parámetros: una simulación guardada antes de anotar los cambios lo dice', () => {
  const { m } = conCambios();
  const e = estadoDeMundo(m);
  delete e.historial;
  const { datos, aviso } = deMundo(mundoDeEstado(e));
  assert.equal(datos.historialCompleto, false);
  assert.equal(datos.parametrosIniciales, undefined);
  assert.match(aviso, /no anotaba los cambios/);
});

test('importar parámetros: avisa si el archivo trae cambios hechos en marcha', () => {
  assert.equal(avisoDeCambios({ parametros: {} }), '');
  assert.equal(avisoDeCambios({ cambios: [] }), '');
  assert.match(avisoDeCambios({ cambios: [{}] }), /se cambió algún parámetro/);
  assert.match(avisoDeCambios({ cambios: [{}, {}] }), /se cambiaron parámetros 2 veces/);
});
