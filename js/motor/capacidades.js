// Ataque, fotosíntesis y defensa (experimento 6) y gen de parentesco.
//
// Cada organismo reparte 100 unidades entre tres capacidades: `ataque`,
// `fotosintesis` y `defensa`. Con el parámetro `capacidades` en «no», nada de
// este archivo interviene y el motor hace lo mismo que antes, número a número.
//
// Opciones que amplían el reparto (apagadas, todo va como con las tres cifras,
// número a número):
//   - `tiposAtaque` = «dos»: hay además `ataque2` y `defensa2`. En cada ataque
//     se usa un tipo: el 1 (`ataque` contra `defensa`) o el 2 (`ataque2` contra
//     `defensa2`). Lo decide `probAtaque1` o, con `eleccionAtaque` =
//     «hereditaria», el gen `preferenciaAtaque1` de cada organismo.
//   - `caracteristicaNeutra` = «si»: hay además `neutra`, que no hace nada.
//   - `carrona` = «si» (experimento 28): hay además `carronero`, la parte de la
//     carroña que se come (carrona.js).
//   - `combate` = «azar»: el ataque no gana por tener la cifra mayor, sino por
//     sacar el número mayor en un sorteo.
// La fotosíntesis es siempre lo que falta hasta 100.
//
// Aquí está lo que ocurre pocas veces (sembrar, nacer y atacar). Lo que ocurre
// en cada turno (la luz) va escrito en línea en ciclo.js.

import { entero32 } from './azar.js';
import { defensaDeUnidos, soltar } from './uniones.js';
import { dejarCarrona } from './carrona.js';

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
 *
 * Con dos tipos de ataque, primero se sortea el tipo (un número de `est`) y se
 * comparan el ataque y la defensa de ese tipo. Con `combate` = «azar», cada cifra
 * se multiplica por un número al azar entre 0 y 1 (dos números de `est`: primero
 * el del atacante). Sin esas dos opciones no se gasta azar. `est` es el generador
 * del mundo, ya volcado.
 *
 * Con el cromosoma circular y varios tipos de ataque (experimento 8), se usa uno de
 * los que tenga el atacante, contra la defensa de ese tipo (ver `elegirAtaque`).
 */
export function intentarAtaque(mundo, i, k, f, c, E, C, t, est) {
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
  let a = mundo.ataque[i];
  let d = mundo.defensa[j];
  let tipo2 = false;
  let tipo = 0; // con cromosoma y varios tipos, el que se usa (0 es el primero)
  if (p.tiposAtaque === 'dos') {
    const q = p.eleccionAtaque === 'hereditaria' ? mundo.preferenciaAtaque1[i] : p.probAtaque1;
    if (!(entero32(est) < q * DOS32)) {
      tipo2 = true;
      a = mundo.ataque2[i];
      d = mundo.defensa2[j];
      cont.peleasTipo2++;
    }
  }
  if (mundo.ataques !== null) {
    tipo = elegirAtaque(mundo, i, j, est);
    a = mundo.ataques[tipo][i];
    d = mundo.defensas[tipo][j];
    if (tipo > 0) cont[PELEAS_TIPO[tipo]]++;
  }
  if (mundo.conCuerpo) { // tamaño (experimento 31): la fuerza de cada uno crece con su cuerpo
    a *= mundo.fuerzaCuerpo[i];
    d *= mundo.fuerzaCuerpo[j];
  }
  if (p.combate === 'azar') {
    a *= entero32(est) / DOS32;
    d *= entero32(est) / DOS32;
  }
  const gana = p.capacidades === 'proporcionales' ? a * E > d * presa : a > d;
  if (!gana) return E;
  if (mundo.uniones !== null && p.defensaUnida === 'si') {
    // Experimento 25: hay que ganarles también a los que están unidos a la presa.
    const suya = mundo.ataques !== null ? mundo.defensas[tipo] : tipo2 ? mundo.defensa2 : mundo.defensa;
    if (!((p.capacidades === 'proporcionales' ? a * E : a) > defensaDeUnidos(mundo, i, j, suya, est))) {
      cont.defendidos++;
      return E;
    }
  }
  let comido = p.aprovechamientoPresa * presa;
  if (comido > C - E) comido = C - E;
  cont.ingresoPresas += comido;
  cont.energiaMuertos += presa;
  cont.muertesDepredacion++;
  if (tipo2) cont.muertesTipo2++;
  if (tipo > 0) cont[MUERTES_TIPO[tipo]]++;
  // Experimento 28: lo que no aprovecha quien se lo come queda en la casilla como carroña.
  if (mundo.carrona !== null) {
    mundo.cazaDe[i] += comido;
    dejarCarrona(mundo, mundo.celda[j], presa - comido, i);
  }
  // Los dos últimos datos son quién se lo come y cuánta energía gana (para medir; no cambian nada).
  if (mundo.alMorir !== null) mundo.alMorir(j, t, false, false, true, i, comido);
  if (mundo.uniones !== null) soltar(mundo, mundo.celda[j]);
  mundo.rejilla[mundo.celda[j]] = -1;
  mundo.celda[j] = -1;
  mundo.muertos[mundo.nMuertosCiclo++] = j;
  return E + comido;
}

