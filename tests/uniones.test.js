// Uniones entre madre e hija (experimento 25): js/motor/uniones.js y sus enganches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar, colocar, comprobarInvariantes, energiaTotal, organismoEn } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { intentarAtaque } from '../js/motor/capacidades.js';
import { unir, soltar, vecinaDe, colonias, cuantosUnidos, defensaDeUnidos, fallosDeUniones } from '../js/motor/uniones.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { validar } from '../js/motor/parametros.js';
import { campoDeUniones, CORTES_COLONIA, MODOS_UNIONES } from '../js/trabajador/uniones.js';
import { detalleUniones, ESCALAS_UNIONES } from '../js/ui/uniones.js';

const ficha = JSON.parse(readFileSync(new URL('../experimentos/25-colonias/parametros.json', import.meta.url), 'utf8')).parametros;
const base = { ...ficha, columnas: 16, filas: 16, poblacionArranque: 40 };
// Un mundo casi parado: sin luz que valga, sin gasto, sin muertes y sin ataques.
const quieto = { ...base, poblacionArranque: 0, densidadInicial: 0, ganancia: 0, mantenimiento: 0, costeCapacidad: 0, mortalidad: 0, frecuenciaAtaque: 0 };
const genes = (x = {}) => ({ vel: 0, cap: 1000, umbral: 900, reserva: 50, ataque: 10, defensa: 30, apego: 0.5, ...x });
const VECINAS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

test('uniones: apagadas no hay nada y el resto de opciones del grupo no cambia nada', () => {
  const correr = (extra) => {
    const m = crearMundo({ ...base, uniones: 'no', defensaUnida: 'no', anclaUnida: 'no', ...extra }, 5);
    sembrar(m);
    avanzar(m, 5000);
    return m;
  };
  const a = correr({});
  const b = correr({ defensaUnida: 'si', anclaUnida: 'si', sigmaApego: 0.3, apegoInicialMax: 1 });
  assert.equal(a.uniones, null);
  assert.deepEqual(Array.from(a.azar), Array.from(b.azar));
  assert.equal(a.N, b.N);
  assert.equal(energiaTotal(a), energiaTotal(b));
});

test('uniones: se anotan en los dos extremos, también en el borde del cilindro, y soltar las quita', () => {
  const m = crearMundo(quieto, 1);
  colocar(m, 5, 0, genes(), 100);
  VECINAS.forEach(([df, dc], k) => {
    const c = (dc + 16) % 16;
    assert.equal(vecinaDe(m, 5 * 16, k), (5 + df) * 16 + c);
    colocar(m, 5 + df, c, genes(), 100);
    unir(m, 5 * 16, k);
  });
  assert.deepEqual(fallosDeUniones(m), []);
  assert.equal(cuantosUnidos(m, 0), 8);
  assert.deepEqual(colonias(m).tamanos, [9]);
  soltar(m, 5 * 16);
  assert.deepEqual(fallosDeUniones(m), []);
  assert.ok(m.uniones.mascara.every((b) => b === 0));
  assert.equal(colonias(m).tamanos.length, 9);
});

test('uniones: con apego 1 toda cría nace unida y al lado, aunque el radio sea mayor; con 0, ninguna', () => {
  for (const apego of [1, 0]) {
    let lejos = 0;
    for (let s = 1; s <= 60; s++) {
      const m = crearMundo({ ...quieto, radioCria: 4 }, s);
      colocar(m, 8, 8, genes({ apego, umbral: 200 }), 900);
      while (m.N === 1) avanzar(m, 1);
      assert.equal(m.nacioUnido[1], apego);
      assert.equal(m.apegoMadre[1], apego);
      assert.equal(cuantosUnidos(m, 0), apego);
      const d = Math.max(Math.abs(m.fila[1] - 8), Math.abs(m.col[1] - 8));
      if (d > 1) lejos++;
      if (apego === 1) assert.equal(d, 1);
      assert.deepEqual(comprobarInvariantes(m), []);
    }
    assert.ok(apego === 1 ? lejos === 0 : lejos > 30, `lejos: ${lejos}`);
  }
});

