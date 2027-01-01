// Competencia por la luz (experimento 27): lo que la app enseña de más cuando la luz se reparte por
// zonas. Los mapas de los genes los calcula js/trabajador/luz.js.

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);

/** Escalas de mapa que se suman a las de `mapa.js`. La altura no tiene techo: con el coste del experimento no pasa de 6. */
export const ESCALAS_LUZ = {
  captura: { nombre: 'Captura (parte de la luz que toma)', min: 0, max: 1, log: false, paleta: 'secuencial' },
  testigoCaptura: { nombre: 'Testigo de la captura', min: 0, max: 1, log: false, paleta: 'secuencial' },
  altura: { nombre: 'Altura', min: 0, max: 6, log: false, paleta: 'secuencial' },
  testigoAltura: { nombre: 'Testigo de la altura', min: 0, max: 6, log: false, paleta: 'secuencial' },
};

/** Texto que se añade a la ficha de un organismo cuando la luz se reparte por zonas. */
export function detalleLuz(datos) {
  if (!datos || datos.captura === undefined) return '';
  return ` · captura ${decimal(datos.captura)} (testigo ${decimal(datos.testigoCaptura)}) · altura ${decimal(datos.altura)} (testigo ${decimal(datos.testigoAltura)}) · luz que aprovechó en el último ciclo ${decimal(datos.luzDe)}`;
}
