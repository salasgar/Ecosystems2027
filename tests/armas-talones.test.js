// Tests del experimento 16 (armas y talones de Aquiles). Se han escrito a partir de las reglas de
// experimentos/16-especialistas-y-generalistas/EXPERIMENTO.md («En qué cambia el modelo») y de
// ESPECIFICACION.md, no del código del motor: son una comprobación independiente de que el motor
// cumple lo prometido.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearMundo, sembrar, colocar, energiaTotal, comprobarInvariantes, cambiarParametros,
  activarSeguimiento,
} from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar, DEFINICIONES } from '../js/motor/parametros.js';
import { probabilidadDeComer } from '../js/motor/armas.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana } from './ayudas.js';

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);
const suma = (l) => l.reduce((a, b) => a + b, 0);

/** Parámetros de un mundo de caza: sin luz ni gastos, se ataca en cada ciclo. */
const CAZA = { armas: 3, frecuenciaAtaque: 1, aprovechamientoPresa: 0.5 };
/** Un mundo sin ataques en el que un progenitor rico cría en cada ciclo. */
const CRIA = { armas: 3, frecuenciaAtaque: 0, columnas: 8, filas: 8, costeCriaFijo: 0, costeCriaProporcional: 0 };

const en = (m, fila, col) => m.rejilla[fila * m.n + col];
const trozo = (m, campo, i) => Array.from(m.armas[campo].subarray(i * m.armas.n, (i + 1) * m.armas.n));

/** Todos los genes de armas del organismo i. */
function genoma(m, i) {
  const g = {
    F: m.fotosintesis[i],
    w: trozo(m, 'w', i),
    v: trozo(m, 'v', i),
    m: m.armas.gasto[i],
  };
  if (m.armas.testigoW !== null) {
    g.tw = trozo(m, 'testigoW', i);
    g.tv = trozo(m, 'testigoV', i);
  }
  return g;
}

/** Los genes de `genoma`, en la forma que pide `colocar`. */
const paraColocar = (g) => genes({
  cap: 1e9, umbral: 60, reserva: 50,
  armas: g.w, vulnerabilidades: g.v, gastoDefensa: g.m, testigoArmas: g.tw, testigoVulnerabilidades: g.tv,
});

/**
 * Un nacimiento: pone un progenitor con los genes `g` en un mundo nuevo y avanza hasta que cría.
 * Devuelve los genes de la cría y los del progenitor tal como quedaron colocados. El generador de
 * azar pasa de un nacimiento al siguiente (`azar`), para que cada uno sea distinto.
 */
function parto(params, g, azar) {
  const m = mundoMudo({ ...CRIA, ...params }, 4);
  if (azar) m.azar.set(azar);
  const p = colocar(m, 4, 4, paraColocar(g), 1e8);
  const padre = genoma(m, p);
  const celda = m.celda[p];
  avanzar(m, 1);
  assert.equal(m.N, 2, 'ha nacido una cría');
  const h = m.rejilla[celda] === 0 ? 1 : 0;
  return { padre, hijo: genoma(m, h), m, azar: Array.from(m.azar) };
}

/** `n` partos independientes del mismo progenitor. */
function partos(params, g, n) {
  const lista = [];
  let azar = null;
  for (let k = 0; k < n; k++) {
    const r = parto(params, g, azar);
    azar = r.azar;
    lista.push(r);
  }
  return lista;
}

/** Un linaje sin selección: cada cría es la progenitora del parto siguiente. */
function linaje(params, g, generaciones, alNacer) {
  let azar = null;
  let actual = g;
  for (let k = 0; k < generaciones; k++) {
    const r = parto(params, actual, azar);
    azar = r.azar;
    actual = r.hijo;
    alNacer(actual, k);
  }
}

/** Estado completo, con los genes de armas. */
function foto(m) {
  const s = instantanea(m);
  s.fotosintesisArmas = Array.from(m.fotosintesis.subarray(0, m.N));
  if (m.armas !== null) {
    const n = m.armas.n;
    for (const c of ['w', 'v', 'testigoW', 'testigoV', 'eficacia', 'expuesta']) {
      if (m.armas[c] !== null) s[`armas_${c}`] = Array.from(m.armas[c].subarray(0, m.N * n));
    }
    for (const c of ['gasto', 'total', 'factorLuz']) s[`armas_${c}`] = Array.from(m.armas[c].subarray(0, m.N));
  }
  return s;
}

// ---------------------------------------------------------------------------------------------
// 1. Apagado y validación
// ---------------------------------------------------------------------------------------------

const VIVA = {
  columnas: 32, filas: 16, modoLuz: 'uniforme', ganancia: 5, mantenimiento: 0.3, costeCapacidad: 0.0002,
  costeMovimiento: 0.0002, mortalidad: 2e-4, densidadInicial: 0.3, frecuenciaAtaque: 0.3,
  aprovechamientoPresa: 0.6, sigmaCapacidades: 5, sigmaVulnerabilidad: 5, sigmaVelocidad: 0.05,
  velocidadInicialMax: 1, sigmaLog: 0.05,
};

test('apagado: con armas = 0 no hay nada de armas y los demás parámetros nuevos no cambian nada', () => {
  const a = mundoMudo({ ...VIVA, armas: 0 }, 17);
  const b = mundoMudo({
    ...VIVA, armas: 0, exponenteArmas: 3, exponenteFotosintesis: 2, sigmaVulnerabilidad: 40,
    siembraArmas: 'plantas', testigosArmas: 'si', defensaDePago: 'si', costeDefensaMitad: 0.01, sigmaGastoDefensa: 5,
  }, 17);
  assert.equal(a.armas, null);
  assert.equal(b.armas, null);
  sembrar(a);
  sembrar(b);
  assert.deepEqual(instantanea(b), instantanea(a));
  avanzar(a, 1500);
  avanzar(b, 1500);
  assert.ok(a.cont.nacimientos > 0, 'la simulación ha hecho algo');
  assert.deepEqual(instantanea(b), instantanea(a));
  contCercana(a.cont, b.cont);
  for (const k of ['encuentros', 'muertesDepredacion', 'ingresoPresas', 'gastoDefensa']) assert.equal(b.cont[k], 0, k);
});

