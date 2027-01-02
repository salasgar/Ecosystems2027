// Cromosoma circular (experimento 8).
//
// Con el parámetro `cromosoma` en «no» (por defecto), nada de este archivo
// interviene, no se gasta ni un número al azar y el motor hace lo mismo que
// antes, número a número.
//
// Con «si», cada organismo lleva un cromosoma circular de `longitudCromosoma`
// letras (0 a 4). Sus capacidades no se heredan como cifras: se LEEN del
// cromosoma. Una capacidad existe si en algún lugar del cromosoma aparece su
// código (4 letras), y su nivel depende de cuántas de las 13 letras siguientes
// coinciden con su secuencia de nivel (ver `nivelDe`). Lo que se hereda y muta
// son las letras.
//
// Siempre hay dos capacidades:
//   fotosíntesis  la cifra `fotosintesis` del experimento 6 pasa a valer
//                 100 · nivel / 14: de la luz se recibe esa parte. Sin el código
//                 (nivel 0), no se recibe luz.
//   sin efecto    la cifra `neutra`, 100 · nivel / 14. No hace nada: es la vara
//                 de medir. Tiene las mismas letras que la fotosíntesis en otro
//                 orden, así que es igual de probable que aparezca por azar.
// Y otras cuatro que se encienden por separado (apagadas, todo va como con las
// dos de arriba, número a número):
//   ataque y defensa (`ataqueCromosoma`)   las cifras `ataque` y `defensa` del
//                 experimento 6 valen 100 · nivel / 14, y el combate es el de
//                 allí (capacidades.js, intentarAtaque). Apagadas, valen 0 en
//                 todos: nadie ataca a nadie. Puede haber hasta cuatro tipos de
//                 ataque (`tiposAtaqueCromosoma`), cada uno con su defensa: son
//                 otras dos capacidades por tipo, y la defensa de un tipo solo
//                 sirve contra el ataque de ese tipo.
//   movilidad (`movilidadCromosoma`)       la velocidad del organismo (el gen
//                 `vel` de siempre) vale `velocidadCromosoma` · nivel / 14, y
//                 se mueve y paga por ello como cualquier errante.
//   reproducción (`reproduccionCromosoma`) quien pasa de su umbral de
//                 reproducción solo intenta criar, en cada ciclo, con una
//                 probabilidad que va de `probCriaSinCodigo` (nivel 0) a 1
//                 (nivel 14). Apagada, lo intenta siempre, como hasta ahora.
// Y otras cuatro para un tablero que no es igual en todas partes (apagadas con
// `toxicos` = 0 y `nutrientes` = 0, que es como están por defecto):
//   resistencia al tóxico 1 y al 2 (`toxicos`)   el tóxico 1 está en la mitad
//                 este del tablero y el 2, en la mitad sur. Estar en una casilla
//                 con un tóxico cuesta `costeToxico` · (1 − nivel / 14) por ciclo.
//   absorción del nutriente 1 y del 2 (`nutrientes`)   el nutriente 1 está en la
//                 mitad oeste y el 2, en la mitad norte. Estar en una casilla con
//                 un nutriente da `gananciaNutriente` · nivel / 14 por ciclo.
// Y otras cinco que ponen en el cromosoma lo que, sin ellas, es un gen aparte o igual
// para todos (cada una con su opción, apagadas por defecto; ver GENES_LEIDOS). Van en
// línea recta de un valor sin el código a otro con las 17 letras:
//   almacenamiento (`almacenCromosoma`)    la reserva máxima, el gen `cap`.
//   umbral (`umbralCromosoma`)             la energía a partir de la que cría, `umbral`.
//   dote (`reservaCromosoma`)              la energía que da a cada cría, `reserva`.
//   distancia (`distanciaCromosoma`)       a cuántas casillas nacen sus crías, `distCria`.
//   longevidad (`longevidadCromosoma`)     por cuánto se multiplica su riesgo de morir
//                 al azar: de 1 sin el código a `riesgoNivelMaximo`.
// Todas tienen las mismas letras que la fotosíntesis en otro orden, salvo las tres
// últimas, que no caben con las mismas cuatro en el código (ver `secuenciaDeGen`).
// Ninguna cuesta energía por tenerla: lo que cuesta es el sitio que ocupa en el
// cromosoma (y, si acaso, lo de siempre: una reserva mayor paga `costeCapacidad`).
//
// Si una capacidad tiene varias copias, cuenta la de más nivel; con `copiasGen` en
// «suma» (experimento 18), se suman las que no comparten letras (ver `nivelSumado`).
//
// Con el ataque encendido se puede encender también el gen de parentesco del
// experimento 6 (`parentesco`): nadie ataca a quien tenga un grado de parentesco
// menor que su umbral. La cadena y el umbral se heredan aparte: no se leen del
// cromosoma ni ocupan sitio en él. Apagado, no se gasta ni un número al azar.
//
// La cría puede llevar parte del cromosoma de otro organismo (experimento 23, reproducción
// sexual; ver sexo.js), y las secuencias de la tabla pueden cambiar con los años (ver
// ambiente.js). Las dos cosas están apagadas por defecto.
//
// La longitud puede cambiar (experimento 19). Con `mutacionLongitudCiclo` mayor que
// 0, cada organismo vivo tiene en cada ciclo esa probabilidad de que se le inserte
// una letra al azar o se le borre una de las suyas (la mitad de las veces cada cosa),
// tenga las letras que tenga. Le cambia a él, en vida, y lo heredan sus crías.
// `mutacionLongitud` es la regla con la que se hicieron las primeras corridas: solo
// al nacer, y con una probabilidad por letra. Y con `costeLetra` mayor que 0, cada
// letra cuesta esa energía por ciclo. Con los tres a 0 (por defecto) todos tienen
// `longitudCromosoma` letras, gratis, y no se gasta ni un número al azar.
//
// Aquí está lo que ocurre pocas veces (sembrar, nacer, clonar, medir). En el
// bucle de ciclo.js solo hay dos enganches: el nacimiento y la compactación.

import { crearAzar, entero32, geometrica } from './azar.js';
import { rebotar, BITS_PARENTESCO, UMBRAL_PARENTESCO_MAX } from './capacidades.js';
import { prepararSexo, leerSexo, copiarSexo, probSexoLeida, cruzar } from './sexo.js';
import { prepararAmbiente } from './ambiente.js';

/** Letras del código genético: 0, 1, 2, 3 y 4. */
export const LETRAS = 5;
/**
 * Frecuencia de cada letra, al sembrar y al mutar (las de la nota «Código
 * genético multifunción»): el 40 % de las veces sale un 0, el 30 % un 1…
 */
export const FRECUENCIAS = [0.40, 0.30, 0.20, 0.09, 0.01];
/** Letras del código que identifica una capacidad. */
export const LARGO_CODIGO = 4;
/** Letras de la secuencia de nivel, que van detrás del código. */
export const LARGO_NIVEL = 13;
/** Nivel de una capacidad cuando coinciden las 17 letras: 1 por el código y 1 por cada letra de nivel. */
export const NIVEL_MAXIMO = 1 + LARGO_NIVEL;
/** Letras que tiene como poco un cromosoma cuya longitud cambia: las del código, para que quepa uno. */
export const LARGO_MINIMO = LARGO_CODIGO;
/** Cuando la prima por letra acertada baja de aquí (a la séptima letra fallada), se deja de contar. */
export const PRIMA_MINIMA = 0.01;
/** Cifra (de 0 a 100, como las del experimento 6) que corresponde a un nivel. */
export const CIFRA_POR_NIVEL = 100 / NIVEL_MAXIMO;

const DOS32 = 4294967296;
// Cortes acumulados de las frecuencias, sobre 2^32.
const CORTE0 = FRECUENCIAS[0] * DOS32;
const CORTE1 = (FRECUENCIAS[0] + FRECUENCIAS[1]) * DOS32;
const CORTE2 = (FRECUENCIAS[0] + FRECUENCIAS[1] + FRECUENCIAS[2]) * DOS32;
const CORTE3 = (FRECUENCIAS[0] + FRECUENCIAS[1] + FRECUENCIAS[2] + FRECUENCIAS[3]) * DOS32;

/** Una letra al azar, con las frecuencias de arriba (un número del generador). */
export function letraAlAzar(est) {
  const u = entero32(est);
  return u < CORTE0 ? 0 : u < CORTE1 ? 1 : u < CORTE2 ? 2 : u < CORTE3 ? 3 : 4;
}

