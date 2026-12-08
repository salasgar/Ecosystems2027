import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  latitudDeFila, declinacion, fraccionDeLuz, columnaDelMediodia, diasDeSolsticio, luzDelDia,
} from '../js/motor/astronomia.js';

const RAD = Math.PI / 180;
const TAMANIOS = [16, 64, 33];

test('astronomía: latitud de fila, centros de casilla y simetría', () => {
  for (const filas of TAMANIOS) {
    assert.ok(Math.abs(latitudDeFila(0, filas) - (90 - 90 / filas)) < 1e-12);
    for (let f = 0; f < filas; f++) {
      assert.ok(Math.abs(latitudDeFila(f, filas) + latitudDeFila(filas - 1 - f, filas)) < 1e-9);
      assert.ok(Math.abs(latitudDeFila(f, filas)) < 90);
    }
  }
});

test('astronomía: equinoccios (día 0 y año/2) dan 50 % en todas las filas', () => {
  for (const filas of TAMANIOS) for (const A of [356, 360, 100]) {
    for (const dia of [0, A / 2]) {
      const d = declinacion(dia, A, 23.44);
      for (let f = 0; f < filas; f++) {
        const fr = fraccionDeLuz(latitudDeFila(f, filas), d);
        assert.ok(Math.abs(fr - 0.5) < 1e-9, `filas ${filas} fila ${f} día ${dia}: ${fr}`);
      }
    }
  }
});

test('astronomía: solsticios, día y noche polares en los círculos polares', () => {
  for (const incl of [23.44, 40, 10]) for (const filas of TAMANIOS) {
    const A = 356;
    const junio = declinacion(A / 4, A, incl);
    const diciembre = declinacion((3 * A) / 4, A, incl);
    assert.ok(Math.abs(junio - incl) < 1e-9);
    assert.ok(Math.abs(diciembre + incl) < 1e-9);
    for (let f = 0; f < filas; f++) {
      const lat = latitudDeFila(f, filas);
      const j = fraccionDeLuz(lat, junio);
      const d = fraccionDeLuz(lat, diciembre);
      if (lat > 90 - incl) { assert.equal(j, 1, `junio fila ${f}`); assert.equal(d, 0, `dic fila ${f}`); }
      else if (lat < -(90 - incl)) { assert.equal(j, 0, `junio fila ${f}`); assert.equal(d, 1, `dic fila ${f}`); }
      else {
        assert.ok(j > 0 && j < 1 && d > 0 && d < 1);
        // En el hemisferio norte el día es más largo en junio.
        if (lat > 0) assert.ok(j > 0.5 && d < 0.5);
        if (lat < 0) assert.ok(j < 0.5 && d > 0.5);
      }
    }
  }
});

test('astronomía: el solsticio de junio cae en año/4', () => {
  assert.deepEqual(diasDeSolsticio(356), [89, 267]);
  assert.equal(declinacion(0, 356, 23.44), 0);
});

test('astronomía: la media anual de la fracción de luz es 50 % en cada fila', () => {
  for (const filas of TAMANIOS) for (const A of [356, 360]) {
    for (let f = 0; f < filas; f++) {
      const lat = latitudDeFila(f, filas);
      let suma = 0;
      for (let d = 0; d < A; d++) suma += fraccionDeLuz(lat, declinacion(d, A, 23.44));
      assert.ok(Math.abs(suma / A - 0.5) < 1e-9, `filas ${filas} fila ${f}: ${suma / A}`);
    }
  }
});

test('astronomía: simetría norte-sur (fr(φ) + fr(−φ) = 1; a medio año coinciden)', () => {
  const filas = 64, A = 356;
  for (let dia = 0; dia < A; dia += 7) {
    const d = declinacion(dia, A, 23.44);
    for (let f = 0; f < filas; f++) {
      const n = fraccionDeLuz(latitudDeFila(f, filas), d);
      const s = fraccionDeLuz(latitudDeFila(filas - 1 - f, filas), d);
      assert.ok(Math.abs(n + s - 1) < 1e-9, `día ${dia} fila ${f}`);
    }
  }
  for (const dia of [0, A / 2]) {
    const d = declinacion(dia, A, 23.44);
    for (let f = 0; f < filas; f++) {
      const n = fraccionDeLuz(latitudDeFila(f, filas), d);
      const s = fraccionDeLuz(latitudDeFila(filas - 1 - f, filas), d);
      assert.ok(Math.abs(n - s) < 1e-9);
    }
  }
});

test('astronomía: con inclinación 0 siempre hay 50 % de luz', () => {
  for (let dia = 0; dia < 356; dia += 5) {
    const d = declinacion(dia, 356, 0);
    for (let f = 0; f < 64; f++) {
      assert.ok(Math.abs(fraccionDeLuz(latitudDeFila(f, 64), d) - 0.5) < 1e-12);
    }
  }
});

test('astronomía: luzDelDia es coherente con fraccionDeLuz', () => {
  const p = { filas: 32, columnas: 40, diasPorAnio: 356, inclinacion: 23.44 };
  const sa = new Float64Array(p.filas), ss = new Float64Array(p.filas), cc = new Float64Array(p.filas);
  for (const dia of [0, 30, 89, 150, 178, 267, 300]) {
    const decl = luzDelDia(dia, p, sa, ss, cc);
    assert.ok(Math.abs(decl - declinacion(dia, p.diasPorAnio, p.inclinacion)) < 1e-12);
    for (let f = 0; f < p.filas; f++) {
      const lat = latitudDeFila(f, p.filas);
      const fr = fraccionDeLuz(lat, decl);
      if (fr <= 0) assert.equal(sa[f], -1);
      else if (fr >= 1) assert.equal(sa[f], p.columnas);
      else assert.ok(Math.abs((2 * sa[f]) / p.columnas - fr) < 1e-12, `día ${dia} fila ${f}`);
      assert.ok(Math.abs(ss[f] - Math.sin(lat * RAD) * Math.sin(decl * RAD)) < 1e-12);
      assert.ok(Math.abs(cc[f] - Math.cos(lat * RAD) * Math.cos(decl * RAD)) < 1e-12);
    }
  }
});

test('astronomía: el mediodía recorre las n columnas en un día', () => {
  for (const [D, n] of [[100, 24], [24, 24], [48, 24], [10, 128]]) {
    const vistas = new Set();
    for (let t = 0; t < D; t++) {
      const cm = columnaDelMediodia(t, D, n);
      assert.ok(cm >= 0 && cm < n, `cm ${cm}`);
      vistas.add(Math.floor(cm + 0.5) % n);
      // Periodicidad de un día y avance de n/D columnas por ciclo (hacia atrás).
      assert.ok(Math.abs(columnaDelMediodia(t + D, D, n) - cm) < 1e-9);
      const sig = columnaDelMediodia(t + 1, D, n);
      let paso = (cm - sig) % n; if (paso < 0) paso += n;
      assert.ok(Math.abs(paso - n / D) < 1e-9, `paso ${paso}`);
    }
    if (D >= n) assert.equal(vistas.size, n, `D=${D} n=${n}`);
  }
});