test('validar: con armas > 0 se apagan el reparto del experimento 6 y la cadena trófica', () => {
  const p = validar({ armas: 3, capacidades: 'absolutas', cadenaTrofica: 'si' });
  assert.equal(p.capacidades, 'no');
  assert.equal(p.cadenaTrofica, 'no');
  const q = validar({ armas: 0, capacidades: 'absolutas' });
  assert.equal(q.capacidades, 'absolutas');
  assert.equal(validar({ armas: 0, cadenaTrofica: 'si' }).cadenaTrofica, 'si');
});

test('validar: valores por defecto de la ficha y recortes de rango', () => {
  const d = validar({});
  const tabla = {
    armas: 0, exponenteArmas: 1, exponenteFotosintesis: 1, sigmaVulnerabilidad: 2, siembraArmas: 'uniforme',
    testigosArmas: 'no', defensaDePago: 'no', costeDefensaMitad: 0.2, sigmaGastoDefensa: 0.02,
  };
  for (const [k, v] of Object.entries(tabla)) assert.equal(d[k], v, k);
  assert.equal(validar({ armas: 20 }).armas, 8);
  assert.equal(validar({ armas: -3 }).armas, 0);
  assert.ok(Number.isInteger(validar({ armas: 2.4 }).armas));
  assert.ok(validar({ exponenteArmas: -1 }).exponenteArmas > 0);
  assert.ok(validar({ exponenteFotosintesis: 0 }).exponenteFotosintesis > 0);
  assert.ok(validar({ costeDefensaMitad: 0 }).costeDefensaMitad > 0, 'k = 0 dividiría por cero');
  assert.ok(validar({ sigmaVulnerabilidad: -1 }).sigmaVulnerabilidad >= 0);
  assert.ok(validar({ sigmaGastoDefensa: -1 }).sigmaGastoDefensa >= 0);
});

// ---------------------------------------------------------------------------------------------
// 2. Los genes y la luz
// ---------------------------------------------------------------------------------------------

test('genes: F = 100 − armas; sin armas es una planta pura y sin vulnerabilidades van repartidas', () => {
  const m = mundoMudo({ armas: 4 }, 1);
  const a = colocar(m, 1, 1, genes(), 10);
  const b = colocar(m, 1, 5, genes({ armas: [10, 20, 0, 5], vulnerabilidades: [100, 0, 0, 0] }), 10);
  assert.equal(m.armas.n, 4);
  assert.equal(m.fotosintesis[a], 100);
  assert.deepEqual(trozo(m, 'w', a), [0, 0, 0, 0]);
  assert.deepEqual(trozo(m, 'v', a), [25, 25, 25, 25]);
  assert.equal(m.fotosintesis[b], 65);
  assert.equal(m.armas.total[b], 35);
  verificarEstado(m);
});

test('luz: se recibe la parte (F/100)^γF de la que toca', () => {
  for (const gF of [1, 2, 0.5]) {
    const m = mundoMudo({ armas: 2, frecuenciaAtaque: 0, exponenteFotosintesis: gF, modoLuz: 'uniforme', ganancia: 4 }, 3);
    const casos = [0, 20, 50, 100]; // armamento total
    casos.forEach((W, k) => colocar(m, 2, 4 * k, genes({ cap: 1e6, armas: [W / 2, W / 2] }), 10));
    avanzar(m, 20);
    let ingreso = 0;
    casos.forEach((W, k) => {
      const porCiclo = 2 * Math.pow((100 - W) / 100, gF); // ganancia / 2 en cada ciclo
      ingreso += 20 * porCiclo;
      cerca(m.energia[en(m, 2, 4 * k)], 10 + 20 * porCiclo, 1e-9, `γF=${gF} W=${W}`);
    });
    cerca(m.cont.ingreso, ingreso);
  }
});

test('luz: no pasa de la capacidad', () => {
  const m = mundoMudo({ armas: 1, frecuenciaAtaque: 0, modoLuz: 'uniforme', ganancia: 10 }, 3);
  const i = colocar(m, 2, 2, genes({ cap: 12, armas: [50] }), 10);
  avanzar(m, 5);
  assert.equal(m.energia[i], 12);
  cerca(m.cont.ingreso, 2);
  cerca(m.cont.desperdicio, 5 * 2.5 - 2);
});

// ---------------------------------------------------------------------------------------------
// 3. La eficacia
// ---------------------------------------------------------------------------------------------

test('eficacia: eᵢ = (W/100)^γF · sᵢ^γ para varios repartos y exponentes', () => {
  const repartos = [[100, 0, 0], [30, 30, 30], [50, 20, 10], [0, 0, 8], [1, 2, 3]];
  for (const g of [0.5, 1, 1.5, 2, 3]) {
    for (const gF of [1, 1.5, 2]) {
      const m = mundoMudo({ armas: 3, exponenteArmas: g, exponenteFotosintesis: gF }, 1);
      repartos.forEach((w, k) => {
        const i = colocar(m, 1, 3 * k, genes({ armas: w }), 10);
        const W = suma(w);
        cerca(m.armas.total[i], W);
        trozo(m, 'eficacia', i).forEach((e, a) => {
          const esperada = Math.pow(W / 100, gF) * Math.pow(w[a] / W, g);
          cerca(e, esperada, 1e-12, `γ=${g} γF=${gF} w=${w} arma ${a}`);
          assert.ok(e >= 0 && e <= 1 + 1e-12);
        });
      });
    }
  }
});