/** Texto ('10241023…') → letras. */
export function letrasDeTexto(texto) {
  const v = new Uint8Array(texto.length);
  for (let k = 0; k < texto.length; k++) {
    const letra = texto.charCodeAt(k) - 48;
    if (!(letra >= 0 && letra < LETRAS)) throw new Error(`Letra no válida en el cromosoma: «${texto[k]}»`);
    v[k] = letra;
  }
  return v;
}

/** Letras → texto. `desde` y `largo` permiten sacar un trozo de un array mayor. */
export function textoDeLetras(letras, desde = 0, largo = letras.length - desde) {
  let s = '';
  for (let k = 0; k < largo; k++) s += letras[desde + k];
  return s;
}

// ---------------------------------------------------------------------------
// La tabla del código: qué secuencia tiene cada capacidad
// ---------------------------------------------------------------------------

// Las de la nota. La fotosíntesis es su «fotosíntesis tipo F1»: 1024 1023100201103.
// La capacidad sin efecto lleva las mismas letras en otro orden (código 4012 y nivel
// 0130211002031), elegido de modo que ningún código aparezca dentro de la otra
// secuencia, ni al derecho ni al revés: así tener una no da ni quita la otra.
const TABLA_NOTA = { fotosintesis: '10241023100201103', neutra: '40120130211002031' };

/** Si `codigo` (4 letras) aparece en algún lugar de `secuencia` o de su inversa (sin dar la vuelta). */
function contiene(secuencia, codigo) {
  const n = secuencia.length;
  const k = codigo.length;
  for (let i = 0; i + k <= n; i++) {
    let directo = true;
    let inverso = true;
    for (let j = 0; j < k; j++) {
      if (secuencia[i + j] !== codigo[j]) directo = false;
      if (secuencia[n - 1 - i - j] !== codigo[j]) inverso = false;
    }
    if (directo || inverso) return true;
  }
  return false;
}

/**
 * Capacidades que se leen del cromosoma, en el orden de la tabla del código. Las
 * dos primeras están siempre; las otras, según los parámetros (ver `activas`).
 */
export const CAPACIDADES_CROMOSOMA = ['fotosintesis', 'neutra', 'ataque', 'defensa', 'movilidad', 'reproduccion',
  'toxico1', 'toxico2', 'nutriente1', 'nutriente2',
  'ataque2', 'defensa2', 'ataque3', 'defensa3', 'ataque4', 'defensa4',
  'almacen', 'umbral', 'reserva', 'distancia', 'longevidad'];
// Las que se añaden a las dos de siempre. Su secuencia se sortea después de las otras
// dos y con un generador propio de cada una, así que añadirlas no cambia las de antes.
const EXTRAS = ['ataque', 'defensa', 'movilidad', 'reproduccion', 'toxico1', 'toxico2', 'nutriente1', 'nutriente2',
  'ataque2', 'defensa2', 'ataque3', 'defensa3', 'ataque4', 'defensa4',
  'almacen', 'umbral', 'reserva', 'distancia', 'longevidad'];
/**
 * Capacidades que dan valor a un gen: con la `opcion` encendida, el `campo` del
 * organismo no se hereda como cifra, sino que va en línea recta del parámetro `sin`
 * (sin el código) al parámetro `maximo` (nivel 14). `sin` puede ser un número fijo.
 */
export const GENES_LEIDOS = [
  { nombre: 'almacen', opcion: 'almacenCromosoma', campo: 'cap', sin: 'almacenSinCodigo', maximo: 'almacenNivelMaximo' },
  { nombre: 'umbral', opcion: 'umbralCromosoma', campo: 'umbral', sin: 'umbralSinCodigo', maximo: 'umbralNivelMaximo' },
  { nombre: 'reserva', opcion: 'reservaCromosoma', campo: 'reserva', sin: 'reservaSinCodigo', maximo: 'reservaNivelMaximo' },
  { nombre: 'distancia', opcion: 'distanciaCromosoma', campo: 'distCria', sin: 'distanciaSinCodigo', maximo: 'distanciaNivelMaximo' },
  { nombre: 'longevidad', opcion: 'longevidadCromosoma', campo: 'riesgo', sin: 1, maximo: 'riesgoNivelMaximo' },
];
/** Nombre de la capacidad de ataque (y de la de defensa) de cada tipo, hasta cuatro; el primero no lleva número. */
export const ATAQUES = ['ataque', 'ataque2', 'ataque3', 'ataque4'];
export const DEFENSAS = ['defensa', 'defensa2', 'defensa3', 'defensa4'];
/** Cuántas sustancias de cada clase puede haber como mucho. */
export const MAX_SUSTANCIAS = 2;
const BARAJAS_EXTRA = 200; // intentos de barajar las letras de la fotosíntesis antes de sortear la secuencia

/** Capacidades del cromosoma que están encendidas con los parámetros `p`, en el orden de la tabla. */
export function activas(p) {
  const lista = ['fotosintesis', 'neutra'];
  if (p.ataqueCromosoma === 'si') lista.push('ataque', 'defensa');
  if (p.movilidadCromosoma === 'si') lista.push('movilidad');
  if (p.reproduccionCromosoma === 'si') lista.push('reproduccion');
  for (let k = 1; k <= p.toxicos; k++) lista.push(`toxico${k}`);
  for (let k = 1; k <= p.nutrientes; k++) lista.push(`nutriente${k}`);
  for (let k = 1; k < tiposDeAtaque(p); k++) lista.push(ATAQUES[k], DEFENSAS[k]);
  for (const g of GENES_LEIDOS) if (p[g.opcion] === 'si') lista.push(g.nombre);
  if (p.sexo === 'gen') lista.push('sexo'); // experimento 23 (sexo.js)
  return lista;
}

/** Cuántos tipos de ataque se leen del cromosoma con los parámetros `p`: de 0 (sin ataque) a 4. */
export function tiposDeAtaque(p) {
  if (p.ataqueCromosoma !== 'si') return 0;
  return p.tiposAtaqueCromosoma ?? 1;
}

/**
 * Qué sustancias hay en la casilla de la fila `f` y la columna `c` de un tablero
 * de `m` filas y `n` columnas: { toxico1, toxico2, nutriente1, nutriente2 }, cada
 * una cantidad: 1 si está entera, 0 si no está. Con `repartoSustancias` =
 * «uniforme» (el control) todas las casillas tienen 0,5 de cada una. Con «zonas»,
 * el tóxico 1 ocupa la mitad este
 * (columnas de n/2 en adelante) y el 2, la mitad sur (filas de m/2 en adelante);
 * el nutriente 1, la mitad oeste, y el 2, la mitad norte. Así, con dos sustancias
 * de una clase el tablero queda en cuatro cuartos: sin ninguna, con la 1, con la
 * 2 y con las dos.
 */
export function sustanciasEn(p, f, c, n, m) {
  if (p.repartoSustancias === 'uniforme') {
    return {
      toxico1: p.toxicos >= 1 ? 0.5 : 0,
      toxico2: p.toxicos >= 2 ? 0.5 : 0,
      nutriente1: p.nutrientes >= 1 ? 0.5 : 0,
      nutriente2: p.nutrientes >= 2 ? 0.5 : 0,
    };
  }
  const este = c >= n / 2;
  const sur = f >= m / 2;
  return {
    toxico1: p.toxicos >= 1 && este ? 1 : 0,
    toxico2: p.toxicos >= 2 && sur ? 1 : 0,
    nutriente1: p.nutrientes >= 1 && !este ? 1 : 0,
    nutriente2: p.nutrientes >= 2 && !sur ? 1 : 0,
  };
}

/**
 * Energía que gana o pierde en un ciclo un organismo con esos niveles (los de
 * `nivelesDe`) en una casilla con esas sustancias (lo que da `sustanciasEn`):
 * luz más nutrientes, menos el gasto de seguir vivo y menos los tóxicos. No
 * cuenta lo que gane cazando ni lo que deje de ganar con la reserva llena: dice
 * solo si ese organismo podría vivir en esa casilla sin comerse a nadie. `letras`
 * son las de su cromosoma, que cuestan si `costeLetra` es mayor que 0.
 */
export function balanceEn(p, niveles, capacidad, hay, letras = p.longitudCromosoma) {
  const nivel = (c) => (niveles[c] ?? 0) / NIVEL_MAXIMO;
  return (p.ganancia / 2) * nivel('fotosintesis')
    + p.gananciaNutriente * (hay.nutriente1 * nivel('nutriente1') + hay.nutriente2 * nivel('nutriente2'))
    - p.mantenimiento - p.costeCapacidad * capacidad - (p.costeLetra > 0 ? p.costeLetra * letras : 0)
    - p.costeToxico * (hay.toxico1 * (1 - nivel('toxico1')) + hay.toxico2 * (1 - nivel('toxico2')));
}

