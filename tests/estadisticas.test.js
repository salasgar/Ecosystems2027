// Series de memoria acotada, registro de estadísticas y guardado de la simulación.

import test from 'node:test';
import assert from 'node:assert/strict';

import { SerieDiezmada, SerieReciente } from '../js/motor/serie.js';
import { Registro, avanzarConRegistro, ESCALARES, GENES, INTERVALOS, LADO_2D, indiceEscalar } from '../js/motor/estadisticas.js';
import { crearMundo, sembrar, comprobarInvariantes, campo, organismoEn, CAMPOS_REALES, CAMPOS_ENTEROS } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { empaquetar, desempaquetar, guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';

const PEQUENO = { columnas: 32, filas: 16, diasPorAnio: 20, ciclosPorDia: 40 };

test('serie diezmada: mientras cabe, guarda una muestra por punto', () => {
  const s = new SerieDiezmada(2, 8);
  for (let i = 0; i < 8; i++) s.agregar([i, 10 * i]);
  assert.equal(s.longitud, 8);
  assert.equal(s.paso, 1);
  assert.deepEqual(Array.from(s.copia().datos.slice(0, 4)), [0, 0, 1, 10]);
});

test('serie diezmada: al llenarse promedia por parejas y dobla el paso', () => {
  const s = new SerieDiezmada(1, 8);
  for (let i = 0; i < 16; i++) s.agregar([i]);
  // 16 muestras en 8 puntos de paso 2: medias 0,5; 2,5; 4,5…
  assert.equal(s.paso, 2);
  assert.equal(s.longitud, 8);
  assert.deepEqual(Array.from(s.copia().datos), [0.5, 2.5, 4.5, 6.5, 8.5, 10.5, 12.5, 14.5]);
});

test('serie diezmada: nunca pasa de su capacidad y conserva la media global', () => {
  const s = new SerieDiezmada(1, 64);
  const total = 64 * 32;
  for (let i = 0; i < total; i++) s.agregar([i]);
  assert.ok(s.longitud <= 64);
  const datos = s.copia().datos;
  const media = datos.reduce((a, b) => a + b, 0) / datos.length;
  assert.ok(Math.abs(media - (total - 1) / 2) < 1e-3 * total);
});

test('serie diezmada: NaN es «sin dato» y no contamina los promedios', () => {
  const s = new SerieDiezmada(1, 4);
  for (const v of [1, NaN, NaN, NaN, 5, 7, NaN, 3]) s.agregar([v]);
  // Cuatro puntos de paso 1 → al quinto se diezma: (1,NaN)->1, (NaN,NaN)->NaN.
  const datos = Array.from(s.copia().datos);
  assert.equal(s.paso, 2);
  assert.equal(datos[0], 1);
  assert.ok(Number.isNaN(datos[1]));
  assert.equal(datos[2], 6);
  assert.equal(datos[3], 3);
});

test('serie reciente: conserva las últimas muestras en orden', () => {
  const s = new SerieReciente(1, 5);
  for (let i = 0; i < 12; i++) s.agregar([i]);
  assert.deepEqual(Array.from(s.copia().datos), [7, 8, 9, 10, 11]);
  const otra = SerieReciente.deEstado(s.estado());
  otra.agregar([12]);
  assert.deepEqual(Array.from(otra.copia().datos), [8, 9, 10, 11, 12]);
});

test('registro: una muestra por día, también al parar a mitad de día', () => {
  const mundo = crearMundo(PEQUENO, 5);
  sembrar(mundo);
  const registro = new Registro(mundo);
  const D = mundo.p.ciclosPorDia;
  // Tramos irregulares que no coinciden con los días.
  let hechos = 0;
  for (const tramo of [7, 33, 1, 119, 40, 13, 187]) hechos += avanzarConRegistro(mundo, registro, tramo);
  assert.equal(hechos, 400);
  assert.equal(mundo.t, 400);
  assert.equal(registro.muestras, Math.floor((400 - 1) / D) + 1); // días 0 a 9
});

test('registro: no repite la muestra si no se avanza', () => {
  const mundo = crearMundo(PEQUENO, 5);
  sembrar(mundo);
  const registro = new Registro(mundo);
  avanzarConRegistro(mundo, registro, 0);
  avanzarConRegistro(mundo, registro, 0);
  avanzarConRegistro(mundo, registro, 40);
  avanzarConRegistro(mundo, registro, 0);
  assert.equal(registro.muestras, 1);
});

test('registro: los escalares son coherentes con el mundo', () => {
  const mundo = crearMundo(PEQUENO, 9);
  sembrar(mundo);
  const registro = new Registro(mundo);
  avanzarConRegistro(mundo, registro, 40 * 30);
  registro.muestrear(mundo);
  const e = registro.exportar();
  const k = ESCALARES.length;
  const ultimo = (nombre) => e.escalares.datos[(e.escalares.longitud - 1) * k + indiceEscalar(nombre)];
  assert.equal(e.escalares.canales, k);
  assert.equal(ultimo('poblacion'), mundo.N);
  assert.ok(Math.abs(ultimo('ocupacion') - mundo.N / (32 * 16)) < 1e-6);
  let suma = 0;
  for (let i = 0; i < mundo.N; i++) suma += mundo.vel[i];
  assert.ok(Math.abs(ultimo('velMedia') - suma / mundo.N) < 1e-6);
  assert.ok(Math.abs(ultimo('latitudMedia')) <= 90);
  assert.ok(ultimo('llenado') >= 0 && ultimo('llenado') <= 1);
});

test('registro: los histogramas de genes y el 2D suman 1', () => {
  const mundo = crearMundo(PEQUENO, 2);
  sembrar(mundo);
  const registro = new Registro(mundo);
  avanzarConRegistro(mundo, registro, 40 * 5);
  const e = registro.exportar();
  for (const gen of GENES) {
    const serie = e.genes[gen.clave];
    assert.equal(serie.canales, INTERVALOS);
    for (let j = 0; j < serie.longitud; j++) {
      let suma = 0;
      for (let b = 0; b < INTERVALOS; b++) suma += serie.datos[j * INTERVALOS + b];
      assert.ok(Math.abs(suma - 1) < 1e-4, `${gen.clave}, columna ${j}: ${suma}`);
    }
  }
  assert.equal(e.hist2d.length, LADO_2D * LADO_2D);
  assert.ok(Math.abs(e.hist2d.reduce((a, b) => a + b, 0) - 1) < 1e-4);
});

test('registro: la ocupación por bandas reproduce la población', () => {
  const mundo = crearMundo(PEQUENO, 4);
  sembrar(mundo);
  const registro = new Registro(mundo);
  avanzarConRegistro(mundo, registro, 1);
  const e = registro.exportar(['reciente']);
  assert.equal(e.bandas, 16);
  const densidad = e.reciente.densidad.datos;
  let total = 0;
  for (let b = 0; b < 16; b++) total += densidad[b] * 32;
  // La muestra se tomó en t = 0, antes de avanzar: población inicial.
  assert.ok(Math.abs(total - sembradosEn(PEQUENO, 4)) < 1e-3);
});

function sembradosEn(parametros, semilla) {
  const m = crearMundo(parametros, semilla);
  return sembrar(m);
}

test('registro: el presupuesto de energía cuadra con la contabilidad del motor', () => {
  const mundo = crearMundo(PEQUENO, 6);
  sembrar(mundo);
  const registro = new Registro(mundo);
  const antes = { ...mundo.cont };
  avanzarConRegistro(mundo, registro, 40 * 3);
  registro.muestrear(mundo);
  const e = registro.exportar(['escalares']);
  const k = ESCALARES.length;
  // Tres días → cuatro muestras; la primera (t = 0) no tiene periodo previo.
  assert.equal(e.escalares.longitud, 4);
  const pasos = mundo.cont.pasos - antes.pasos;
  const gastoMedio = (mundo.cont.gastoFijo - antes.gastoFijo) / pasos;
  let base = 0;
  let capacidad = 0;
  for (let j = 1; j < 4; j++) {
    base += e.escalares.datos[j * k + indiceEscalar('gastoBase')];
    capacidad += e.escalares.datos[j * k + indiceEscalar('gastoCapacidad')];
  }
  // La media de tres días con pesos iguales no es exacta (la población cambia),
  // pero el gasto base por paso sí lo es: el mantenimiento.
  assert.ok(Math.abs(base / 3 - mundo.p.mantenimiento) < 1e-5);
  assert.ok(Math.abs((base + capacidad) / 3 - gastoMedio) < 0.01 * gastoMedio);
});

test('campo y organismoEn describen el tablero', () => {
  const mundo = crearMundo(PEQUENO, 3);
  sembrar(mundo);
  const salida = new Float32Array(32 * 16);
  campo(mundo, 'vel', salida);
  let ocupadas = 0;
  for (let c = 0; c < salida.length; c++) {
    const o = organismoEn(mundo, c);
    if (Number.isNaN(salida[c])) {
      assert.equal(o, null);
    } else {
      ocupadas++;
      assert.ok(Math.abs(o.vel - salida[c]) < 1e-6);
    }
  }
  assert.equal(ocupadas, mundo.N);
  campo(mundo, 'llenado', salida);
  for (let i = 0; i < mundo.N; i++) {
    const v = salida[mundo.celda[i]];
    assert.ok(v >= 0 && v <= 1 + 1e-6);
  }
});

test('empaquetar y desempaquetar conservan números, arrays e infinitos', () => {
  const original = {
    texto: 'ñ', numero: 1.5, infinito: Infinity, menos: -Infinity,
    lista: [1, 2, 3],
    dentro: { f64: new Float64Array([1.5, Infinity, -0.25]), i32: new Int32Array([-1, 7]), f32: new Float32Array([NaN, 2]) },
  };
  const copia = desempaquetar(empaquetar(original));
  assert.equal(copia.texto, 'ñ');
  assert.equal(copia.infinito, Infinity);
  assert.equal(copia.menos, -Infinity);
  assert.deepEqual(copia.lista, [1, 2, 3]);
  assert.ok(copia.dentro.f64 instanceof Float64Array);
  assert.deepEqual(Array.from(copia.dentro.f64), [1.5, Infinity, -0.25]);
  assert.deepEqual(Array.from(copia.dentro.i32), [-1, 7]);
  assert.ok(Number.isNaN(copia.dentro.f32[0]));
  assert.throws(() => desempaquetar(new ArrayBuffer(16)));
});

test('una simulación guardada y cargada continúa exactamente igual', () => {
  const a = crearMundo({ ...PEQUENO, mortalidad: 1e-3 }, 11);
  sembrar(a);
  const ra = new Registro(a);
  avanzarConRegistro(a, ra, 40 * 20 * 2 + 17); // dos años y pico: pasa por solsticios
  const { mundo: b, registro: rb } = cargarSimulacion(guardarSimulacion(a, ra));
  assert.deepEqual(comprobarInvariantes(b), []);
  avanzarConRegistro(a, ra, 1500);
  avanzarConRegistro(b, rb, 1500);
  assert.equal(b.N, a.N);
  assert.equal(b.t, a.t);
  assert.deepEqual(Array.from(b.azar), Array.from(a.azar));
  for (const c of [...CAMPOS_REALES, ...CAMPOS_ENTEROS]) {
    assert.deepEqual(Array.from(b[c].subarray(0, b.N)), Array.from(a[c].subarray(0, a.N)), c);
  }
  assert.deepEqual(Array.from(b.rejilla), Array.from(a.rejilla));
  const ea = ra.exportar();
  const eb = rb.exportar();
  assert.equal(eb.muestras, ea.muestras);
  assert.deepEqual(Array.from(eb.escalares.datos), Array.from(ea.escalares.datos));
  assert.deepEqual(Array.from(eb.reciente.vel.datos), Array.from(ea.reciente.vel.datos));
});

test('el registro no altera la simulación', () => {
  const a = crearMundo(PEQUENO, 8);
  const b = crearMundo(PEQUENO, 8);
  sembrar(a);
  sembrar(b);
  avanzar(a, 900);
  avanzarConRegistro(b, new Registro(b), 900);
  assert.equal(b.N, a.N);
  assert.deepEqual(Array.from(b.energia.subarray(0, b.N)), Array.from(a.energia.subarray(0, a.N)));
});
