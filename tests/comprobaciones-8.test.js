// Las cuentas de experimentos/comprobaciones-8, con datos inventados de respuesta conocida.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { intervalo, diferencia, clopper, t975, deTexto, medirSustancias, medirCapacidades, fracasa, paraMedias, fisher, medirMuertes, cociente, parteDelInforme, leerInforme } from '../experimentos/comprobaciones-8/medidas.mjs';

const cerca = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} no es ${b}`);

// Una muestra con el noroeste lleno y lo que se le diga.
const muestra = (anio, cambios = {}) => ({
  anio, organismos: 1000, arranque: 0, nichos_efectivos: 2, clases_efectivas: 2, clases_conviven: 1, generalistas: 0,
  distancia_entre: 0.2, distancia_dentro: 0.1, con_toxico1: 0.5, con_toxico2: 0.5, nivel_toxico1: 2, nivel_toxico2: 1,
  nicho_1: 'NO', fraccion_nicho_1: 0.5, nicho_2: 'NO+NE', fraccion_nicho_2: 0.3, nicho_3: 'NO+SO', fraccion_nicho_3: 0.2,
  nicho_solo_toxico1: 0.3, nicho_solo_toxico2: 0.2, nicho_ninguna: 0,
  organismos_noroeste: 512, organismos_noreste: 256, organismos_suroeste: 128, organismos_sureste: 0,
  nivel_toxico1_noreste: 4, nivel_toxico1_suroeste: 1, nivel_toxico2_noreste: 0, nivel_toxico2_suroeste: 5,
  nivel_neutra_noreste: 0.5, nivel_neutra_suroeste: 0.2, total_depredacion: 0, total_inanicion: 0, total_azar: 0, ...cambios,
});

test('comprobaciones 8: t de Student, Welch y Clopper-Pearson dan los valores de las tablas', () => {
  cerca(t975(7), 2.3646); cerca(t975(15), 2.1314);
  const i = intervalo([1, 2, 3, 4, 5]);
  cerca(i.m, 3); cerca(i.b, 3 + 2.7764 * Math.sqrt(2.5 / 5));
  const d = diferencia([1, 2, 3, 4], [11, 12, 13, 14, NaN]);
  cerca(d.m, -10); assert.equal(d.n, 4); cerca(d.b - d.m, 2.4469 * Math.sqrt((5 / 3 / 4) * 2));
  cerca(fisher(3, 4, 1, 4), 34 / 70); cerca(fisher(5, 5, 0, 5), 2 / 252, 1e-6); cerca(fisher(2, 4, 2, 4), 1);
  cerca(clopper(6, 8)[0], 0.3491); cerca(clopper(6, 8)[1], 0.9681); cerca(clopper(0, 8)[1], 0.3694);
});

test('comprobaciones 8: solo cuentan las muestras de la ventana (después del primer año y hasta el último, incluido)', () => {
  const otra = { nicho_solo_toxico1: 0, organismos_noreste: 0, organismos_suroeste: 512 };
  const m = medirSustancias([muestra(50, otra), muestra(60), muestra(100), muestra(101, otra)], 50, 100);
  assert.equal(m.ambos, 1); cerca(m.NE, 0.5); cerca(m.SO, 0.25); cerca(m.NO, 1);
});

test('comprobaciones 8: los dos especialistas tienen que pasar del 10 % en la misma muestra', () => {
  const m = medirSustancias([
    muestra(60), muestra(70, { nicho_solo_toxico1: 0.09 }), muestra(80, { nicho_solo_toxico2: 0.09 }),
    muestra(90, { nicho_1: 'ninguna', nicho_2: 'NO', nicho_3: 'NO+NE+SO', nicho_solo_toxico1: 0.1, nicho_solo_toxico2: 0.1 }), // no están entre los tres primeros
  ], 50, 100);
  cerca(m.ambos, 0.5); assert.equal(m.dudosas, 0);
});

test('comprobaciones 8: la especialización pesa por organismos, no por muestras, y tiene el signo bueno', () => {
  cerca(medirSustancias([muestra(60)], 50, 100).especializacion, ((4 - 1) + (5 - 0)) / 2);
  // Un solo organismo con nivel 14 no puede pesar como una zona con 256.
  const m = medirSustancias([muestra(60), muestra(70, { organismos_noreste: 1, nivel_toxico1_noreste: 14 })], 50, 100);
  cerca(m.r1, (256 * 4 + 14) / 257 - 1); cerca(m.neutra, 0.3);
});

test('comprobaciones 8: el número efectivo de nichos no cuenta a los que no viven en ninguna zona', () => {
  // Mitad NO, 30 % NO+NE y 20 % ninguna: sin estos últimos, 5/8 y 3/8.
  const ef = 1 / (0.5 ** 2 + 0.3 ** 2 + 0.2 ** 2);
  cerca(medirSustancias([muestra(60, { nichos_efectivos: ef, nicho_ninguna: 0.2 })], 50, 100).nichosEfectivos, 1 / ((5 / 8) ** 2 + (3 / 8) ** 2));
});

test('comprobaciones 8: la depredación divide totales y no promedia porcentajes', () => {
  // Entre las dos primeras muestras, 1 comido de 100 muertes; entre las otras dos, 900 de 1000.
  const t = (anio, dep, otras) => muestra(anio, { total_depredacion: dep, total_inanicion: otras, total_azar: 0 });
  cerca(medirSustancias([t(60, 0, 0), t(70, 1, 99), t(80, 901, 199)], 50, 100).depredacion, 901 / 1100);
});

test('comprobaciones 8: una simulación extinguida no entra en las medias y en los recuentos es «no pasa»', () => {
  assert.equal(fracasa('  acaban el arranque: 1 de 1 · se extinguen después: 0'), false);
  assert.equal(fracasa('  acaban el arranque: 1 de 1 · se extinguen después: 1'), true);
  assert.equal(fracasa('  acaban el arranque: 0 de 1 · se extinguen después: 0'), true);
  assert.throws(() => fracasa('otra cosa'));
  const cap = (anio) => ({ anio, organismos: 1, suma_niveles: 12, nivel_reproduccion: 9, cazadores: 1, plantas: 0, mixtos: 0 });
  const m = paraMedias({ ...medirCapacidades([cap(21), cap(22)], 20, 40), fracasa: true });
  assert.ok(Number.isNaN(m.suma)); assert.equal(m.reproduccion > 5, false); assert.equal(m.cazan > 0.5, false);
  cerca(intervalo([1, 3, m.suma]).m, 2); assert.equal(intervalo([1, 3, m.suma]).n, 2);
});

test('comprobaciones 8: el CSV se lee con coma decimal y los nichos como texto', () => {
  const [f] = deTexto('semilla;anio;nicho_1;organismos\n201;1,5;NO+NE;30\n');
  assert.deepEqual(f, { semilla: 201, anio: 1.5, nicho_1: 'NO+NE', organismos: 30 });
});

test('comprobaciones 8: las muertes por día salen de restar acumulados dentro de la ventana', () => {
  const f = (anio, dia, dep, ina, azar) => ({ anio, dia, organismos: 1000, total_depredacion: dep, total_inanicion: ina, total_azar: azar, plantas: 0.5, mixtos: 0.4, total_ingreso: dia, total_ingreso_presas: 0 });
  const m = medirMuertes([f(10, 0, 5000, 0, 0), f(51, 100, 6000, 100, 100), f(80, 150, 6300, 150, 150), f(100, 200, 6600, 200, 300)], 50, 100);
  cerca(m.comidos, 6); cerca(m.otras, 3); cerca(m.parte, 2 / 3); cerca(m.deLuz, 0.9); assert.equal(m.ultimo, 100);
  cerca(parteDelInforme('x · muertes por depredación 30.9 ± 3.2 % · brotes 43.1'), 0.309); assert.throws(() => parteDelInforme('nada'));
  const c = cociente([2, 8], [1, 1, 4, 4]); cerca(c.m, 2); assert.ok(c.a < 2 && c.b > 2); cerca(c.a * c.b, 4);
});

test('comprobaciones 8: una simulación extinguida antes de la ventana no para el informe de los tipos de ataque', () => {
  const inf = (extinguidas, parte) => `  acaban el arranque: 1 de 1 · se extinguen después: ${extinguidas}\n  plantas 1 · muertes por depredación ${parte} ± — % · brotes 0`;
  const muerta = leerInforme(inf(1, '—'));
  assert.equal(muerta.fracasa, true); assert.ok(Number.isNaN(muerta.antigua));
  assert.equal(leerInforme(inf(0, '30.9')).fracasa, false); cerca(leerInforme(inf(0, '30.9')).antigua, 0.309);
  assert.throws(() => leerInforme(inf(0, '—')));
});