/** Qué parte de su coste (de 0 a 1) tienen los tóxicos el día `dia`: ver `inicioToxicos` y `aniosSubidaToxicos`. */
export function parteDeToxicos(p, dia) {
  const pasados = dia / p.diasPorAnio - p.inicioToxicos;
  if (pasados < 0) return 0;
  return pasados >= p.aniosSubidaToxicos ? 1 : pasados / p.aniosSubidaToxicos;
}

/** Si `una` y `otra` (17 letras cada una) pueden convivir: ningún código aparece dentro de la otra secuencia. */
function compatibles(una, otra) {
  return !contiene(una, otra.subarray(0, LARGO_CODIGO)) && !contiene(otra, una.subarray(0, LARGO_CODIGO));
}

/** Si `codigo` (4 letras) aparece en algún lugar de `secuencia`, leída solo al derecho. */
function contieneAlDerecho(secuencia, codigo) {
  for (let i = 0; i + codigo.length <= secuencia.length; i++) {
    let igual = true;
    for (let j = 0; j < codigo.length && igual; j++) if (secuencia[i + j] !== codigo[j]) igual = false;
    if (igual) return true;
  }
  return false;
}

/** Como `compatibles`, pero mirando las secuencias solo al derecho, que es como las lee el motor. */
function compatiblesAlDerecho(una, otra) {
  return !contieneAlDerecho(una, otra.subarray(0, LARGO_CODIGO)) && !contieneAlDerecho(otra, una.subarray(0, LARGO_CODIGO));
}

// Desde esta posición de EXTRAS (las sustancias y los tipos de ataque 2 a 4), si barajando no
// sale una secuencia que cumpla la regla entera, vale una que la cumpla al derecho.
// Con las letras de la nota hay 24 códigos posibles y cada capacidad gasta el suyo y
// su inverso: con la regla entera solo cabe una capacidad más después de las seis.
const PRIMERA_AL_DERECHO = 4;

/**
 * Secuencia de la capacidad número `indice` de EXTRAS para la tabla `clave`. Son
 * las letras de la fotosíntesis barajadas (las 4 del código entre sí y las 13 del
 * nivel entre sí), de modo que ningún código aparezca dentro de otra secuencia de
 * la tabla, ni al derecho ni al revés: así todas son igual de probables por azar
 * y tener una no da ni quita otra. Si barajando no sale (un código con letras
 * repetidas tiene pocas ordenaciones), las capacidades de las sustancias y las de
 * los tipos de ataque 2 a 4 prueban otras tantas barajas exigiendo la regla solo
 * al derecho, que es como lee el motor. Y si tampoco, se sortea letra a letra, con
 * las frecuencias de las letras. Usa un generador propio.
 */
function secuenciaExtra(clave, indice, foto, anteriores) {
  const est = crearAzar((Math.imul(clave ^ 0x0c0d160, 0x9e3779b1) + 0x7f4a7c15 * (indice + 1)) >>> 0);
  const total = LARGO_CODIGO + LARGO_NIVEL;
  const barajar = (v, desde, hasta) => {
    for (let i = hasta - 1; i > desde; i--) {
      const j = desde + Math.floor((entero32(est) / DOS32) * (i - desde + 1));
      const x = v[i]; v[i] = v[j]; v[j] = x;
    }
  };
  const vale = (v) => anteriores.every((otra) => compatibles(v, otra));
  for (let intento = 0; intento < BARAJAS_EXTRA; intento++) {
    const v = foto.slice();
    barajar(v, 0, LARGO_CODIGO);
    barajar(v, LARGO_CODIGO, total);
    if (vale(v)) return v;
  }
  if (indice >= PRIMERA_AL_DERECHO) {
    const valeAlDerecho = (v) => anteriores.every((otra) => compatiblesAlDerecho(v, otra));
    for (let intento = 0; intento < BARAJAS_EXTRA; intento++) {
      const v = foto.slice();
      barajar(v, 0, LARGO_CODIGO);
      barajar(v, LARGO_CODIGO, total);
      if (valeAlDerecho(v)) return v;
    }
  }
  for (;;) {
    const v = new Uint8Array(total);
    for (let k = 0; k < total; k++) v[k] = letraAlAzar(est);
    if (vale(v)) return v;
  }
}

/**
 * Secuencia de una de las capacidades de GENES_LEIDOS, la número `indice` de la tabla
 * de extras. Con las cuatro letras del código de la nota ya no quedan sitios libres
 * para todas: se prueban los códigos posibles empezando por los que tienen la
 * probabilidad más parecida a la del de la fotosíntesis (los de sus mismas letras,
 * los primeros), y detrás van las 13 letras de nivel de la fotosíntesis barajadas.
 * Vale el primero que cumpla la regla al derecho con todas las anteriores.
 */
function secuenciaDeGen(clave, indice, foto, anteriores) {
  const est = crearAzar((Math.imul(clave ^ 0x0c0d160, 0x9e3779b1) + 0x7f4a7c15 * (indice + 1)) >>> 0);
  const barajar = (v, desde) => {
    for (let i = v.length - 1; i > desde; i--) {
      const j = desde + Math.floor((entero32(est) / DOS32) * (i - desde + 1));
      const x = v[i]; v[i] = v[j]; v[j] = x;
    }
  };
  // Lejanía de cada código: cuántas veces es más o menos probable que el de la fotosíntesis.
  const codigos = [];
  for (let c = 0; c < LETRAS ** LARGO_CODIGO; c++) {
    const codigo = Uint8Array.from({ length: LARGO_CODIGO }, (_, k) => Math.floor(c / LETRAS ** k) % LETRAS);
    const lejania = Math.abs(Math.log(probabilidadDelCodigo(codigo) / probabilidadDelCodigo(foto)));
    codigos.push({ codigo, lejania: Math.round(lejania * 1e9) }); // redondeada: las mismas letras empatan siempre
  }
  barajar(codigos, 0); // los empates, al azar (la ordenación los respeta)
  codigos.sort((a, b) => a.lejania - b.lejania);
  const v = foto.slice();
  for (const { codigo } of codigos) {
    if (anteriores.some((otra) => contieneAlDerecho(otra, codigo))) continue;
    v.set(codigo);
    for (let intento = 0; intento < BARAJAS_EXTRA; intento++) {
      barajar(v, LARGO_CODIGO);
      if (anteriores.every((otra) => compatiblesAlDerecho(v, otra))) return v;
    }
  }
  return secuenciaExtra(clave, indice, foto, anteriores);
}

const TABLAS = new Map();

/**
 * Tabla del código para una `semillaCodigo`: una secuencia de 17 letras (4 de
 * código y 13 de nivel) por cada capacidad de CAPACIDADES_CROMOSOMA.
 *
 * Con 0, la fotosíntesis y la capacidad sin efecto son las de la nota. Con otro
 * valor, se sortean con un generador propio (no toca el del mundo): las 17 letras
 * de la fotosíntesis, con las frecuencias de las letras; la capacidad sin efecto
 * son esas mismas letras barajadas (las 4 del código entre sí y las 13 del nivel
 * entre sí), de modo que ningún código aparezca dentro de la otra secuencia. Si
 * no hay forma (por ejemplo, un código 0000), se sortea otra fotosíntesis.
 *
 * Las demás capacidades (ataque, defensa, movilidad y reproducción) salen
 * después, cada una con su generador (ver `secuenciaExtra`): la fotosíntesis y
 * la capacidad sin efecto de cada tabla son las mismas con ellas que sin ellas.
 */