test('eficacia: las tablas de la ficha (tres armas iguales; especialista y generalista)', () => {
  for (const [g, esperada] of [[0.5, 0.58], [1, 0.33], [2, 0.11]]) {
    const m = mundoMudo({ armas: 3, exponenteArmas: g }, 1);
    const i = colocar(m, 1, 1, genes({ armas: [100 / 3, 100 / 3, 100 / 3] }), 10);
    for (const e of trozo(m, 'eficacia', i)) assert.equal(Math.round(e * 100) / 100, esperada, `γ=${g}`);
  }
  const m = mundoMudo({ armas: 3, exponenteArmas: 2 }, 1);
  const esp = colocar(m, 1, 0, genes({ armas: [100, 0, 0] }), 10);
  const gen = colocar(m, 1, 3, genes({ armas: [100 / 3, 100 / 3, 100 / 3] }), 10);
  const talon1 = colocar(m, 1, 6, genes({ vulnerabilidades: [100, 0, 0] }), 10);
  const talon2 = colocar(m, 1, 9, genes({ vulnerabilidades: [0, 100, 0] }), 10);
  const repartida = colocar(m, 1, 12, genes(), 10);
  assert.equal(probabilidadDeComer(m, esp, talon1), 1);
  assert.equal(probabilidadDeComer(m, esp, talon2), 0);
  cerca(probabilidadDeComer(m, esp, repartida), 1 / 3);
  for (const presa of [talon1, talon2, repartida]) cerca(probabilidadDeComer(m, gen, presa), 1 / 9);
  // Con γ = 1 especialista y generalista empatan de media contra las tres presas de un talón.
  const q = mundoMudo({ armas: 3, exponenteArmas: 1 }, 1);
  const e = colocar(q, 1, 0, genes({ armas: [100, 0, 0] }), 10);
  const h = colocar(q, 1, 3, genes({ armas: [100 / 3, 100 / 3, 100 / 3] }), 10);
  const presas = [[100, 0, 0], [0, 100, 0], [0, 0, 100]].map((v, k) => colocar(q, 5, 3 * k, genes({ vulnerabilidades: v }), 10));
  cerca(suma(presas.map((j) => probabilidadDeComer(q, e, j))) / 3, 1 / 3);
  cerca(suma(presas.map((j) => probabilidadDeComer(q, h, j))) / 3, 1 / 3);
});

test('eficacia: con W = 0 vale 0 y no se ataca', () => {
  for (const g of [0.5, 1, 2]) {
    const m = mundoMudo({ ...CAZA, exponenteArmas: g }, 5);
    const a = colocar(m, 8, 5, genes(), 50);
    const p = colocar(m, 8, 6, genes(), 50);
    assert.deepEqual(trozo(m, 'eficacia', a), [0, 0, 0]);
    assert.equal(probabilidadDeComer(m, a, p), 0);
    avanzar(m, 500);
    assert.equal(m.N, 2);
    assert.equal(m.cont.encuentros, 0);
    verificarEstado(m);
  }
});

// ---------------------------------------------------------------------------------------------
// 4. El ataque
// ---------------------------------------------------------------------------------------------

const ESPECIALISTA = { armas: [100, 0, 0], vulnerabilidades: [0, 0, 100] };

function hasta(m, n, max = 600) {
  let c = 0;
  while (m.N >= n && c < max) { avanzar(m, 1); c++; }
}

test('ataque: con probabilidad 1 el primer encuentro mata; con 0, ninguno', () => {
  for (const [talon, come] of [[[100, 0, 0], true], [[0, 100, 0], false]]) {
    const m = mundoMudo({ ...CAZA }, 7);
    colocar(m, 8, 5, genes(ESPECIALISTA), 50);
    colocar(m, 8, 6, genes({ vulnerabilidades: talon }), 80);
    if (come) {
      hasta(m, 2);
      assert.equal(m.N, 1);
      assert.equal(m.cont.encuentros, 1);
      assert.equal(m.cont.muertesDepredacion, 1);
    } else {
      avanzar(m, 2000);
      assert.equal(m.N, 2);
      assert.ok(m.cont.encuentros > 150);
      assert.equal(m.cont.muertesDepredacion, 0);
      assert.equal(m.cont.ingresoPresas, 0);
    }
  }
});

test('ataque: con probabilidad intermedia, la fracción de encuentros que acaban en presa es Σ eᵢ·v′ᵢ/100', () => {
  const casos = [
    [{}, [60, 0, 0], [50, 25, 25], 0.3],
    [{ exponenteArmas: 2 }, [50, 50, 0], [20, 60, 20], 0.25 * 0.2 + 0.25 * 0.6],
    [{ defensaDePago: 'si', costeDefensaMitad: 0.5 }, [100, 0, 0], [100, 0, 0], 0.5, 0.5],
  ];
  for (const [extra, w, v, p, gasto = 0] of casos) {
    const m = mundoMudo({ ...CAZA, ...extra, aprovechamientoPresa: 0 }, 23);
    colocar(m, 8, 5, genes({ armas: w, vulnerabilidades: [0, 0, 100], cap: 1e9 }), 1e8);
    const presa = () => colocar(m, 8, 6, genes({ vulnerabilidades: v, gastoDefensa: gasto, cap: 1e9 }), 1e8);
    presa();
    const N = 4000;
    while (m.cont.encuentros < N) {
      avanzar(m, 1);
      if (m.N === 1) presa();
    }
    const f = m.cont.muertesDepredacion / m.cont.encuentros;
    const sigma = Math.sqrt((p * (1 - p)) / N);
    assert.ok(Math.abs(f - p) < 5 * sigma, `fracción ${f}, esperada ${p}`);
  }
});

test('ataque: la presa muere en el acto, deja su casilla y el atacante gana aprovechamiento · E′', () => {
  const m = mundoMudo({ ...CAZA, aprovechamientoPresa: 0.4 }, 7);
  colocar(m, 8, 5, genes(ESPECIALISTA), 50);
  colocar(m, 8, 6, genes({ vulnerabilidades: [100, 0, 0] }), 80);
  const antes = energiaTotal(m);
  hasta(m, 2);
  assert.equal(m.N, 1);
  assert.equal(en(m, 8, 5), 0, 'el atacante no se mueve');
  assert.equal(en(m, 8, 6), -1);
  cerca(m.energia[0], 50 + 0.4 * 80);
  assert.equal(m.cont.muertesDepredacion, 1);
  assert.equal(m.cont.muertesInanicion + m.cont.muertesAzar, 0);
  cerca(m.cont.ingresoPresas, 0.4 * 80);
  cerca(m.cont.energiaMuertos, 80);
  cerca(energiaTotal(m), antes - 80 + 0.4 * 80);
  assert.deepEqual(trozo(m, 'w', 0), [100, 0, 0]);
  verificarEstado(m);
});

test('ataque: el atacante no pasa de su capacidad y atacar no cuesta nada', () => {
  const m = mundoMudo({ ...CAZA }, 7);
  colocar(m, 8, 5, genes({ ...ESPECIALISTA, cap: 60 }), 50);
  colocar(m, 8, 6, genes({ vulnerabilidades: [100, 0, 0] }), 100);
  hasta(m, 2);
  assert.equal(m.energia[0], 60);
  cerca(m.cont.ingresoPresas, 10);
  cerca(m.cont.energiaMuertos, 100);
  // Contra una presa inmune se falla muchas veces sin gastar nada.
  const q = mundoMudo({ ...CAZA }, 7);
  const a = colocar(q, 8, 5, genes(ESPECIALISTA), 50);
  colocar(q, 8, 6, genes({ vulnerabilidades: [0, 1e2, 0] }), 100);
  avanzar(q, 1000);
  assert.equal(q.energia[a], 50);
});

