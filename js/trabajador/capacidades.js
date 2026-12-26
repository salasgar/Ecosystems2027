// Lo que el Worker calcula para ver el experimento 6 (ataque, fotosíntesis y defensa):
// el mapa en color RGB y el histograma del triángulo de capacidades.

import { campo } from '../motor/mundo.js';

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

/** Lado de la rejilla del histograma del triángulo (ataque × defensa). */
export const LADO_TRIANGULO = 40;

/**
 * Como `campo`, pero admite además los modos 'resistencias', 'tipoAtaque' y 'tipoDefensa'
 * (experimento 8), 'letras' (experimento 19) y 'rgb': cada casilla ocupada lleva un solo número con los tres colores
 * empaquetados, rojo·65536 + verde·256 + azul (cabe exacto en un Float32). Rojo = ataque,
 * verde = fotosíntesis, azul = defensa, de 0 a 100 → 0 a 255 (con varios tipos de ataque,
 * ver `cifraConjunta`).
 */
export function campoConRgb(mundo, modo, salida) {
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
  const { N, celda, ataque, fotosintesis, defensa, ataque2, defensa2 } = mundo;
  salida.fill(NaN);
  const aByte = (v) => Math.max(0, Math.min(255, Math.round((v * 255) / 100)));
  for (let i = 0; i < N; i++) {
    salida[celda[i]] = aByte(cifraConjunta(mundo.ataques, ataque, ataque2, i)) * 65536 + aByte(fotosintesis[i]) * 256
      + aByte(cifraConjunta(mundo.defensas, defensa, defensa2, i));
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
