// Lo que el Worker calcula para ver en el mapa las rutas metabólicas (experimento 17): el
// color de cada combinación de rutas, cuántas rutas tiene cada organismo y cuáles son las
// combinaciones más corrientes. Solo mira el mundo: no lo cambia ni gasta azar.

import { cuantasRutas, textoMascara } from '../motor/rutas.js';

/** Modos del mapa que se calculan aquí. */
export const MODOS_RUTAS = ['rutas', 'numeroRutas'];
/** Color de quien no tiene ninguna ruta de la tabla. */
const SIN_RUTAS = 0x3f4650;

// Tono, saturación y luminosidad (de 0 a 1) a rojo·65536 + verde·256 + azul.
function empaquetarHsl(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const canal = (n) => {
    const k = (n + h * 12) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return canal(0) * 65536 + canal(8) * 256 + canal(4);
}

/**
 * Color de una combinación de rutas (una máscara sin los testigos), empaquetado en un
 * número. Depende solo de la combinación: es el mismo en cualquier momento, tablero y
 * semilla. Se saca revolviendo sus bits, así que dos combinaciones casi iguales tienen
 * colores que no se parecen, para que una mutación se vea.
 */
export function colorDeRutas(mascara) {
  if (mascara === 0) return SIN_RUTAS;
  let x = mascara | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = (x ^ (x >>> 16)) >>> 0;
  const tono = (x & 0xffff) / 65536;
  const claro = [0.36, 0.5, 0.64][(x >>> 16) % 3];
  const vivo = [0.55, 0.9][(x >>> 24) & 1];
  return empaquetarHsl(tono, vivo, claro);
}

/**
 * Rellena `salida` (un valor por casilla, NaN si está vacía) con el color de la combinación
 * de rutas de cada organismo (modo 'rutas') o con cuántas tiene (modo 'numeroRutas'). Los
 * testigos no cuentan en ninguno de los dos: no hacen nada.
 */
export function campoDeRutas(mundo, modo, salida) {
  salida.fill(NaN);
  const { N, celda, rutasDe, mascaraRutas } = mundo;
  if (rutasDe === null) return salida;
  const valor = modo === 'rutas' ? colorDeRutas : cuantasRutas;
  for (let i = 0; i < N; i++) salida[celda[i]] = valor((rutasDe[i] & mascaraRutas) >>> 0);
  return salida;
}

/**
 * Las `cuantas` combinaciones de rutas con más organismos, de más a menos:
 * { distintas, lista: [{ rutas, color, parte }] }, donde `rutas` es el texto con sus
 * números, `color` va empaquetado y `parte` es la fracción de la población. Sin rutas, null.
 */
export function combinacionesCorrientes(mundo, cuantas = 5) {
  const { N, rutasDe, mascaraRutas } = mundo;
  if (rutasDe === null) return null;
  const cuenta = new Map();
  for (let i = 0; i < N; i++) {
    const m = (rutasDe[i] & mascaraRutas) >>> 0;
    cuenta.set(m, (cuenta.get(m) ?? 0) + 1);
  }
  const lista = [...cuenta]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, cuantas)
    .map(([m, n]) => ({ rutas: textoMascara(m, mundo.p.numeroRutas), color: colorDeRutas(m), parte: n / N }));
  return { distintas: cuenta.size, lista };
}