test('ataque: la frecuencia de encuentros es frecuenciaAtaque / 8 por ciclo con un solo vecino', () => {
  for (const f of [0, 0.2, 1]) {
    const m = mundoMudo({ ...CAZA, frecuenciaAtaque: f }, 41);
    colocar(m, 8, 5, genes(ESPECIALISTA), 50);
    colocar(m, 8, 6, genes({ vulnerabilidades: [0, 50, 50] }), 50);
    const T = 40000;
    avanzar(m, T);
    const p = f / 8;
    assert.ok(Math.abs(m.cont.encuentros - T * p) <= 5 * Math.sqrt(T * p * (1 - p)), `f=${f}: ${m.cont.encuentros}`);
    assert.equal(m.N, 2);
  }
});

test('ataque: a las 8 vecinas, dando la vuelta por los lados y no por los polos', () => {
  const unaCaza = (f1, c1, f2, c2) => {
    const m = mundoMudo({ ...CAZA }, 11);
    assert.ok(colocar(m, f1, c1, genes(ESPECIALISTA), 50) >= 0);
    assert.ok(colocar(m, f2, c2, genes({ vulnerabilidades: [100, 0, 0] }), 50) >= 0);
    avanzar(m, 400);
    return m;
  };
  for (let df = -2; df <= 2; df++) {
    for (let dc = -2; dc <= 2; dc++) {
      if (df === 0 && dc === 0) continue;
      const m = unaCaza(8, 10, 8 + df, 10 + dc);
      const vecina = Math.max(Math.abs(df), Math.abs(dc)) === 1;
      assert.equal(m.N, vecina ? 1 : 2, `(${df}, ${dc})`);
      if (!vecina) assert.equal(m.cont.encuentros, 0);
    }
  }
  for (const [c1, c2] of [[0, 23], [23, 0]]) {
    for (const df of [-1, 0, 1]) assert.equal(unaCaza(8, c1, 8 + df, c2).N, 1, `costura ${c1}→${c2}, df=${df}`);
  }
  for (const [f1, f2] of [[0, 15], [15, 0]]) {
    const m = unaCaza(f1, 10, f2, 10);
    assert.equal(m.N, 2, 'no se cruza el polo');
    assert.equal(m.cont.encuentros, 0);
  }
});

test('ataque: mientras se llama a alMorir, mundo.armas.atacante es quien se ha comido a la presa', () => {
  const m = mundoMudo({ ...CAZA }, 19);
  const parejas = [[2, 2], [8, 10], [13, 18]].map(([f, c]) => {
    colocar(m, f, c, genes({ ...ESPECIALISTA, cap: 1000 + c }), 50);
    colocar(m, f, c + 1, genes({ vulnerabilidades: [100, 0, 0], cap: 2000 + c }), 50);
    return c;
  });
  const vistos = [];
  activarSeguimiento(m, (j, t, porInanicion, _, comido) => {
    const i = m.armas.atacante;
    vistos.push([m.cap[i], m.cap[j], porInanicion, comido]);
  });
  avanzar(m, 800);
  assert.equal(m.N, 3);
  assert.equal(vistos.length, 3);
  for (const [ci, cj, porInanicion, comido] of vistos) {
    assert.equal(cj - ci, 1000, 'atacante y presa son de la misma pareja');
    assert.ok(parejas.includes(ci - 1000));
    assert.equal(porInanicion, false);
    assert.equal(comido, true);
  }
  verificarEstado(m);
});

test('ataque: se ataca a cualquiera, también a otro cazador (niveles tróficos sin regla propia)', () => {
  const m = mundoMudo({ ...CAZA }, 29);
  colocar(m, 8, 5, genes(ESPECIALISTA), 50);
  colocar(m, 8, 6, genes({ armas: [0, 100, 0], vulnerabilidades: [100, 0, 0] }), 50);
  hasta(m, 2);
  assert.equal(m.N, 1);
  assert.deepEqual(trozo(m, 'w', 0), [100, 0, 0]);
  verificarEstado(m);
});

// ---------------------------------------------------------------------------------------------
// 5. Mutación
// ---------------------------------------------------------------------------------------------

const PADRE = { w: [20, 15, 25], v: [30, 45, 25], m: 0, tw: [50, 30, 20], tv: [10, 30, 60] };
const cambiadas = (a, b) => a.map((x, k) => (Math.abs(x - b[k]) > 1e-9 ? k : -1)).filter((k) => k >= 0);

test('mutación: en cada reparto cambia una sola pareja de cifras, la suma sigue en 100 y salen todas las parejas', () => {
  const vistas = { real: new Set(), v: new Set(), tw: new Set(), tv: new Set() };
  for (const { padre, hijo, m } of partos({ testigosArmas: 'si' }, PADRE, 300)) {
    for (const [nombre, a, b] of [
      ['real', [padre.F, ...padre.w], [hijo.F, ...hijo.w]],
      ['v', padre.v, hijo.v], ['tw', padre.tw, hijo.tw], ['tv', padre.tv, hijo.tv],
    ]) {
      cerca(suma(b), 100, 1e-12, nombre);
      assert.ok(b.every((x) => x >= 0), `${nombre} sin negativos: ${b}`);
      const c = cambiadas(a, b);
      assert.equal(c.length, 2, `${nombre}: ${a} → ${b}`);
      vistas[nombre].add(c.join('-'));
    }
    assert.equal(hijo.m, 0);
    verificarEstado(m);
  }
  assert.equal(vistas.real.size, 6, 'las 6 parejas de F y tres armas');
  for (const k of ['v', 'tw', 'tv']) assert.equal(vistas[k].size, 3, k);
});

