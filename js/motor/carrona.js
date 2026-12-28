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
// Además lleva anotaciones que solo sirven para medir, y no cambian nada ni gastan azar:
//   - por organismo, lo que ha ingresado en su vida por la luz, por la caza y por la carroña, un
//     número propio y una marca que se hereda;
//   - de quién es la carroña de cada casilla: qué parte es de comidos (`parteCaza`), qué parte
//     de comidos por alguien de G alta (`parteAltos`), y qué parte dejó cada uno de los que se
//     han comido a alguien ahí (`parteAutor`, con su número en `autor`; se apuntan 8 por casilla,
//     y si llega otro se borra el que menos tenga, cuya parte pasa a `parteDudosa`). Al comer y al
//     descomponerse no cambian las partes, porque se va de todo por igual;
//   - con eso, por organismo, lo que ha comido de presas propias seguras (`propiaDe`), de presas
//     de las que ya no se sabe quién las mató (`dudosaDe`), de comidos en general (`restosDe`) y de comidos por alguien de G alta
//     (`altosDe`). La carroña de presas propias está entre propiaDe y propiaDe + dudosaDe.

import { entero32 } from './azar.js';

const DOS32 = 4294967296;
/** Por debajo de esta energía, la carroña de una casilla se da por descompuesta del todo. */
const RESTO_MINIMO = 1e-6;

/** Desde esta cifra carroñera se cuenta a alguien como «de G alta». Solo para las anotaciones. */
export const G_ALTA = 25;

/** Arrays con un dato por organismo. `carronero` es un gen; los demás son anotaciones. */
const INGRESOS = ['luzGanada', 'cazaDe', 'carronaDe', 'propiaDe', 'dudosaDe', 'restosDe', 'altosDe'];
export const CAMPOS_CARRONA = ['carronero', ...INGRESOS, 'marcaCarrona', 'numeroCarrona'];
/** Arrays con un dato por casilla: de quién es la carroña que hay. */
const CAMPOS_CASILLA = ['parteCaza', 'parteAltos', 'parteDudosa'];
/** Y estos, con un dato por cada uno de los AUTORES que se apuntan en cada casilla. */
const CAMPOS_AUTOR = ['parteAutor', 'autor'];
const AUTORES = 8;

// La casilla propia y las 8 vecinas (fila, columna).
const DF = Int32Array.of(0, -1, -1, -1, 0, 0, 1, 1, 1);
const DC = Int32Array.of(0, -1, 0, 1, -1, 1, -1, 0, 1);

/** Reserva en el mundo lo que hace falta (lo llama crearMundo). */
export function prepararCarrona(mundo) {
  mundo.carrona = new Float64Array(mundo.n * mundo.m);
  for (const c of CAMPOS_CASILLA) mundo[c] = new Float64Array(mundo.n * mundo.m);
  for (const c of CAMPOS_AUTOR) mundo[c] = new Float64Array(AUTORES * mundo.n * mundo.m);
  for (const c of CAMPOS_CARRONA) mundo[c] = new Float64Array(mundo.capacidad);
  mundo.numerosCarrona = 0; // el último número repartido; el 0 no es de nadie
}

/** Datos de un organismo recién colocado (no nacido de otro). */
export function ponerCarrona(mundo, i, genes) {
  mundo.carronero[i] = genes.carronero ?? 0;
  for (const c of INGRESOS) mundo[c][i] = 0;
  mundo.marcaCarrona[i] = 0;
  mundo.numeroCarrona[i] = ++mundo.numerosCarrona;
}

/** Anotaciones de la cría `j` de `i`: ingresos a cero y la marca del progenitor. El gen lo pone nacerConCapacidades. */
export function nacerConCarrona(mundo, i, j) {
  for (const c of INGRESOS) mundo[c][j] = 0;
  mundo.marcaCarrona[j] = mundo.marcaCarrona[i];
  mundo.numeroCarrona[j] = ++mundo.numerosCarrona;
}

/** Al compactar, el organismo `u` pasa al hueco. */
export function moverCarrona(mundo, hueco, u) {
  for (const c of CAMPOS_CARRONA) mundo[c][hueco] = mundo[c][u];
}

/**
 * Muere alguien en `celda` con `energia` sin aprovechar: una parte de ella y de su cuerpo queda
 * ahí. `quien` es el que se lo ha comido, o -1 si ha muerto de otra cosa.
 */