test('uniones: con apego p nace unida una fracción p, repartida entre las 8 vecinas', () => {
  let unidas = 0;
  const donde = new Array(8).fill(0);
  const veces = 3000;
  const m = crearMundo({ ...quieto, columnas: 8, filas: 8 }, 3);
  for (let v = 0; v < veces; v++) {
    m.rejilla.fill(-1); m.uniones.mascara.fill(0); m.N = 0;
    colocar(m, 4, 4, genes({ apego: 0.3, umbral: 200 }), 900);
    avanzar(m, 1);
    assert.equal(m.N, 2);
    if (m.nacioUnido[1]) { unidas++; donde[VECINAS.findIndex(([df, dc]) => m.fila[1] === 4 + df && m.col[1] === 4 + dc)]++; }
  }
  assert.ok(Math.abs(unidas / veces - 0.3) < 0.03, `${unidas / veces}`);
  for (const d of donde) assert.ok(Math.abs(d / unidas - 1 / 8) < 0.05, donde.join(' '));
});

test('uniones: el apego y su testigo mutan igual, por separado, y no se salen de [0, 1]', () => {
  const m = crearMundo({ ...quieto, sigmaApego: 0.05 }, 3);
  const dif = { apego: [], testigoApego: [] };
  for (let v = 0; v < 4000; v++) {
    m.rejilla.fill(-1); m.uniones.mascara.fill(0); m.N = 0;
    colocar(m, 8, 8, genes({ apego: 0.5, testigoApego: 0.5, umbral: 200 }), 900);
    avanzar(m, 1);
    for (const g of Object.keys(dif)) dif[g].push(m[g][1] - 0.5);
  }
  for (const v of Object.values(dif)) {
    const media = v.reduce((a, b) => a + b, 0) / v.length;
    const sd = Math.sqrt(v.reduce((a, b) => a + b * b, 0) / v.length);
    assert.ok(Math.abs(media) < 0.004, `media ${media}`);
    assert.ok(Math.abs(sd - 0.05) < 0.003, `desviación ${sd}`);
  }
  const r = dif.apego.reduce((a, x, k) => a + x * dif.testigoApego[k], 0) / 4000 / 0.0025;
  assert.ok(Math.abs(r) < 0.06, `correlación ${r}`);
});

test('uniones: con ancla, el unido ni salta ni paga; al morir el otro, vuelve a moverse', () => {
  const p = { ...quieto, anclaUnida: 'si', costeMovimiento: 0.001 };
  const m = crearMundo(p, 2);
  colocar(m, 8, 8, genes({ vel: 0.5 }), 500);
  colocar(m, 8, 9, genes({ vel: 0.5 }), 500);
  unir(m, 8 * 16 + 8, 4);
  avanzar(m, 200);
  assert.deepEqual([m.celda[0], m.celda[1]], [8 * 16 + 8, 8 * 16 + 9]);
  assert.equal(m.cont.movimiento, 0);
  assert.equal(m.energia[0], 500);
  m.energia[1] = 0; m.gastoFijo[1] = 1; // muere de hambre
  avanzar(m, 1);
  assert.equal(m.N, 1);
  assert.equal(cuantosUnidos(m, 0), 0);
  avanzar(m, 200);
  assert.ok(m.cont.movimiento > 0);
  assert.ok(m.cont.cambiosLogrados > 0);
});

test('uniones: sin ancla, el que cambia de casilla se suelta', () => {
  const m = crearMundo({ ...quieto, anclaUnida: 'no', costeMovimiento: 1e-6 }, 2);
  colocar(m, 8, 8, genes({ vel: 0.5 }), 500);
  colocar(m, 8, 9, genes({ vel: 0 }), 500);
  unir(m, 8 * 16 + 8, 4);
  while (m.cont.cambiosLogrados === 0) { assert.equal(cuantosUnidos(m, 1), 1); avanzar(m, 1); }
  assert.equal(cuantosUnidos(m, 1), 0);
  assert.deepEqual(comprobarInvariantes(m), []);
});

