// Carroña (experimento 28): lo que la app enseña de más con esa regla. Los mapas los calcula
// js/trabajador/carrona.js.

const entero = (v) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 }).format(v);

/** Escalas de mapa que se suman a las de `mapa.js`. Con más de 400 de carroña el color ya no cambia. */
export const ESCALAS_CARRONA = {
  carronero: { nombre: 'Cifra carroñera', min: 0, max: 100, log: false, paleta: 'secuencial' },
  carronaCasilla: { nombre: 'Carroña de la casilla', min: 0, max: 400, log: false, paleta: 'secuencial' },
};

/** Texto que se añade a la ficha de un organismo cuando los muertos quedan en el tablero. */
export function detalleCarrona(datos) {
  if (!datos || datos.carronero === undefined) return '';
  const todo = datos.luzGanada + datos.cazaDe + datos.carronaDe;
  const parte = (v) => `${entero((100 * v) / todo)} %`;
  // Lo que come de los recursos que se agotan (experimento 29) no se apunta por organismo: se avisa.
  const sin = datos.aptitud === undefined ? '' : ' (sin contar los recursos que se agotan)';
  const vias = todo > 0 ? ` · ha vivido de luz ${parte(datos.luzGanada)}, caza ${parte(datos.cazaDe)} y carroña ${parte(datos.carronaDe)}${sin}` : '';
  return ` · cifra carroñera ${entero(datos.carronero)}${vias} · carroña de la casilla ${entero(datos.carrona)}`;
}