export function tablaDeCodigo(semillaCodigo) {
  const clave = semillaCodigo >>> 0;
  let tabla = TABLAS.get(clave);
  if (tabla) return tabla;
  if (clave === 0) {
    tabla = { fotosintesis: letrasDeTexto(TABLA_NOTA.fotosintesis), neutra: letrasDeTexto(TABLA_NOTA.neutra) };
  } else {
    const est = crearAzar((clave ^ 0x0c0d160) >>> 0);
    const total = LARGO_CODIGO + LARGO_NIVEL;
    const barajar = (v, desde, hasta) => {
      for (let i = hasta - 1; i > desde; i--) {
        const j = desde + Math.floor((entero32(est) / DOS32) * (i - desde + 1));
        const x = v[i]; v[i] = v[j]; v[j] = x;
      }
    };
    for (;;) {
      const foto = new Uint8Array(total);
      for (let k = 0; k < total; k++) foto[k] = letraAlAzar(est);
      let neutra = null;
      for (let intento = 0; intento < 50 && neutra === null; intento++) {
        const v = foto.slice();
        barajar(v, 0, LARGO_CODIGO);
        barajar(v, LARGO_CODIGO, total);
        if (!contiene(foto, v.subarray(0, LARGO_CODIGO)) && !contiene(v, foto.subarray(0, LARGO_CODIGO))) neutra = v;
      }
      if (neutra !== null) { tabla = { fotosintesis: foto, neutra }; break; }
    }
  }
  const anteriores = [tabla.fotosintesis, tabla.neutra];
  EXTRAS.forEach((nombre, indice) => {
    const sortear = GENES_LEIDOS.some((g) => g.nombre === nombre) ? secuenciaDeGen : secuenciaExtra;
    tabla[nombre] = sortear(clave, indice, tabla.fotosintesis, anteriores);
    anteriores.push(tabla[nombre]);
  });
  TABLAS.set(clave, tabla);
  return tabla;
}

/** Probabilidad de que cuatro letras al azar seguidas sean el código de la secuencia. */
export function probabilidadDelCodigo(secuencia) {
  let prob = 1;
  for (let k = 0; k < LARGO_CODIGO; k++) prob *= FRECUENCIAS[secuencia[k]];
  return prob;
}

// ---------------------------------------------------------------------------
// Leer el cromosoma
// ---------------------------------------------------------------------------

/**
 * Nivel de una capacidad en un cromosoma circular. `letras` es un array en el que
 * el cromosoma ocupa las posiciones `desde` … `desde + L − 1`; `secuencia`, las 17
 * letras de la capacidad.
 *
 * Se lee hacia delante, empezando en cada una de las L posiciones y dando la
 * vuelta al llegar al final. Donde aparece el código (las 4 primeras letras):
 *   - por el código, 1 punto;
 *   - cada una de las 13 letras siguientes que coincide suma la prima, que
 *     empieza valiendo 1;
 *   - cada una que no coincide no suma y deja la prima en la mitad;
 *   - cuando la prima baja de 0,01 (a la séptima letra fallada) se deja de contar.
 * Si el código aparece en varios sitios, vale la copia de más nivel (para sumarlas,
 * `nivelSumado`). Sin el código, el nivel es 0. El máximo es 14.
 */
export function nivelDe(letras, desde, L, secuencia) {
  return mejorCopia(letras, desde, L, secuencia);
}

/** Nivel de la copia que empieza en la posición `i`, o 0 si ahí no está el código. */
function nivelEn(letras, desde, L, secuencia, i) {
  const total = secuencia.length;
  let nivel = 1;
  let prima = 1;
  for (let k = 0; k < total; k++) {
    let pos = i + k;
    while (pos >= L) pos -= L; // como en mejorCopia: puede haber menos letras que en la secuencia
    const acierta = letras[desde + pos] === secuencia[k];
    if (k < LARGO_CODIGO) {
      if (!acierta) return 0;
    } else if (acierta) {
      nivel += prima;
    } else {
      prima /= 2;
      if (prima < PRIMA_MINIMA) break;
    }
  }
  return nivel;
}

/**
 * Las copias de una capacidad en un cromosoma: [{ posicion, nivel }], en el orden
 * en que se leen. Hay una en cada posición en la que aparece el código.
 */
export function copiasDe(letras, desde, L, secuencia) {
  const copias = [];
  for (let i = 0; i < L; i++) {
    if (letras[desde + i] !== secuencia[0]) continue;
    const nivel = nivelEn(letras, desde, L, secuencia, i);
    if (nivel > 0) copias.push({ posicion: i, nivel });
  }
  return copias;
}

/** La mayor suma de niveles de copias que no se pisan, entre las que empiezan en [a, b] (sin dar la vuelta). */
function sumaEnTramo(copias, a, b, largo) {
  const mejores = []; // mejores[k]: la mayor suma con las k + 1 primeras copias del tramo
  const usadas = copias.filter((c) => c.posicion >= a && c.posicion <= b);
  for (let k = 0; k < usadas.length; k++) {
    let q = k - 1;
    while (q >= 0 && usadas[q].posicion + largo > usadas[k].posicion) q--;
    const conElla = usadas[k].nivel + (q >= 0 ? mejores[q] : 0);
    mejores.push(Math.max(k > 0 ? mejores[k - 1] : 0, conElla));
  }
  return mejores.length ? mejores[mejores.length - 1] : 0;
}

/**
 * Nivel de una capacidad cuando las copias se suman (`copiasGen` = «suma»,
 * experimento 18): la suma de los niveles de sus copias, sin pasar de `tope`.
 *
 * Dos copias de la misma capacidad no pueden compartir letras: cada una ocupa sus
 * 17, y si varias se pisan se toman las que den la suma mayor. Sin esa condición,
 * repetir el código seguido saldría más barato que tener el gen entero: 1024 cuatro
 * veces (16 letras) sumaría 16,5. Con una sola copia vale lo mismo que `nivelDe`, y
 * nunca vale menos.
 */
export function nivelSumado(letras, desde, L, secuencia, tope = NIVEL_MAXIMO) {
  const copias = copiasDe(letras, desde, L, secuencia);
  if (copias.length === 0) return 0;
  let suma = copias[0].nivel;
  if (copias.length > 1) {
    const largo = secuencia.length;
    const corte = L - largo; // las copias que empiezan más allá dan la vuelta; como mucho cabe una
    suma = sumaEnTramo(copias, 0, corte, largo);
    for (const c of copias) {
      if (c.posicion > corte) {
        suma = Math.max(suma, c.nivel + sumaEnTramo(copias, c.posicion + largo - L, c.posicion - largo, largo));
      }
    }
  }
  return Math.min(suma, tope);
}

// Capacidades cuyo nivel no pasa de 14 aunque las copias se sumen: la fotosíntesis es
// la parte de la luz que se aprovecha, la reproducción, una probabilidad, y las de las
// sustancias, la parte del tóxico que se resiste o del nutriente que se absorbe. Las cinco de
// GENES_LEIDOS van de un valor a otro: más allá del nivel 14, el riesgo de morir o el umbral
// acabarían siendo negativos. La del sexo es otra probabilidad. La que no hace nada va igual que la fotosíntesis, para que
// siga siendo su vara de medir.
const CON_TOPE = new Set([
  'fotosintesis', 'neutra', 'reproduccion', 'toxico1', 'toxico2', 'nutriente1', 'nutriente2',
  'almacen', 'umbral', 'reserva', 'distancia', 'longevidad', 'sexo',
]);

/** Nivel de la capacidad `nombre` del organismo `i`, leído de su cromosoma con la regla de copias del mundo. */
export function nivelLeido(mundo, i, nombre) {
  const desde = i * mundo.largoCromosoma;
  const n = mundo.letras[i];
  const secuencia = mundo.tablaCodigo[nombre];
  if (!mundo.cromSuma) return nivelDe(mundo.cromosoma, desde, n, secuencia);
  return nivelSumado(mundo.cromosoma, desde, n, secuencia, CON_TOPE.has(nombre) ? NIVEL_MAXIMO : Infinity);
}

let posicionMejor = -1; // dónde empieza la copia de más nivel de la última lectura

function mejorCopia(letras, desde, L, secuencia) {
  const total = secuencia.length;
  const primera = secuencia[0];
  let mejor = 0;
  posicionMejor = -1;
  for (let i = 0; i < L; i++) {
    if (letras[desde + i] !== primera) continue;
    let k = 1;
    for (; k < LARGO_CODIGO; k++) {
      let pos = i + k;
      while (pos >= L) pos -= L; // un cromosoma más corto que la secuencia se lee dando más de una vuelta
      if (letras[desde + pos] !== secuencia[k]) break;
    }
    if (k < LARGO_CODIGO) continue;
    let nivel = 1;
    let prima = 1;
    for (; k < total; k++) {
      let pos = i + k;
      while (pos >= L) pos -= L; // un cromosoma más corto que la secuencia se lee dando más de una vuelta
      if (letras[desde + pos] === secuencia[k]) {
        nivel += prima;
      } else {
        prima /= 2;
        if (prima < PRIMA_MINIMA) break;
      }
    }
    if (nivel > mejor) {
      mejor = nivel;
      posicionMejor = i;
    }
  }
  return mejor;
}

/**
 * Posición del cromosoma en la que empieza la copia de más nivel de una capacidad
 * (la primera, si hay varias con el mismo), o −1 si no tiene el código.
 */
