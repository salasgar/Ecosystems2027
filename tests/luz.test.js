// Competencia por la luz (experimento 27): js/motor/luz.js y sus enganches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar, colocar, comprobarInvariantes, energiaTotal, organismoEn, activarSeguimiento, cambiarParametros } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { activarMedidaLuz, anotarMuerteLuz } from '../js/motor/luz.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { DEFINICIONES, validar } from '../js/motor/parametros.js';
import { MODOS_LUZ, campoDeLuz } from '../js/trabajador/luz.js';
import { detalleLuz, ESCALAS_LUZ } from '../js/ui/luz.js';
import { mundoMudo, genes, instantanea, contCercana } from './ayudas.js';

const ficha = JSON.parse(readFileSync(new URL('../experimentos/27-competencia-por-la-luz/parametros.json', import.meta.url), 'utf8')).parametros;
const base = { ...ficha, columnas: 16, filas: 16 };
// Un mundo parado en el que llegan 2 unidades por casilla y ciclo: 32 por zona de 4 × 4.
const quieto = { zonasLuz: 'si', ladoZona: 4, modoLuz: 'uniforme', ganancia: 4, aprovechamientoLuz: 4, costeAltura: 0, columnas: 16, filas: 16 };
const cerca = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) < t, `${a} ≠ ${b}`);

/** Coloca en la zona de la esquina a organismos con esta captura y altura, y da un ciclo. */
function zona(lista, extra = {}) {
  const m = mundoMudo({ ...quieto, ...extra });
  lista.forEach((x, k) => colocar(m, Math.floor(k / 4), k % 4, genes({ ...x }), 0));
  avanzar(m, 1);
  return m;
}

test('luz por zonas: apagada no hay nada y las demás opciones del grupo no cambian nada', () => {
  const correr = (extra) => {
    const m = crearMundo({ ...base, zonasLuz: 'no', ...extra }, 5);
    sembrar(m);
    avanzar(m, 5000);
    return m;
  };
  const a = correr({});
  const b = correr({ ladoZona: 2, costeAltura: 3, costeCaptura: 2, capturaFija: 0.5, ordenLuz: 'edad', suerteAltura: 1, excesoLuz: 'vuelve', aprovechamientoLuz: 1 });
  assert.equal(a.luz, null);
  assert.ok(a.cont.nacimientos > 50);
  assert.deepEqual(instantanea(a), instantanea(b));
  assert.equal(a.cont.luzLlega, 0);
});

test('luz por zonas: cada uno toma su fracción de lo que dejan los más altos, y aprovecha hasta el tope', () => {
  // El orden es b, c, a.
  const m = zona([{ captura: 0.5, altura: 1 }, { captura: 0.5, altura: 3 }, { captura: 0.1, altura: 2 }]);
  cerca(m.energia[1], 4);  // captura 16 de 32 y aprovecha 4
  cerca(m.energia[2], 1.6); // 0,1 · 16
  cerca(m.energia[0], 4);  // captura 7,2 de 14,4
  cerca(m.cont.luzLlega, 16 * 32); // llega también a las zonas vacías
  cerca(m.cont.luzCapturada, 16 + 1.6 + 7.2);
  cerca(m.cont.luzAprovechada, 9.6);
  cerca(m.cont.ingreso, 9.6);
});

test('luz por zonas: si el exceso vuelve, los de detrás lo tienen a su disposición', () => {
  const m = zona([{ captura: 0.5, altura: 1 }, { captura: 0.5, altura: 3 }, { captura: 0.1, altura: 2 }], { excesoLuz: 'vuelve' });
  cerca(m.energia[1], 4);
  cerca(m.energia[2], 2.8); // 0,1 · 28
  cerca(m.energia[0], 4);
  cerca(m.cont.luzCapturada, 10.8);
});

test('luz por zonas: el orden por edad y el del sorteo no miran la altura', () => {
  const m = mundoMudo({ ...quieto, ordenLuz: 'edad' });
  colocar(m, 0, 0, genes({ captura: 1, altura: 0 }), 0);
  avanzar(m, 1);
  colocar(m, 0, 1, genes({ captura: 1, altura: 9 }), 0);
  avanzar(m, 1);
  cerca(m.energia[0], 8);
  cerca(m.energia[1], 0);
  let primero = 0;
  for (let s = 1; s <= 200; s++) {
    const w = mundoMudo({ ...quieto, ordenLuz: 'sorteo' }, s);
    colocar(w, 0, 0, genes({ captura: 1, altura: 0 }), 0);
    colocar(w, 0, 1, genes({ captura: 1, altura: 9 }), 0);
    avanzar(w, 3); // el orden no cambia de un ciclo a otro
    assert.ok(w.energia[0] === 12 || w.energia[1] === 12);
    assert.equal(w.energia[0] === 12, w.sorteoLuz[0] > w.sorteoLuz[1]);
    primero += w.energia[0] === 12;
  }
  assert.ok(primero > 70 && primero < 130, `${primero} de 200`);
});

