// Rutas metabólicas al azar (experimento 17): lo que la app enseña de más cuando
// el mecanismo está encendido.

import { tablaDeRutas, textoRuta, margenEnMedio, medioEn, nombreSustancia } from '../motor/rutas.js';

const decimal = (v, n = 2) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: n }).format(v);

/** Escalas de mapa que se suman a las de `mapa.js`. */
export const ESCALAS_RUTAS = {
  // `colorDirecto`: el Worker manda en cada casilla el color ya hecho (ver trabajador/rutas.js).
  rutas: { nombre: 'Combinación de rutas', colorDirecto: true, min: 0, max: 1, paleta: 'secuencial' },
  numeroRutas: { nombre: 'Número de rutas (sin los testigos)', min: 0, max: 12, log: false, paleta: 'secuencial' },
};

/** Si el color del mapa `modo` es de los que solo enseñan algo con rutas metabólicas. */
export const esColorDeRutas = (modo) => modo in ESCALAS_RUTAS;

/**
 * Leyenda del mapa por combinación de rutas, en `caja`: las más corrientes, con su color y
 * la parte de la población que las tiene. `combinaciones` es lo que manda el Worker con
 * cada fotograma (o null si aún no hay). Solo toca la página si ha cambiado algo.
 */
export function leyendaDeRutas(caja, combinaciones) {
  const { distintas = 0, lista = [] } = combinaciones ?? {};
  const textos = lista.map((c) => `${c.rutas || 'ninguna'} (${decimal(100 * c.parte, 0)} %)`);
  textos.push(distintas > lista.length
    ? `${distintas - lista.length} combinaciones más. Mismo color, mismas rutas; los testigos no cuentan.`
    : 'Mismo color, mismas rutas; los testigos no cuentan.');
  const firma = textos.join('|');
  if (caja.dataset.rutas === firma) return;
  caja.textContent = '';
  textos.forEach((texto, k) => {
    const elemento = document.createElement('span');
    if (k < lista.length) {
      const muestra = document.createElement('i');
      muestra.style.background = `#${lista[k].color.toString(16).padStart(6, '0')}`;
      elemento.append(muestra);
    }
    elemento.append(texto);
    caja.append(elemento);
  });
  caja.dataset.rutas = firma;
}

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
    const hay = medioEn(enMundo, datos.fila, datos.col, enMundo.columnas, enMundo.filas);
    const margen = margenEnMedio(enMundo, t, datos.rutas, datos.cap, hay);
    texto += ` · con estas rutas ${margen > 0 ? `le sobran ${decimal(margen)}` : `le faltan ${decimal(-margen)}`} por ciclo`;
  }
  if (enMundo.medio !== 'no') {
    const hay = medioEn(enMundo, datos.fila, datos.col, enMundo.columnas, enMundo.filas);
    const entra = [['A', enMundo.aporteNutriente * hay.A], ['B', enMundo.aporteNutriente * hay.B], ['C (tóxico)', enMundo.aporteToxico * hay.C]]
      .filter(([, v]) => v > 0).map(([s, v]) => `${decimal(v)} de ${s}`);
    texto += ` · en su casilla entran por ciclo ${entra.join(' y ') || 'solo luz'}`;
  }
  if (reservas) texto += ` · reservas: ${reservas}`;
  texto += ` · desciende del organismo al azar n.º ${datos.fundador + 1}`;
  return texto;
}
