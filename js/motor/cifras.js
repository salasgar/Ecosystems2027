// Las capacidades de los organismos (fotosíntesis, ataque, defensa…) puestas todas en la
// misma escala, de 0 a 100, para las estadísticas: su reparto en la población y su media
// por latitud. Aquí se decide también cuáles hay en un mundo; la interfaz pregunta aquí
// qué gráficas enseñar. Sin DOM.
//
// La movilidad y los demás genes leídos del cromosoma (almacenamiento, umbral…) no están:
// se ven en las gráficas de su gen, con las unidades de siempre.

import { ATAQUES, DEFENSAS, NIVEL_MAXIMO, CIFRA_POR_NIVEL } from './cromosoma.js';

const conCapacidades = (p) => p.capacidades !== 'no';
const delCromosoma = (p) => p.cromosoma === 'si';
/** Cuántos tipos de ataque hay, cada uno con su defensa. */
const tipos = (p) => {
  if (!conCapacidades(p)) return 0;
  if (delCromosoma(p)) return p.ataqueCromosoma === 'si' ? p.tiposAtaqueCromosoma : 0;
  return p.tiposAtaque === 'dos' ? 2 : 1;
};

/** Cifra que el mundo guarda ya de 0 a 100 en el array `campo`. */
const directa = (campo) => (mundo) => ({ valores: mundo[campo], cero: 0, factor: 1 });
const deTipo = (lista, k) => (mundo) => ({ valores: mundo.ataques === null ? mundo[(lista === 'ataques' ? ATAQUES : DEFENSAS)[k]] : mundo[lista][k], cero: 0, factor: 1 });

/**
 * Cada capacidad: `hay(p)`, si existe con los parámetros `p`, y `leer(mundo)`, de dónde
 * sale: la cifra del organismo i es `cero + factor · valores[i]`.
 */
export const CIFRAS = [
  { clave: 'fotosintesis', nombre: 'Fotosíntesis', hay: conCapacidades, leer: directa('fotosintesis') },
  ...[0, 1, 2, 3].flatMap((k) => [
    { clave: ATAQUES[k], nombre: k ? `Ataque ${k + 1}` : 'Ataque', hay: (p) => tipos(p) > k, leer: deTipo('ataques', k) },
    { clave: DEFENSAS[k], nombre: k ? `Defensa ${k + 1}` : 'Defensa', hay: (p) => tipos(p) > k, leer: deTipo('defensas', k) },
  ]),
  { clave: 'reproduccion', nombre: 'Reproducción', hay: (p) => delCromosoma(p) && p.reproduccionCromosoma === 'si', leer: directa('cria') },
  {
    // Se guarda por cuánto se multiplica el riesgo de morir: de 1 a riesgoNivelMaximo.
    clave: 'longevidad', nombre: 'Longevidad',
    hay: (p) => delCromosoma(p) && p.longevidadCromosoma === 'si' && p.riesgoNivelMaximo !== 1,
    leer: ({ riesgo, p }) => ({ valores: riesgo, cero: 100 / (1 - p.riesgoNivelMaximo), factor: -100 / (1 - p.riesgoNivelMaximo) }),
  },
  ...[1, 2].map((k) => ({
    clave: `toxico${k}`, nombre: `Resistencia al tóxico ${k}`, hay: (p) => delCromosoma(p) && p.toxicos >= k,
    leer: (mundo) => ({ valores: mundo[`sinResistencia${k}`], cero: 100, factor: -100 }),
  })),
  ...[1, 2].map((k) => ({
    clave: `nutriente${k}`, nombre: `Absorción del nutriente ${k}`, hay: (p) => delCromosoma(p) && p.nutrientes >= k,
    leer: (mundo) => ({ valores: mundo[`absorcion${k}`], cero: 0, factor: 100 }),
  })),
  { clave: 'neutra', nombre: 'Característica sin efecto', hay: (p) => conCapacidades(p) && p.caracteristicaNeutra === 'si', leer: directa('neutra') },
];

/** Las capacidades que hay en un mundo con los parámetros `p`. */
export const cifrasEn = (p) => CIFRAS.filter((c) => c.hay(p));

/**
 * Escala del reparto. Las cifras del cromosoma solo pueden valer 15 cosas (los niveles 0 a
 * 14), y va un intervalo por nivel, centrado en él; las demás van de 4 en 4.
 */
export function escalaDeCifras(p) {
  return delCromosoma(p)
    ? { intervalos: NIVEL_MAXIMO + 1, min: -CIFRA_POR_NIVEL / 2, ancho: CIFRA_POR_NIVEL, niveles: true }
    : { intervalos: 25, min: 0, ancho: 4, niveles: false };
}

/** Intervalo en el que cae una cifra. */
export function intervaloDeCifra(cifra, { intervalos, min, ancho }) {
  const k = Math.floor((cifra - min) / ancho);
  return k < 0 ? 0 : k >= intervalos ? intervalos - 1 : k;
}

/** Mediana de un reparto: los `escala.intervalos` valores de `datos` a partir de `desde`. Sin datos, NaN. */
export function medianaDeCifra(datos, desde, { intervalos, min, ancho, niveles }) {
  let total = 0;
  for (let k = 0; k < intervalos; k++) total += datos[desde + k];
  if (!(total > 0)) return NaN;
  let acumulado = 0;
  for (let k = 0; k < intervalos; k++) {
    const v = datos[desde + k];
    if (v > 0 && acumulado + v >= total / 2) return min + (k + (niveles ? 0.5 : (total / 2 - acumulado) / v)) * ancho;
    acumulado += v;
  }
  return NaN;
}
