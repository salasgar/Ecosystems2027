// Lo que el Worker calcula para ver el experimento 6 (ataque, fotosíntesis y defensa):
// el mapa en color RGB y el histograma del triángulo de capacidades. También, qué
// capacidades se pueden poner en cada color de ese mapa.

import { campo } from '../motor/mundo.js';
import { activas, cifraDeGen, cifraMovilidad, tiposDeAtaque } from '../motor/cromosoma.js';

/**
 * Cifra del organismo `i` que representa a sus ataques (o a sus defensas) en el mapa RGB y
 * en el triángulo. Con cromosoma y varios tipos (`tipos`, un array por tipo), la mayor; si
 * no, la suma de las dos cifras del experimento 6 (la segunda es 0 con un solo tipo).
 */
function cifraConjunta(tipos, una, dos, i) {
  if (tipos === null) return una[i] + dos[i];
  let mayor = 0;
  for (const cifras of tipos) if (cifras[i] > mayor) mayor = cifras[i];
  return mayor;
}

/** Número del tipo en que el organismo `i` tiene la cifra mayor (1 es el primero; el primero, si empatan), o 0 si no tiene ninguna. */
function tipoPrincipal(tipos, i) {
  let mayor = 0;
  let tipo = 0;
  for (let k = 0; k < tipos.length; k++) {
    if (tipos[k][i] > mayor) {
      mayor = tipos[k][i];
      tipo = k + 1;
    }
  }
  return tipo;
}

// ---------------------------------------------------------------- Qué representa cada color

/** Los tres colores del mapa RGB, por orden. */
export const CANALES_RGB = ['rojo', 'verde', 'azul'];
/** Lo que representa cada color si no se elige otra cosa. */
export const COLORES_RGB = { rojo: 'ataque', verde: 'fotosintesis', azul: 'defensa' };
/** Para dejar un color sin usar. */
export const SIN_CAPACIDAD = 'ninguna';

/**
 * Capacidades que se pueden poner en un color del mapa RGB en un mundo con los parámetros
 * `p`: [{ clave, nombre, corto }], donde `corto` es el rótulo que cabe en el triángulo.
 * El ataque, la fotosíntesis y la defensa están siempre; las demás, si ese mundo las tiene.
 * Con varios tipos de ataque, 'ataque' y 'defensa' son la cifra conjunta (ver
 * `cifraConjunta`) y cada tipo va además por separado, con su número.
 */
export function capacidadesRgb(p) {
  const conCromosoma = Boolean(p) && p.cromosoma === 'si';
  const dos = Boolean(p) && !conCromosoma && p.capacidades !== 'no' && p.tiposAtaque === 'dos';
  const tipos = conCromosoma ? tiposDeAtaque(p) : dos ? 2 : 1;
  const [deAtaque, deDefensa] = tipos === 0 ? [' (apagado)', ' (apagada)']
    : tipos === 1 ? ['', '']
      : dos ? [' (suma de los dos tipos)', ' (suma de los dos tipos)'] : [' (el tipo de más nivel)', ' (el tipo de más nivel)'];
  const lista = [
    { clave: 'ataque', nombre: `Ataque${deAtaque}`, corto: 'Ataque' },
    { clave: 'fotosintesis', nombre: 'Fotosíntesis', corto: 'Fotosíntesis' },
    { clave: 'defensa', nombre: `Defensa${deDefensa}`, corto: 'Defensa' },
  ];
  const poner = (clave, nombre, corto = nombre) => lista.push({ clave, nombre, corto });
  for (let k = 1; tipos > 1 && k <= tipos; k++) {
    poner(`ataque${k}`, `Ataque ${k}`);
    poner(`defensa${k}`, `Defensa ${k}`);
  }
  if (conCromosoma) {
    const hay = activas(p);
    if (hay.includes('movilidad')) poner('movilidad', 'Movilidad');
    if (hay.includes('reproduccion')) poner('reproduccion', 'Reproducción');
    for (const k of [1, 2]) if (hay.includes(`toxico${k}`)) poner(`toxico${k}`, `Resistencia al tóxico ${k}`, `Resist. tóx. ${k}`);
    for (const k of [1, 2]) if (hay.includes(`nutriente${k}`)) poner(`nutriente${k}`, `Absorción del nutriente ${k}`, `Abs. nutr. ${k}`);
    if (hay.includes('almacen')) poner('almacen', 'Almacenamiento');
    if (hay.includes('umbral')) poner('umbral', 'Umbral de reproducción (nivel)', 'Umbral');
    if (hay.includes('reserva')) poner('reserva', 'Energía para la cría', 'Energía cría');
    if (hay.includes('distancia')) poner('distancia', 'Distancia de nacimiento', 'Distancia');
    if (hay.includes('longevidad')) poner('longevidad', 'Longevidad');
  }
  if (conCromosoma || (p && p.capacidades !== 'no' && p.caracteristicaNeutra === 'si')) {
    poner('neutra', conCromosoma ? 'Capacidad sin efecto' : 'Característica sin efecto', 'Sin efecto');
  }
  return lista;
}

/**
 * Lo que representa cada color en un mundo con los parámetros `p`: lo elegido, si ese mundo
 * tiene todas esas capacidades; si le falta alguna, lo de siempre (`COLORES_RGB`).
 */
export function coloresEnMundo(elegidos, p) {
  const hay = new Set([SIN_CAPACIDAD, ...capacidadesRgb(p).map((c) => c.clave)]);
  return CANALES_RGB.every((canal) => elegidos && hay.has(elegidos[canal])) ? elegidos : COLORES_RGB;
}

/**
 * Colores que quedan al poner `clave` en `canal`. Si esa capacidad estaba ya en otro color,
 * los dos se la intercambian: así no se repite.
 */