test('luz por zonas: con suerte en el orden, el bajo puede ir delante; los empates los deshace el sorteo', () => {
  const veces = (suerteAltura, alturaDelSegundo) => {
    let primero = 0;
    for (let s = 1; s <= 200; s++) {
      const m = mundoMudo({ ...quieto, suerteAltura }, s);
      colocar(m, 0, 0, genes({ captura: 1, altura: 0 }), 0);
      colocar(m, 0, 1, genes({ captura: 1, altura: alturaDelSegundo }), 0);
      avanzar(m, 1);
      primero += m.energia[0] > 0;
    }
    return primero / 200;
  };
  assert.equal(veces(0, 0.5), 0);
  assert.equal(veces(0.5, 0.5), 0);
  cerca(veces(1, 0.5), 0.125, 0.07); // P(u − v > 0,5)
  cerca(veces(0, 0), 0.5, 0.1);
});

test('luz por zonas: una casilla por zona con toda la luz es el mundo de siempre', () => {
  for (const modoLuz of ['uniforme', 'binaria', 'elevacion']) {
    const correr = (extra) => {
      const m = mundoMudo({ columnas: 24, filas: 16, modoLuz, ganancia: 3, mantenimiento: 0.5, ...extra });
      for (let k = 0; k < 40; k++) colocar(m, (k * 7) % 16, (k * 5) % 24, genes({ cap: 1e6 }), 500);
      avanzar(m, 700);
      return m;
    };
    const a = correr({});
    const b = correr({ zonasLuz: 'si', ladoZona: 1, capturaFija: 1, aprovechamientoLuz: 1000, costeAltura: 0 });
    assert.ok(a.cont.ingreso > 0);
    for (let i = 0; i < a.N; i++) cerca(a.energia[i], b.energia[i], 1e-6);
  }
});

test('luz por zonas: con más casillas por zona llega la misma luz, y las zonas del borde pueden ser menores', () => {
  const llega = (ladoZona, modoLuz) => {
    const m = mundoMudo({ ...quieto, columnas: 18, filas: 10, modoLuz, ladoZona });
    colocar(m, 9, 17, genes({ captura: 1 }), 0);
    avanzar(m, 100);
    return m.cont.luzLlega;
  };
  for (const modo of ['uniforme', 'binaria', 'elevacion']) for (const L of [4, 7, 64]) cerca(llega(L, modo) / llega(1, modo), 1, 1e-9);
  // La zona de la esquina, de 2 × 2, recibe 8 por ciclo.
  const m = mundoMudo({ ...quieto, columnas: 18, filas: 10, aprovechamientoLuz: 100 });
  colocar(m, 9, 17, genes({ captura: 1 }), 0);
  avanzar(m, 1);
  cerca(m.energia[0], 8);
});

test('luz por zonas: los genes cuestan lo que dicen los parámetros, también si se cambian en marcha', () => {
  const m = mundoMudo({ ...quieto, ganancia: 0, costeAltura: 0.5, costeCaptura: 2 });
  colocar(m, 0, 0, genes({ captura: 0.25, altura: 3 }), 100);
  avanzar(m, 10);
  cerca(m.energia[0], 80);
  cerca(m.cont.gastoLuz, 20);
  cerca(m.cont.gastoFijo, 20);
  cambiarParametros(m, { costeAltura: 1 }, DEFINICIONES);
  avanzar(m, 10);
  cerca(m.energia[0], 45);
});

test('luz por zonas: las crías heredan con mutación; los testigos mutan igual y todo queda en su rango', () => {
  const s = { captura: 0, altura: 0, testigoCaptura: 0, testigoAltura: 0 };
  const K = 4000;
  for (let k = 1; k <= K; k++) {
    const m = mundoMudo({ ...quieto, sigmaCaptura: 0.05, sigmaAltura: 0.1 }, k);
    colocar(m, 8, 8, genes({ umbral: 100, captura: 0.5, altura: 2, testigoCaptura: 0.5, testigoAltura: 2 }), 500);
    avanzar(m, 1);
    assert.equal(m.N, 2);
    s.captura += (m.captura[1] - 0.5) ** 2; s.testigoCaptura += (m.testigoCaptura[1] - 0.5) ** 2;
    s.altura += (m.altura[1] - 2) ** 2; s.testigoAltura += (m.testigoAltura[1] - 2) ** 2;
  }
  for (const g of ['captura', 'testigoCaptura']) cerca(Math.sqrt(s[g] / K), 0.05, 0.003);
  for (const g of ['altura', 'testigoAltura']) cerca(Math.sqrt(s[g] / K), 0.1, 0.006);
});

