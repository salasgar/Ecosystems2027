// Carroña (experimento 28): los muertos se quedan en el tablero y se pueden comer.
//
// Con `carrona` = «no» nada de este archivo interviene: ni se gasta azar ni cambia nada.
// Con «si»:
//   - Cada casilla guarda energía en forma de carroña, aparte del organismo que haya en ella.
//   - Al morir alguien, queda en su casilla la parte `fraccionCarrona` de dos cosas: la reserva
//     que nadie ha aprovechado (toda si muere al azar; si se lo comen, lo que no gana quien se
//     lo come, que gana lo mismo que sin carroña; nada si muere de hambre) y su cuerpo
//     (`cuerpoCarrona`, igual para todos, 0 por defecto). El cuerpo lo pagó su progenitor: es
//     parte del coste fijo de criar, que sin carroña se pierde.
//   - En cada ciclo, cada casilla pierde la parte `descomposicion` de su carroña.
//   - Comerla es una cifra más del reparto de 100 unidades (`carronero`, G): se le quita a la
//     fotosíntesis, al ataque o a la defensa, y muta como ellas (capacidades.js). En cada
//     ciclo, después de atacar, quien tiene G > 0 prueba una casilla al azar entre la suya y
//     las 8 vecinas y se come la parte (G/100)^`exponenteCarronero` de la carroña que haya,
//     sin pasar de su capacidad. De la luz se recibe la parte F/100; esto es lo mismo con otro
//     recurso. No hay carroñeros definidos de antemano.
//
// Además lleva cuatro anotaciones por organismo, que solo sirven para medir: lo que ha
// ingresado en su vida por la luz, por la caza y por la carroña, y una marca que se hereda.

import { entero32 } from './azar.js';

const DOS32 = 4294967296;
/** Por debajo de esta energía, la carroña de una casilla se da por descompuesta del todo. */
const RESTO_MINIMO = 1e-6;

/** Arrays con un dato por organismo. `carronero` es un gen; los demás son anotaciones. */
export const CAMPOS_CARRONA = ['carronero', 'luzDe', 'cazaDe', 'carronaDe', 'marcaCarrona'];

// La casilla propia y las 8 vecinas (fila, columna).
const DF = Int32Array.of(0, -1, -1, -1, 0, 0, 1, 1, 1);
const DC = Int32Array.of(0, -1, 0, 1, -1, 1, -1, 0, 1);

/** Reserva en el mundo lo que hace falta (lo llama crearMundo). */
export function prepararCarrona(mundo) {
  mundo.carrona = new Float64Array(mundo.n * mundo.m);
  for (const c of CAMPOS_CARRONA) mundo[c] = new Float64Array(mundo.capacidad);
}

/** Datos de un organismo recién colocado (no nacido de otro). */
export function ponerCarrona(mundo, i, genes) {
  mundo.carronero[i] = genes.carronero ?? 0;
  mundo.luzDe[i] = 0;
  mundo.cazaDe[i] = 0;
  mundo.carronaDe[i] = 0;
  mundo.marcaCarrona[i] = 0;
}

/** Anotaciones de la cría `j` de `i`: ingresos a cero y la marca del progenitor. El gen lo pone nacerConCapacidades. */
export function nacerConCarrona(mundo, i, j) {
  mundo.luzDe[j] = 0;
  mundo.cazaDe[j] = 0;
  mundo.carronaDe[j] = 0;
  mundo.marcaCarrona[j] = mundo.marcaCarrona[i];
}

/** Al compactar, el organismo `u` pasa al hueco. */
export function moverCarrona(mundo, hueco, u) {
  mundo.carronero[hueco] = mundo.carronero[u];
  mundo.luzDe[hueco] = mundo.luzDe[u];
  mundo.cazaDe[hueco] = mundo.cazaDe[u];
  mundo.carronaDe[hueco] = mundo.carronaDe[u];
  mundo.marcaCarrona[hueco] = mundo.marcaCarrona[u];
}