export function posicionDe(letras, desde, L, secuencia) {
  mejorCopia(letras, desde, L, secuencia);
  return posicionMejor;
}

/**
 * Nivel de fotosíntesis por debajo del cual un organismo con un cromosoma de
 * `letras` letras no cubre el gasto de seguir vivo con la luz uniforme.
 */
export function nivelViable(p, capacidad, letras = p.longitudCromosoma) {
  const gasto = p.mantenimiento + p.costeCapacidad * capacidad + (p.costeLetra > 0 ? p.costeLetra * letras : 0);
  return p.ganancia > 0 ? (gasto * NIVEL_MAXIMO) / (p.ganancia / 2) : Infinity;
}

// ---------------------------------------------------------------------------
// El cromosoma de cada organismo del mundo
// ---------------------------------------------------------------------------

/** Si con los parámetros `p` se insertan y borran letras del cromosoma, con cualquiera de las dos reglas. */
export function puedeCambiarLongitud(p) {
  return p.cromosoma === 'si' && (p.mutacionLongitudCiclo > 0 || p.mutacionLongitud > 0);
}

/** Reserva en el mundo el sitio de los cromosomas. Se llama al crear el mundo, solo con `cromosoma` = «si». */
export function prepararCromosomas(mundo) {
  // Sitio que se reserva para cada organismo: si la longitud puede cambiar, el de la mayor permitida.
  mundo.cambiaLongitud = puedeCambiarLongitud(mundo.p);
  const L = mundo.cambiaLongitud ? mundo.p.longitudMaxima : mundo.p.longitudCromosoma;
  mundo.largoCromosoma = L;
  mundo.letras = new Int32Array(mundo.capacidad);        // cuántas letras tiene cada organismo (nunca más de L)
  mundo.cromosoma = new Uint8Array(mundo.capacidad * L); // las letras del organismo i, desde la posición i·L
  mundo.fundador = new Int32Array(mundo.capacidad);       // número del organismo al azar del que desciende
  mundo.nFundadores = 0;                                  // organismos al azar creados hasta ahora
  mundo.tablaCodigo = tablaDeCodigo(mundo.p.semillaCodigo);
  prepararSexo(mundo);     // reproducción sexual (experimento 23); apagada, no hace nada
  prepararAmbiente(mundo); // ambiente que cambia (experimento 23); apagado, no hace nada
  // Las capacidades que se encienden por separado (ver la cabecera).
  const p = mundo.p;
  mundo.cromAtaque = p.ataqueCromosoma === 'si';
  mundo.cromSuma = p.copiasGen === 'suma';
  // Varios tipos de ataque: las cifras de cada tipo, por orden. Los dos primeros usan los
  // campos de siempre; los demás, uno propio. Con un solo tipo, null: todo va como sin ellos.
  const tipos = tiposDeAtaque(p);
  if (tipos > 1) {
    const cifras = (nombres) => nombres.slice(0, tipos).map((nombre, k) => (k < 2 ? mundo[nombre] : new Float64Array(mundo.capacidad)));
    mundo.ataques = cifras(ATAQUES);
    mundo.defensas = cifras(DEFENSAS);
  }
  mundo.cromMovilidad = p.movilidadCromosoma === 'si';
  if (p.reproduccionCromosoma === 'si') {
    mundo.cria = new Float64Array(mundo.capacidad);       // cifra (0 a 100) de la capacidad de reproducirse
    mundo.umbralCria = new Float64Array(mundo.capacidad); // derivado: su probabilidad de intentarlo en un ciclo, por 2^32
  }
  // Genes que se leen del cromosoma: dónde se guarda cada uno y entre qué valores va.
  if (p.longevidadCromosoma === 'si') mundo.riesgo = new Float64Array(mundo.capacidad);
  mundo.genesLeidos = GENES_LEIDOS.filter((g) => p[g.opcion] === 'si').map((g) => {
    const sin = typeof g.sin === 'number' ? g.sin : p[g.sin];
    return { nombre: g.nombre, secuencia: mundo.tablaCodigo[g.nombre], valores: mundo[g.campo], sin, salto: p[g.maximo] - sin };
  });
  // Sustancias repartidas por el tablero. De cada clase que esté encendida se
  // reservan siempre los dos sitios: el de la sustancia que falte se queda a cero.
  const casillas = mundo.n * mundo.m;
  if (p.toxicos > 0) {
    mundo.campoToxico1 = new Float64Array(casillas);  // lo que cuesta por ciclo estar en la casilla sin resistencia
    mundo.campoToxico2 = new Float64Array(casillas);
    mundo.sinResistencia1 = new Float64Array(mundo.capacidad); // de cada organismo: 1 − nivel / 14
    mundo.sinResistencia2 = new Float64Array(mundo.capacidad);
  }
  if (p.nutrientes > 0) {
    mundo.campoNutriente1 = new Float64Array(casillas); // lo que da por ciclo estar en la casilla con el nivel 14
    mundo.campoNutriente2 = new Float64Array(casillas);
    mundo.absorcion1 = new Float64Array(mundo.capacidad);      // de cada organismo: nivel / 14
    mundo.absorcion2 = new Float64Array(mundo.capacidad);
  }
  if (p.toxicos > 0 || p.nutrientes > 0) {
    for (let f = 0; f < mundo.m; f++) {
      for (let c = 0; c < mundo.n; c++) {
        const hay = sustanciasEn(p, f, c, mundo.n, mundo.m);
        const casilla = f * mundo.n + c;
        if (hay.toxico1) mundo.campoToxico1[casilla] = hay.toxico1 * p.costeToxico;
        if (hay.toxico2) mundo.campoToxico2[casilla] = hay.toxico2 * p.costeToxico;
        if (hay.nutriente1) mundo.campoNutriente1[casilla] = hay.nutriente1 * p.gananciaNutriente;
        if (hay.nutriente2) mundo.campoNutriente2[casilla] = hay.nutriente2 * p.gananciaNutriente;
      }
    }
  }
}

/** Valor que da un gen leído del cromosoma (uno de `mundo.genesLeidos`) al organismo `i`. */
function valorDeGen(mundo, i, gen) {
  const nivel = nivelLeido(mundo, i, gen.nombre);
  return gen.sin + (gen.salto * nivel) / NIVEL_MAXIMO;
}

/**
 * Cifra (0 a 100) del nivel que tiene el organismo `i` en un gen leído del cromosoma (uno
 * de `mundo.genesLeidos`). Se saca del valor del gen; si vale lo mismo con cualquier nivel,
 * hay que volver a leer las letras.
 */
export function cifraDeGen(mundo, i, gen) {
  if (gen.salto !== 0) return (100 * (gen.valores[i] - gen.sin)) / gen.salto;
  return CIFRA_POR_NIVEL * nivelLeido(mundo, i, gen.nombre);
}

/** Lee del cromosoma del organismo `i` el ataque y la defensa de los tipos desde el número `desde` (0 es el primero). */
function leerAtaques(mundo, i, desde) {
  if (mundo.ataques === null) return;
  for (let k = desde; k < mundo.ataques.length; k++) {
    mundo.ataques[k][i] = CIFRA_POR_NIVEL * nivelLeido(mundo, i, ATAQUES[k]);
    mundo.defensas[k][i] = CIFRA_POR_NIVEL * nivelLeido(mundo, i, DEFENSAS[k]);
  }
}

/** Copia del organismo `u` al `h` el ataque y la defensa de los tipos desde el número `desde`. */
function copiarAtaques(mundo, h, u, desde) {
  if (mundo.ataques === null) return;
  for (let k = desde; k < mundo.ataques.length; k++) {
    mundo.ataques[k][h] = mundo.ataques[k][u];
    mundo.defensas[k][h] = mundo.defensas[k][u];
  }
}

/**
 * Si el organismo `i` tiene algún ataque de los tipos 2 en adelante. Se llama solo
 * con varios tipos de ataque.
 */
export function tieneOtroAtaque(mundo, i) {
  for (let k = 1; k < mundo.ataques.length; k++) if (mundo.ataques[k][i] > 0) return true;
  return false;
}

/**
 * Lee del cromosoma del organismo `i` lo que tiene que ver con las sustancias: lo
 * que le falta de resistencia a cada tóxico y lo que absorbe de cada nutriente.
 * De una sustancia que no está encendida no se lee nada (su campo es todo ceros).
 */