test('mutación: el paso es σ·N(0,1), con sigmaCapacidades en el reparto y sigmaVulnerabilidad en las vulnerabilidades', () => {
  const lista = partos({ testigosArmas: 'si', sigmaCapacidades: 1, sigmaVulnerabilidad: 3 }, PADRE, 600);
  const rms = (f) => Math.sqrt(suma(lista.map(({ padre, hijo }) => {
    const d = f(hijo).map((x, k) => x - f(padre)[k]).filter((x) => Math.abs(x) > 1e-9);
    return d.length ? d[0] ** 2 : 0;
  })) / lista.length);
  for (const [nombre, f, sigma] of [
    ['reparto', (g) => [g.F, ...g.w], 1], ['vulnerabilidades', (g) => g.v, 3],
    ['testigo de armas', (g) => g.tw, 1], ['testigo de vulnerabilidades', (g) => g.tv, 3],
  ]) {
    assert.ok(Math.abs(rms(f) / sigma - 1) < 0.15, `${nombre}: desviación ${rms(f)}, esperada ${sigma}`);
  }
});

test('mutación: con sigma 0 la cría es idéntica', () => {
  const extra = { testigosArmas: 'si', defensaDePago: 'si', sigmaCapacidades: 0, sigmaVulnerabilidad: 0, sigmaGastoDefensa: 0 };
  for (const { padre, hijo } of partos(extra, { ...PADRE, m: 0.3 }, 40)) {
    for (const k of ['w', 'v', 'tw', 'tv']) hijo[k].forEach((x, a) => cerca(x, padre[k][a], 1e-12, k));
    cerca(hijo.F, padre.F);
    assert.equal(hijo.m, 0.3);
  }
});

test('mutación: rebote hacia dentro (desde un 0 se sale por el lado positivo, sin quedarse pegado)', () => {
  const sigma = 5;
  const lista = partos({ armas: 1, sigmaCapacidades: sigma }, { w: [0], v: [100], m: 0 }, 600);
  const w = lista.map((r) => r.hijo.w[0]);
  assert.ok(w.every((x) => x > 0 && x <= 100), 'con rebote nadie se queda en 0 (un recorte dejaría la mitad)');
  const media = suma(w) / w.length;
  const esperada = sigma * Math.sqrt(2 / Math.PI); // media de |σ·N(0,1)|
  assert.ok(Math.abs(media - esperada) < 0.5, `media ${media}, esperada ${esperada}`);
  // Con pasos enormes tampoco se sale nada del intervalo.
  for (const { hijo } of partos({ sigmaCapacidades: 100, sigmaVulnerabilidad: 100, testigosArmas: 'si' }, PADRE, 200)) {
    for (const l of [[hijo.F, ...hijo.w], hijo.v, hijo.tw, hijo.tv]) {
      assert.ok(l.every((x) => x >= 0 && x <= 100 + 1e-9), `${l}`);
      cerca(suma(l), 100);
    }
  }
});

test('mutación: con una sola arma la vulnerabilidad es siempre 100', () => {
  let n = 0;
  linaje({ armas: 1, sigmaCapacidades: 20, sigmaVulnerabilidad: 20, testigosArmas: 'si' }, { w: [50], v: [100], m: 0, tw: [100], tv: [100] }, 200, (g) => {
    assert.deepEqual(g.v, [100]);
    assert.deepEqual(g.tw, [100]);
    assert.deepEqual(g.tv, [100]);
    cerca(g.F + g.w[0], 100);
    n++;
  });
  assert.equal(n, 200);
});

test('mutación: sin selección los repartos acaban uniformes sobre todas las combinaciones', () => {
  const T = 12000;
  const acum = {};
  const anota = (nombre, l) => {
    const a = (acum[nombre] ??= { m1: l.map(() => 0), m2: l.map(() => 0) });
    l.forEach((x, k) => { a.m1[k] += x / T; a.m2[k] += (x * x) / T; });
  };
  // Se parte de repartos concentrados, lejos de la media.
  const inicio = { w: [0, 0, 0], v: [100, 0, 0], m: 0, tw: [100, 0, 0], tv: [0, 0, 100] };
  linaje({ testigosArmas: 'si', sigmaCapacidades: 30, sigmaVulnerabilidad: 30 }, inicio, T, (g) => {
    anota('real', [g.F, ...g.w]);
    anota('v', g.v);
    anota('tw', g.tw);
    anota('tv', g.tv);
  });
  // Uniforme sobre k cifras que suman 100: cada una tiene media 100/k y media de cuadrados 2·100²/(k(k+1)).
  for (const [nombre, k] of [['real', 4], ['v', 3], ['tw', 3], ['tv', 3]]) {
    const m2 = 20000 / (k * (k + 1));
    acum[nombre].m1.forEach((x, a) => assert.ok(Math.abs(x - 100 / k) < 3, `${nombre}[${a}]: media ${x}, esperada ${100 / k}`));
    acum[nombre].m2.forEach((x, a) => assert.ok(Math.abs(x / m2 - 1) < 0.12, `${nombre}[${a}]: cuadrados ${x}, esperado ${m2}`));
  }
});

// ---------------------------------------------------------------------------------------------
// 6. Repartos testigo
// ---------------------------------------------------------------------------------------------

test('testigos: solo existen con testigosArmas = si', () => {
  const sin = mundoMudo({ armas: 3 }, 1);
  assert.equal(sin.armas.testigoW, null);
  assert.equal(sin.armas.testigoV, null);
  const con = mundoMudo({ armas: 3, testigosArmas: 'si', densidadInicial: 0.5 }, 1);
  sembrar(con);
  for (let i = 0; i < con.N; i++) {
    cerca(suma(trozo(con, 'testigoW', i)), 100);
    cerca(suma(trozo(con, 'testigoV', i)), 100);
  }
  verificarEstado(con);
});

test('testigos: no cambian nada del comportamiento (mismo mundo sin nacimientos, con y sin ellos)', () => {
  const montar = (testigosArmas) => {
    const m = mundoMudo({ ...VIVA, armas: 3, testigosArmas, densidadInicial: 0, mortalidad: 1e-3 }, 13);
    let s = 1;
    const u = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
    for (let f = 0; f < m.m; f++) {
      for (let c = 0; c < m.n; c += 2) {
        const w = [40 * u(), 30 * u(), 30 * u()];
        const v = [100 * u(), 0, 0];
        v[1] = (100 - v[0]) * u();
        v[2] = 100 - v[0] - v[1];
        colocar(m, f, c, genes({
          vel: 0.5, armas: w, vulnerabilidades: v, testigoArmas: [100 * u(), 0, 0], testigoVulnerabilidades: [0, 100 * u(), 0],
        }), 100);
      }
    }
    return m;
  };
  const a = montar('no');
  const b = montar('si');
  avanzar(a, 800);
  avanzar(b, 800);
  assert.ok(a.cont.muertesDepredacion > 0 && a.cont.nacimientos === 0);
  assert.deepEqual(instantanea(b), instantanea(a));
  contCercana(a.cont, b.cont);
});

