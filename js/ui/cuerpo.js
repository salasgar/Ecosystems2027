// Tamaño del cuerpo (experimento 31): lo que la app enseña de más cuando el tamaño es un gen.

const cifras = (v, n = 3) => new Intl.NumberFormat('es-ES', { maximumSignificantDigits: n }).format(v);

/** Escalas de mapa que se suman a las de `mapa.js`. Logarítmicas: el tamaño se multiplica al mutar, no se suma. */
export const ESCALAS_CUERPO = {
  tamano: { nombre: 'Tamaño del cuerpo', min: 0.25, max: 4, log: true, paleta: 'secuencial' },
  testigoTamano: { nombre: 'Testigo del tamaño', min: 0.25, max: 4, log: true, paleta: 'secuencial' },
};

/** Texto que se añade a la ficha de un organismo cuando el tamaño es un gen. */
export function detalleCuerpo(datos) {
  if (!datos || datos.tamano === undefined) return '';
  return ` · tamaño ${cifras(datos.tamano)} (testigo ${cifras(datos.testigoTamano)})`;
}
