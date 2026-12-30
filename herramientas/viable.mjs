// Nivel de fotosíntesis que hace falta para cubrir gastos en cada fila del
// tablero. Con la luz por latitud (modoLuz = elevacion) cada fila recibe una
// distinta: se toma la media de todo un año, con la misma cuenta que el motor
// (g·π/2 · seno de la altura del sol, si es positivo). Con los demás modos la
// media anual es la misma en todas las filas y vale `nivelViable`.

import { nivelViable } from '../js/motor/cromosoma.js';
import { luzDelDia } from '../js/motor/astronomia.js';

const HORAS = 96; // puntos del día con que se promedia

export function umbralesPorFila(p, capacidad) {
  const umbrales = new Float64Array(p.filas).fill(nivelViable(p, capacidad));
  if (p.modoLuz !== 'elevacion') return umbrales;
  const semiancho = new Float64Array(p.filas), sen = new Float64Array(p.filas), cos = new Float64Array(p.filas);
  const suma = new Float64Array(p.filas);
  for (let dia = 0; dia < p.diasPorAnio; dia++) {
    luzDelDia(dia, p, semiancho, sen, cos);
    for (let r = 0; r < p.filas; r++) {
      for (let h = 0; h < HORAS; h++) suma[r] += Math.max(0, sen[r] + cos[r] * Math.cos((2 * Math.PI * h) / HORAS));
    }
  }
  // Luz uniforme: g/2 por ciclo. Aquí: g·π/2 · media del seno. El umbral va al revés que la luz.
  return umbrales.map((u, r) => u / (Math.PI * (suma[r] / (p.diasPorAnio * HORAS))));
}
