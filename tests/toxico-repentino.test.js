// Experimento 21: el tóxico que aparece un año dado (`inicioToxicos`) y las medidas de la
// genealogía y de los fósiles (herramientas/medidas-fosiles.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { estadoDeMundo, mundoDeEstado } from '../js/motor/serializar.js';
import { porDefecto } from '../js/motor/parametros.js';
import { letrasDeTexto, tablaDeCodigo, parteDeToxicos } from '../js/motor/cromosoma.js';
import { podar, pesos, letrasCambiadas, juntar, repartir } from '../herramientas/medidas-fosiles.mjs';
import { mundoMudo, genes, instantanea, contCercana, colocar, verificarEstado } from './ayudas.js';

const BASE = JSON.parse(readFileSync(new URL('../experimentos/08-cromosoma-circular/capacidades/parametros.json', import.meta.url))).parametros;
const TOXICO = { toxicos: 1, costeToxico: 1.5, repartoSustancias: 'uniforme' };

/** Mundo pequeño, con mucha luz y años de 10 días, para que pasen años en poco tiempo. */
function vivo(extra = {}, semilla = 7) {
  const m = crearMundo({ ...BASE, columnas: 32, filas: 16, poblacionArranque: 60, ganancia: 20, mutacionLetra: 0.02, diasPorAnio: 10, ...TOXICO, ...extra }, semilla);
  sembrar(m);
  return m;
}
const estado = (m) => ({ ...instantanea(m), letras: Array.from(m.cromosoma.subarray(0, m.N * m.largoCromosoma)) });

test('inicioToxicos: existe y viene a 0 (los tóxicos, desde el principio)', () => {
  assert.equal(porDefecto().inicioToxicos, 0);
});

test('inicioToxicos: el tóxico no cuesta nada hasta su primer ciclo y desde él cuesta lo de siempre', () => {
  const m = mundoMudo({ columnas: 16, filas: 8, diasPorAnio: 10, ciclosPorDia: 24, cromosoma: 'si', modoLuz: 'uniforme', mutacionLetra: 0, poblacionArranque: 0, ...TOXICO, costeToxico: 2, inicioToxicos: 1.5 });
  const i = colocar(m, 3, 4, genes({ cromosoma: '3'.repeat(150) }), 100);
  assert.deepEqual([m.p.diasPorAnio, m.p.ciclosPorDia], [10, 24]);
  avanzar(m, 360); // 1,5 años de 10 días de 24 ciclos
  assert.equal(m.energia[i], 100);
  assert.equal(m.cont.gastoToxicos, 0);
  avanzar(m, 4);
  assert.equal(m.energia[i], 96); // 4 ciclos con la mitad del tóxico (reparto uniforme), sin resistencia
  assert.equal(m.cont.gastoToxicos, 4);
});

test('inicioToxicos: antes de ese año el mundo es, número a número, el mismo sin coste', () => {
  const a = vivo({ inicioToxicos: 3 }), b = vivo({ costeToxico: 0 });
  avanzar(a, 3000); avanzar(b, 3000);
  assert.deepEqual(estado(a), estado(b));
  avanzar(a, 1500); avanzar(b, 1500);
  assert.notDeepEqual(estado(a), estado(b));
  assert.ok(a.cont.gastoToxicos > 0);
  verificarEstado(a);
});

test('inicioToxicos: con 0 es el tóxico de siempre, y sin tóxicos no hace nada', () => {
  const a = vivo(), b = vivo({ inicioToxicos: 0 });
  avanzar(a, 1500); avanzar(b, 1500);
  assert.deepEqual(estado(a), estado(b));
  assert.ok(a.cont.gastoToxicos > 0);
  const c = vivo({ toxicos: 0 }), d = vivo({ toxicos: 0, inicioToxicos: 1 });
  avanzar(c, 1500); avanzar(d, 1500);
  assert.deepEqual(estado(c), estado(d));
});