// ---------------------------------------------------------------------------------------------
// 7. Población inicial
// ---------------------------------------------------------------------------------------------

/** Media y media de los cuadrados de cada cifra de los repartos de todos. */
function momentos(m, lee) {
  const l0 = lee(0).map(() => 0);
  const m1 = [...l0];
  const m2 = [...l0];
  for (let i = 0; i < m.N; i++) lee(i).forEach((x, k) => { m1[k] += x / m.N; m2[k] += (x * x) / m.N; });
  return { m1, m2 };
}

function esUniforme(m, nombre, k, lee) {
  const { m1, m2 } = momentos(m, lee);
  assert.equal(m1.length, k);
  const e2 = 20000 / (k * (k + 1));
  m1.forEach((x, a) => assert.ok(Math.abs(x - 100 / k) < 1.5, `${nombre}[${a}]: media ${x}, esperada ${100 / k}`));
  m2.forEach((x, a) => assert.ok(Math.abs(x / e2 - 1) < 0.07, `${nombre}[${a}]: cuadrados ${x}, esperado ${e2}`));
}

const SIEMBRA = { columnas: 128, filas: 64, densidadInicial: 1, testigosArmas: 'si' };

test('siembra uniforme: repartos válidos y uniformes sobre todas las combinaciones', () => {
  for (const n of [3, 5]) {
    const m = mundoMudo({ ...SIEMBRA, armas: n }, 5);
    sembrar(m);
    assert.equal(m.N, 128 * 64);
    assert.deepEqual(comprobarInvariantes(m), []);
    esUniforme(m, 'F y armas', n + 1, (i) => [m.fotosintesis[i], ...trozo(m, 'w', i)]);
    esUniforme(m, 'vulnerabilidades', n, (i) => trozo(m, 'v', i));
    esUniforme(m, 'testigo de armas', n, (i) => trozo(m, 'testigoW', i));
    esUniforme(m, 'testigo de vulnerabilidades', n, (i) => trozo(m, 'testigoV', i));
    assert.ok(m.armas.gasto.subarray(0, m.N).every((x) => x === 0));
  }
});

test('siembra «plantas»: todos con F = 100 y las vulnerabilidades al azar', () => {
  const m = mundoMudo({ ...SIEMBRA, armas: 3, siembraArmas: 'plantas', defensaDePago: 'si' }, 5);
  sembrar(m);
  for (let i = 0; i < m.N; i++) {
    assert.equal(m.fotosintesis[i], 100);
    assert.equal(m.armas.total[i], 0);
    assert.equal(m.armas.gasto[i], 0, 'los sembrados empiezan con m = 0');
  }
  esUniforme(m, 'vulnerabilidades', 3, (i) => trozo(m, 'v', i));
  assert.deepEqual(comprobarInvariantes(m), []);
});

test('arranque: la reposición completa la población con organismos como los sembrados', () => {
  for (const siembraArmas of ['uniforme', 'plantas']) {
    const D = 10;
    const P = 40;
    const m = mundoMudo({
      armas: 3, siembraArmas, poblacionArranque: P, diasEstablesArranque: 100000, ciclosPorDia: D,
      mantenimiento: 1000, frecuenciaAtaque: 0, testigosArmas: 'si',
    }, 9);
    sembrar(m);
    assert.equal(m.N, P);
    avanzar(m, D); // mueren todos en el primer ciclo
    assert.equal(m.N, 0);
    m.p.mantenimiento = 0; // los siguientes repuestos ya no mueren
    avanzar(m, 2 * D);
    assert.equal(m.N, P);
    assert.equal(m.cont.repuestos, 2 * P);
    verificarEstado(m);
    for (let i = 0; i < m.N; i++) {
      if (siembraArmas === 'plantas') assert.equal(m.fotosintesis[i], 100);
    }
    if (siembraArmas === 'uniforme') assert.ok(m.armas.total.subarray(0, m.N).some((x) => x > 0));
  }
});

// ---------------------------------------------------------------------------------------------
// 8. Defensa de pago
// ---------------------------------------------------------------------------------------------

test('defensa de pago: V = 1 / (1 + m/k) multiplica la probabilidad de ser comido', () => {
  const k = 0.2;
  const m = mundoMudo({ armas: 3, defensaDePago: 'si', costeDefensaMitad: k }, 1);
  const a = colocar(m, 1, 0, genes({ armas: [60, 0, 0] }), 10);
  [0, k, 3 * k, 1, 1000].forEach((gasto, q) => {
    const j = colocar(m, 5, 3 * q, genes({ vulnerabilidades: [50, 50, 0], gastoDefensa: gasto }), 10);
    const p = probabilidadDeComer(m, a, j);
    cerca(p, (1 / (1 + gasto / k)) * 0.3, 1e-12, `m=${gasto}`);
    assert.ok(p > 0, 'nunca llega a 0');
  });
  // El gasto del atacante no le quita puntería.
  const rico = colocar(m, 9, 0, genes({ armas: [60, 0, 0], gastoDefensa: 5 }), 10);
  const presa = colocar(m, 9, 3, genes({ vulnerabilidades: [50, 50, 0] }), 10);
  cerca(probabilidadDeComer(m, rico, presa), 0.3);
});

test('defensa de pago: m se paga en cada ciclo, en el gasto fijo y en su partida', () => {
  const m = mundoMudo({ armas: 2, defensaDePago: 'si', mantenimiento: 1, frecuenciaAtaque: 0 }, 2);
  const a = colocar(m, 2, 2, genes({ gastoDefensa: 0.5 }), 100);
  const b = colocar(m, 2, 8, genes(), 100);
  avanzar(m, 20);
  cerca(m.energia[a], 100 - 20 * 1.5);
  cerca(m.energia[b], 100 - 20);
  cerca(m.cont.gastoDefensa, 10);
  cerca(m.cont.gastoFijo, 50);
  cerca(m.cont.gastoCapacidad, 0);
  // Quien no puede pagarlo muere de inanición.
  const q = mundoMudo({ armas: 2, defensaDePago: 'si' }, 2);
  colocar(q, 2, 2, genes({ gastoDefensa: 5 }), 12);
  avanzar(q, 2);
  assert.equal(q.N, 1);
  avanzar(q, 1);
  assert.equal(q.N, 0);
  assert.equal(q.cont.muertesInanicion, 1);
});

