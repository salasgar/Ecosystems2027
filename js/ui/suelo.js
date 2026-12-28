// Suelo que hacen los muertos (experimento 30): lo que la app enseña de más con esa regla. Los
// mapas los calcula js/trabajador/suelo.js.

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);

/** Escalas de mapa que se suman a las de `mapa.js`. Con la luz del experimento, pedir más de 1,65 no sirve de nada. */
export const ESCALAS_SUELO = {
  pide: { nombre: 'Suelo que pide por ciclo', min: 0, max: 1.65, log: false, paleta: 'secuencial' },
  testigoPide: { nombre: 'Testigo de lo que pide', min: 0, max: 1.65, log: false, paleta: 'secuencial' },
  sueloCasilla: { nombre: 'Suelo de la casilla', min: 0, max: 3000, log: false, paleta: 'secuencial' },
};

/** Texto que se añade a la ficha de un organismo cuando los muertos hacen suelo. */
export function detalleSuelo(datos) {
  if (!datos || datos.pide === undefined) return '';
  return ` · pide ${decimal(datos.pide)} de suelo por ciclo (testigo ${decimal(datos.testigoPide)}) · suelo de la casilla ${decimal(datos.sueloDeCasilla, 0)} · cogido en su vida ${decimal(datos.cuerpoSuelo, 0)}`;
}