/** Presa en (8, 8) con `d` de defensa, atacante a su derecha con `a` y unidos con las defensas dadas a su izquierda. */
function pelea(opciones, a, d, unidos, semilla = 1) {
  const m = crearMundo({ ...quieto, defensaUnida: 'si', ...opciones }, semilla);
  colocar(m, 8, 9, genes({ ataque: a, defensa: 0 }), 100);  // 0: atacante
  colocar(m, 8, 8, genes({ ataque: 0, defensa: d }), 100);  // 1: presa
  unidos.forEach((du, q) => {
    const k = [0, 3, 5][q];
    const [df, dc] = VECINAS[k];
    colocar(m, 8 + df, 8 + dc, genes({ ataque: 0, defensa: du }), 100);
    unir(m, 8 * 16 + 8, k);
  });
  return m;
}
const ataca = (m) => { m.nMuertosCiclo = 0; intentarAtaque(m, 0, 3, 8, 9, 100, 1000, 0, m.azar); return m.celda[1] === -1; };

test('defensa compartida, combate determinista: hay que ganar al mejor de los unidos, no a la suma', () => {
  const det = { combate: 'determinista' };
  assert.equal(ataca(pelea(det, 50, 20, [])), true);
  assert.equal(ataca(pelea(det, 50, 20, [40, 45, 49])), true, 'no se suman');
  const m = pelea(det, 50, 20, [10, 60]);
  assert.equal(ataca(m), false);
  assert.equal(m.cont.defendidos, 1);
  assert.equal(ataca(pelea({ ...det, defensaUnida: 'no' }, 50, 20, [60])), true, 'sin la opción, la unión no defiende');
  const muerta = pelea(det, 50, 20, [40, 45]);
  ataca(muerta);
  assert.ok(muerta.uniones.mascara.every((b) => b === 0), 'al morir la presa se deshacen sus uniones');
});

test('defensa compartida: el atacante no defiende a su presa aunque esté unido a ella', () => {
  const m = pelea({ combate: 'determinista' }, 50, 20, []);
  m.defensa[0] = 90;
  unir(m, 8 * 16 + 8, 4);
  assert.equal(defensaDeUnidos(m, 0, 1, m.defensa, m.azar), 0);
  assert.equal(ataca(m), true);
});

test('defensa compartida, combate al azar: la probabilidad es la calculada', () => {
  // Con ataque A menor que todas las defensas, gana con probabilidad A^(k+1) / ((k+2) · producto de las defensas).
  for (const [unidos, esperada] of [[[], 20 / 80], [[50], 400 / (3 * 40 * 50)], [[50, 25], 8000 / (4 * 40 * 50 * 25)]]) {
    const m = pelea({ combate: 'azar' }, 20, 40, unidos, 9);
    const estado = { rejilla: m.rejilla.slice(), celda: m.celda.slice(), mascara: m.uniones.mascara.slice() };
    let gana = 0;
    const veces = 40000;
    for (let v = 0; v < veces; v++) {
      if (ataca(m)) { gana++; m.rejilla.set(estado.rejilla); m.celda.set(estado.celda); m.uniones.mascara.set(estado.mascara); }
    }
    assert.ok(Math.abs(gana / veces - esperada) < 4 * Math.sqrt(esperada / veces), `${unidos}: ${gana / veces} y no ${esperada}`);
  }
});

