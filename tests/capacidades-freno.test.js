// Tests del freno del tamaño (experimento 6, variante 1): con `costeReserva` = q > 0, seguir vivo
// cuesta además q · (E/E₀)² en cada ciclo, con la E del principio del turno.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sembrar, colocar, energiaTotal } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { porDefecto } from '../js/motor/parametros.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { mundoMudo, genes, verificarEstado, instantanea, contCercana } from './ayudas.js';

const cerca = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} ${a} ≠ ${b}`);
/** Luz uniforme (cada ciclo entra la mitad de `ganancia`), sin ataques ni más gastos que los que se digan. */
const LUZ = { capacidades: 'proporcionales', frecuenciaAtaque: 0, modoLuz: 'uniforme', ganancia: 4, reservaReferencia: 100 };
/** Simulación con de todo: nacimientos, saltos, ataques y muertes. */
const VIVA = {
  columnas: 32, filas: 16, capacidades: 'proporcionales', modoLuz: 'uniforme', ganancia: 4, mantenimiento: 1,
  costeCapacidad: 2e-5, costeMovimiento: 5e-4, costeCriaFijo: 30, mortalidad: 3.5e-5, sigmaVelocidad: 0.03, sigmaLog: 0.1,
  poblacionArranque: 60, diasEstablesArranque: 10, frecuenciaAtaque: 0.05,
};
const viva = (extra, ciclos, semilla = 7) => {
  const m = mundoMudo({ ...VIVA, ...extra }, semilla);
  sembrar(m);
  avanzar(m, ciclos);
  return m;
};

test('freno: apagado por defecto', () => {
  assert.equal(porDefecto().costeReserva, 0);
});

test('freno: cada ciclo se paga q · (E/E₀)² con la E del principio del turno', () => {
  const q = 0.04;
  const m = mundoMudo({ ...LUZ, costeReserva: q, mantenimiento: 1 }, 3);
  const a = colocar(m, 2, 2, genes({ cap: 1e6, ataque: 0, defensa: 0 }), 300);   // F = 100
  const b = colocar(m, 8, 8, genes({ cap: 1e6, ataque: 20, defensa: 20 }), 900); // F = 60
  let ea = 300, eb = 900, freno = 0;
  for (let k = 0; k < 50; k++) {
    avanzar(m, 1);
    const ga = q * (ea / 100) ** 2, gb = q * (eb / 100) ** 2;
    freno += ga + gb;
    ea += 2 * 1.0 * (ea / 100) - 1 - ga;
    eb += 2 * 0.6 * (eb / 100) - 1 - gb;
    cerca(m.energia[a], ea, 1e-9, `ciclo ${k} a`);
    cerca(m.energia[b], eb, 1e-9, `ciclo ${k} b`);
  }
  cerca(m.cont.gastoReserva, freno);
  cerca(m.cont.gastoFijo, freno + 2 * 50);
  cerca(m.cont.gastoCapacidad, 0, 1e-9);
});

test('freno: con el doble de reserva se paga el cuádruple, y depende de E₀', () => {
  const paga = (E, E0) => {
    const m = mundoMudo({ ...LUZ, ganancia: 0, costeReserva: 0.5, reservaReferencia: E0 }, 3);
    const i = colocar(m, 5, 5, genes({ cap: 1e6 }), E);
    avanzar(m, 1);
    return E - m.energia[i];
  };
  cerca(paga(100, 100), 0.5);
  cerca(paga(200, 100), 2);
  cerca(paga(200, 200), 0.5);
});

test('freno: un organismo solo se para en el techo que dan las cuentas; sin freno, no se para', () => {
  // Equilibrio: 2·(F/100)·r − 1 − q·r² = 0, con r = E/E₀; el techo es la raíz mayor.
  for (const [q, F] of [[0.01, 60], [0.04, 60], [0.04, 100], [0.16, 60]]) {
    const m = mundoMudo({ ...LUZ, mantenimiento: 1, costeReserva: q }, 3);
    const i = colocar(m, 5, 5, genes({ cap: 1e12, ataque: 0, defensa: 100 - F }), 300);
    avanzar(m, 20000);
    const a = F / 50;
    cerca(m.energia[i], (100 * (a + Math.sqrt(a * a - 4 * q))) / (2 * q), 1e-6, `q=${q} F=${F}`);
  }
  const m = mundoMudo({ ...LUZ, mantenimiento: 1 }, 3);
  const i = colocar(m, 5, 5, genes({ cap: 1e12, ataque: 0, defensa: 40 }), 300);
  avanzar(m, 1500);
  assert.ok(m.energia[i] > 1e9);
});

test('freno: quien no puede pagarlo muere de hambre', () => {
  // F = 30 con q = 0,16: pierde energía con cualquier reserva.
  const m = mundoMudo({ ...LUZ, mantenimiento: 1, costeReserva: 0.16 }, 3);
  colocar(m, 5, 5, genes({ cap: 1e6, ataque: 0, defensa: 70 }), 300);
  avanzar(m, 1000);
  assert.equal(m.N, 0);
  assert.equal(m.cont.muertesInanicion, 1);
});

test('freno: con las cifras tal cual (o sin reparto) no hace nada', () => {
  for (const capacidades of ['absolutas', 'no']) {
    const con = viva({ capacidades, costeReserva: 0.5, frecuenciaAtaque: 0.05 }, 2000);
    const sin = viva({ capacidades, frecuenciaAtaque: 0.05 }, 2000);
    assert.ok(sin.N > 0 && sin.cont.nacimientos > 0, capacidades);
    assert.deepEqual(instantanea(con), instantanea(sin), capacidades);
    assert.equal(con.cont.gastoReserva, 0);
  }
});

test('freno: la energía cuadra en una simulación con ataques, y el freno actúa', () => {
  const m = mundoMudo({ ...VIVA, costeReserva: 0.04 }, 7);
  sembrar(m);
  const sembrada = energiaTotal(m) - m.cont.energiaRepuestos;
  for (let k = 0; k < 10; k++) {
    avanzar(m, 500);
    verificarEstado(m, `k=${k}`);
    const c = m.cont;
    const esperado = sembrada + c.energiaRepuestos + c.ingreso + c.ingresoPresas
      - c.gastoFijo - c.movimiento - c.reproduccion - c.recorteCria - c.energiaMuertos;
    assert.ok(Math.abs(energiaTotal(m) - esperado) <= 1e-9 * Math.max(1, c.ingreso), `balance k=${k}`);
  }
  assert.ok(m.cont.gastoReserva > 0 && m.cont.muertesDepredacion > 0 && m.cont.nacimientos > 0);
});

test('freno: trocear, o guardar y seguir, da lo mismo', () => {
  const entero = viva({ costeReserva: 0.04 }, 3000);
  const m = viva({ costeReserva: 0.04 }, 1234);
  const n = cargarSimulacion(guardarSimulacion(m)).mundo;
  assert.equal(n.p.costeReserva, 0.04);
  avanzar(m, 3000 - 1234);
  avanzar(n, 3000 - 1234);
  for (const otro of [m, n]) {
    assert.deepEqual(instantanea(otro), instantanea(entero));
    contCercana(otro.cont, entero.cont);
  }
});