// Contadores de los ataques de cada tipo (los del primero son el resto hasta el total).
const PELEAS_TIPO = [null, 'peleasTipo2', 'peleasTipo3', 'peleasTipo4'];
const MUERTES_TIPO = [null, 'muertesTipo2', 'muertesTipo3', 'muertesTipo4'];

/**
 * Tipo de ataque (0 es el primero) que usa el organismo `i` contra el `j`, con
 * cromosoma y varios tipos. Solo cuentan los que tiene (cifra mayor que 0). Con
 * `usoAtaques` = «mejor», el que más ventaja le da: el de mayor ataque menos
 * defensa (el primero, si empatan). Con «azar», uno de ellos, todos con la misma
 * probabilidad; gasta un número de `est`, y ninguno si solo tiene uno.
 */
function elegirAtaque(mundo, i, j, est) {
  const { ataques, defensas } = mundo;
  let elegido = 0;
  if (mundo.p.usoAtaques === 'mejor') {
    let ventaja = -Infinity;
    for (let k = 0; k < ataques.length; k++) {
      const a = ataques[k][i];
      if (a > 0 && a - defensas[k][j] > ventaja) {
        ventaja = a - defensas[k][j];
        elegido = k;
      }
    }
    return elegido;
  }
  let cuantos = 0;
  for (let k = 0; k < ataques.length; k++) {
    if (ataques[k][i] > 0) {
      cuantos++;
      elegido = k;
    }
  }
  if (cuantos <= 1) return elegido;
  let quedan = Math.floor((entero32(est) / DOS32) * cuantos);
  for (let k = 0; k < ataques.length; k++) {
    if (ataques[k][i] > 0 && quedan-- === 0) return k;
  }
  return elegido;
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
 * fotosíntesis es lo que falta hasta 100. Con dos tipos de ataque se sortean
 * también `ataque2` y `defensa2`, y con la característica sin efecto, `neutra`
 * (las tres entre 0 y 100, en ese orden, detrás de ataque y defensa), y se repite
 * si entre todas pasan de 100; con carroña, detrás de todas, `carronero`. Devuelve
 * { ataque, defensa, ataque2, defensa2, neutra } y, con carroña, también `carronero`.
 */
export function sortearCapacidades(p, azar) {
  const entre = (a, b) => a + (b - a) * (entero32(azar) / DOS32);
  const dos = p.tiposAtaque === 'dos';
  const conNeutra = p.caracteristicaNeutra === 'si';
  const conCarrona = p.carrona === 'si';
  let ataque;
  let defensa;
  let ataque2 = 0;
  let defensa2 = 0;
  let neutra = 0;
  let carronero = 0;
  do {
    ataque = entre(p.ataqueInicialMin, p.ataqueInicialMax);
    defensa = entre(p.defensaInicialMin, p.defensaInicialMax);
    if (dos) {
      ataque2 = entre(0, TOTAL_CAPACIDADES);
      defensa2 = entre(0, TOTAL_CAPACIDADES);
    }
    if (conNeutra) neutra = entre(0, TOTAL_CAPACIDADES);
    if (conCarrona) carronero = entre(0, TOTAL_CAPACIDADES);
  } while (ataque + defensa + ataque2 + defensa2 + neutra + carronero > TOTAL_CAPACIDADES);
  return { ataque, defensa, ataque2, defensa2, neutra, ...(conCarrona ? { carronero } : {}) };
}

// Parejas de capacidades entre las que puede pasar la mutación, según las
// opciones. Cada pareja son dos números: 0 ataque, 1 defensa, 2 ataque2,
// 3 defensa2, 4 neutra, 5 carronero y −1 la fotosíntesis. Las tres primeras son siempre las
// del reparto de tres cifras, en su orden de siempre.
const PAREJAS = new Map();
function parejasDe(dos, conNeutra, conCarrona) {
  const clave = (conCarrona ? 4 : 0) + (dos ? 2 : 0) + (conNeutra ? 1 : 0);
  let lista = PAREJAS.get(clave);
  if (lista) return lista;
  const pares = [0, -1, 1, -1, 0, 1];
  const activas = [0, 1];
  const extra = [];
  if (dos) extra.push(2, 3);
  if (conNeutra) extra.push(4);
  if (conCarrona) extra.push(5);
  for (const nueva of extra) {
    pares.push(nueva, -1);
    for (const otra of activas) pares.push(nueva, otra);
    activas.push(nueva);
  }
  lista = Int8Array.from(pares);
  PAREJAS.set(clave, lista);
  return lista;
}

/** Número de parejas entre las que puede pasar la mutación (3 con el reparto de tres cifras). */
export function numeroDeParejas(p) {
  return parejasDe(p.tiposAtaque === 'dos', p.caracteristicaNeutra === 'si', p.carrona === 'si').length / 2;
}

const CIFRAS = new Float64Array(6); // ataque, defensa, ataque2, defensa2, neutra, carronero de la cría que nace

/**
 * Capacidades de la cría `j` del organismo `i`, con el generador `est` (el del
 * mundo, ya volcado). Se llama solo con `capacidades` distinto de «no».
 *
 * Mutación del reparto: se elige al azar una pareja de capacidades (de las que
 * haya: 3 parejas con tres cifras, 6 con cuatro, 10 con cinco, 15 con seis) y se
 * pasan `sigmaCapacidades · N(0,1)` unidades de una a la otra. La suma no
 * cambia. Si una de las dos fuera a quedar por debajo de 0, rebota hacia dentro.
 * Sin selección, el reparto acabaría uniforme sobre todas las combinaciones
 * (media 100 / número de cifras cada una): lo que se aparte de eso es selección.
 *
 * Con `parentesco` en «sí», además: el gen de parentesco de la cría es el del
 * progenitor con un bit cambiado, elegido al azar, y su umbral es el del
 * progenitor más `sigmaUmbralParentesco · N(0,1)`, rebotando en 0 y en 33.
 *
 * Con `eleccionAtaque` en «hereditaria», la preferencia por el ataque 1 es la del
 * progenitor más `sigmaProbAtaque1 · N(0,1)`, rebotando en 0 y en 1.
 */
export function nacerConCapacidades(mundo, i, j, est) {
  const p = mundo.p;
  const v = CIFRAS;
  v[0] = mundo.ataque[i];
  v[1] = mundo.defensa[i];
  v[2] = mundo.ataque2[i];
  v[3] = mundo.defensa2[i];
  v[4] = mundo.neutra[i];
  v[5] = mundo.carronero === null ? 0 : mundo.carronero[i];
  let f = TOTAL_CAPACIDADES - v[0] - v[1] - v[2] - v[3] - v[4] - v[5];
  if (f < 0) f = 0;

  const pares = parejasDe(p.tiposAtaque === 'dos', p.caracteristicaNeutra === 'si', p.carrona === 'si');
  const pareja = Math.floor((entero32(est) / DOS32) * (pares.length >> 1));
  const u1 = (entero32(est) + 1) / (DOS32 + 1);
  const u2 = entero32(est) / DOS32;
  const radio = Math.sqrt(-2 * Math.log(u1));
  const z0 = radio * Math.cos(DOS_PI * u2);
  const z1 = radio * Math.sin(DOS_PI * u2);
  const paso = p.sigmaCapacidades * z0;
  const una = pares[2 * pareja];
  const otra = pares[2 * pareja + 1];
  if (otra < 0) {            // una cifra ↔ fotosíntesis
    v[una] = rebotar(v[una] + paso, v[una] + f);
  } else {                   // entre dos cifras que no son la fotosíntesis
    const suma = v[una] + v[otra];
    v[una] = rebotar(v[una] + paso, suma);
    v[otra] = suma - v[una];
  }
  f = TOTAL_CAPACIDADES - v[0] - v[1] - v[2] - v[3] - v[4] - v[5];
  if (f < 0) f = 0;
  mundo.ataque[j] = v[0];
  mundo.defensa[j] = v[1];
  mundo.ataque2[j] = v[2];
  mundo.defensa2[j] = v[3];
  mundo.neutra[j] = v[4];
  if (mundo.carronero !== null) mundo.carronero[j] = v[5];
  mundo.fotosintesis[j] = f;

  if (p.parentesco === 'si') {
    const bit = entero32(est) >>> 27; // 0..31
    mundo.parentesco[j] = (mundo.parentesco[i] ^ (1 << bit)) >>> 0;
    mundo.umbralParentesco[j] = rebotar(mundo.umbralParentesco[i] + p.sigmaUmbralParentesco * z1, UMBRAL_PARENTESCO_MAX);
  } else {
    mundo.parentesco[j] = mundo.parentesco[i];
    mundo.umbralParentesco[j] = mundo.umbralParentesco[i];
  }

  if (p.tiposAtaque === 'dos' && p.eleccionAtaque === 'hereditaria') {
    const w1 = (entero32(est) + 1) / (DOS32 + 1);
    const w2 = entero32(est) / DOS32;
    const z = Math.sqrt(-2 * Math.log(w1)) * Math.cos(DOS_PI * w2);
    mundo.preferenciaAtaque1[j] = rebotar(mundo.preferenciaAtaque1[i] + p.sigmaProbAtaque1 * z, 1);
  } else {
    mundo.preferenciaAtaque1[j] = mundo.preferenciaAtaque1[i];
  }
}