function leerSustancias(mundo, i) {
  const p = mundo.p;
  if (mundo.sinResistencia1 !== null) {
    mundo.sinResistencia1[i] = 1 - nivelLeido(mundo, i, 'toxico1') / NIVEL_MAXIMO;
    mundo.sinResistencia2[i] = p.toxicos >= 2 ? 1 - nivelLeido(mundo, i, 'toxico2') / NIVEL_MAXIMO : 1;
  }
  if (mundo.absorcion1 !== null) {
    mundo.absorcion1[i] = nivelLeido(mundo, i, 'nutriente1') / NIVEL_MAXIMO;
    mundo.absorcion2[i] = p.nutrientes >= 2 ? nivelLeido(mundo, i, 'nutriente2') / NIVEL_MAXIMO : 0;
  }
}

/** Copia del organismo `u` al `h` lo que tiene que ver con las sustancias. */
function copiarSustancias(mundo, h, u) {
  if (mundo.sinResistencia1 !== null) {
    mundo.sinResistencia1[h] = mundo.sinResistencia1[u];
    mundo.sinResistencia2[h] = mundo.sinResistencia2[u];
  }
  if (mundo.absorcion1 !== null) {
    mundo.absorcion1[h] = mundo.absorcion1[u];
    mundo.absorcion2[h] = mundo.absorcion2[u];
  }
}

/**
 * Probabilidad de que un organismo que pasa de su umbral intente reproducirse en
 * un ciclo, según la cifra (0 a 100) de su capacidad de reproducirse: de
 * `probCriaSinCodigo` (sin el código) a 1 (las 17 letras), en línea recta.
 */
export function probabilidadDeCria(p, cifra) {
  return p.probCriaSinCodigo + (1 - p.probCriaSinCodigo) * (cifra / 100);
}

/** Velocidad que da la cifra (0 a 100) de la movilidad: de 0 a `velocidadCromosoma`, en línea recta. */
export function velocidadDeMovilidad(p, cifra) {
  return p.velocidadCromosoma * (cifra / 100);
}

/** Cifra (0 a 100) de la movilidad del organismo `i`, o 0 si la movilidad no se lee del cromosoma. */
export function cifraMovilidad(mundo, i) {
  return mundo.cromMovilidad && mundo.p.velocidadCromosoma > 0 ? (100 * mundo.vel[i]) / mundo.p.velocidadCromosoma : 0;
}

/**
 * Calcula las cifras del organismo `i` leyendo su cromosoma: la fotosíntesis y la
 * capacidad sin efecto siempre; el ataque y la defensa, la velocidad y la
 * capacidad de reproducirse, si están encendidas (si no, el ataque y la defensa
 * valen 0 y lo demás no se toca).
 */
export function leerCromosoma(mundo, i) {
  mundo.fotosintesis[i] = CIFRA_POR_NIVEL * nivelLeido(mundo, i, 'fotosintesis');
  mundo.neutra[i] = CIFRA_POR_NIVEL * nivelLeido(mundo, i, 'neutra');
  if (mundo.cromAtaque) {
    mundo.ataque[i] = CIFRA_POR_NIVEL * nivelLeido(mundo, i, 'ataque');
    mundo.defensa[i] = CIFRA_POR_NIVEL * nivelLeido(mundo, i, 'defensa');
  } else {
    mundo.ataque[i] = 0;
    mundo.defensa[i] = 0;
  }
  mundo.ataque2[i] = 0;
  mundo.defensa2[i] = 0;
  leerAtaques(mundo, i, 1);
  if (mundo.cromMovilidad) {
    mundo.vel[i] = velocidadDeMovilidad(mundo.p, CIFRA_POR_NIVEL * nivelLeido(mundo, i, 'movilidad'));
  }
  if (mundo.cria !== null) {
    const cifra = CIFRA_POR_NIVEL * nivelLeido(mundo, i, 'reproduccion');
    mundo.cria[i] = cifra;
    mundo.umbralCria[i] = probabilidadDeCria(mundo.p, cifra) * DOS32;
  }
  for (const gen of mundo.genesLeidos) gen.valores[i] = valorDeGen(mundo, i, gen);
  leerSustancias(mundo, i);
  leerSexo(mundo, i);
}

/**
 * Vuelve a calcular lo que se deriva del cromosoma y no se guarda con el estado
 * (la capacidad de reproducirse, las resistencias, las absorciones, el riesgo de
 * morir al azar y los tipos de ataque 3 y 4 con sus defensas). Se llama al reconstruir un mundo guardado.
 */
export function rederivarCromosomas(mundo) {
  if (mundo.cromosoma === null) return;
  for (let i = 0; i < mundo.N; i++) {
    if (mundo.cria !== null) {
      const cifra = CIFRA_POR_NIVEL * nivelLeido(mundo, i, 'reproduccion');
      mundo.cria[i] = cifra;
      mundo.umbralCria[i] = probabilidadDeCria(mundo.p, cifra) * DOS32;
    }
    for (const gen of mundo.genesLeidos) gen.valores[i] = valorDeGen(mundo, i, gen);
    leerSustancias(mundo, i);
    leerAtaques(mundo, i, 2);
    leerSexo(mundo, i);
  }
}

/**
 * Fallos de coherencia entre las cifras del organismo `i` y su cromosoma, para
 * `comprobarInvariantes` (mundo.js): lista de textos, vacía si todo está bien.
 */
export function fallosDeCromosoma(mundo, i) {
  const fallos = [];
  const cifra = (nombre) => CIFRA_POR_NIVEL * nivelLeido(mundo, i, nombre);
  const comparar = (nombre, tiene, debe) => {
    if (tiene !== debe) fallos.push(`organismo ${i}: su ${nombre} (${tiene}) no es la de su cromosoma (${debe})`);
  };
  comparar('fotosíntesis', mundo.fotosintesis[i], cifra('fotosintesis'));
  comparar('característica sin efecto', mundo.neutra[i], cifra('neutra'));
  comparar('ataque', mundo.ataque[i], mundo.cromAtaque ? cifra('ataque') : 0);
  comparar('defensa', mundo.defensa[i], mundo.cromAtaque ? cifra('defensa') : 0);
  if (mundo.ataques === null) {
    if (mundo.ataque2[i] !== 0 || mundo.defensa2[i] !== 0) fallos.push(`organismo ${i}: tiene ataque 2 o defensa 2 con un solo tipo de ataque`);
  } else {
    for (let k = 1; k < mundo.ataques.length; k++) {
      comparar(`ataque ${k + 1}`, mundo.ataques[k][i], cifra(ATAQUES[k]));
      comparar(`defensa ${k + 1}`, mundo.defensas[k][i], cifra(DEFENSAS[k]));
    }
  }
  for (const gen of mundo.genesLeidos) comparar(gen.nombre, gen.valores[i], valorDeGen(mundo, i, gen));
  if (mundo.cromMovilidad) comparar('velocidad', mundo.vel[i], velocidadDeMovilidad(mundo.p, cifra('movilidad')));
  if (mundo.cria !== null) {
    comparar('capacidad de reproducirse', mundo.cria[i], cifra('reproduccion'));
    comparar('probabilidad de criar', mundo.umbralCria[i], probabilidadDeCria(mundo.p, cifra('reproduccion')) * DOS32);
  }
  const nivel = (nombre) => nivelLeido(mundo, i, nombre);
  if (mundo.sinResistencia1 !== null) {
    comparar('falta de resistencia al tóxico 1', mundo.sinResistencia1[i], 1 - nivel('toxico1') / NIVEL_MAXIMO);
    comparar('falta de resistencia al tóxico 2', mundo.sinResistencia2[i], mundo.p.toxicos >= 2 ? 1 - nivel('toxico2') / NIVEL_MAXIMO : 1);
  }
  if (mundo.absorcion1 !== null) {
    comparar('absorción del nutriente 1', mundo.absorcion1[i], nivel('nutriente1') / NIVEL_MAXIMO);
    comparar('absorción del nutriente 2', mundo.absorcion2[i], mundo.p.nutrientes >= 2 ? nivel('nutriente2') / NIVEL_MAXIMO : 0);
  }
  if (mundo.probSexo !== null) comparar('probabilidad de cruzarse', mundo.probSexo[i], probSexoLeida(mundo, i));
  return fallos;
}

/**
 * Cromosoma de un organismo recién colocado (`colocar`, en mundo.js). Con
 * `letras` (texto o array), ese: tiene que tener `longitudCromosoma` letras, o
 * cualquier longitud permitida si puede cambiar. Sin ellas, uno al azar de
 * `longitudCromosoma` letras, letra a letra, con el generador del mundo. Con `fundador`, desciende de ese organismo
 * al azar (es un clon); sin él, es un fundador nuevo.
 */
