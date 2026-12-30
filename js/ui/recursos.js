// Recursos que se agotan (experimento 29): lo que la app enseña de más con esa regla. Los colores
// de cada casilla los calcula js/trabajador/recursos.js.

import { mezclar } from '../trabajador/recursos.js';

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);
const css = (reparto) => `#${mezclar(reparto).toString(16).padStart(6, '0')}`;

// `colorDirecto`: el Worker manda el color ya hecho. `muestras`: lo que dice la leyenda.
const muestras = [
  { nombre: 'Solo el recurso 1', color: css([1, 0, 0]) },
  { nombre: 'Solo el 2', color: css([0, 1, 0]) },
  { nombre: 'Solo el 3', color: css([0, 0, 1]) },
  { nombre: 'Los tres por igual', color: css([1 / 3, 1 / 3, 1 / 3]) },
];
/** Escalas de mapa que se suman a las de `mapa.js`. */
export const ESCALAS_RECURSOS = {
  aptitudes: { nombre: 'Aptitudes para cada recurso', colorDirecto: true, min: 0, max: 1, paleta: 'secuencial', muestras },
  testigoAptitudes: { nombre: 'Testigo de las aptitudes', colorDirecto: true, min: 0, max: 1, paleta: 'secuencial', muestras },
};

/** Texto que se añade a la ficha de un organismo cuando hay recursos que se agotan. */
export function detalleRecursos(datos) {
  if (!datos || datos.aptitud === undefined) return '';
  const lista = (v) => v.map((a) => decimal(a)).join(' / ');
  return ` · aptitudes ${lista(datos.aptitud)} (testigo ${lista(datos.testigoAptitud)})`;
}
