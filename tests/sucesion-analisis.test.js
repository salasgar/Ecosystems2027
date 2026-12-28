// Las cuentas del informe del experimento 30, con datos inventados.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { corteDeRoca, clase, primeraVez, gruposDe, medir, media, razon, velocidad, avance, veredictoOrden, veredictoPareja, veredictoSuelo, veredictoCuenta, seInstalan, veredictoColonos, veredictoBorrada, informar } from '../herramientas/sucesion-analisis.mjs';
import { lava, simular, mundoConColonos } from '../herramientas/sucesion.mjs';
import { crearMundo, sembrar, comprobarInvariantes } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FICHA = JSON.parse(readFileSync(new URL('../experimentos/30-sucesion-ecologica/parametros.json', import.meta.url), 'utf8')).parametros;

/** Simulación inventada: la franja b se ocupa en 2b y la mitad pasa a pedir mucho en 2b + espera. */
function inventada(espera, { testigo = null, muestras = 60, paso = 2 } = {}) {
  const casillas = [100, 100, 100, 100, 100, 100, 100];
  return {
    serie: 'x', semilla: 1, cada: 1000, ancho: 6, casillas, relevo: [],
    muestras: Array.from({ length: muestras }, (_, k) => ({
      franjas: casillas.map((_, b) => {
        const n = k >= 2 * b ? 90 : 0;
        const mucho = k >= paso * b + espera ? Math.min(n, 80) : 0;
        const alto = testigo !== null && k >= 2 * b + testigo ? 80 : 0;
        const cajas = [0, n - mucho, 0, 0, 0, 0, mucho, 0]; // piden 0,1 o 0,6
        return { n, suelo: 0, q: n ? (0.1 * (n - mucho) + 0.6 * mucho) / n : null, w: 0.8, clases: [n - Math.min(n, mucho), 0, Math.min(n, mucho)], testigo: [n - Math.min(n, alto), Math.min(n, alto)], cajas, cajasTestigo: cajas };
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
  assert.ok(Math.abs(velocidad(x, 'kE') - 3) < 1e-12); // 6 columnas cada 2000 ciclos
  const conCorte = (c) => medir(inventada(20), c).relevo; // con otro corte, contado en los histogramas
  assert.deepEqual([conCorte(0.4), conCorte(0.6), conCorte(0.8)], [true, true, false]);
  assert.equal(medir(inventada(0)).relevo, false);  // piden mucho desde el principio
  assert.equal(medir(inventada(1000)).relevo, false); // no llegan nunca
  assert.equal(medir(inventada(1000, { testigo: 20 })).relevoTestigo, true);
});

test('sucesión: los veredictos no salen sin datos ni cuando el testigo hace lo mismo', () => {
  const con = Array.from({ length: 12 }, () => medir(inventada(20)));
  assert.equal(veredictoOrden(con), 'SÍ');
  assert.equal(veredictoOrden(con.slice(0, 5)), 'sin datos suficientes (5 semillas)');
  assert.equal(veredictoOrden(Array.from({ length: 12 }, () => medir(inventada(1000)))), 'NO');
  // Si al acabar aún están entrando, no se dice que no.
  assert.match(veredictoOrden(Array.from({ length: 12 }, () => medir(inventada(52)))), /no en este plazo/);
  assert.equal(veredictoOrden(Array.from({ length: 12 }, () => medir(inventada(20, { testigo: 20 })))), 'no concluyente');
  assert.equal(veredictoPareja(con, []).texto, 'sin datos suficientes');
  assert.equal(veredictoPareja(con, con).texto, 'da igual');
});

test('sucesión: abrir la puerta exige ir más deprisa y llegar antes', () => {
  const serie = (espera, paso, muestras = 80) => Array.from({ length: 8 }, () => medir(inventada(espera, { paso, muestras })));
  const x = medir(inventada(10, { paso: 4 }));
  assert.deepEqual(avance(x, 5), { falta: false, llegada: 30, velocidad: 24 / 16 });
  const texto = (a, b) => veredictoPareja(a, b).texto;
  assert.equal(texto(serie(2, 4), serie(2, 8)), 'abren la puerta');
  assert.equal(texto(serie(2, 8), serie(2, 4)), 'estorban');
  assert.equal(texto(serie(35, 4), serie(2, 8)), 'estorban al principio y ayudan después');
  assert.equal(texto(serie(22, 4), serie(2, 8)), 'avanzan más deprisa, pero no está claro que lleguen antes'); // llegan a la vez
  // Quien no llega entra con una cota: vale para decir que va más despacio, no para lo contrario.
  assert.equal(texto(serie(2, 4), serie(2, 40)), 'abren la puerta');
  assert.equal(texto(serie(2, 40), serie(2, 40)), 'no concluyente');
  assert.equal(texto(serie(2, 4), serie(1000, 4)), 'no concluyente'); // ni a la franja 1: no hay velocidad
  assert.equal(veredictoSuelo(serie(2, 4), serie(1000, 4)).texto, 'SÍ');
  assert.equal(veredictoSuelo(serie(2, 4), serie(2, 4)).texto, 'NO');
  assert.equal(veredictoSuelo(serie(2, 4), serie(2, 4).slice(1)).texto, 'sin datos suficientes');
});

test('sucesión: la cuenta r/(1 − f), con su margen', () => {
  const v = (q, antes = q) => Array.from({ length: 8 }, (_, k) => ({ pedidoFinal: q + 0.001 * k, pedidoAntes: antes }));
  assert.equal(veredictoCuenta(v(0.55), 0.5), 'sí');
  assert.equal(veredictoCuenta(v(0.7), 0.5), 'no');
  assert.equal(veredictoCuenta(v(0.55, 0.45), 0.5), 'sin estabilizar');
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
  for (const f of fin.muestras.at(-1).franjas) {
    assert.equal(f.cajas[1] + f.cajas[9], f.n);
    assert.equal(f.cajasTestigo.reduce((a, b) => a + b, 0), f.n);
  }
});

test('sucesión: colonos en roca pelada, pocos, muchos y donde ya hubo otros', () => {
  const p = { ...FICHA, columnas: 32, filas: 20, mortalidad: 0.0005, sigmaPedir: 0, densidadInicial: 0, sueloInicial: 0 };
  const cuantosPiden = (m, q) => { let s = 0; for (let i = 0; i < m.N; i++) if (m.suelo.pide[i] === q) s++; return s; };
  const pocos = mundoConColonos(p, 1, { cuantos: 12, piden: 1.1 });
  assert.deepEqual([pocos.N, cuantosPiden(pocos, 1.1)], [12, 12]);
  assert.ok(Math.abs(pocos.energia[0] - 60) < 1e-9);
  assert.ok(Math.abs(mundoConColonos(p, 1, { densidad: 0.5, piden: 1.1 }).N - 320) < 60);
  const tras = mundoConColonos(p, 1, { primeros: 0.1, antes: 2000, cuantos: 12, piden: 1.1 });
  assert.equal(cuantosPiden(tras, 1.1), 12);
  assert.ok(tras.N > 100); // siguen los primeros
  assert.deepEqual(comprobarInvariantes(tras), []);
  assert.throws(() => mundoConColonos({ ...p, sueloInicial: 5 }, 1, { cuantos: 1, piden: 1 }));
  // En la roca gastan más de lo que ganan: no queda ninguno, sean pocos o muchos.
  for (const colonos of [{ cuantos: 12, piden: 1.1 }, { densidad: 0.5, piden: 0.7 }]) {
    const { fin } = simular({ serie: 'x', parametros: p, semilla: 1, ciclos: 4000, lava: 0, siembra: null, colonos });
    assert.equal(fin.muestras.at(-1).N, 0);
    assert.equal(seInstalan(fin), false);
  }
});

test('sucesión: borrar la tierra vieja conserva el rastro; veredictos de colonos y de tierra borrada', () => {
  const p = { ...FICHA, columnas: 32, filas: 20, mortalidad: 0.0005, sigmaPedir: 0 };
  const { fin } = simular({ serie: 'x', parametros: p, semilla: 1, ciclos: 6000, lava: 0, siembra: [0.1], borrarVieja: 5000 });
  assert.equal(fin.muestras[5].franjas[0].n, 0);
  assert.equal(fin.muestras[5].franjas[0].suelo, 0);
  assert.ok(fin.muestras[5].franjas[1].n > 0);
  const colonos = (n, cuantos = 12) => ({ colonos: { cuantos }, casillas: [1000, 1880], muestras: [{ franjas: [{ clases: [0, 0, 5] }, { clases: [0, 0, n] }] }] });
  assert.equal(veredictoColonos(Array.from({ length: 8 }, () => colonos(115))), 'SÍ');
  assert.equal(veredictoColonos(Array.from({ length: 8 }, () => colonos(114))), 'NO');
  assert.equal(veredictoColonos([colonos(500)]), 'sin datos suficientes');
  assert.deepEqual([seInstalan(colonos(1434, 1440)), seInstalan(colonos(1435, 1440))], [false, true]); // llegan muchos: que no sean menos
  const avanza = { ...inventada(2), borrarVieja: 5000 };
  assert.equal(veredictoBorrada(Array.from({ length: 8 }, () => avanza)), 'siguen avanzando solos');
  // Llega a la franja 5 y luego retrocede: no cuenta como que siguen.
  const vuelve = { ...avanza, muestras: avanza.muestras.concat(avanza.muestras.slice(0, 1)) };
  assert.equal(veredictoBorrada(Array.from({ length: 8 }, () => vuelve)), 'pierden terreno');
  const cae = { ...avanza, muestras: avanza.muestras.slice(0, 6).concat(avanza.muestras.slice(0, 1)) };
  assert.equal(veredictoBorrada(Array.from({ length: 8 }, () => cae)), 'pierden terreno');
});

test('sucesión: en el informe, todas las semillas se miden igual, sea cual sea su puesto', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'sucesion-'));
  try {
    const crudos = join(carpeta, 'crudos');
    mkdirSync(crudos);
    // Doce simulaciones iguales: todas tienen relevo, y todas a la misma velocidad.
    for (let semilla = 1; semilla <= 12; semilla++) {
      const d = { ...inventada(20), serie: 'base', semilla, parametros: FICHA };
      d.muestras = d.muestras.map((m, k) => ({ ...m, ciclo: 1000 * k }));
      writeFileSync(join(crudos, `base-${semilla}.json`), JSON.stringify(d));
    }
    informar(crudos, carpeta, null);
    const [cabecera, ...filas] = readFileSync(join(carpeta, 'semillas.csv'), 'utf8').trim().split('\n').map((l) => l.split(';'));
    const de = (campo) => filas.map((f) => f[cabecera.indexOf(campo)]);
    assert.deepEqual(de('relevo'), Array(12).fill('1'));
    assert.deepEqual(de('retraso'), Array(12).fill('20000'));
    assert.match(readFileSync(join(carpeta, 'informe.md'), 'utf8'), /mismo orden:\*\* SÍ/);
  } finally {
    rmSync(carpeta, { recursive: true });
  }
});
