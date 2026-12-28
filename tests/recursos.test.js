// Recursos que se agotan (experimento 29): js/motor/recursos.js y herramientas/recursos-grupos.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sembrar, crearMundo } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { comerTodos, cambiarAptitud, datosRecursos, existenciasMedias, nacerConRecursos } from '../js/motor/recursos.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { buscarGrupos, distancia, masCercano, seguirGrupos } from '../herramientas/recursos-grupos.mjs';
import { haceFalta, juzgar, medir } from '../herramientas/recursos-analisis.mjs';
import { MODOS_RECURSOS, campoDeRecursos, mezclar } from '../js/trabajador/recursos.js';
import { ESCALAS_RECURSOS, detalleRecursos } from '../js/ui/recursos.js';
import { clavesVisibles, colorConSentido } from '../js/ui/visibles.js';
import { organismoEn } from '../js/motor/mundo.js';
import { avisos } from '../js/motor/parametros.js';
import { readFileSync } from 'node:fs';
import { mundoMudo, genes, verificarEstado, instantanea, colocar, energiaTotal } from './ayudas.js';

const CON = { recursos: 3, reposicionRecurso: 0.2, topeRecurso: 20, voracidadRecurso: 0.25, exponenteRecursos: 2, radioRecurso: 0 };
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} ≠ ${b}`);

/** Un mundo que vive de verdad, con nacimientos y muertes. */
const VIVO = {
  columnas: 24, filas: 16, modoLuz: 'uniforme', inclinacion: 0, ganancia: 0, mortalidad: 4e-4, densidadInicial: 0.3,
  fraccionConRumbo: 0, fraccionHerederos: 0, velocidadInicialMin: 0, velocidadInicialMax: 0, sigmaVelocidad: 0, sigmaLog: 0,
  capacidadInicialMin: 500, capacidadInicialMax: 500, umbralInicialMin: 180, umbralInicialMax: 180, reservaInicialMin: 70, reservaInicialMax: 70,
  recursos: 3,
};
const vivo = (extra = {}, semilla = 5) => { const m = crearMundo({ ...VIVO, ...extra }, semilla); sembrar(m); return m; };

test('recursos: con 0 no hay estado ni se gasta azar, diga lo que diga el resto', () => {
  const p = { ...VIVO, recursos: 0, ganancia: 4 };
  const a = crearMundo(p, 3); sembrar(a); avanzar(a, 3000);
  const b = crearMundo({ ...p, exponenteRecursos: 3, radioRecurso: 4, sigmaRecursos: 0.3, aptitudInicial: 'azar', topeRecurso: 7 }, 3); sembrar(b); avanzar(b, 3000);
  assert.equal(a.recursos, null);
  assert.ok(a.cont.nacimientos > 0);
  assert.deepEqual(instantanea(a), instantanea(b));
});

test('recursos: se come la parte voracidad · aptitud^s de cada uno, y las existencias bajan eso', () => {
  const m = mundoMudo(CON);
  colocar(m, 4, 4, genes({ aptitud: [0.5, 0.3, 0.2] }), 100);
  avanzar(m, 1);
  const come = [0.25, 0.09, 0.04].map((x) => 0.25 * 20 * x);
  cerca(m.energia[0], 100 + come[0] + come[1] + come[2]);
  const b = (4 * m.n + 4) * 3;
  for (let k = 0; k < 3; k++) { cerca(m.recursos.existencias[b + k], 20 - come[k]); cerca(m.recursos.comido[k], come[k]); }
  cerca(m.cont.ingreso, come[0] + come[1] + come[2]);
});

test('recursos: se reponen a ritmo fijo y no pasan del tope', () => {
  const m = mundoMudo(CON);
  colocar(m, 4, 4, genes({ aptitud: [1, 0, 0] }), 100);
  let hay = 20;
  for (let q = 0; q < 30; q++) {
    avanzar(m, 1);
    hay = Math.min(20, q === 0 ? 20 : hay + 0.2) * 0.75;
    cerca(m.recursos.existencias[(4 * m.n + 4) * 3], hay);
  }
  assert.equal(m.recursos.existencias[(4 * m.n + 4) * 3 + 1], 20, 'el que nadie come sigue en el tope');
  const antes = existenciasMedias(m)[0];
  m.t += 5; cerca(existenciasMedias(m)[0] - antes, (5 * 0.2) / (m.n * m.m));
  m.t += 1e6; cerca(existenciasMedias(m)[0], 20);
});

test('recursos: sin agotamiento, lo que se come no depende de lo comido antes ni de los demás', () => {
  const m = mundoMudo({ ...CON, agotamientoRecursos: 'no', radioRecurso: 1 });
  colocar(m, 4, 4, genes({ aptitud: [1, 0, 0] }), 100);
  colocar(m, 4, 5, genes({ aptitud: [1, 0, 0] }), 100);
  avanzar(m, 40);
  cerca(m.energia[0], 100 + 40 * 5); cerca(m.energia[1], 100 + 40 * 5);
  assert.deepEqual(existenciasMedias(m), [20, 20, 20]);
});

test('recursos: con agotamiento común falta la misma comida, pero de todos los recursos por igual', () => {
  const mundos = ['si', 'comun'].map((agotamientoRecursos) => {
    const m = mundoMudo({ ...CON, agotamientoRecursos });
    colocar(m, 4, 4, genes({ aptitud: [1, 0, 0] }), 100);
    avanzar(m, 1);
    return m;
  });
  const b = (4 * mundos[0].n + 4) * 3;
  const hay = mundos.map((m) => Array.from(m.recursos.existencias.subarray(b, b + 3)));
  cerca(mundos[0].energia[0], 105); cerca(mundos[1].energia[0], 105); // comen lo mismo
  assert.deepEqual(hay[0], [15, 20, 20]);
  hay[1].forEach((x) => cerca(x, 20 - 5 / 3));
  const v = vivo({ agotamientoRecursos: 'comun', radioRecurso: 3 });
  avanzar(v, 8000);
  const e = existenciasMedias(v);
  cerca(e[0], e[1]); cerca(e[0], e[2]);
  assert.ok(e[0] < 19 && v.cont.nacimientos > 50);
});

test('recursos: nadie come más de lo que le cabe, y lo que no cabe se queda en la casilla', () => {
  const m = mundoMudo(CON);
  colocar(m, 4, 4, genes({ cap: 102, aptitud: [0.5, 0.5, 0] }), 101);
  avanzar(m, 1);
  assert.equal(m.energia[0], 102);
  cerca(m.recursos.comido[0], 0.5); cerca(m.recursos.comido[1], 0.5);
  avanzar(m, 1);
  cerca(m.recursos.comido[0], 0.5); // lleno: ya no come
});

test('recursos: con exponente 1 repartirse no cuesta; con 2, un generalista entre tres come un tercio', () => {
  for (const [s, espera] of [[1, 5], [2, 5 / 3]]) {
    const m = mundoMudo({ ...CON, exponenteRecursos: s });
    colocar(m, 4, 4, genes(), 100); // generalista por defecto
    avanzar(m, 1);
    cerca(m.energia[0], 100 + espera);
  }
});

test('recursos: control sin efecto, todos comen igual sean cuales sean sus aptitudes', () => {
  const m = mundoMudo({ ...CON, efectoRecursos: 'no', radioRecurso: 0 });
  colocar(m, 4, 4, genes({ aptitud: [1, 0, 0] }), 100);
  colocar(m, 8, 8, genes({ aptitud: [0.2, 0.2, 0.6] }), 100);
  avanzar(m, 25);
  cerca(m.energia[0], m.energia[1]);
  cerca(m.recursos.comido[0], m.recursos.comido[2]);
});

test('recursos: todas las casillas reciben las mismas visitas, también en los polos y en la costura', () => {
  const m = mundoMudo({ ...CON, columnas: 12, filas: 8, radioRecurso: 2, topeRecurso: 1e6, reposicionRecurso: 0, voracidadRecurso: 1e-6, exponenteRecursos: 1 });
  for (let f = 0; f < 8; f++) for (let c = 0; c < 12; c++) colocar(m, f, c, genes({ cap: 1e9, aptitud: [1, 0, 0] }), 1);
  const est = crearAzar(3);
  const vueltas = 4000;
  for (let q = 0; q < vueltas; q++) comerTodos(m, m.N, 0, 1, est);
  for (let k = 0; k < 96; k++) {
    const visitas = (1e6 - m.recursos.existencias[3 * k]); // cada visita se lleva casi 1
    assert.ok(Math.abs(visitas / vueltas - 1) < 0.08, `casilla ${k}: ${visitas / vueltas}`);
  }
});

test('recursos: solo se come a la distancia que dice el radio', () => {
  const m = mundoMudo({ ...CON, radioRecurso: 1, reposicionRecurso: 0 });
  colocar(m, 5, 0, genes({ cap: 1e6, aptitud: [1, 0, 0] }), 1);
  avanzar(m, 300);
  for (let f = 0; f < m.m; f++) for (let c = 0; c < m.n; c++) {
    const dentro = Math.abs(f - 5) <= 1 && (c <= 1 || c === m.n - 1);
    assert.equal(m.recursos.existencias[(f * m.n + c) * 3] < 20, dentro, `${f}, ${c}`);
  }
});

test('recursos: la mutación conserva la suma y sin selección no favorece a ningún recurso', () => {
  const m = mundoMudo({ ...CON, sigmaRecursos: 0.2 });
  colocar(m, 4, 4, genes(), 100); // el 0 y el 1 hacen de madre e hijo por turnos
  colocar(m, 6, 6, genes(), 100);
  const est = crearAzar(8);
  const media = [0, 0, 0];
  const veces = 60000;
  for (let q = 0; q < veces; q++) {
    nacerConRecursos(m, q % 2, 1 - (q % 2), est);
    const { aptitud: a, testigoAptitud: b } = datosRecursos(m, 1 - (q % 2));
    cerca(a[0] + a[1] + a[2], 1, 1e-9);
    assert.ok(Math.min(...a, ...b) >= 0);
    for (let k = 0; k < 3; k++) media[k] += (a[k] + b[k]) / (2 * veces);
  }
  for (const x of media) cerca(x, 1 / 3, 0.02);
});

test('recursos: formas de empezar', () => {
  const g = vivo({ aptitudInicial: 'generalista' });
  assert.deepEqual(datosRecursos(g, 3).aptitud, [1 / 3, 1 / 3, 1 / 3]);
  const e = vivo({ aptitudInicial: 'especialista' });
  assert.deepEqual(datosRecursos(e, 3), { aptitud: [1, 0, 0], testigoAptitud: [1, 0, 0] });
  const a = vivo({ aptitudInicial: 'azar' });
  assert.notDeepEqual(datosRecursos(a, 3).aptitud, datosRecursos(a, 4).aptitud);
  verificarEstado(a);
});

test('recursos: la energía cuadra y el estado es coherente en un mundo que nace y muere', () => {
  for (const extra of [{}, { agotamientoRecursos: 'no' }, { agotamientoRecursos: 'comun', radioRecurso: 3 }, { efectoRecursos: 'no', radioRecurso: 3 }, { recursos: 1 }, { recursos: 4, aptitudInicial: 'azar' }]) {
    const m = vivo(extra);
    const E0 = energiaTotal(m);
    avanzar(m, 8000);
    verificarEstado(m, JSON.stringify(extra));
    const c = m.cont;
    assert.ok(c.nacimientos > 50 && c.muertesAzar > 50, JSON.stringify(extra));
    const espera = E0 + c.ingreso - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos;
    cerca((energiaTotal(m) - espera) / c.ingreso, 0, 1e-9); // solo queda el redondeo de sumar por tandas
    cerca(m.recursos.comido.reduce((a, b) => a + b, 0) / c.ingreso, 1, 1e-9);
  }
});

test('recursos: guardar y cargar continúa igual, y avanzar a trozos también', () => {
  const a = vivo();
  avanzar(a, 3000);
  const b = cargarSimulacion(guardarSimulacion(a, null)).mundo;
  avanzar(a, 3000);
  for (let q = 0; q < 6; q++) avanzar(b, 500);
  assert.deepEqual(instantanea(a), instantanea(b));
  assert.deepEqual(a.recursos.existencias, b.recursos.existencias);
  for (let i = 0; i < a.N; i++) assert.deepEqual(datosRecursos(a, i), datosRecursos(b, i));
});

test('recursos: cambiar la aptitud de un vivo cambia lo que come', () => {
  const m = mundoMudo(CON);
  colocar(m, 4, 4, genes({ aptitud: [1, 0, 0] }), 100);
  cambiarAptitud(m, 0, [0, 1, 0]);
  avanzar(m, 1);
  assert.equal(m.recursos.comido[0], 0);
  cerca(m.recursos.comido[1], 5);
});

// --- Los grupos.
const nube = (est, centro, n, ancho) => Array.from({ length: n }, () => {
  const d = [0, 1].map(() => (entero32(est) / 4294967296 - 0.5) * ancho);
  return [centro[0] + d[0], centro[1] + d[1], centro[2] - d[0] - d[1]];
}).flat();

test('grupos: dos montones separados son dos aunque haya mutantes sueltos en medio; una nube continua es uno', () => {
  const est = crearAzar(4);
  const puente = Array.from({ length: 9 }, (_, k) => [0.8 - 0.07 * (k + 1), 0.1 + 0.07 * (k + 1), 0.1]).flat();
  const v = Float64Array.from([...nube(est, [0.8, 0.1, 0.1], 600, 0.08), ...nube(est, [0.1, 0.8, 0.1], 391, 0.08), ...puente]);
  const g = buscarGrupos(v, 1000, 3);
  assert.equal(g.lista.length, 2);
  assert.ok(g.lista[0].n >= 600 && g.lista[1].n >= 391);
  cerca(g.lista[0].centro[0], 0.8, 0.02);
  assert.equal(g.lista[0].n + g.lista[1].n + g.de.filter((x) => x < 0).length, 1000);
  const w = Float64Array.from({ length: 3000 }, (_, k) => { const x = Math.floor(k / 3) / 1000; return [x, 1 - x, 0][k % 3]; });
  assert.equal(buscarGrupos(w, 1000, 3).lista.length, 1);
  assert.deepEqual(buscarGrupos(v, 0, 3).lista, []);
});

test('grupos: distancia, centro más cercano y seguimiento', () => {
  cerca(distancia([1, 0, 0], 0, [0, 1, 0], 0, 3), 1);
  cerca(distancia([0.5, 0.5, 0], 0, [0.4, 0.5, 0.1], 0, 3), 0.1);
  assert.deepEqual(Array.from(masCercano([1, 0, 0, 0.1, 0.8, 0.1], 2, 3, [[0, 1, 0], [0.9, 0.1, 0]])), [1, 0]);
  const A = (parte) => ({ parte, centro: [0.9, 0.1, 0] });
  const B = (parte) => ({ parte, centro: [0.1, 0.9, 0] });
  const t = seguirGrupos([[A(0.6), B(0.4)], [B(0.7), A(0.3)], [B(0.96), A(0.04)], [B(0.5), A(0.5)]], 0.05)
    .map((x) => [x.centro[0] > 0.5 ? 'A' : 'B', x.desde, x.hasta]).sort();
  assert.deepEqual(t, [['A', 0, 1], ['A', 3, 3], ['B', 0, 3]]);
});

// --- El análisis: medidas y veredictos ---

const G = (parte, centro) => ({ parte, centro });
const TRES = [G(0.34, [0.9, 0.05, 0.05]), G(0.33, [0.05, 0.9, 0.05]), G(0.33, [0.05, 0.05, 0.9])];
const UNO = [G(1, [0.34, 0.33, 0.33])];
/** Una simulación inventada: `desde` es la muestra en la que se parte en tres; `fin`, dónde queda el grupo enrarecido. */
const inventada = ({ desde = 0, fin = 0.33, testigo = UNO, muestras = 20 } = {}) => ({
  serie: 'x', semilla: 1, anios: muestras / 2, extinta: null, parametros: { exponenteRecursos: 1.5 }, anuales: [],
  muestras: Array.from({ length: muestras }, (_, s) => ({ anio: (s + 1) / 2, N: 1000, generaciones: 25 * s, energia: 100, nacimientos: 25000, existencias: [6, 6, 6], especializacion: 0.9, especializacionTestigo: 0.6, grupos: s >= desde ? TRES : UNO, gruposTestigo: testigo })),
  ramas: desde < muestras ? [{ tipo: 'enrarecido', grupo: 0, original: 0.33, partes: [[0.08], [fin], [fin], [fin], [fin]] }] : [],
});

test('recursos, análisis: qué se mide en una simulación', () => {
  const a = medir(inventada({ desde: 4 }));
  assert.equal(a.con2, 1); assert.equal(a.con2Testigo, 0); assert.equal(a.grupos, 3); assert.equal(a.desde, 2.5); assert.equal(a.duracion, 7.5);
  cerca(a.recuperacion, 1);
  cerca(medir(inventada({ fin: 0.08 })).recuperacion, 0);
  const b = medir(inventada({ desde: 15 }));
  assert.equal(b.con2, 0.5); assert.equal(b.desde, 8);
  const c = medir(inventada({ desde: 99 }));
  assert.equal(c.con2, 0); assert.ok(Number.isNaN(c.recuperacion)); assert.ok(Number.isNaN(c.desde));
});

test('recursos, análisis: cada veredicto sale cuando toca, y sin ocho semillas no hay veredicto', () => {
  const ocho = (f) => Array.from({ length: 8 }, (_, q) => medir(inventada(f(q))));
  const estable = juzgar(ocho((q) => ({ fin: 0.32 + q / 1000 })));
  assert.equal(estable.veredicto, 'oficios estables');
  assert.equal(juzgar(ocho((q) => ({ fin: 0.08 + q / 100 }))).veredicto, 'oficios sin equilibrio');
  assert.equal(juzgar(ocho((q) => ({ fin: q % 2 ? 0.05 : 0.4 }))).vuelta, 'no concluyente');
  const uno = juzgar(ocho(() => ({ desde: 99 })));
  assert.equal(uno.veredicto, 'un oficio');
  const mitad = juzgar(ocho((q) => ({ desde: q < 4 ? 0 : 99 })));
  assert.equal(mitad.presencia, 'a veces'); assert.equal(mitad.vuelta, 'no se mira'); assert.equal(mitad.veredicto, 'no concluyente');
  assert.equal(juzgar(ocho(() => ({ testigo: TRES }))).veredicto, 'no concluyente', 'si el testigo también se parte, no vale');
  assert.equal(juzgar(ocho(() => ({})).slice(0, 7)).veredicto, 'sin datos');
  assert.equal(juzgar(ocho(() => ({})), 12).veredicto, 'sin datos', 'faltan semillas de las previstas');
  assert.match(haceFalta(estable, [uno], uno), /^hace falta/);
  assert.equal(haceFalta(estable, [estable], uno), 'no hace falta');
  assert.match(haceFalta(estable, [mitad, uno], uno), /^hace falta/);
  assert.match(haceFalta(estable, [estable, uno], uno), /se contradicen/);
  assert.equal(haceFalta(estable, [undefined], uno), 'sin datos');
  assert.equal(haceFalta(estable, [mitad], uno), 'no concluyente');
  assert.equal(haceFalta(estable, [mitad], uno, [uno], mitad), 'no concluyente', 'la corta no cuenta si con todo puesto no sale en ese plazo');
  assert.match(haceFalta(estable, [mitad], uno, [uno], estable), /^hace falta/);
  const extinta = { ...medir(inventada()), extinta: 0.5, con2: 0, con2Bajo: 0, con2Testigo: 0, recuperacion: NaN };
  const muere = juzgar([...ocho(() => ({ desde: 99 })).slice(0, 6), extinta, extinta]);
  assert.equal(muere.veredicto, 'se extingue');
  assert.equal(haceFalta(estable, [muere], uno), 'no concluyente');
  assert.match(haceFalta(uno, [uno], uno), /^no se puede decir/);
  assert.match(haceFalta(estable, [uno], estable), /control neutro/);
});

test('recursos, análisis: un grupo mejor que los demás, sea raro o no, no cuenta como vuelta', () => {
  // Tres grupos de un tercio; el primero gana un 4 % por generación en todas las ramas, 13 generaciones por cuarto de año.
  const ramas = [0, 1, 2].map((g) => {
    const f0 = [0, 1, 2].map((q) => (q === g ? 1 / 12 : 11 / 24));
    const partes = Array.from({ length: 9 }, (_, c) => {
      const w = f0.map((f, q) => f * (q === 0 ? Math.exp(0.04 * 13 * c) : 1));
      const s = w.reduce((a, b) => a + b, 0);
      return w.map((x) => x / s);
    });
    return { tipo: 'enrarecido', grupo: g, original: 1 / 3, partes };
  });
  const x = medir({ ...inventada(), ramas });
  assert.ok(x.recuperacionMedia > 0.5 && x.recuperacion < 0, `${x.recuperacionMedia} ${x.recuperacion}`);
  assert.equal(juzgar(Array.from({ length: 8 }, () => x)).veredicto, 'oficios sin equilibrio');
});

test('recursos: el mapa, la ficha del organismo y el panel lo enseñan solo con la regla encendida', () => {
  const m = mundoMudo(CON);
  colocar(m, 4, 4, genes({ aptitud: [0.5, 0.25, 0.25], testigoAptitud: [0, 1, 0] }), 100);
  const c = 4 * m.n + 4;
  const mapa = (w, modo) => campoDeRecursos(w, modo, new Float32Array(w.n * w.m));
  assert.equal(mapa(m, 'aptitudes')[c], mezclar([0.5, 0.25, 0.25]));
  assert.equal(mapa(m, 'testigoAptitudes')[c], 244 * 65536 + 114 * 256 + 48);
  assert.ok(Number.isNaN(mapa(m, 'aptitudes')[0]));
  assert.match(detalleRecursos(organismoEn(m, c)), /aptitudes 0,5 \/ 0,25 \/ 0,25 \(testigo 0 \/ 1 \/ 0\)$/);
  assert.equal(detalleRecursos({ vel: 1 }), '');
  const con = m.p;
  const sin = { ...con, recursos: 0 };
  assert.ok(MODOS_RECURSOS.every((modo) => mapa(mundoMudo({}), modo).every(Number.isNaN)));
  assert.deepEqual(Object.keys(ESCALAS_RECURSOS), MODOS_RECURSOS);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const modo of MODOS_RECURSOS) {
    assert.ok(html.includes(`<option value="${modo}">`));
    assert.deepEqual([colorConSentido(modo, con), colorConSentido(modo, sin)], [true, false]);
  }
  const ve = (p) => ['recursos', 'reposicionRecurso', 'exponenteRecursos', 'topeRecurso'].map((k) => clavesVisibles(p).has(k));
  assert.deepEqual(ve(con), [true, true, true, true]);
  assert.deepEqual(ve({ ...con, agotamientoRecursos: 'no', efectoRecursos: 'no' }), [true, false, false, true]);
  assert.deepEqual(ve(sin), [true, false, false, false]);
  const avisa = (p) => avisos(p).some((a) => a.includes('cubre su año'));
  assert.deepEqual([avisa(con), avisa({ ...sin, ganancia: 0 })], [false, true]);
});
