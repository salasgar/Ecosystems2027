// Cromosoma circular (experimento 8): ¿qué probabilidad tiene un cromosoma al azar de
// llegar al nivel de fotosíntesis que hace falta para vivir? Es un cálculo, no una
// simulación: se enumeran los aciertos y fallos posibles de las 13 letras de nivel
// (2^13 casos, cada uno con su probabilidad) y se cuenta con una lectura por posición.
//
//   node herramientas/cromosoma-al-azar.mjs [--parametros archivo.json] [--luces 20,10,6,4,3,2.4,2.1]
//        [clave=valor ...]
//
// Ejemplo: node herramientas/cromosoma-al-azar.mjs --parametros experimentos/08-cromosoma-circular/parametros.json
//
// Es una aproximación muy buena, no exacta: trata las lecturas de las distintas
// posiciones como independientes, y un código no puede empezar en dos posiciones
// seguidas. La referencia de 20 000 cromosomas sorteados que pone
// herramientas/cromosoma.mjs en su cabecera sirve para comprobarla con mucha luz.

import {
  tablaDeCodigo, probabilidadDelCodigo, nivelViable, FRECUENCIAS, LARGO_CODIGO, LARGO_NIVEL, PRIMA_MINIMA,
} from '../js/motor/cromosoma.js';
import { validar } from '../js/motor/parametros.js';
import { leerArgumentos, cifras as f } from './argumentos.mjs';

const { parametros, opciones } = leerArgumentos(process.argv.slice(2), { luces: [20, 10, 6, 4, 3, 2.4, 2.1] });
const p = validar({ cromosoma: 'si', ...parametros });
const L = p.longitudCromosoma;
const capacidad = Math.sqrt(p.capacidadInicialMin * p.capacidadInicialMax);
const secuencia = tablaDeCodigo(p.semillaCodigo).fotosintesis;
const pCodigo = probabilidadDelCodigo(secuencia);

// Probabilidad de cada nivel para un gen que ya tiene el código.
const reparto = new Map();
for (let caso = 0; caso < 1 << LARGO_NIVEL; caso++) {
  let prob = 1, nivel = 1, prima = 1;
  for (let k = 0; k < LARGO_NIVEL; k++) {
    const frecuencia = FRECUENCIAS[secuencia[LARGO_CODIGO + k]];
    const acierta = (caso >> k) & 1;
    prob *= acierta ? frecuencia : 1 - frecuencia;
    if (prima >= PRIMA_MINIMA) { if (acierta) nivel += prima; else prima /= 2; }
  }
  reparto.set(nivel, (reparto.get(nivel) ?? 0) + prob);
}
let nivelMedio = 0;
for (const [nivel, prob] of reparto) nivelMedio += nivel * prob;
const enCromosoma = (probGen) => 1 - (1 - pCodigo * probGen) ** L;
const unoDeCada = (prob) => (prob > 0 ? Math.round(Number((1 / prob).toPrecision(3))).toLocaleString('es-ES') : '—');

console.log(`# cromosoma de ${L} letras; secuencia de la fotosíntesis ${Array.from(secuencia).join('')}; capacidad ${f(capacidad)}`);
console.log(`# el código sale en una posición dada con probabilidad ${f(pCodigo)}: lo trae el ${f(100 * enCromosoma(1))} % de los cromosomas al azar`);
console.log(`# nivel medio de un gen con el código y las demás letras al azar: ${f(nivelMedio)}`);
console.log('');
console.log('     luz  nivel necesario  % de los que traen el código   cromosomas al azar: 1 de cada');
for (const luz of opciones.luces) {
  const umbral = nivelViable({ ...p, ganancia: luz }, capacidad);
  let probGen = 0;
  for (const [nivel, prob] of reparto) if (nivel > umbral) probGen += prob;
  console.log(`${String(luz).padStart(8)}  ${('más de ' + f(umbral)).padStart(15)}  ${(f(100 * probGen) + ' %').padStart(28)}  ${unoDeCada(enCromosoma(probGen)).padStart(29)}`);
}