export function ponerCromosoma(mundo, i, letras, fundador) {
  const L = mundo.p.longitudCromosoma;
  const crom = mundo.cromosoma;
  const desde = i * mundo.largoCromosoma;
  if (letras === undefined || letras === null) {
    for (let k = 0; k < L; k++) crom[desde + k] = letraAlAzar(mundo.azar);
    mundo.letras[i] = L;
  } else {
    const v = typeof letras === 'string' ? letrasDeTexto(letras) : letras;
    if (mundo.cambiaLongitud) {
      if (v.length < LARGO_MINIMO || v.length > mundo.largoCromosoma) {
        throw new Error(`El cromosoma tiene ${v.length} letras y tiene que tener entre ${LARGO_MINIMO} y ${mundo.largoCromosoma}.`);
      }
    } else if (v.length !== L) throw new Error(`El cromosoma tiene ${v.length} letras y hacen falta ${L}.`);
    for (let k = 0; k < v.length; k++) crom[desde + k] = v[k];
    mundo.letras[i] = v.length;
  }
  mundo.fundador[i] = fundador === undefined || fundador === null ? mundo.nFundadores++ : fundador;
  leerCromosoma(mundo, i);
}

/**
 * Mutación de un cromosoma: cada letra cambia con probabilidad `mu`, y la nueva
 * se sortea con las frecuencias de las letras (puede salir la misma que había).
 * En vez de tirar un dado por letra, se sortea a cuántas letras está la
 * siguiente que muta. Devuelve cuántas letras han quedado distintas. Con
 * `mu` = 0 no gasta azar.
 */
export function mutarCromosoma(letras, desde, L, mu, est) {
  if (!(mu > 0)) return 0;
  let cambios = 0;
  let pos = geometrica(est, mu) - 1;
  while (pos < L) {
    const nueva = letraAlAzar(est);
    if (letras[desde + pos] !== nueva) {
      letras[desde + pos] = nueva;
      cambios++;
    }
    pos += geometrica(est, mu);
  }
  return cambios;
}

/**
 * Un cambio de longitud en un cromosoma de `largo` letras: la mitad de las veces se
 * borra la letra de la posición `pos`; la otra mitad se inserta delante de ella una
 * letra nueva, sorteada con las frecuencias de las letras. Lo que dejaría menos de
 * `LARGO_MINIMO` letras o más de `maximo` no se hace. Devuelve las letras que quedan.
 */
function insertarOBorrar(letras, desde, pos, largo, maximo, est) {
  const k = desde + pos;
  if (entero32(est) < DOS32 / 2) {
    if (largo <= LARGO_MINIMO) return largo;
    letras.copyWithin(k, k + 1, desde + largo);
    return largo - 1;
  }
  if (largo >= maximo) return largo;
  letras.copyWithin(k + 1, k, desde + largo);
  letras[k] = letraAlAzar(est);
  return largo + 1;
}

/**
 * Cambio de longitud del organismo `i` en vida (`mutacionLongitudCiclo`): inserta una
 * letra o borra una de las suyas, en un sitio al azar, y vuelve a leer su cromosoma.
 * Devuelve si ha cambiado (no, si ya tenía el mínimo o el máximo de letras). Quien
 * llama tiene que recalcular después los derivados del organismo.
 */
export function cambiarLongitudDe(mundo, i, est) {
  const L = mundo.largoCromosoma;
  const n = mundo.letras[i];
  const pos = Math.floor((entero32(est) / DOS32) * n);
  const largo = insertarOBorrar(mundo.cromosoma, i * L, pos, n, L, est);
  if (largo === n) return false;
  mundo.letras[i] = largo;
  leerCromosoma(mundo, i);
  return true;
}

/**
 * Mutación de la longitud al nacer (`mutacionLongitud`): cada una de las `L` letras sufre un
 * cambio con probabilidad `mu`. La mitad de las veces la letra se borra; la otra
 * mitad se inserta delante de ella una letra nueva, sorteada con las frecuencias
 * de las letras. Como el cromosoma es circular, delante de la primera es también
 * detrás de la última: puede entrar en cualquier sitio. Las dos cosas son igual de
 * probables, así que la mutación por sí sola no alarga ni acorta de media.
 *
 * Lo que dejaría menos de `LARGO_MINIMO` letras o más de `maximo` no se hace. Las
 * letras se cambian en su sitio (`letras`, desde `desde`; tiene que haber `maximo`
 * reservadas). Devuelve [letras que quedan, cambios hechos]. Con `mu` = 0 no
 * gasta azar.
 */
export function mutarLongitud(letras, desde, L, maximo, mu, est) {
  if (!(mu > 0)) return [L, 0];
  let largo = L;
  let cambios = 0;
  // `pos` recorre las letras que había; las ya tratadas han corrido a las demás largo − L sitios.
  for (let pos = geometrica(est, mu) - 1; pos < L; pos += geometrica(est, mu)) {
    const antes = largo;
    largo = insertarOBorrar(letras, desde, pos + (largo - L), largo, maximo, est);
    if (largo !== antes) cambios++;
  }
  return [largo, cambios];
}

/**
 * Cromosoma de la cría `j` del organismo `i`, con el generador `est` (el del
 * mundo, ya volcado). Es el del progenitor con sus mutaciones (primero las de
 * letra y después las de longitud); con `herenciaCromosoma` = «no» (el control),
 * uno nuevo al azar, de `longitudCromosoma` letras. Desciende del
 * mismo fundador que su progenitor. Con la movilidad leída del cromosoma, deja
 * la velocidad de la cría en `mundo.vel[j]`: ciclo.js la recoge de ahí. Lo mismo
 * con los genes leídos del cromosoma, cada uno en su campo.
 */
export function nacerConCromosoma(mundo, i, j, est) {
  const L = mundo.largoCromosoma;
  const crom = mundo.cromosoma;
  let cambios;
  if (mundo.p.herenciaCromosoma === 'no') {
    const n = mundo.p.longitudCromosoma;
    for (let k = 0; k < n; k++) crom[j * L + k] = letraAlAzar(est);
    mundo.letras[j] = n;
    cambios = 1;
  } else {
    const n = mundo.letras[i];
    crom.copyWithin(j * L, i * L, i * L + n);
    cambios = mundo.conSexo ? cruzar(mundo, i, j, est) : 0; // con pareja, antes de mutar se recombina con ella
    cambios += mutarCromosoma(crom, j * L, n, mundo.p.mutacionLetra, est);
    mundo.letras[j] = n;
    if (mundo.cambiaLongitud) {
      const [largo, deLongitud] = mutarLongitud(crom, j * L, n, L, mundo.p.mutacionLongitud, est);
      mundo.letras[j] = largo;
      cambios += deLongitud;
    }
  }
  mundo.fundador[j] = mundo.fundador[i];
  if (cambios > 0) {
    leerCromosoma(mundo, j);
  } else {
    // Mismo cromosoma, mismas cifras: se copian sin volver a leerlo.
    mundo.fotosintesis[j] = mundo.fotosintesis[i];
    mundo.neutra[j] = mundo.neutra[i];
    mundo.ataque[j] = mundo.ataque[i];
    mundo.defensa[j] = mundo.defensa[i];
    mundo.ataque2[j] = 0;
    mundo.defensa2[j] = 0;
    copiarAtaques(mundo, j, i, 1);
    if (mundo.cromMovilidad) mundo.vel[j] = mundo.vel[i];
    if (mundo.cria !== null) {
      mundo.cria[j] = mundo.cria[i];
      mundo.umbralCria[j] = mundo.umbralCria[i];
    }
    for (const gen of mundo.genesLeidos) gen.valores[j] = gen.valores[i];
    copiarSustancias(mundo, j, i);
    copiarSexo(mundo, j, i);
  }
  // Lo que no depende del cromosoma se copia del progenitor, como sin capacidades;
  // el gen de parentesco, si está encendido, muta como en el experimento 6.
  if (mundo.p.parentesco === 'si') {
    mundo.parentesco[j] = cambiarUnBit(mundo.parentesco[i], est);
    const u1 = (entero32(est) + 1) / (DOS32 + 1);
    const u2 = entero32(est) / DOS32;
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    mundo.umbralParentesco[j] = rebotar(mundo.umbralParentesco[i] + mundo.p.sigmaUmbralParentesco * z, UMBRAL_PARENTESCO_MAX);
  } else {
    mundo.parentesco[j] = mundo.parentesco[i];
    mundo.umbralParentesco[j] = mundo.umbralParentesco[i];
  }
  mundo.preferenciaAtaque1[j] = mundo.preferenciaAtaque1[i];
}