test('defensa de pago: se paga antes del salto, que pesa ya con la energía que queda', () => {
  const k = 1e-6;
  const m = mundoMudo({ armas: 1, defensaDePago: 'si', frecuenciaAtaque: 0, costeMovimiento: k }, 2);
  colocar(m, 8, 8, genes({ vel: 1, cap: 1000, gastoDefensa: 4 }), 500);
  avanzar(m, 1);
  const E = 500 - 4;
  cerca(m.energia[0], E - k * (E + 0.1 * 1000 + 10) ** 2, 1e-12);
});

test('sin defensa de pago, m vale 0, no muta y no se paga', () => {
  const m = mundoMudo({ armas: 3 }, 2);
  const i = colocar(m, 2, 2, genes({ gastoDefensa: 7 }), 100);
  assert.equal(m.armas.gasto[i], 0);
  avanzar(m, 10);
  assert.equal(m.energia[i], 100);
  assert.equal(m.cont.gastoDefensa, 0);
  linaje({ sigmaGastoDefensa: 5 }, PADRE, 40, (g) => assert.equal(g.m, 0));
});

test('defensa de pago: m muta con σ·N(0,1) y rebota en 0', () => {
  const sigma = 0.1;
  const desdeCero = partos({ defensaDePago: 'si', sigmaGastoDefensa: sigma }, PADRE, 600).map((r) => r.hijo.m);
  assert.ok(desdeCero.every((x) => x > 0), 'con rebote, desde 0 siempre sale positivo');
  const media = suma(desdeCero) / desdeCero.length;
  assert.ok(Math.abs(media - sigma * Math.sqrt(2 / Math.PI)) < 0.012, `media ${media}`);
  const lejos = partos({ defensaDePago: 'si', sigmaGastoDefensa: sigma }, { ...PADRE, m: 10 }, 600).map((r) => r.hijo.m - 10);
  assert.ok(Math.abs(suma(lejos) / lejos.length) < 0.02);
  assert.ok(Math.abs(Math.sqrt(suma(lejos.map((x) => x * x)) / lejos.length) / sigma - 1) < 0.12);
});

test('en caliente: γ, γF y k recalculan los derivados de los que ya viven', () => {
  const m = mundoMudo({ armas: 2, defensaDePago: 'si', costeDefensaMitad: 0.2, frecuenciaAtaque: 0, modoLuz: 'uniforme', ganancia: 4 }, 2);
  colocar(m, 2, 2, genes({ armas: [30, 20] }), 10);
  colocar(m, 2, 8, genes({ vulnerabilidades: [100, 0], gastoDefensa: 0.2 }), 10);
  cerca(probabilidadDeComer(m, 0, 1), 0.3 * 0.5);
  cambiarParametros(m, { exponenteArmas: 2 }, DEFINICIONES);
  cerca(probabilidadDeComer(m, 0, 1), 0.5 * 0.6 ** 2 * 0.5);
  cambiarParametros(m, { exponenteFotosintesis: 2 }, DEFINICIONES);
  cerca(probabilidadDeComer(m, 0, 1), 0.25 * 0.36 * 0.5);
  cambiarParametros(m, { costeDefensaMitad: 0.6 }, DEFINICIONES);
  cerca(probabilidadDeComer(m, 0, 1), 0.25 * 0.36 * 0.75);
  const antes = m.energia[0];
  avanzar(m, 1);
  cerca(m.energia[0] - antes, 2 * 0.25, 1e-9, 'la luz usa el γF nuevo');
});

// ---------------------------------------------------------------------------------------------
// 9 y 10. Balance, invariantes y replicabilidad
// ---------------------------------------------------------------------------------------------

function balance(m, sembrada) {
  const c = m.cont;
  const esperado = sembrada + c.energiaRepuestos + c.ingreso + c.ingresoPresas
    - c.gastoFijo - c.movimiento - c.testigos - c.reproduccion - c.recorteCria - c.energiaMuertos;
  const escala = Math.max(1, Math.abs(sembrada), c.ingreso, c.gastoFijo, c.energiaMuertos, c.energiaRepuestos);
  assert.ok(Math.abs(energiaTotal(m) - esperado) <= 1e-9 * escala, `balance: ${energiaTotal(m)} ≠ ${esperado}`);
}

const VARIANTES = [
  ['armas', { armas: 3 }],
  ['testigos y exponentes', { armas: 5, testigosArmas: 'si', exponenteArmas: 2, exponenteFotosintesis: 1.5 }],
  ['defensa de pago y arranque', {
    armas: 3, testigosArmas: 'si', defensaDePago: 'si', sigmaGastoDefensa: 0.05,
    poblacionArranque: 150, diasEstablesArranque: 100000,
  }],
];

for (const [nombre, extra] of VARIANTES) {
  test(`invariantes y balance de energía en una simulación viva: ${nombre}`, () => {
    const m = mundoMudo({ ...VIVA, ...extra }, 31);
    sembrar(m);
    const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
    verificarEstado(m, 'inicio');
    for (let k = 0; k < 12; k++) {
      avanzar(m, 300);
      verificarEstado(m, `${nombre} k=${k}`);
      balance(m, sembrada);
    }
    assert.ok(m.cont.nacimientos > 50, 'hubo nacimientos');
    assert.ok(m.cont.muertesDepredacion > 20, 'hubo caza');
    assert.ok(m.cont.ingresoPresas > 0);
    if (extra.defensaDePago) {
      assert.ok(m.cont.gastoDefensa > 0 && m.cont.gastoDefensa < m.cont.gastoFijo);
    } else assert.equal(m.cont.gastoDefensa, 0);
  });
}

const TODO = { ...VIVA, ...VARIANTES[2][1] };
const sembrado = (params, semilla) => {
  const m = mundoMudo(params, semilla);
  sembrar(m);
  return m;
};