test('luz por zonas: un mundo entero cuadra, y trocear, guardar y medir no cambian nada', () => {
  for (const extra of [{}, { ordenLuz: 'edad' }, { ordenLuz: 'sorteo', excesoLuz: 'vuelve', radioCria: 5 }, { suerteAltura: 2, costeCaptura: 0.3 }, { ladoZona: 5 }]) {
    const m = crearMundo({ ...base, ...extra }, 3);
    sembrar(m);
    const antes = energiaTotal(m);
    avanzar(m, 3000);
    const { mundo: copia } = cargarSimulacion(guardarSimulacion(m, null));
    const medido = crearMundo({ ...base, ...extra }, 3);
    sembrar(medido);
    const medida = activarMedidaLuz(medido);
    let muertes = 0;
    activarSeguimiento(medido, (i) => { anotarMuerteLuz(medido, i); muertes++; });
    avanzar(m, 3000);
    for (let k = 0; k < 3; k++) avanzar(copia, 1000);
    avanzar(medido, 6000);
    assert.deepEqual(comprobarInvariantes(m), []);
    assert.ok(m.cont.nacimientos > 100);
    for (const w of [copia, medido]) {
      assert.deepEqual(instantanea(w), instantanea(m));
      for (const g of ['captura', 'altura', 'testigoCaptura', 'testigoAltura', 'sorteoLuz']) {
        assert.deepEqual(w[g].subarray(0, w.N), m[g].subarray(0, m.N), g);
      }
      contCercana(w.cont, m.cont);
    }
    const c = m.cont;
    const esperada = antes + c.ingreso - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos;
    cerca(energiaTotal(m) / esperada, 1, 1e-8);
    cerca((c.ingreso + c.desperdicio) / c.luzAprovechada, 1, 1e-9);
    // La medida: todas las muertes y nacimientos están, y a igual ocupación cada puesto está igual de representado.
    const suma = (v) => v.reduce((a, b) => a + b, 0);
    assert.equal(suma(medida.nacimientos), c.nacimientos);
    assert.equal(suma(medida.muertes), muertes);
    assert.equal(suma(medida.presencia), c.pasos);
    cerca(suma(medida.aprovechada) / c.luzAprovechada, 1, 1e-9);
    const lado = medido.luz.mayor + 1;
    for (let k = 1; k < lado; k++) for (let h = 1; h <= k; h++) assert.equal(medida.presencia[k * lado + h], medida.presencia[k * lado + 1]);
  }
});

test('luz por zonas: la cuenta de la selección da lo que cambia la media, salvo la mutación', () => {
  // Sin mutación, el cambio de la media entre dos ciclos es (dentro + entre) / N (con la N del final).
  const m = crearMundo({ ...base, sigmaCaptura: 0, sigmaAltura: 0, alturaInicialMax: 2 }, 4);
  sembrar(m);
  const medida = activarMedidaLuz(m);
  activarSeguimiento(m, (i) => anotarMuerteLuz(m, i));
  const media = (g) => { let s = 0; for (let i = 0; i < m.N; i++) s += m[g][i]; return s / m.N; };
  let comprobados = 0;
  for (let k = 0; k < 400; k++) {
    const a = [media('captura'), media('altura'), media('testigoCaptura'), media('testigoAltura')];
    medida.dentro.fill(0); medida.entre.fill(0);
    avanzar(m, 1);
    ['captura', 'altura', 'testigoCaptura', 'testigoAltura'].forEach((g, e) => cerca(media(g) - a[e], (medida.dentro[e] + medida.entre[e]) / m.N, 1e-9));
    if (medida.dentro[0] !== 0) comprobados++;
  }
  assert.ok(comprobados > 50);
});

test('luz por zonas: con la cadena trófica solo cuenta para las plantas, y con rutas se apaga', () => {
  const m = crearMundo({ ...base, cadenaTrofica: 'si', densidadHerbivoros: 0.05, costeSemilla: 0 }, 2);
  sembrar(m);
  avanzar(m, 1500);
  assert.deepEqual(comprobarInvariantes(m), []);
  assert.ok(m.cont.luzCapturada > 0);
  assert.equal(validar({ zonasLuz: 'si', rutas: 'si' }).zonasLuz, 'no');
});

test('luz por zonas: los datos de una casilla traen los genes', () => {
  const m = zona([{ captura: 0.5, altura: 1 }]);
  const o = organismoEn(m, 0);
  assert.equal(o.captura, 0.5);
  assert.equal(o.altura, 1);
  assert.equal(o.luzDe, 4);
});

test('luz por zonas: el mapa y la ficha del organismo enseñan los dos genes', () => {
  const m = zona([{ captura: 0.25, altura: 3, testigoCaptura: 0.5, testigoAltura: 1 }]);
  for (const [gen, valor] of [['captura', 0.25], ['altura', 3], ['testigoCaptura', 0.5], ['testigoAltura', 1]]) {
    const mapa = campoDeLuz(m, gen, new Float32Array(256));
    assert.equal(mapa[0], valor);
    assert.ok(Number.isNaN(mapa[1]));
  }
  assert.deepEqual(Object.keys(ESCALAS_LUZ).sort(), [...MODOS_LUZ].sort());
  assert.ok(campoDeLuz(mundoMudo({ columnas: 16, filas: 16 }), 'altura', new Float32Array(256)).every(Number.isNaN)); // apagada
  assert.match(detalleLuz(organismoEn(m, 0)), /captura 0,25 \(testigo 0,5\) · altura 3 \(testigo 1\) · luz que aprovechó en el último ciclo 4$/);
  assert.equal(detalleLuz({ vel: 1 }), '');
});