test('defensa compartida: con probDefensaUnida cada unido defiende solo a veces, y con 1 no se gasta azar', () => {
  const m = pelea({ combate: 'determinista', probDefensaUnida: 0.3 }, 50, 20, [60, 60]);
  let sinDefensa = 0;
  for (let v = 0; v < 20000; v++) if (defensaDeUnidos(m, 0, 1, m.defensa, m.azar) === 0) sinDefensa++;
  assert.ok(Math.abs(sinDefensa / 20000 - 0.49) < 0.015, `${sinDefensa / 20000}`);
  for (const [q, d] of [[1, 60], [0, 0]]) {
    const o = pelea({ combate: 'determinista', probDefensaUnida: q }, 50, 20, [60]);
    const antes = Array.from(o.azar);
    assert.equal(defensaDeUnidos(o, 0, 1, o.defensa, o.azar), d);
    if (q === 1) assert.deepEqual(Array.from(o.azar), antes);
  }
});

test('defensa compartida: con combate determinista y probDefensaUnida < 1 el azar gastado cuenta en el mundo', () => {
  // Una presa que solo cae si no la defiende su unido, atacada en cada ciclo desde un mundo sin otro azar en el ataque.
  let vivas = 0;
  const veces = 3000;
  for (let s = 1; s <= veces; s++) {
    const m = pelea({ combate: 'determinista', probDefensaUnida: 0.5, frecuenciaAtaque: 1 }, 50, 20, [60], s);
    const antes = m.cont.encuentros;
    while (m.cont.encuentros === antes) avanzar(m, 1);
    vivas += m.cont.defendidos;
    if (s === 1) assert.deepEqual(comprobarInvariantes(m), []);
  }
  assert.ok(Math.abs(vivas / veces - 0.5) < 0.04, `${vivas / veces}`);
});

for (const [nombre, opciones] of [
  ['la base del experimento', {}],
  ['sin ancla y con crías lejos', { anclaUnida: 'no', radioCria: 3 }],
  ['cifras proporcionales', { capacidades: 'proporcionales', costeReserva: 0.04 }],
  ['dos tipos de ataque', { tiposAtaque: 'dos' }],
  ['defensa a veces, combate determinista', { probDefensaUnida: 0.3, combate: 'determinista' }],
  ['con rumbo y herederos', { fraccionConRumbo: 0.4, fraccionHerederos: 0.4 }],
]) {
  test(`uniones: coherencia y balance de energía, ${nombre}`, () => {
    const m = crearMundo({ ...base, apegoInicialMax: 1, ...opciones }, 4);
    sembrar(m);
    let mayor = 1;
    for (let k = 0; k < 40; k++) {
      avanzar(m, 250);
      assert.deepEqual(comprobarInvariantes(m), []);
      mayor = Math.max(mayor, ...colonias(m).tamanos);
    }
    assert.ok(mayor > 2, 'se forman colonias');
    const c = m.cont;
    const esperada = c.energiaRepuestos + c.ingreso + c.ingresoPresas - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos;
    assert.ok(Math.abs(energiaTotal(m) - esperada) < 1e-6 * c.ingreso, `${energiaTotal(m)} ${esperada}`);
  });
}

test('uniones: dentro de una colonia todos descienden de un antepasado común y dos colonias no se juntan', () => {
  const m = crearMundo({ ...base, apegoInicialMin: 0.8, apegoInicialMax: 1 }, 4);
  sembrar(m);
  avanzar(m, 4000);
  const antes = colonias(m).colonia;
  const marca = new Float64Array(m.capacidad);
  for (let i = 0; i < m.N; i++) marca[i] = antes[i];
  // La marca viaja en un campo que la compactación y la herencia ya copian: yRef.
  for (let i = 0; i < m.N; i++) m.yRef[i] = marca[i];
  avanzar(m, 1500);
  const { colonia } = colonias(m);
  const deCual = new Map();
  for (let i = 0; i < m.N; i++) {
    if (deCual.has(colonia[i])) assert.equal(deCual.get(colonia[i]), m.yRef[i]);
    else deCual.set(colonia[i], m.yRef[i]);
  }
});

