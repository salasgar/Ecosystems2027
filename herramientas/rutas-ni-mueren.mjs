// Experimento 17: cuántos organismos al azar ni mueren ni crían.
//
// Un organismo solo, ciclo a ciclo, con el metabolismo del motor: empieza con
// la reserva de nacer y se le sigue hasta que muere, llega al umbral de
// reproducción o pasan 20 000 ciclos (200 días). Los que llegan al final sin
// morir ni criar son los que atascan el arranque: ver «Lo que no estaba
// previsto» en experimentos/17-rutas-metabolicas/EXPERIMENTO.md.
//
//   node herramientas/rutas-ni-mueren.mjs > experimentos/17-rutas-metabolicas/resultados/ni-mueren-ni-crian.csv
//
// Es una muestra sorteada con un generador propio (no usa las semillas del
// experimento) de 200 000 organismos por caso: las cuatro tablas con la luz
// de la base y la tabla 88 con la luz graduada.

import { readFileSync } from 'node:fs';
import { crearMundo } from '../js/motor/mundo.js';
import { metabolizar, cuantasRutas, margenDe, ENERGIA } from '../js/motor/rutas.js';

const base = JSON.parse(readFileSync(new URL('../experimentos/17-rutas-metabolicas/parametros.json', import.meta.url), 'utf8')).parametros;

function azar(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
}

const MUESTRA = 200000;
const CICLOS = 20000;
// [tabla, ganancia]; la luz por ciclo es la mitad de la ganancia.
const casos = [[4, 8], [7, 8], [14, 8], [88, 4], [88, 5], [88, 6], [88, 8], [88, 10], [88, 12]];
const coma = (x) => String(x).replace('.', ',');

console.log('tabla;luz;muestra;crían;ni mueren ni crían;de ellos, con alguna ruta que quema reserva;de ellos, con margen positivo según la fórmula;su reserva (mediana);mueren');
for (const [tabla, ganancia] of casos) {
  const p = { ...base, semillaRutas: tabla, ganancia };
  const mundo = crearMundo(p, 1);
  const mt = mundo.metabolismo;
  const C = p.capacidadInicialMax;
  const umbral = p.umbralInicialMax;
  const luz = ganancia / 2;
  let queman = 0;
  for (let r = 0; r < mundo.tablaRutas.nRutas; r++) if (mundo.tablaRutas.reactivo[r] === ENERGIA) queman |= 1 << r;
  queman >>>= 0;
  const sorteo = azar(20261226 + tabla * 100 + ganancia);
  let crian = 0, quedan = 0, conQuema = 0, conMargen = 0, mueren = 0;
  const reservas = [];
  for (let k = 0; k < MUESTRA; k++) {
    const genoma = sorteo() >>> 4; // 28 bits: 24 rutas y 4 testigos
    mundo.rutasDe[0] = genoma;
    for (let s = 0; s < mt.intermedias; s++) mt.sustancias[s] = 0;
    const gasto = p.mantenimiento + p.costeCapacidad * C + p.costeRuta * cuantasRutas(genoma);
    let E = p.reservaInicialMax;
    let fin = 0;
    for (let t = 0; t < CICLOS; t++) {
      E = metabolizar(mt, 0, luz, E, C, p.capacidadRuta) - gasto;
      if (E <= 0) { fin = 1; break; }
      if (E >= umbral) { fin = 2; break; }
    }
    if (fin === 1) mueren++;
    else if (fin === 2) crian++;
    else {
      quedan++;
      reservas.push(E);
      if ((genoma & queman) !== 0) conQuema++;
      if (margenDe(p, mundo.tablaRutas, genoma, C) > 0) conMargen++;
    }
  }
  reservas.sort((a, b) => a - b);
  const mediana = reservas.length > 0 ? coma(reservas[reservas.length >> 1].toFixed(3)) : '';
  console.log([tabla, coma(luz), MUESTRA, crian, quedan, conQuema, conMargen, mediana, mueren].join(';'));
}
