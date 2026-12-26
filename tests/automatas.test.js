// El autómata determinista de presa y depredador (experimento 20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerRegla, escribirRegla, DEPREDADOR, PRESA, VACIA, hambriento } from '../js/automatas/regla.js';
import { crearTablero, sembrarSopa, dar, ponerFigura, contar } from '../js/automatas/tablero.js';
import { PLAZO, buscarCiclo, clasificarFigura, faseLocal, fft, nucleos, oscilacion, postura, renovacion, seguirNucleos, trozos } from '../js/automatas/medidas.js';
import { familia, familiaSinDepredadores } from '../js/automatas/familia.js';

/** La misma regla escrita casilla a casilla, tal como se lee en la ficha, sin tablas ni trucos. */
function pasoLento(t) {
  const { regla: r, ancho, alto, casillas } = t;
  const nueva = new Uint8Array(casillas.length);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    let presas = 0, depredadores = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const v = casillas[((y + dy + alto) % alto) * ancho + ((x + dx + ancho) % ancho)];
      if (v === PRESA) presas++; else if (v !== VACIA) depredadores++;
    }
    const yo = casillas[y * ancho + x];
    let n = VACIA;
    if (yo === VACIA) { if (r.nace.includes(presas)) n = PRESA; }
    else if (yo === PRESA) {
      if (r.a > 0 && depredadores >= r.a) n = DEPREDADOR;
      else if (r.vive.includes(presas)) n = PRESA;
    } else if (presas >= r.b) n = DEPREDADOR;
    else { const k = (yo - DEPREDADOR) / 32; if (k < r.h) n = hambriento(k + 1); }
    nueva[y * ancho + x] = n;
  }
  return nueva;
}

test('automatas: la regla se lee y se escribe igual', () => {
  assert.equal(escribirRegla(leerRegla('b3s23a1b2h1')), 'B3/S23/a1/b2/h1');
  assert.equal(escribirRegla(leerRegla('B2/S')), 'B2/S/a0/b1/h0');
  for (const mala of ['', 'B0/S2', 'B9/S', 'B3/S23/a1/b0/h0', 'B3/S23/a1/b1/h9']) assert.throws(() => leerRegla(mala), undefined, mala);
});

test('automatas: el paso rápido da lo mismo que la regla escrita casilla a casilla', () => {
  for (const regla of ['B3/S23/a1/b1/h0', 'B23/S/a1/b2/h2', 'B12345678/S012345678/a3/b1/h1', 'B2/S345/a2/b3/h6', 'B3/S23/a0/b1/h0']) {
    for (const [ancho, alto] of [[4, 3], [32, 17], [64, 64]]) {
      const t = sembrarSopa(crearTablero(leerRegla(regla), ancho, alto), 5, 0.4, 0.2);
      for (let i = 0; i < 30; i++) {
        const esperado = pasoLento(t);
        dar(t);
        assert.deepEqual(t.casillas, esperado, `${regla} ${ancho}x${alto} paso ${i}`);
        const { presas, depredadores } = t;
        contar(t);
        assert.deepEqual([presas, depredadores], [t.presas, t.depredadores]);
      }
    }
  }
});

test('automatas: sin depredadores, B3/S23 es el Juego de la Vida', () => {
  const vida = leerRegla('B3/S23/a1/b1/h0');
  const bloque = clasificarFigura(vida, 'PP/PP');
  assert.equal(bloque.clase, 'fija');
  assert.equal(bloque.vida, Infinity);
  const intermitente = clasificarFigura(vida, 'PPP');
  assert.deepEqual([intermitente.clase, intermitente.periodo], ['oscilador', 2]);
  const planeador = clasificarFigura(vida, '.P./..P/PPP');
  assert.deepEqual([planeador.clase, planeador.periodo, planeador.dx, planeador.dy, planeador.mixta], ['nave', 4, 1, 1, false]);
  assert.equal(planeador.vida, 4); // ninguna casilla sigue viva más de 4 pasos seguidos
  const ligera = clasificarFigura(vida, '.P..P/P..../P...P/PPPP.');
  assert.deepEqual([ligera.clase, ligera.periodo, ligera.dx, ligera.dy], ['nave', 4, 2, 0]);
});

test('automatas: el nombre de una figura no depende de la fase ni de la postura', () => {
  const vida = leerRegla('B3/S23/a1/b1/h0');
  const uno = clasificarFigura(vida, '.P./..P/PPP').nombre;
  assert.equal(clasificarFigura(vida, 'PPP/P../.P.').nombre, uno);
  assert.equal(clasificarFigura(vida, 'P.P/.PP/.P.').nombre, uno);
});

test('automatas: comer, criar y pasar hambre', () => {
  const t = crearTablero(leerRegla('B3/S23/a1/b1/h1'), 8, 8);
  ponerFigura(t, 'DP');
  dar(t); // la presa es comida (su casilla pasa a ser depredador) y el depredador ha comido
  assert.deepEqual([t.presas, t.depredadores], [0, 2]);
  dar(t); // no hay presas: aguantan un paso…
  assert.deepEqual([t.presas, t.depredadores], [0, 2]);
  dar(t); // …y mueren de hambre
  assert.deepEqual([t.presas, t.depredadores], [0, 0]);
});

test('automatas: se encuentra el ciclo y se comprueba casilla a casilla', () => {
  const t = ponerFigura(crearTablero(leerRegla('B3/S23'), 16, 16), '.P./..P/PPP');
  const r = buscarCiclo(t, 1000);
  assert.deepEqual([r.periodo, r.desde], [64, 0]); // da la vuelta al tablero: 16 casillas a 4 pasos cada una
});

