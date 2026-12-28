// Uniones entre madre e hija (experimento 25): lo que la app enseña de más cuando el mecanismo
// está encendido.

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);

/** Escalas de mapa que se suman a las de `mapa.js`. Los cortes de «colonia», en trabajador/uniones.js. */
export const ESCALAS_UNIONES = {
  colonia: {
    nombre: 'Tamaño de la colonia',
    categorias: [
      { nombre: 'Suelto', color: '#8C8C8C' },
      { nombre: '2 a 4', color: '#F0E442' },
      { nombre: '5 a 9', color: '#56B4E9' },
      { nombre: '10 a 19', color: '#0072B2' },
      { nombre: '20 o más', color: '#CC79A7' },
    ],
  },
  apego: { nombre: 'Apego (probabilidad de que cada hija nazca unida)', min: 0, max: 1, log: false, paleta: 'secuencial' },
  testigoApego: { nombre: 'Testigo del apego', min: 0, max: 1, log: false, paleta: 'secuencial' },
};

/** Texto que se añade a la ficha de un organismo cuando hay uniones. */
export function detalleUniones(datos) {
  if (!datos || datos.apego === undefined) return '';
  const con = datos.unidos === 0 ? 'suelto' : datos.unidos === 1 ? 'unido a otro' : `unido a ${datos.unidos}`;
  return ` · ${con} · apego ${decimal(datos.apego)} (testigo ${decimal(datos.testigoApego)})`;
}