test('uniones: guardar y cargar continúa igual', () => {
  const a = crearMundo(base, 8);
  sembrar(a);
  avanzar(a, 3000);
  const b = cargarSimulacion(guardarSimulacion(a, null)).mundo;
  avanzar(a, 3000);
  avanzar(b, 3000);
  assert.deepEqual(Array.from(a.azar), Array.from(b.azar));
  assert.deepEqual(a.uniones.mascara, b.uniones.mascara);
  for (const c of ['apego', 'testigoApego', 'apegoMadre', 'nacioUnido', 'energia']) {
    assert.deepEqual(a[c].slice(0, a.N), b[c].slice(0, b.N), c);
  }
  assert.equal(typeof organismoEn(a, a.celda[0]).apego, 'number');
});

test('uniones: con la cadena trófica o la distancia heredable se apagan', () => {
  assert.equal(validar({ uniones: 'si', cadenaTrofica: 'si' }).uniones, 'no');
  assert.equal(validar({ uniones: 'si', distanciaHeredable: 'si' }).uniones, 'no');
  assert.equal(validar({ uniones: 'si' }).uniones, 'si');
});

test('uniones: con la distancia leída del cromosoma se apagan; con el cromosoma solo, no', () => {
  const con = { ...base, cromosoma: 'si', capacidades: 'no' };
  assert.equal(validar(con).uniones, 'si');
  assert.equal(validar({ ...con, distanciaCromosoma: 'si' }).uniones, 'no');
});

test('uniones con parásitos y sexo (experimentos 23 y 24): nada se descuadra y guardar y cargar continúa igual', () => {
  const p24 = JSON.parse(readFileSync(new URL('../experimentos/24-parasitos/parametros.json', import.meta.url), 'utf8')).parametros;
  const p = { ...p24, columnas: 32, filas: 32, anioParasitos: 0.2, umbralInfeccion: 1, sexo: 'todos',
    uniones: 'si', defensaUnida: 'si', anclaUnida: 'si', apegoInicialMin: 0.5, apegoInicialMax: 1 };
  const m = crearMundo(p, 1);
  sembrar(m);
  avanzar(m, 20000);
  assert.ok(m.cont.nacidosUnidos > 0 && m.cont.criasParasitos > 0, 'las dos reglas han actuado');
  assert.deepEqual(comprobarInvariantes(m), []);
  assert.deepEqual(fallosDeUniones(m), []);
  const otro = cargarSimulacion(guardarSimulacion(m, null)).mundo;
  avanzar(m, 3000);
  avanzar(otro, 3000);
  assert.deepEqual(Array.from(otro.azar), Array.from(m.azar));
  assert.equal(energiaTotal(otro), energiaTotal(m));
});

test('uniones: el mapa enseña el tamaño de la colonia y los genes, y no cambia el mundo', () => {
  const m = crearMundo(quieto, 1);
  colocar(m, 5, 5, genes(), 100);
  assert.equal(campoDeUniones(m, 'colonia', new Float32Array(256))[5 * 16 + 5], 0); // suelto
  VECINAS.forEach(([df, dc], k) => {
    colocar(m, 5 + df, 5 + dc, genes({ apego: 0.25 }), 100);
    unir(m, 5 * 16 + 5, k);
    const c = campoDeUniones(m, 'colonia', new Float32Array(256))[5 * 16 + 5];
    assert.equal(c, k + 2 < 5 ? 1 : 2); // de 2 a 4, o de 5 a 9
  });
  const apego = campoDeUniones(m, 'apego', new Float32Array(256));
  assert.equal(apego[5 * 16 + 5], 0.5);
  assert.equal(apego[4 * 16 + 4], 0.25);
  assert.ok(Number.isNaN(apego[0]));
  assert.equal(ESCALAS_UNIONES.colonia.categorias.length, CORTES_COLONIA.length);
  assert.deepEqual(Object.keys(ESCALAS_UNIONES).sort(), [...MODOS_UNIONES].sort());
  assert.match(detalleUniones(organismoEn(m, 5 * 16 + 5)), /unido a 8 · apego 0,5/);
  assert.equal(detalleUniones({ vel: 1 }), '');
});
