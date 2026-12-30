// Tests de las cuentas de herramientas/cruces.mjs, con casos de respuesta conocida.
import test from 'node:test';
import assert from 'node:assert/strict';
import { binomialHasta, intervaloProporcion, cocienteDeTasas, pruebaDeCruce, pruebaDeMedias, sumasDe, factores, reparto, repartoConIntervalo } from '../herramientas/cruces.mjs';

const cerca = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} no está a menos de ${tol} de ${b}`);

test('cruces: la binomial y el intervalo exacto', () => {
  cerca(binomialHasta(1, 3, 0.5), 0.5);
  cerca(binomialHasta(8, 8, 0.3), 1);
  cerca(intervaloProporcion(0, 8)[1], 1 - 0.025 ** (1 / 8));
  cerca(intervaloProporcion(1, 8)[1], 0.5265, 1e-4);
  cerca(intervaloProporcion(7, 8)[0], 0.4735, 1e-4);
});

test('cruces: el cociente de dos tasas', () => {
  const c = cocienteDeTasas(8, 100, 2, 200);
  cerca(c.cociente, 8);
  assert.ok(c.desde > 1 && c.desde < 8 && c.hasta > 8);
  const igual = cocienteDeTasas(5, 100, 5, 100);
  cerca(igual.desde * igual.hasta, 1);
  assert.equal(cocienteDeTasas(3, 100, 0, 100).hasta, Infinity);
  assert.equal(cocienteDeTasas(0, 100, 3, 100).desde, 0);
});

test('cruces: la prueba de quién cruza antes', () => {
  const v = (tiempos, plazo) => tiempos.map((t) => ({ tiempo: Math.min(t, plazo), cruza: t < plazo }));
  // Separación completa: solo una de las C(8,4) = 70 maneras de repartir los grupos es tan extrema.
  cerca(pruebaDeCruce(v([1, 2, 3, 4], 100), v([500, 500, 500, 500], 100)), 1 / 70);
  assert.ok(pruebaDeCruce(v([500, 500, 500, 500], 100), v([1, 2, 3, 4], 100)) > 0.98);
  cerca(pruebaDeCruce(v([500, 500], 100), v([500, 500], 100)), 1);
});

test('cruces: la prueba de las medias', () => {
  cerca(pruebaDeMedias([4, 5, 6], [1, 2, 3]), 1 / 20);
  cerca(pruebaDeMedias([1, 2, 3], [4, 5, 6]), 1);
  cerca(pruebaDeMedias([0, 0], [0, 0]), 1);
});

const fila = (x) => ({ anio: 1, dias: 356, arranque: false, nacimientos: 1000, vistos: 900, nuevosViables: 0, ...x,
  vecindario: { madres: 50, adaptadas: 0, mejora: 0, codigo: 0.05, conMadre: 0.025, viable: 0.01, intacta: 0.01, neutra: 0, libres: 0, foto: 0, foto13: 0, ...x.vecindario } });

test('cruces: las sumas quitan el arranque, lo posterior a la ventana y las madres adaptadas', () => {
  const sim = { filas: [fila({ arranque: true }), fila({ anio: 2 }), fila({ anio: 3, vecindario: { madres: 25, adaptadas: 75 } }), fila({ anio: 200 })] };
  const s = sumasDe(sim, 100);
  cerca(s.anios, 2);
  cerca(s.nacimientos, 1000 + 250);
  cerca(s.vistos, 900 + 225);
  assert.equal(s.madres, 75);
  cerca(sumasDe(sim).anios, 3);
});

test('cruces: los cuatro factores multiplican lo que se espera, y su reparto suma 1', () => {
  const uno = sumasDe({ filas: [fila({})] });
  const f = factores([uno]);
  cerca(f.ritmo * f.ensayos * f.foto * f.sinRomper, f.porAnio);
  cerca(f.porAnio, 1000 * 0.01 / 50);
  // La mitad de fotosíntesis suficiente y nada más: toda la diferencia es de la fotosíntesis.
  const menosFoto = sumasDe({ filas: [fila({ vecindario: { conMadre: 0.0125, viable: 0.005 } })] });
  const r = reparto([uno], [menosFoto]);
  cerca(r.veces, 2); cerca(r.foto, 1); cerca(r.sitio, 0); cerca(r.ritmo, 0);
  const revuelto = sumasDe({ filas: [fila({ nacimientos: 300, vecindario: { codigo: 0.01, conMadre: 0.004, viable: 0.001 } })] });
  const q = reparto([uno], [revuelto]);
  cerca(q.sitio + q.foto + q.ritmo, 1);
  const i = repartoConIntervalo([uno, uno, uno], [revuelto, revuelto], 200);
  cerca(i.intervalo.sitio[0], q.sitio); cerca(i.intervalo.sitio[1], q.sitio);
});
