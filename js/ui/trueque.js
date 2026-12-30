// Minerales y trueque (experimento 26): lo que la app enseña de más cuando hay trueque. Los
// mapas de los genes los calcula js/trabajador/trueque.js.

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);

/** Escalas de mapa que se suman a las de `mapa.js`. */
export const ESCALAS_TRUEQUE = {
  disposicion: { nombre: 'Disposición al trueque', min: 0, max: 1, log: false, paleta: 'secuencial' },
  testigoDisposicion: { nombre: 'Testigo de la disposición', min: 0, max: 1, log: false, paleta: 'secuencial' },
};

/** Texto que se añade a la ficha de un organismo cuando hay trueque. */
export function detalleTrueque(datos) {
  const t = datos?.trueque;
  if (!t) return '';
  return ` · disposición al trueque ${decimal(t.disposicion)} (testigo ${decimal(t.testigoDisposicion)}) · guarda ${decimal(t.mineralA, 1)} de A y ${decimal(t.mineralB, 1)} de B · tratos de su vida ${decimal(t.dioA + t.dioB)}`;
}