/** La cadena de parentesco con un bit cambiado, elegido al azar (un número de `est`). */
function cambiarUnBit(cadena, est) {
  return (cadena ^ (1 << Math.floor((entero32(est) / DOS32) * BITS_PARENTESCO))) >>> 0;
}

/**
 * Gen de parentesco del clon del organismo `i`: la cadena con un bit cambiado,
 * como una cría, y su mismo umbral (el clon copia los genes sin mutarlos). Con el
 * parentesco apagado, un objeto vacío, sin gastar azar.
 */
export function parentescoDeClon(mundo, i) {
  if (mundo.p.parentesco !== 'si') return {};
  return { parentesco: cambiarUnBit(mundo.parentesco[i], mundo.azar), umbralParentesco: mundo.umbralParentesco[i] };
}

/**
 * Letras del clon del organismo `i`: las suyas con sus mutaciones, como una
 * cría (o al azar, en el control sin herencia). Devuelve un array nuevo; usa el
 * generador del mundo.
 */
export function letrasDeClon(mundo, i) {
  if (mundo.p.herenciaCromosoma === 'no') {
    const v = new Uint8Array(mundo.p.longitudCromosoma);
    for (let k = 0; k < v.length; k++) v[k] = letraAlAzar(mundo.azar);
    return v;
  }
  const L = mundo.largoCromosoma;
  const n = mundo.letras[i];
  const v = mundo.cromosoma.slice(i * L, (i + 1) * L); // con el sitio que haga falta para alargarse
  mutarCromosoma(v, 0, n, mundo.p.mutacionLetra, mundo.azar);
  if (!mundo.cambiaLongitud) return v;
  const [largo] = mutarLongitud(v, 0, n, L, mundo.p.mutacionLongitud, mundo.azar);
  return v.slice(0, largo);
}

/** Copia el cromosoma y el fundador del organismo `u` en el hueco `h` (compactación, en ciclo.js). */
export function moverCromosoma(mundo, h, u) {
  const L = mundo.largoCromosoma;
  mundo.cromosoma.copyWithin(h * L, u * L, u * L + mundo.letras[u]);
  mundo.letras[h] = mundo.letras[u];
  mundo.fundador[h] = mundo.fundador[u];
  if (mundo.cria !== null) {
    mundo.cria[h] = mundo.cria[u];
    mundo.umbralCria[h] = mundo.umbralCria[u];
  }
  if (mundo.riesgo !== null) mundo.riesgo[h] = mundo.riesgo[u]; // los demás genes leídos los copia ciclo.js
  copiarSustancias(mundo, h, u);
  copiarSexo(mundo, h, u);
  copiarAtaques(mundo, h, u, 2); // los dos primeros tipos los copia ciclo.js con los demás campos
}

/** Cromosoma del organismo `i`, como texto. */
export function cromosomaDe(mundo, i) {
  return textoDeLetras(mundo.cromosoma, i * mundo.largoCromosoma, mundo.letras[i]);
}

/** Nivel (0 a 14) de la fotosíntesis del organismo `i`. */
export function nivelFotosintesis(mundo, i) {
  return mundo.fotosintesis[i] / CIFRA_POR_NIVEL;
}

/**
 * Niveles (0 a 14) de las capacidades del organismo `i`, por nombre: los de las
 * que están encendidas. Para las herramientas y la interfaz.
 */
export function nivelesDe(mundo, i) {
  const niveles = {
    fotosintesis: mundo.fotosintesis[i] / CIFRA_POR_NIVEL,
    neutra: mundo.neutra[i] / CIFRA_POR_NIVEL,
  };
  if (mundo.cromAtaque) {
    niveles.ataque = mundo.ataque[i] / CIFRA_POR_NIVEL;
    niveles.defensa = mundo.defensa[i] / CIFRA_POR_NIVEL;
  }
  if (mundo.cromMovilidad) niveles.movilidad = cifraMovilidad(mundo, i) / CIFRA_POR_NIVEL;
  if (mundo.cria !== null) niveles.reproduccion = mundo.cria[i] / CIFRA_POR_NIVEL;
  if (mundo.sinResistencia1 !== null) {
    niveles.toxico1 = Math.round((1 - mundo.sinResistencia1[i]) * NIVEL_MAXIMO);
    if (mundo.p.toxicos >= 2) niveles.toxico2 = Math.round((1 - mundo.sinResistencia2[i]) * NIVEL_MAXIMO);
  }
  if (mundo.absorcion1 !== null) {
    niveles.nutriente1 = Math.round(mundo.absorcion1[i] * NIVEL_MAXIMO);
    if (mundo.p.nutrientes >= 2) niveles.nutriente2 = Math.round(mundo.absorcion2[i] * NIVEL_MAXIMO);
  }
  if (mundo.ataques !== null) {
    for (let k = 1; k < mundo.ataques.length; k++) {
      niveles[ATAQUES[k]] = mundo.ataques[k][i] / CIFRA_POR_NIVEL;
      niveles[DEFENSAS[k]] = mundo.defensas[k][i] / CIFRA_POR_NIVEL;
    }
  }
  for (const gen of mundo.genesLeidos) {
    niveles[gen.nombre] = nivelLeido(mundo, i, gen.nombre);
  }
  if (mundo.probSexo !== null) niveles.sexo = mundo.probSexo[i] * NIVEL_MAXIMO;
  return niveles;
}

/** Nivel (0 a 14) de la capacidad sin efecto del organismo `i`. */
export function nivelNeutra(mundo, i) {
  return mundo.neutra[i] / CIFRA_POR_NIVEL;
}

/**
 * Letras del cromosoma del organismo `i` que hacen algo: las posiciones que ocupa
 * la copia de más nivel (la que cuenta) de cada capacidad encendida que tenga, sin
 * la capacidad sin efecto. Dos capacidades que comparten letras las cuentan una vez.
 * Las demás, hasta `mundo.letras[i]`, están de más. `caps` es lo que da `activas`.
 */
export function letrasUtiles(mundo, i, caps) {
  const n = mundo.letras[i];
  const desde = i * mundo.largoCromosoma;
  const usada = new Uint8Array(n);
  let cuantas = 0;
  for (const nombre of caps) {
    if (nombre === 'neutra') continue;
    const secuencia = mundo.tablaCodigo[nombre];
    const pos = posicionDe(mundo.cromosoma, desde, n, secuencia);
    if (pos < 0) continue;
    for (let k = 0; k < secuencia.length; k++) {
      const q = (pos + k) % n;
      if (usada[q] === 0) { usada[q] = 1; cuantas++; }
    }
  }
  return cuantas;
}

/**
 * Distancia genética entre los organismos `i` y `j`: la fracción de posiciones
 * del cromosoma en que tienen letras distintas. Entre dos cromosomas al azar
 * vale de media 1 − Σ frecuencia² (0,70 con las frecuencias de la nota).
 *
 * Si la longitud puede cambiar, comparar posición a posición no sirve: una letra
 * insertada corre a todas las de detrás. Entonces es la distancia de edición (cuántas
 * letras hay que cambiar, insertar o borrar para pasar de uno a otro) dividida por la
 * longitud del más largo. Entre dos al azar vale menos que la otra.
 */
export function distanciaGenetica(mundo, i, j) {
  const L = mundo.largoCromosoma;
  const crom = mundo.cromosoma;
  if (mundo.cambiaLongitud) {
    const a = crom.subarray(i * L, i * L + mundo.letras[i]);
    const b = crom.subarray(j * L, j * L + mundo.letras[j]);
    return distanciaDeEdicion(a, b) / Math.max(a.length, b.length);
  }
  let distintas = 0;
  for (let k = 0; k < L; k++) if (crom[i * L + k] !== crom[j * L + k]) distintas++;
  return distintas / L;
}

/** Cambios, inserciones y borrados de una letra que hacen falta, como poco, para pasar de `a` a `b`. */
export function distanciaDeEdicion(a, b) {
  const fila = new Int32Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) fila[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let diagonal = fila[0];
    fila[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const arriba = fila[j];
      fila[j] = Math.min(arriba + 1, fila[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = arriba;
    }
  }
  return fila[b.length];
}

/** Distancia genética media entre dos cromosomas al azar de la misma longitud, posición a posición. */
export function distanciaAlAzar() {
  let iguales = 0;
  for (const f of FRECUENCIAS) iguales += f * f;
  return 1 - iguales;
}