export function dejarCarrona(mundo, celda, energia, quien = -1) {
  const queda = mundo.p.fraccionCarrona * ((energia > 0 ? energia : 0) + mundo.p.cuerpoCarrona);
  if (!(queda > 0)) return;
  // Anotación: de quién es la mezcla que queda en la casilla.
  const habia = mundo.carrona[celda];
  const vieja = habia / (habia + queda);
  const nueva = quien < 0 ? 0 : 1 - vieja;
  mundo.parteCaza[celda] = mundo.parteCaza[celda] * vieja + nueva;
  mundo.parteAltos[celda] = mundo.parteAltos[celda] * vieja + (quien >= 0 && mundo.carronero[quien] >= G_ALTA ? nueva : 0);
  mundo.parteDudosa[celda] *= vieja;
  const { parteAutor, autor } = mundo;
  const primero = AUTORES * celda;
  let sitio = primero; // el suyo si ya está; si no, el de menos parte
  for (let a = primero; a < primero + AUTORES; a++) {
    parteAutor[a] *= vieja;
    if (quien >= 0 && autor[sitio] !== mundo.numeroCarrona[quien] && (autor[a] === mundo.numeroCarrona[quien] || parteAutor[a] < parteAutor[sitio])) sitio = a;
  }
  if (quien >= 0) {
    if (autor[sitio] !== mundo.numeroCarrona[quien]) {
      mundo.parteDudosa[celda] += parteAutor[sitio];
      parteAutor[sitio] = 0;
      autor[sitio] = mundo.numeroCarrona[quien];
    }
    parteAutor[sitio] += nueva;
  }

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
  // Con s = 2, 2,5 y 3 se multiplica a mano: Math.pow es mucho más lento.
  let come = hay * (s === 1 ? g : s === 2 ? g * g : s === 2.5 ? g * g * Math.sqrt(g) : s === 3 ? g * g * g : Math.pow(g, s));
  if (come > C - E) come = C - E;
  if (!(come > 0)) return E;
  mundo.carrona[celda] = come < hay ? hay - come : 0;
  mundo.cont.ingresoCarrona += come;
  mundo.carronaDe[i] += come;
  // Anotación: de quién era lo que ha comido.
  const deCaza = mundo.parteCaza[celda];
  if (deCaza > 0) {
    mundo.restosDe[i] += come * deCaza;
    mundo.altosDe[i] += come * mundo.parteAltos[celda];
    mundo.dudosaDe[i] += come * mundo.parteDudosa[celda];
    const yo = mundo.numeroCarrona[i];
    for (let a = AUTORES * celda; a < AUTORES * (celda + 1); a++) if (mundo.autor[a] === yo) { mundo.propiaDe[i] += come * mundo.parteAutor[a]; break; }
  }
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
  for (let i = 0; i < mundo.N; i++) {
    const [propia, dudosa, restos, altos, todo] = [mundo.propiaDe[i], mundo.dudosaDe[i], mundo.restosDe[i], mundo.altosDe[i], mundo.carronaDe[i]];
    const tol = 1e-7 * Math.max(1, todo);
    if (propia + dudosa > restos + tol || altos > restos + tol || restos > todo + tol) { fallos.push(`organismo ${i}: la carroña que ha comido no cuadra (${propia}, ${dudosa}, ${altos}, ${restos}, ${todo})`); break; }
  }
  const { carronaGenerada: g, ingresoCarrona: c, carronaDescompuesta: d } = mundo.cont;
  const hay = carronaTotal(mundo);
  if (Math.abs(g - c - d - hay) > 1e-7 * Math.max(1, g)) fallos.push(`la carroña no cuadra: ${g} generada, ${c} comida, ${d} descompuesta y ${hay} en el tablero`);
  return fallos;
}

/** Lo que hay que guardar con la simulación. */
export function estadoDeCarrona(mundo) {
  const e = { casillas: mundo.carrona.slice(), numeros: mundo.numerosCarrona };
  for (const c of [...CAMPOS_CASILLA, ...CAMPOS_AUTOR]) e[c] = mundo[c].slice();
  for (const c of CAMPOS_CARRONA) e[c] = mundo[c].slice(0, mundo.N);
  return e;
}
export function restaurarCarrona(mundo, e) {
  mundo.carrona.set(e.casillas);
  mundo.numerosCarrona = e.numeros;
  for (const c of [...CAMPOS_CASILLA, ...CAMPOS_AUTOR]) mundo[c].set(e[c]);
  for (const c of CAMPOS_CARRONA) mundo[c].set(e[c]);
}
