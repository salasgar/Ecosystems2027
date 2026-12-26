// Rutas metabólicas al azar (experimento 17): lo que la app enseña de más cuando
// el mecanismo está encendido.

import { tablaDeRutas, textoRuta, margenDe, nombreSustancia } from '../motor/rutas.js';

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);

let tabla = null;
let claveTabla = '';

/** La tabla de rutas del mundo en marcha (se calcula una vez por tabla). */
function tablaDe(enMundo) {
  const clave = `${enMundo.semillaRutas}|${enMundo.sustancias}|${enMundo.numeroRutas}`;
  if (clave !== claveTabla) {
    tabla = tablaDeRutas(enMundo.semillaRutas, enMundo.sustancias, enMundo.numeroRutas);
    claveTabla = clave;
  }
  return tabla;
}

/** Texto que se añade a la ficha de un organismo cuando hay rutas metabólicas. */
export function detalleRutas(datos, enMundo) {
  if (!datos || !enMundo || enMundo.rutas !== 'si' || datos.rutas === undefined) return '';
  const t = tablaDe(enMundo);
  const R = enMundo.numeroRutas;
  const rutas = [];
  const testigos = [];
  for (let r = 0; r < R + enMundo.rutasTestigo; r++) {
    if (!((datos.rutas >>> r) & 1)) continue;
    if (r < R) rutas.push(`${r}: ${textoRuta(t, r)}`);
    else testigos.push(`t${r - R}`);
  }
  const reservas = datos.sustancias.map((v, k) => `${nombreSustancia(k + 2)} ${decimal(v, 1)}`).join(', ');
  let texto = ` · rutas (${rutas.length}): ${rutas.join(' · ') || 'ninguna'}`;
  texto += ` · rutas testigo: ${testigos.join(', ') || 'ninguna'}`;
  if (enMundo.modoLuz === 'uniforme') {
    const margen = margenDe(enMundo, t, datos.rutas, datos.cap);
    texto += ` · con estas rutas ${margen > 0 ? `le sobran ${decimal(margen)}` : `le faltan ${decimal(-margen)}`} por ciclo`;
  }
  if (reservas) texto += ` · reservas: ${reservas}`;
  texto += ` · desciende del organismo al azar n.º ${datos.fundador + 1}`;
  return texto;
}
