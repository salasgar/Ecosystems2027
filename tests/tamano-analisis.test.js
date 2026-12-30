// Los veredictos del experimento 31 con datos inventados: salen cuando toca y no por falta de datos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SERIES, BASE } from '../herramientas/tamano-series.mjs';
import { conMutacion, mayorFertil, optimo } from '../herramientas/tamano-prediccion.mjs';
import { veredictos, cuantilT, cuantilF, intervalo } from '../herramientas/tamano-analisis.mjs';

let u = 1;
const azar = () => { u = (u * 48271) % 2147483647; return u / 2147483647; };
const normal = () => Math.sqrt(-2 * Math.log(azar())) * Math.cos(2 * Math.PI * azar());

/** Simulaciones inventadas: `centro(serie, arranque)` da ln s y `ruido`, la desviación entre semillas. */
function inventa(centro, { ruido = 0.02, semillas = null, testigo = 1, cambio = 0 } = {}) {
  const sims = [];
  for (const s of SERIES) for (const arranque of ['p', 'g']) for (let k = 0; k < (semillas ?? s.semillas); k++) {
    const ln = centro(s, arranque) + ruido * normal();
    sims.push({ serie: s.nombre, arranque, semilla: k + 1, extinta: false, ln, ln3: ln - cambio / 2, ln4: ln + cambio / 2 + 0.01 * normal(), testigo: testigo * normal() });
  }
  return sims;
}
const optimos = Object.fromEntries(SERIES.map((s) => [s.nombre, optimo(s).s]));
const segunLaCuenta = (s) => (s.nombre === 'todo-al-cubo' ? Math.log(8) : s.nombre === 'sin-coste-fijo' ? Math.log(0.05) : Math.log(optimos[s.nombre]));

test('análisis del tamaño: cuantiles e intervalos', () => {
  assert.ok(Math.abs(cuantilT(11) - 2.20099) < 1e-4);
  assert.ok(Math.abs(cuantilF(0.975, 22, 22) - 2.3578) < 2e-3);
  const i = intervalo([1, 2, 3]);
  assert.ok(Math.abs(i.b - (2 + 4.302653 / Math.sqrt(3))) < 1e-4);
});

test('análisis del tamaño: si todo sale como la cuenta, los veredictos son «sí»', () => {
  const r = veredictos(inventa(segunLaCuenta));
  assert.equal(r.a.veredicto, 'SÍ'); assert.equal(r.b.veredicto, 'SÍ'); assert.equal(r.superficieVolumen, 'SÍ');
  assert.equal(r.c.veredicto, 'VALE'); assert.equal(r.c.gradacion.length, 7); assert.equal(r.c.rivalDescartada, 'SÍ'); assert.equal(r.c.principal, 'SÍ');
  assert.ok(r.d.every((c) => c.veredicto === 'no se mueve'));
});

test('análisis del tamaño: con el gen a la deriva no sale ningún «sí»', () => {
  for (let k = 0; k < 20; k++) {
    const r = veredictos(inventa((s, ar) => Math.log(s[ar]), { ruido: 1 }));
    assert.notEqual(r.a.veredicto, 'SÍ'); assert.notEqual(r.c.veredicto, 'VALE'); assert.notEqual(r.superficieVolumen, 'SÍ');
  }
});

test('análisis del tamaño: si manda el máximo sobrante, la cuenta falla donde las dos difieren', () => {
  const r = veredictos(inventa((s) => { const q = optimo(s).sobrante; return Number.isFinite(q) ? Math.log(q) : 1; }));
  assert.equal(r.c.rivalDescartada, 'NO'); assert.equal(r.c.principal, 'NO'); assert.notEqual(r.c.veredicto, 'VALE');
  assert.equal(r.c.gradacion.find((g) => g.nombre === 'gasto-0.125').veredicto, 'FALLA');
});

test('análisis del tamaño: con pocas semillas o sin acabar de moverse no se concluye', () => {
  const pocas = veredictos(inventa(segunLaCuenta, { semillas: 7 }));
  for (const v of [pocas.a, pocas.b, pocas.c, pocas.despensa, pocas.sinFijo, ...pocas.d]) assert.equal(v.veredicto, 'no concluyente');
  assert.equal(pocas.superficieVolumen, 'no concluyente'); assert.equal(pocas.c.rivalDescartada, 'no concluyente'); assert.equal(pocas.c.principal, 'no concluyente');
  assert.equal(veredictos(inventa(segunLaCuenta, { cambio: 0.2 })).a.veredicto, 'no concluyente');
  assert.equal(veredictos([]).a.veredicto, 'no concluyente');
});

// Los dos casos siguientes son de la revisión independiente del diseño (diseno-31.md).
test('análisis del tamaño: si los dos arranques no se juntan, la cuenta no «vale»', () => {
  for (let k = 0; k < 50; k++) {
    const r = veredictos(inventa((s, ar) => segunLaCuenta(s) + Math.log(ar === 'p' ? 0.9 : 1.1)));
    assert.equal(r.a.veredicto, 'NO'); assert.equal(r.c.veredicto, 'NO VALE'); assert.equal(r.c.principal, 'NO');
  }
});

test('análisis del tamaño: con intervalos anchos, los veredictos de la cuenta no salen por falta de precisión', () => {
  for (const ruido of [0.3, 0.8]) for (let k = 0; k < 50; k++) {
    const r = veredictos(inventa(segunLaCuenta, { ruido }));
    // «Vale en parte» pide al menos un acierto y un fallo; el rival, un intervalo entero a un lado de su límite.
    if (r.c.veredicto === 'vale en parte') assert.ok(r.c.aciertan > 0 && r.c.fallan > 0);
    assert.notEqual(r.c.veredicto, 'VALE');
    if (r.c.aciertan === 0 && r.c.fallan < 3) assert.equal(r.c.veredicto, 'no concluyente');
    assert.notEqual(r.c.rivales[1], 'NO'); // 1,43 frente a 5,33: por ancho que sea, no llega
  }
});

test('la cuenta del tamaño con la pared del almacén (posterior a los datos): solo cambia unico-b2.5', () => {
  const de = (nombre) => ({ ...BASE, ...SERIES.find((s) => s.nombre === nombre).cambios });
  assert.ok(Math.abs(mayorFertil(de('unico-b2.5')) - 12 ** 0.4) < 1e-6);
  const conPared = SERIES.filter((s) => { const p = { ...BASE, ...s.cambios }; return p.expMantenimiento > p.expCaptacion && mayorFertil(p) < (p.ganancia / 2 / p.mantenimiento) ** (1 / (p.expMantenimiento - p.expCaptacion)); });
  assert.deepEqual(conPared.map((s) => s.nombre), ['unico-b2.5']);
  const fin = (nombre, s, pared) => Math.exp(conMutacion(de(nombre), s, 60000, 4, pared).at(-1)[1]);
  assert.equal(fin('base', 0.3, true), fin('base', 0.3, false));
  assert.ok(Math.abs(fin('unico-b2.5', 0.3, true) - 2.1) < 0.03);
  assert.ok(fin('unico-b2.5', 3.6, true) > 3.5); // desde grandes no cría nadie
});
