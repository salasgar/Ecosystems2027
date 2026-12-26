// Series del experimento 31 (tamaño, superficie y volumen). Es la única lista: la
// usan la predicción (tamano-prediccion.mjs), la tanda (lanza.sh, con tamano.mjs) y
// el análisis (tamano-analisis.mjs).
//
// Cada serie cambia algo respecto a parametros.json (la base) y sale de dos tamaños
// iniciales: `p` (pequeños) y `g` (grandes). El tamaño inicial se sortea uniforme en
// escala logarítmica entre el 95 % y el 105 % del que se dice.
//
//   papel: 'decide'    entra en un criterio fijado antes de simular
//          'apoyo'     se compara con su predicción, pero no decide
//          'explora'   sin predicción que decida (depredación)

import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Lo que vale cada cosa en la base; `parametros.json` lleva estos mismos valores. */
export const BASE = {
  ganancia: 2, modoLuz: 'uniforme', mantenimiento: 0.5, costeCriaFijo: 20, costeCriaProporcional: 9, mortalidad: 0.002,
  expCaptacion: 2, expMantenimiento: 3, expCria: 3, reservaCriaTamano: 1, almacenTamano: 1.2, expFuerza: 3, sigmaTamano: 0.05,
};

const caza = { capacidades: 'absolutas', sigmaCapacidades: 0, ganancia: 2.5, aprovechamientoPresa: 0.5 };
const reparto = (ataque, defensa) => ({ ataqueInicialMin: ataque, ataqueInicialMax: ataque, defensaInicialMin: defensa, defensaInicialMax: defensa });

export const SERIES = [
  // Bloque 1: lo que decide (a) y (b).
  { nombre: 'base', bloque: 1, papel: 'decide', p: 0.3, g: 1.8, semillas: 12, cambios: {} },
  { nombre: 'todo-al-cubo', bloque: 1, papel: 'decide', p: 0.5, g: 1.8, semillas: 12, cambios: { expCaptacion: 3 } },
  // Bloque 2: gradación (c): el precio del mantenimiento y, con la cría de precio único, el exponente.
  { nombre: 'gasto-0.125', bloque: 2, papel: 'decide', p: 0.3, g: 7.2, semillas: 8, cambios: { mantenimiento: 0.125 } },
  { nombre: 'gasto-1', bloque: 2, papel: 'decide', p: 0.3, g: 0.9, semillas: 8, cambios: { mantenimiento: 1 } },
  { nombre: 'gasto-1.5', bloque: 2, papel: 'decide', p: 0.3, g: 0.6, semillas: 8, cambios: { mantenimiento: 1.5 } },
  { nombre: 'unico-b2.5', bloque: 2, papel: 'decide', p: 0.3, g: 3.6, semillas: 8, cambios: { expCria: 0, expMantenimiento: 2.5 } },
  { nombre: 'unico-b3', bloque: 2, papel: 'decide', p: 0.3, g: 1.8, semillas: 8, cambios: { expCria: 0 } },
  { nombre: 'unico-b4', bloque: 2, papel: 'decide', p: 0.3, g: 1.27, semillas: 8, cambios: { expCria: 0, expMantenimiento: 4 } },
  // Bloque 3: lo que la cuenta dice que no mueve el óptimo, y otras pruebas de la cuenta.
  { nombre: 'muerte-0.0005', bloque: 3, papel: 'apoyo', p: 0.3, g: 1.8, semillas: 8, cambios: { mortalidad: 0.0005 } },
  { nombre: 'muerte-0.006', bloque: 3, papel: 'apoyo', p: 0.3, g: 1.8, semillas: 8, cambios: { mortalidad: 0.006 } },
  { nombre: 'despensa', bloque: 3, papel: 'apoyo', p: 0.3, g: 1.8, semillas: 8, cambios: { reservaCriaTamano: 9, costeCriaProporcional: 1 / 9 } },
  { nombre: 'todo-al-cuadrado', bloque: 3, papel: 'apoyo', p: 0.3, g: 4, semillas: 8, cambios: { expMantenimiento: 2 } },
  { nombre: 'sin-coste-fijo', bloque: 3, papel: 'apoyo', p: 0.3, g: 1.8, semillas: 8, cambios: { costeCriaFijo: 0 } },
  { nombre: 'almacen-10', bloque: 3, papel: 'apoyo', p: 0.3, g: 1.8, semillas: 8, cambios: { mortalidad: 0.0005, almacenTamano: 10 } },
  // Bloque 4: depredación (d). Todos atacan igual (reparto fijo, sin mutación): 80 de fotosíntesis,
  // y la luz sube de 2 a 2,5 para que capten lo mismo que en la base.
  { nombre: 'caza-0', bloque: 4, papel: 'explora', p: 0.3, g: 1.8, semillas: 8, cambios: { ...caza, ...reparto(10, 10), frecuenciaAtaque: 0 } },
  { nombre: 'caza-0.004', bloque: 4, papel: 'explora', p: 0.3, g: 1.8, semillas: 8, cambios: { ...caza, ...reparto(10, 10), frecuenciaAtaque: 0.004 } },
  { nombre: 'caza-0.016', bloque: 4, papel: 'explora', p: 0.3, g: 1.8, semillas: 8, cambios: { ...caza, ...reparto(10, 10), frecuenciaAtaque: 0.016 } },
  { nombre: 'caza-0.064', bloque: 4, papel: 'explora', p: 0.3, g: 1.8, semillas: 8, cambios: { ...caza, ...reparto(10, 10), frecuenciaAtaque: 0.064 } },
  { nombre: 'caza-ciega-0.016', bloque: 4, papel: 'explora', p: 0.3, g: 1.8, semillas: 8, cambios: { ...caza, ...reparto(11, 9), expFuerza: 0, frecuenciaAtaque: 0.016 } },
];

/** Tamaño inicial de un arranque ('p' o 'g') de una serie, como parámetros. */
export function tamanoInicial(serie, arranque) {
  const s = serie[arranque];
  return { tamanoInicialMin: 0.95 * s, tamanoInicialMax: 1.05 * s };
}

/** Simulaciones de un bloque («serie arranque semilla»), por rondas de semillas: si se corta, todas sus series quedan parejas. */
export function lista(bloque) {
  const series = SERIES.filter((s) => s.bloque === bloque);
  const salida = [];
  for (let k = 1; k <= Math.max(0, ...series.map((s) => s.semillas)); k++) {
    for (const s of series) if (k <= s.semillas) for (const ar of ['p', 'g']) salida.push(`${s.nombre} ${ar} ${k}`);
  }
  return salida;
}

// node herramientas/tamano-series.mjs --lista BLOQUE   (lo usa lanza.sh)
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href && process.argv[2] === '--lista') {
  console.log(lista(Number(process.argv[3])).join('\n'));
}
