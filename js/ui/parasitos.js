// Parásitos con un hospedador modelo (experimento 24): lo que la app enseña de más cuando el
// mecanismo está encendido.

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);

/** Escala de mapa que se suma a las de `mapa.js`. Los cortes, en trabajador/parasitos.js. */
export const ESCALAS_PARASITOS = {
  parasitos: {
    nombre: 'Parásitos',
    categorias: [
      { nombre: 'Sano', color: '#009E73' },
      { nombre: 'Infectado, le roban poco', color: '#F0E442' },
      { nombre: 'le roban algo', color: '#E69F00' },
      { nombre: 'le roban mucho', color: '#8B0000' },
    ],
  },
};

/** Texto que se añade a la ficha de un organismo cuando hay parásitos. */
export function detalleParasitos(datos, enMundo) {
  if (!datos?.parasitos || !enMundo) return '';
  if (datos.parasitos.length === 0) return ' · sin parásitos';
  const uno = (q) => {
    const roba = enMundo.tipoRobo === 'cantidad' ? `${decimal(q.robo, 3)} de energía` : `el ${decimal(100 * q.robo, 2)} % de la energía`;
    return `le roba ${roba} en cada ciclo, lleva ${decimal(q.reserva, 1)} de ${decimal(enMundo.energiaCriaParasito, 1)} para criar y su modelo se diferencia de este organismo en el ${decimal(100 * q.distancia, 1)} % de las letras`;
  };
  return ` · ${datos.parasitos.length === 1 ? 'un parásito' : `${datos.parasitos.length} parásitos`}: ${datos.parasitos.map(uno).join('; ')}`;
}