test('replicabilidad: misma semilla, misma simulación; y trocear avanzar no cambia nada', () => {
  const a = sembrado(TODO, 8);
  const b = sembrado(TODO, 8);
  const c = sembrado(TODO, 9);
  avanzar(a, 1200);
  for (let k = 0; k < 1200; k++) avanzar(b, 1);
  avanzar(c, 1200);
  assert.ok(a.cont.muertesDepredacion > 0 && a.cont.nacimientos > 0);
  assert.deepEqual(foto(b), foto(a));
  contCercana(a.cont, b.cont);
  assert.notDeepEqual(foto(c), foto(a));
});

test('guardar y cargar: continuar da lo mismo que no haber parado', () => {
  for (const params of [TODO, { ...VIVA, armas: 3 }]) {
    const a = sembrado(params, 8);
    avanzar(a, 700);
    const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
    assert.deepEqual(foto(b), foto(a), 'recién cargado');
    assert.deepEqual(comprobarInvariantes(b), []);
    avanzar(a, 900);
    avanzar(b, 900);
    assert.ok(a.cont.muertesDepredacion > 0 && a.cont.nacimientos > 0);
    assert.deepEqual(foto(b), foto(a));
    contCercana(a.cont, b.cont);
  }
});

// ---------------------------------------------------------------------------------------------
// Gen de parentesco (opción pedida por Juan Luis el 2026-12-25, apagada por defecto)
// ---------------------------------------------------------------------------------------------

const bits = (x) => (x >>> 0).toString(2).replaceAll('0', '').length;

/** Un cazador puro rodeado por ocho presas con todo el talón en su arma: sin parentesco se las come siempre. */
function cazadorYPresa(params, umbralParentesco, cadenaPresa) {
  const m = mundoMudo({ ...CAZA, columnas: 8, filas: 8, ...params }, 3);
  colocar(m, 4, 4, genes({ cap: 1e9, armas: [100, 0, 0], vulnerabilidades: [0, 100, 0], parentesco: 0, umbralParentesco }), 100);
  for (const [df, dc] of [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]) {
    colocar(m, 4 + df, 4 + dc, genes({ cap: 1e9, armas: [0, 0, 0], vulnerabilidades: [100, 0, 0], parentesco: cadenaPresa }), 100);
  }
  avanzar(m, 1);
  return m;
}

test('parentesco: apagado por defecto, y apagado los genes de parentesco no protegen a nadie', () => {
  assert.equal(validar({ armas: 3 }).parentesco, 'no');
  const m = cazadorYPresa({}, 33, 0);
  assert.equal(m.cont.muertesDepredacion, 1);
  assert.equal(m.cont.perdonados, 0);
});

test('parentesco: no se ataca a quien tiene un grado menor que el umbral, y sí a los demás', () => {
  const con = { parentesco: 'si' };
  for (const [umbral, cadena, come] of [[2, 0b1, false], [1, 0b1, true], [3, 0b11, false], [2, 0b11, true], [0, 0, true], [33, 0xffffffff, false]]) {
    const m = cazadorYPresa(con, umbral, cadena);
    assert.equal(m.cont.encuentros, 1);
    assert.equal(m.cont.muertesDepredacion, come ? 1 : 0, `umbral ${umbral}, grado ${bits(cadena)}`);
    assert.equal(m.cont.perdonados, come ? 0 : 1);
  }
});

test('parentesco: a cada cría le cambia un bit y su umbral muta con su desviación, sin salirse de 0 a 33', () => {
  const N = 1500;
  let azar = null;
  let s2 = 0;
  const vistos = new Set();
  for (let k = 0; k < N; k++) {
    const m = mundoMudo({ ...CRIA, parentesco: 'si', sigmaUmbralParentesco: 0.5 }, 4);
    if (azar) m.azar.set(azar);
    const p = colocar(m, 4, 4, genes({ cap: 1e9, umbral: 60, reserva: 50, armas: [20, 20, 20], vulnerabilidades: [40, 30, 30], parentesco: 0xf0f0f0f0, umbralParentesco: 10 }), 1e8);
    const celda = m.celda[p];
    avanzar(m, 1);
    const h = m.rejilla[celda] === 0 ? 1 : 0;
    const cambio = (m.parentesco[h] ^ 0xf0f0f0f0) >>> 0;
    assert.equal(bits(cambio), 1);
    vistos.add(cambio);
    s2 += (m.umbralParentesco[h] - 10) ** 2;
    azar = Array.from(m.azar);
  }
  assert.equal(vistos.size, 32, 'cambian todos los bits');
  cerca(Math.sqrt(s2 / N), 0.5, 0.08);
  const m = mundoMudo({ ...VIVA, armas: 3, parentesco: 'si', sigmaUmbralParentesco: 20 }, 5);
  sembrar(m);
  avanzar(m, 1500);
  assert.ok(m.cont.nacimientos > 0 && m.cont.perdonados > 0 && m.cont.perdonados < m.cont.encuentros);
  for (let i = 0; i < m.N; i++) assert.ok(m.umbralParentesco[i] >= 0 && m.umbralParentesco[i] <= 33);
  assert.deepEqual(comprobarInvariantes(m), []);
});

test('parentesco: guardar, cargar y continuar da lo mismo que no haber parado', () => {
  const a = sembrado({ ...TODO, parentesco: 'si' }, 8);
  avanzar(a, 700);
  const { mundo: b } = cargarSimulacion(guardarSimulacion(a, null));
  avanzar(a, 900);
  avanzar(b, 900);
  assert.ok(a.cont.perdonados > 0);
  assert.deepEqual(foto(b), foto(a));
  assert.deepEqual(Array.from(b.parentesco.subarray(0, b.N)), Array.from(a.parentesco.subarray(0, a.N)));
  assert.deepEqual(Array.from(b.umbralParentesco.subarray(0, b.N)), Array.from(a.umbralParentesco.subarray(0, a.N)));
});

test('armas: apagan los mecanismos que no están pensados para ellas', () => {
  const p = validar({ armas: 3, capacidades: 'absolutas', cadenaTrofica: 'si', cromosoma: 'si', rutas: 'si', uniones: 'si', carrona: 'si', parasitos: 'si' });
  for (const clave of ['capacidades', 'cadenaTrofica', 'cromosoma', 'rutas', 'uniones', 'carrona', 'parasitos']) assert.equal(p[clave], 'no', clave);
  assert.equal(p.armas, 3);
});