export function ponerColor(colores, canal, clave) {
  const nuevos = { ...colores, [canal]: clave };
  if (clave !== SIN_CAPACIDAD) {
    for (const otro of CANALES_RGB) if (otro !== canal && colores[otro] === clave) nuevos[otro] = colores[canal];
  }
  return nuevos;
}

/** Función que da la cifra (de 0 a 100) de la capacidad `clave` en el organismo `i`; 0 si el mundo no la tiene. */
function lectorDeCifra(mundo, clave) {
  const { ataque, defensa, ataque2, defensa2, ataques, defensas } = mundo;
  if (clave === 'ataque') return (i) => cifraConjunta(ataques, ataque, ataque2, i);
  if (clave === 'defensa') return (i) => cifraConjunta(defensas, defensa, defensa2, i);
  if (clave === 'movilidad') return (i) => cifraMovilidad(mundo, i);
  const gen = mundo.genesLeidos.find((g) => g.nombre === clave);
  if (gen) return (i) => cifraDeGen(mundo, i, gen);
  const deTipo = /^(ataque|defensa)([1-4])$/.exec(clave);
  const deSustancia = /^(toxico|nutriente)([12])$/.exec(clave);
  let cifras = null;
  if (clave === 'fotosintesis') cifras = mundo.fotosintesis;
  else if (clave === 'neutra') cifras = mundo.neutra;
  else if (clave === 'reproduccion') cifras = mundo.cria;
  else if (deTipo) {
    const k = Number(deTipo[2]) - 1;
    cifras = (deTipo[1] === 'ataque' ? ataques ?? [ataque, ataque2] : defensas ?? [defensa, defensa2])[k];
  } else if (deSustancia && deSustancia[1] === 'toxico') {
    const sin = mundo[`sinResistencia${deSustancia[2]}`]; // guarda lo que le falta, no lo que tiene
    if (sin) return (i) => 100 * (1 - sin[i]);
  } else if (deSustancia) {
    const absorcion = mundo[`absorcion${deSustancia[2]}`];
    if (absorcion) return (i) => 100 * absorcion[i];
  }
  return cifras ? (i) => cifras[i] : () => 0;
}

// ---------------------------------------------------------------- Mapa e histograma

/** Lado de la rejilla del histograma del triángulo (ataque × defensa). */
export const LADO_TRIANGULO = 40;

/**
 * Como `campo`, pero admite además los modos 'resistencias', 'tipoAtaque' y 'tipoDefensa'
 * (experimento 8), 'letras' (experimento 19) y 'rgb': cada casilla ocupada lleva un solo número con los tres colores
 * empaquetados, rojo·65536 + verde·256 + azul (cabe exacto en un Float32), cada uno de 0 a
 * 100 → 0 a 255. `colores` dice qué capacidad representa cada uno (ver `capacidadesRgb`).
 */
export function campoConRgb(mundo, modo, salida, colores = COLORES_RGB) {
  if (modo === 'resistencias') {
    // Qué resistencias a los tóxicos tiene (nivel mayor que 0): 1 por la primera más 2 por la segunda.
    const { sinResistencia1, sinResistencia2 } = mundo;
    salida.fill(NaN);
    for (let i = 0; i < mundo.N; i++) {
      salida[mundo.celda[i]] = sinResistencia1 === null ? 0 : (sinResistencia1[i] < 1 ? 1 : 0) + (sinResistencia2[i] < 1 ? 2 : 0);
    }
    return salida;
  }
  if (modo === 'letras') {
    // Cuántas letras tiene su cromosoma (experimento 19).
    salida.fill(NaN);
    if (mundo.letras !== null) for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = mundo.letras[i];
    return salida;
  }
  if (modo === 'tipoAtaque' || modo === 'tipoDefensa') {
    // El tipo de ataque (o de defensa) en que tiene más nivel: de 1 a 4, o 0 si no tiene ninguno.
    const tipos = modo === 'tipoAtaque' ? mundo.ataques ?? [mundo.ataque] : mundo.defensas ?? [mundo.defensa];
    salida.fill(NaN);
    for (let i = 0; i < mundo.N; i++) salida[mundo.celda[i]] = tipoPrincipal(tipos, i);
    return salida;
  }
  if (modo !== 'rgb') return campo(mundo, modo, salida);
  const { N, celda } = mundo;
  const [rojo, verde, azul] = CANALES_RGB.map((canal) => lectorDeCifra(mundo, colores[canal]));
  salida.fill(NaN);
  const aByte = (v) => Math.max(0, Math.min(255, Math.round((v * 255) / 100)));
  for (let i = 0; i < N; i++) {
    salida[celda[i]] = aByte(rojo(i)) * 65536 + aByte(verde(i)) * 256 + aByte(azul(i));
  }
  return salida;
}

/**
 * Histograma de la población en el triángulo: rejilla LADO × LADO sobre (ataque, defensa),
 * guardada por filas de ataque (índice = ia · LADO + id). Cada valor es la fracción de la
 * población que cae en esa casilla; la fotosíntesis es lo que falta hasta 100.
 */
export function histogramaTriangulo(mundo) {
  const L = LADO_TRIANGULO;
  const datos = new Float32Array(L * L);
  const N = mundo.N;
  if (N === 0) return { lado: L, datos };
  const bin = (v) => Math.max(0, Math.min(L - 1, Math.floor((v * L) / 100)));
  for (let i = 0; i < N; i++) {
    const a = cifraConjunta(mundo.ataques, mundo.ataque, mundo.ataque2, i);
    const d = cifraConjunta(mundo.defensas, mundo.defensa, mundo.defensa2, i);
    datos[bin(a) * L + bin(d)] += 1 / N;
  }
  return { lado: L, datos };
}
