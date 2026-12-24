// Ataque, fotosíntesis y defensa (experimento 6) y gen de parentesco.
//
// Cada organismo reparte 100 unidades entre tres capacidades: `ataque`,
// `fotosintesis` y `defensa`. Con el parámetro `capacidades` en «no», nada de
// este archivo interviene y el motor hace lo mismo que antes, número a número.
//
// Aquí está lo que ocurre pocas veces (sembrar y nacer). Lo que ocurre en cada
// turno (la luz y el ataque) va escrito en línea en ciclo.js.

import { entero32 } from './azar.js';

/** Unidades que se reparten entre las tres capacidades. */
export const TOTAL_CAPACIDADES = 100;
/** Bits del gen de parentesco. */
export const BITS_PARENTESCO = 32;
/**
 * Tope del umbral de parentesco. El grado (bits distintos) va de 0 a 32: con un
 * umbral mayor que 32 no se ataca a nadie; con 0, a todos.
 */
export const UMBRAL_PARENTESCO_MAX = BITS_PARENTESCO + 1;

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

/**
 * Grado de parentesco entre dos genes de parentesco: el número de bits en que
 * difieren (de 0, idénticos, a 32). Como en cada nacimiento cambia un solo bit,
 * entre progenitor y cría vale 1; entre hermanos, 2 (o 0 si les cambió el
 * mismo bit); entre primos, 4 como mucho. Dos organismos sin relación difieren
 * en unos 16 bits.
 */
export function bitsDistintos(a, b) {
  let v = a ^ b;
  v -= (v >>> 1) & 0x55555555;
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  v = (v + (v >>> 4)) & 0x0f0f0f0f;
  return Math.imul(v, 0x01010101) >>> 24;
}

// Las 8 casillas vecinas (fila, columna).
const VECINA_DF = Int32Array.of(-1, -1, -1, 0, 0, 1, 1, 1);
const VECINA_DC = Int32Array.of(-1, 0, 1, -1, 1, -1, 0, 1);

/**
 * El organismo `i`, que está en la casilla (fila `f`, columna `c`) y tiene reserva
 * `E` y capacidad `C`, prueba la vecina número `k` (0 a 7). Si hay alguien, no es
 * un pariente al que respete y su ataque supera la defensa del otro, se lo come:
 * la presa muere en el acto (deja libre su casilla y se apunta en
 * `mundo.muertos`, en la posición `mundo.nMuertosCiclo`) y el atacante gana
 * `aprovechamientoPresa` de su reserva, sin pasar de su capacidad. Devuelve la
 * reserva del atacante tras el intento. Lleva la cuenta en `mundo.cont`.
 */
export function intentarAtaque(mundo, i, k, f, c, E, C, t) {
  const vf = f + VECINA_DF[k];
  if (vf < 0 || vf >= mundo.m) return E;
  const n = mundo.n;
  let vc = c + VECINA_DC[k];
  if (vc < 0) vc += n;
  else if (vc >= n) vc -= n;
  const j = mundo.rejilla[vf * n + vc];
  if (j < 0) return E;
  const p = mundo.p;
  const cont = mundo.cont;
  cont.encuentros++;
  if (p.parentesco === 'si' && bitsDistintos(mundo.parentesco[i], mundo.parentesco[j]) < mundo.umbralParentesco[i]) {
    cont.perdonados++;
    return E;
  }
  const presa = mundo.energia[j];
  const gana = p.capacidades === 'proporcionales'
    ? mundo.ataque[i] * E > mundo.defensa[j] * presa
    : mundo.ataque[i] > mundo.defensa[j];
  if (!gana) return E;
  let comido = p.aprovechamientoPresa * presa;
  if (comido > C - E) comido = C - E;
  cont.ingresoPresas += comido;
  cont.energiaMuertos += presa;
  cont.muertesDepredacion++;
  if (mundo.alMorir !== null) mundo.alMorir(j, t, false, false, true);
  mundo.rejilla[mundo.celda[j]] = -1;
  mundo.celda[j] = -1;
  mundo.muertos[mundo.nMuertosCiclo++] = j;
  return E + comido;
}