test('aniosSubidaToxicos: el coste sube en línea recta, día a día, y se queda en el entero', () => {
  assert.equal(porDefecto().aniosSubidaToxicos, 0);
  const p = { diasPorAnio: 10, inicioToxicos: 1, aniosSubidaToxicos: 2 };
  assert.deepEqual([9, 10, 15, 20, 30, 99].map((d) => parteDeToxicos(p, d)), [0, 0, 0.25, 0.5, 1, 1]);
  assert.equal(parteDeToxicos({ ...p, aniosSubidaToxicos: 0 }, 9), 0);
  assert.equal(parteDeToxicos({ ...p, aniosSubidaToxicos: 0 }, 10), 1);
  const m = mundoMudo({ columnas: 16, filas: 8, diasPorAnio: 10, ciclosPorDia: 24, cromosoma: 'si', modoLuz: 'uniforme', mutacionLetra: 0, poblacionArranque: 0, ...TOXICO, costeToxico: 2, inicioToxicos: 1, aniosSubidaToxicos: 1 });
  const i = colocar(m, 3, 4, genes({ cromosoma: '3'.repeat(150) }), 1000);
  avanzar(m, 240 + 3 * 24 + 5); // tres días enteros y cinco ciclos del cuarto, partido a mitad de día
  avanzar(m, 7);
  const debe = 24 * (0 + 0.1 + 0.2) + 12 * 0.3;
  assert.ok(Math.abs(1000 - m.energia[i] - debe) < 1e-9, `${1000 - m.energia[i]} y no ${debe}`);
});

test('ramas: salir del tronco guardado da lo mismo que simularlo seguido con el tóxico puesto', () => {
  const seguido = vivo({ inicioToxicos: 3 });
  avanzar(seguido, 4500);
  const tronco = vivo({ inicioToxicos: 3, costeToxico: 0 });
  avanzar(tronco, 3000);
  const e = structuredClone(estadoDeMundo(tronco));
  const rama = mundoDeEstado({ ...e, p: { ...e.p, costeToxico: TOXICO.costeToxico } });
  avanzar(rama, 1500);
  assert.deepEqual(estado(rama), estado(seguido));
  contCercana(rama.cont, seguido.cont);
});

test('genealogía: podar deja solo a los que tienen descendientes y conserva los pesos', () => {
  const L = 4;
  const crom = (n, k) => Uint8Array.from({ length: n * L }, (_, i) => (Math.floor(i / L) + k) % 5);
  const bloques = [
    { n: 3, padre: Int32Array.from([-1, -1, -1]), forma: Int32Array.from([0, 1, 2]), crom: crom(3, 0) },
    { n: 3, padre: Int32Array.from([0, 2, 2]), forma: Int32Array.from([3, 4, 5]), crom: crom(3, 1) },
    { n: 4, padre: Int32Array.from([1, 2, 2, -1]), forma: Int32Array.from([6, 7, 8, 9]), crom: crom(4, 2) },
  ];
  const b = podar(bloques, L);
  assert.deepEqual(b.map((x) => x.n), [1, 2, 4]);
  assert.deepEqual([...b[0].forma], [2]);
  assert.deepEqual([...b[1].forma], [4, 5]);
  assert.deepEqual([...b[1].padre], [0, 0]);
  assert.deepEqual([...b[2].padre], [0, 1, 1, -1]);
  assert.deepEqual([...b[0].crom], [2, 2, 2, 2]);
  assert.deepEqual(pesos(b).map((w) => [...w]), [[0.75], [0.25, 0.5], [0.25, 0.25, 0.25, 0.25]]);
  assert.deepEqual([...bloques[1].padre], [0, 2, 2], 'no cambia los bloques de antes');
});

test('letrasCambiadas: cuenta todas y, aparte, las de los genes que cuentan', () => {
  const s = tablaDeCodigo(0).fotosintesis;
  const a = letrasDeTexto('10241023100201103' + '3'.repeat(13));
  const b = a.slice(); b[10] = 4; b[25] = 0;
  assert.deepEqual(letrasCambiadas(a, 0, b, 0, 30, [s]), [2, 1]);
  assert.deepEqual(letrasCambiadas(a, 0, a, 0, 30, [s]), [0, 0]);
});

test('repartir: los tres factores suman, en logaritmos, toda la escasez', () => {
  const quieto = juntar([{ anios: 2, N: 100, muertes: 600, cambio: 1 }, { anios: 1, N: 40, muertes: 100, cambio: 1 }]);
  const rapido = juntar([{ anios: 1, N: 40, muertes: 160, cambio: 4 }]);
  assert.equal(quieto.poblacion, 80);
  assert.equal(quieto.porCambio, 350);
  const { escasez, partes } = repartir(rapido, quieto);
  assert.equal(escasez, 350 / 40);
  assert.ok(Math.abs(partes.poblacion + partes.mortalidad + partes.duracion - Math.log(escasez)) < 1e-12);
  assert.ok(Math.abs(partes.poblacion - Math.log(2)) < 1e-12);
});
