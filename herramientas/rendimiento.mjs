// Mide la velocidad del motor en nanosegundos por paso de organismo.
//
//   node herramientas/rendimiento.mjs
//
// Tres poblaciones: inmóviles que no se reproducen (el suelo), inmóviles en
// tablero lleno que sondean casilla cada ciclo, y móviles.

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';

const comun = {
  columnas: 256, filas: 128, inclinacion: 0, mortalidad: 0, ganancia: 2.4,
  capacidadInicialMin: 500, capacidadInicialMax: 500,
  reservaInicialMin: 60, reservaInicialMax: 60,
  sigmaVelocidad: 0, sigmaLog: 0,
};

const casos = [
  ['Inmóviles, sin reproducción', {
    ...comun, densidadInicial: 0.5,
    velocidadInicialMin: 0, velocidadInicialMax: 0,
    umbralInicialMin: 1e6, umbralInicialMax: 1e6,
  }],
  ['Inmóviles, tablero lleno', {
    ...comun, densidadInicial: 1,
    velocidadInicialMin: 0, velocidadInicialMax: 0,
    umbralInicialMin: 150, umbralInicialMax: 150,
  }],
  ['Móviles (v = 0,1), sin reproducción', {
    ...comun, densidadInicial: 0.5,
    velocidadInicialMin: 0.1, velocidadInicialMax: 0.1,
    umbralInicialMin: 1e6, umbralInicialMax: 1e6,
  }],
  ['Móviles (v = 0,1), tablero lleno', {
    ...comun, densidadInicial: 1,
    velocidadInicialMin: 0.1, velocidadInicialMax: 0.1,
    umbralInicialMin: 150, umbralInicialMax: 150,
  }],
];

for (const [nombre, parametros] of casos) {
  const mundo = crearMundo(parametros, 1);
  sembrar(mundo);
  avanzar(mundo, 200); // calentamiento
  const pasosAntes = mundo.cont.pasos;
  const inicio = performance.now();
  avanzar(mundo, 600);
  const ms = performance.now() - inicio;
  const pasos = mundo.cont.pasos - pasosAntes;
  const ns = (ms * 1e6) / pasos;
  console.log(`${nombre.padEnd(38)} ${ns.toFixed(1).padStart(6)} ns/paso   ${(pasos / ms / 1000).toFixed(1).padStart(6)} M pasos/s   (N = ${mundo.N})`);
}