/** Muere alguien en `celda` con `energia` sin aprovechar: una parte de ella y de su cuerpo queda ahí. */
export function dejarCarrona(mundo, celda, energia) {
  const queda = mundo.p.fraccionCarrona * ((energia > 0 ? energia : 0) + mundo.p.cuerpoCarrona);
  if (!(queda > 0)) return;
  mundo.carrona[celda] += queda;
  mundo.cont.carronaGenerada += queda;
}

/** Descomposición de un ciclo en todo el tablero. No gasta azar. */
export function descomponer(mundo) {
  const { carrona } = mundo;
  const parte = mundo.p.descomposicion;
  let perdida = 0;
  for (let c = 0; c < carrona.length; c++) {
    const x = carrona[c];
    if (x === 0) continue;
    const pierde = x < RESTO_MINIMO ? x : x * parte;
    carrona[c] = x - pierde;
    perdida += pierde;
  }
  mundo.cont.carronaDescompuesta += perdida;
}

/**
 * El organismo `i` (casilla fila `f`, columna `c`; reserva `E`, capacidad `C`) prueba una
 * casilla al azar entre la suya y las 8 vecinas y come de su carroña. Gasta siempre un número
 * de `est`, haya carroña o no. Devuelve su reserva.
 */
export function comerCarrona(mundo, i, f, c, E, C, est) {
  const k = Math.floor((entero32(est) / DOS32) * 9);
  const vf = f + DF[k];
  if (vf < 0 || vf >= mundo.m) return E;
  const n = mundo.n;
  let vc = c + DC[k];
  if (vc < 0) vc += n;
  else if (vc >= n) vc -= n;
  const celda = vf * n + vc;
  const hay = mundo.carrona[celda];
  if (hay === 0) return E;
  const s = mundo.p.exponenteCarronero;
  const g = 0.01 * mundo.carronero[i];
  // Con s = 2 y s = 3 se multiplica a mano: Math.pow es mucho más lento.
  let come = hay * (s === 1 ? g : s === 2 ? g * g : s === 3 ? g * g * g : Math.pow(g, s));
  if (come > C - E) come = C - E;
  if (!(come > 0)) return E;
  mundo.carrona[celda] = come < hay ? hay - come : 0;
  mundo.cont.ingresoCarrona += come;
  mundo.carronaDe[i] += come;
  return E + come;
}

/** Energía que hay en el tablero en forma de carroña. */
export function carronaTotal(mundo) {
  return mundo.carrona === null ? 0 : mundo.carrona.reduce((a, b) => a + b, 0);
}

/** Fallos de coherencia (para comprobarInvariantes). */
export function fallosDeCarrona(mundo) {
  const fallos = [];
  for (let c = 0; c < mundo.carrona.length; c++) if (!(mundo.carrona[c] >= 0)) { fallos.push(`casilla ${c}: carroña ${mundo.carrona[c]}`); break; }
  for (let i = 0; i < mundo.N; i++) if (!(mundo.carronero[i] >= 0 && mundo.carronero[i] <= 100 + 1e-9)) { fallos.push(`organismo ${i}: carroñero ${mundo.carronero[i]}`); break; }
  const { carronaGenerada: g, ingresoCarrona: c, carronaDescompuesta: d } = mundo.cont;
  const hay = carronaTotal(mundo);
  if (Math.abs(g - c - d - hay) > 1e-7 * Math.max(1, g)) fallos.push(`la carroña no cuadra: ${g} generada, ${c} comida, ${d} descompuesta y ${hay} en el tablero`);
  return fallos;
}

/** Lo que hay que guardar con la simulación. */
export function estadoDeCarrona(mundo) {
  const e = { casillas: mundo.carrona.slice() };
  for (const c of CAMPOS_CARRONA) e[c] = mundo[c].slice(0, mundo.N);
  return e;
}
export function restaurarCarrona(mundo, e) {
  mundo.carrona.set(e.casillas);
  for (const c of CAMPOS_CARRONA) mundo[c].set(e[c]);
}
