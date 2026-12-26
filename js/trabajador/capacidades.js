// Lo que el Worker calcula para ver el experimento 6 (ataque, fotosíntesis y defensa):
// el mapa en color RGB y el histograma del triángulo de capacidades.

import { campo } from '../motor/mundo.js';

/** Lado de la rejilla del histograma del triángulo (ataque × defensa). */
export const LADO_TRIANGULO = 40;

/**
 * Como `campo`, pero admite los modos 'resistencias' (experimento 8, tercera parte) y 'rgb': cada casilla ocupada lleva un solo número
 * con los tres colores empaquetados, rojo·65536 + verde·256 + azul (cabe exacto en un
 * Float32). Rojo = ataque (los dos tipos, sumados), verde = fotosíntesis, azul = defensa (ídem), de 0 a 100 → 0 a 255.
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
  if (modo !== 'rgb') return campo(mundo, modo, salida);
  const { N, celda, ataque, fotosintesis, defensa, ataque2, defensa2 } = mundo;
  salida.fill(NaN);
  const aByte = (v) => Math.max(0, Math.min(255, Math.round((v * 255) / 100)));
  for (let i = 0; i < N; i++) {
    salida[celda[i]] = aByte(ataque[i] + ataque2[i]) * 65536 + aByte(fotosintesis[i]) * 256 + aByte(defensa[i] + defensa2[i]);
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
  for (let i = 0; i < N; i++) datos[bin(mundo.ataque[i] + mundo.ataque2[i]) * L + bin(mundo.defensa[i] + mundo.defensa2[i])] += 1 / N;
  return { lado: L, datos };
}
