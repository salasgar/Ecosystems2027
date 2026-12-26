// Las cuentas del informe del experimento 30, con datos inventados.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { corteDeRoca, clase, primeraVez, gruposDe, medir, media, razon, velocidad, veredictoOrden, veredictoPareja } from '../herramientas/sucesion-analisis.mjs';
import { lava, simular } from '../herramientas/sucesion.mjs';
import { crearMundo, sembrar, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { readFileSync } from 'node:fs';

const FICHA = JSON.parse(readFileSync(new URL('../experimentos/30-sucesion-ecologica/parametros.json', import.meta.url), 'utf8')).parametros;

/** Simulación inventada: la franja b se ocupa en 2b y la mitad pasa a pedir mucho en 2b + espera. */
function inventada(espera, { testigo = null, muestras = 60 } = {}) {
  const casillas = [100, 100, 100, 100, 100, 100, 100];
  return {
    serie: 'x', semilla: 1, cada: 1000, ancho: 6, casillas, relevo: [],
    muestras: Array.from({ length: muestras }, (_, k) => ({
      cajas: [100, 0, 0], cajasTestigo: [100, 0, 0],
      franjas: casillas.map((_, b) => {
        const n = k >= 2 * b ? 90 : 0;
        const mucho = k >= 2 * b + espera ? 80 : 0;
        const alto = testigo !== null && k >= 2 * b + testigo ? 80 : 0;
        return { n, suelo: 0, q: n ? 0.2 : null, w: 0.8, clases: [n - Math.min(n, mucho), 0, Math.min(n, mucho)], testigo: [n - Math.min(n, alto), Math.min(n, alto)] };
      }),
    })),
  };
}

test('sucesión: el corte y las clases', () => {
  assert.ok(Math.abs(corteDeRoca(FICHA) - 0.4) < 1e-12);
  assert.deepEqual([0.1, 0.2, 0.39, 0.4].map((q) => clase(q, 0.4)), [0, 1, 1, 2]);
});

test('sucesión: una mayoría tiene que durar tres muestras', () => {
  const v = [0, 1, 0, 1, 1, 0, 1, 1, 1];
  assert.equal(primeraVez(v.length, (k) => v[k] === 1), 6);
  assert.equal(primeraVez(5, (k) => v[k] === 1), -1);
});

test('sucesión: grupos de un histograma', () => {
  assert.equal(gruposDe([0, 0, 10, 30, 50, 30, 10, 0, 0]), 1);
  assert.equal(gruposDe([50, 60, 20, 0, 0, 0, 0, 30, 60, 30]), 2);
  assert.equal(gruposDe([0, 0, 0]), 0);
  assert.equal(gruposDe([50, 60, 50, 45, 50, 60, 50]), 1);
});

test('sucesión: relevo, retraso y velocidad de una simulación inventada', () => {
  const x = medir(inventada(20));
  assert.equal(x.conDatos && x.relevo, true);
  assert.equal(x.relevoTestigo, false);
  assert.equal(x.retraso, 20000);
  assert.ok(Math.abs(velocidad(x, 'kE', 6) - 3) < 1e-12); // 6 columnas cada 2000 ciclos
  assert.equal(medir(inventada(0)).relevo, false);  // piden mucho desde el principio
  assert.equal(medir(inventada(1000)).relevo, false); // no llegan nunca
  assert.equal(medir(inventada(1000, { testigo: 20 })).relevoTestigo, true);
});

test('sucesión: los veredictos no salen sin datos ni cuando el testigo hace lo mismo', () => {
  const con = Array.from({ length: 12 }, () => medir(inventada(20)));
  assert.equal(veredictoOrden(con), 'SÍ');
  assert.equal(veredictoOrden(con.slice(0, 5)), 'sin datos suficientes (5 semillas)');
  assert.equal(veredictoOrden(Array.from({ length: 12 }, () => medir(inventada(1000)))), 'NO');
  assert.equal(veredictoOrden(Array.from({ length: 12 }, () => medir(inventada(20, { testigo: 20 })))), 'no concluyente');
  assert.equal(veredictoPareja(con, []).texto, 'sin datos suficientes');
  assert.equal(veredictoPareja(con, con).texto, 'da igual');
});

test('sucesión: intervalos', () => {
  const m = media([1, 2, 3, 4, 5]);
  assert.ok(Math.abs(m.hi - (3 + 2.776 * Math.sqrt(0.5))) < 1e-9);
  const r = razon([2, 2.1, 1.9, 2], [1, 1.05, 0.95, 1]);
  assert.ok(Math.abs(r.m - 2) < 0.01 && r.lo > 1.8 && r.hi < 2.2);
});

test('sucesión: la lava vacía la tierra nueva y no toca la vieja; simular no se rompe', () => {
  const p = { ...FICHA, columnas: 32, filas: 16, mortalidad: 0.0005 };
  const m = crearMundo(p, 2);
  sembrar(m);
  avanzar(m, 4000);
  const { frontera } = m.suelo;
  let viejos = 0;
  for (let i = 0; i < m.N; i++) if (m.col[i] < frontera) viejos++;
  assert.ok(m.N > viejos);
  const w = lava(m);
  assert.equal(w.N, viejos);
  assert.deepEqual(comprobarInvariantes(w), []);
  for (let c = 0; c < 32 * 16; c++) assert.equal(w.suelo.cantidad[c], c % 32 < frontera ? m.suelo.cantidad[c] : 0);
  const { fin } = simular({ serie: 'x', parametros: { ...p, sigmaPedir: 0 }, semilla: 1, ciclos: 3000, lava: 0, siembra: [0.1, 0.9] });
  assert.equal(fin.muestras.length, 4);
  assert.equal(fin.casillas.length, 3);
  const total = fin.muestras.at(-1).cajas.reduce((a, b) => a + b, 0);
  assert.equal(total, fin.muestras.at(-1).cajas[1] + fin.muestras.at(-1).cajas[9]);
});