/**
 * Lleva `valor` al intervalo [0, tope] rebotando en los extremos, como una
 * bola entre dos paredes: −2 queda en 2, y tope + 2 en tope − 2.
 */
export function rebotar(valor, tope) {
  if (!(tope > 0)) return 0;
  let v = valor - 2 * tope * Math.floor(valor / (2 * tope));
  if (v > tope) v = 2 * tope - v;
  return v;
}

/**
 * Sortea las capacidades de un organismo sembrado: ataque y defensa uniformes en
 * sus rangos, repitiendo el sorteo si suman más de 100 (con los rangos enteros,
 * 0–100, el reparto sale uniforme sobre todas las combinaciones posibles). La
 * fotosíntesis es lo que falta hasta 100. Devuelve { ataque, defensa }.
 */
export function sortearCapacidades(p, azar) {
  const entre = (a, b) => a + (b - a) * (entero32(azar) / DOS32);
  let ataque;
  let defensa;
  do {
    ataque = entre(p.ataqueInicialMin, p.ataqueInicialMax);
    defensa = entre(p.defensaInicialMin, p.defensaInicialMax);
  } while (ataque + defensa > TOTAL_CAPACIDADES);
  return { ataque, defensa };
}

/**
 * Capacidades de la cría `j` del organismo `i`, con el generador `est` (el del
 * mundo, ya volcado). Se llama solo con `capacidades` distinto de «no».
 *
 * Mutación del reparto: se elige al azar una de las tres parejas de capacidades
 * y se pasan `sigmaCapacidades · N(0,1)` unidades de una a la otra. La suma no
 * cambia. Si una de las dos fuera a quedar por debajo de 0, rebota hacia dentro.
 * Sin selección, el reparto acabaría uniforme sobre todas las combinaciones
 * (media 33,3 cada una): lo que se aparte de eso es selección.
 *
 * Con `parentesco` en «sí», además: el gen de parentesco de la cría es el del
 * progenitor con un bit cambiado, elegido al azar, y su umbral es el del
 * progenitor más `sigmaUmbralParentesco · N(0,1)`, rebotando en 0 y en 33.
 */
export function nacerConCapacidades(mundo, i, j, est) {
  const p = mundo.p;
  let a = mundo.ataque[i];
  let d = mundo.defensa[i];
  let f = TOTAL_CAPACIDADES - a - d;
  if (f < 0) f = 0;

  const pareja = Math.floor((entero32(est) / DOS32) * 3);
  const u1 = (entero32(est) + 1) / (DOS32 + 1);
  const u2 = entero32(est) / DOS32;
  const radio = Math.sqrt(-2 * Math.log(u1));
  const z0 = radio * Math.cos(DOS_PI * u2);
  const z1 = radio * Math.sin(DOS_PI * u2);
  const paso = p.sigmaCapacidades * z0;
  if (pareja === 0) {        // ataque ↔ fotosíntesis
    a = rebotar(a + paso, a + f);
  } else if (pareja === 1) { // defensa ↔ fotosíntesis
    d = rebotar(d + paso, d + f);
  } else {                   // ataque ↔ defensa
    const suma = a + d;
    a = rebotar(a + paso, suma);
    d = suma - a;
  }
  f = TOTAL_CAPACIDADES - a - d;
  if (f < 0) f = 0;
  mundo.ataque[j] = a;
  mundo.defensa[j] = d;
  mundo.fotosintesis[j] = f;

  if (p.parentesco === 'si') {
    const bit = entero32(est) >>> 27; // 0..31
    mundo.parentesco[j] = (mundo.parentesco[i] ^ (1 << bit)) >>> 0;
    mundo.umbralParentesco[j] = rebotar(mundo.umbralParentesco[i] + p.sigmaUmbralParentesco * z1, UMBRAL_PARENTESCO_MAX);
  } else {
    mundo.parentesco[j] = mundo.parentesco[i];
    mundo.umbralParentesco[j] = mundo.umbralParentesco[i];
  }
}