test('automatas: una figura que se copia (replicador de B1357/S1357)', () => {
  const r = clasificarFigura(leerRegla('B1357/S1357'), 'P', { tope: 40 });
  assert.ok(r.copia > 0);
});

test('automatas: trozos sueltos, también a través del borde', () => {
  const t = crearTablero(leerRegla('B3/S23'), 16, 16);
  ponerFigura(t, 'PP/PP', 15, 15);
  ponerFigura(t, 'PPP', 6, 6);
  const partes = trozos(t);
  assert.equal(partes.length, 2);
  assert.deepEqual(partes.map(postura).sort(), ['PP/PP', 'PPP']);
});

test('automatas: periodo y desfase de dos senos', () => {
  const n = 4096;
  const p = Float64Array.from({ length: n }, (_, i) => 100 + 10 * Math.sin(2 * Math.PI * i / 32));
  const d = Float64Array.from({ length: n }, (_, i) => 50 + 5 * Math.sin(2 * Math.PI * (i - 8) / 32)); // un cuarto de periodo detrás
  const o = oscilacion(p, d);
  assert.equal(o.periodo, 32);
  assert.ok(Math.abs(o.desfase - 0.25) < 0.01, `desfase ${o.desfase}`);
  assert.ok(o.nitidez > 0.95 && o.coherencia > 0.99);
  const re = new Float64Array([1, 0, 0, 0]), im = new Float64Array(4);
  fft(re, im);
  assert.deepEqual([...re], [1, 1, 1, 1]);
});

test('automatas: una cacería que avanza (nave mixta) y un depredador que vive junto a un bloque', () => {
  const caza = clasificarFigura(leerRegla('B2/S5/a1/b3/h1'), 'EDP/EDP');
  assert.deepEqual([caza.clase, caza.periodo, caza.dx, caza.mixta], ['nave', 1, 1, true]);
  assert.ok(Number.isFinite(caza.vida) && caza.vida <= 3);
  const guardado = clasificarFigura(leerRegla('B3/S23/a2/b1/h0'), 'PPD/PP.');
  assert.deepEqual([guardado.clase, guardado.mixta, guardado.vida], ['fija', true, Infinity]);
});

test('automatas: una espiral que gira tiene un núcleo y suma vueltas; una quieta, no', () => {
  const n = 64;
  // Espiral de centro (31,5; 31,5) que gira 0,3 radianes por paso, o que está parada.
  const giroDe = (velocidad) => {
    const s = seguirNucleos(n, n);
    for (let k = 0; k < 100; k++) {
      const p = new Float32Array(n * n), d = new Float32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const fase = Math.atan2(y - 31.5, x - 31.5) + 0.2 * Math.hypot(x - 31.5, y - 31.5) + velocidad * k;
        p[y * n + x] = Math.cos(fase); d[y * n + x] = Math.sin(fase);
      }
      const f = faseLocal(p, d);
      if (k === 0) assert.ok(nucleos(f, n, n).some(([x, y]) => x === 31 && y === 31));
      s.paso(f);
    }
    // En el borde del tablero, donde la espiral no casa consigo misma, salen más núcleos: interesa el que más dura y más gira.
    return s.acabar().nucleos.filter((q) => q.pasos === 100).reduce((m, q) => Math.max(m, Math.abs(q.giro)), 0);
  };
  assert.ok(Math.abs(giroDe(0.3) - 99 * 0.3 / (2 * Math.PI)) < 0.2, String(giroDe(0.3)));
  assert.ok(giroDe(0) < 0.01);
});

test('automatas: la amplitud de la banda es la de la oscilación, sin la deriva', () => {
  const n = 8192;
  const onda = (i) => 100 + 10 * Math.sin(2 * Math.PI * i / 32);
  const sola = oscilacion(Float64Array.from({ length: n }, (_, i) => onda(i)), Float64Array.from({ length: n }, (_, i) => onda(i - 8)), 1024);
  assert.ok(Math.abs(sola.bandaPresas - 0.1 / Math.SQRT2) < 0.001, String(sola.bandaPresas));
  assert.ok(Math.abs(sola.cvPresas - 0.1 / Math.SQRT2) < 0.001);
  // Una deriva grande y lenta sube la desviación total, pero no la de la banda.
  const deriva = (i) => 30 * Math.sin(2 * Math.PI * i / (4 * n));
  const conDeriva = oscilacion(Float64Array.from({ length: n }, (_, i) => onda(i) + deriva(i)), Float64Array.from({ length: n }, (_, i) => onda(i - 8) + deriva(i)), 1024);
  assert.equal(conDeriva.periodo, 32);
  assert.ok(conDeriva.cvPresas > 0.09 && Math.abs(conDeriva.bandaPresas * conDeriva.presas - 10 / Math.SQRT2) < 0.2, `${conDeriva.cvPresas} ${conDeriva.bandaPresas}`);
});

test('automatas: lo que solo late no cuenta como tablero activo', () => {
  const t = ponerFigura(crearTablero(leerRegla('B3/S23'), 20, 20), 'PPP');
  const antes = t.casillas.slice();
  dar(t);
  assert.equal(renovacion(antes, t.casillas), 4 / 400);
  while (t.paso < PLAZO) dar(t);
  assert.equal(renovacion(antes, t.casillas), 0);
  for (let p = 1; p <= 8; p++) assert.equal(PLAZO % p, 0);
});

test('automatas: la familia tiene las reglas que dice la ficha, sin repetir', () => {
  assert.equal(new Set(familia()).size, 11340);
  assert.equal(new Set(familiaSinDepredadores()).size, 420);
  for (const r of [familia()[0], familia().at(-1)]) assert.equal(escribirRegla(leerRegla(r)), r);
});
