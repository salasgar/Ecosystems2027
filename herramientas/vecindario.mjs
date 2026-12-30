// Vecindario mutacional de un cromosoma (experimento 8, tercera parte): de las crías que
// daría un organismo con la mutación del modelo, qué parte gana el código de la resistencia
// a un tóxico y qué parte podría vivir donde está ese tóxico. Son cuentas exactas a primer
// orden, no sorteos: con 34 letras lo que se busca pasa una vez de cada cien mil.
//
// Son funciones sin estado; las usan cromosoma-cruce.mjs y tests/vecindario.test.js.
//
// Para un cromosoma y un tóxico, según lo que tenga ya la madre:
//   «ya»       ya podría vivir con ese tóxico.
//   «mejora»   tiene el código pero no le basta: se recorren todos los cambios de una letra y
//              se suma la probabilidad de los que le bastarían.
//   «ensayo»   no tiene el código: se recorren los L sitios donde podría aparecer. De cada uno,
//              la probabilidad p de que las cuatro letras queden como el código (con las que
//              haya que cambiar, sean una, dos o más), y la cría con el código puesto ahí y lo
//              demás igual. Con eso se suman cuatro probabilidades, cada una parte de la anterior:
//                codigo    p: con la fotosíntesis entera bastaría (con f = 14 sobra cualquier r ≥ 1)
//                conMadre  p, si le bastaría la fotosíntesis de su madre con la resistencia que sale
//                viable    p, si le basta la que tiene de verdad (el código nuevo ha podido pisarla)
//                intacta   p, si además no pierde nada de reproducción ni de defensa
//              codigo → conMadre mide si la madre tenía bastante fotosíntesis; conMadre → viable,
//              si el código cabe sin romperla.
//
// Primer orden: no se cuentan los demás cambios de la misma cría, que con mutación 0,005
// estropean una de cada diez con cualquier longitud.
import { nivelDe, FRECUENCIAS, LARGO_CODIGO, LETRAS, NIVEL_MAXIMO } from '../js/motor/cromosoma.js';

/**
 * Energía que sobra por ciclo en una casilla con un tóxico entero, sin cazar, con
 * fotosíntesis `f` y resistencia `r` (niveles exactos, de 0 a 14). Es `balanceEn` del motor
 * para una casilla con un solo tóxico (lo comprueba el test).
 */
export function margenConToxico(p, capacidad, f, r) {
  return (p.ganancia / 2) * (f / NIVEL_MAXIMO) - p.mantenimiento - p.costeCapacidad * capacidad
    - p.costeToxico * (1 - r / NIVEL_MAXIMO);
}

/** Probabilidad de que una letra `tiene` quede como `quiere` en una cría, con mutación `mu` por letra. */
export function probLetra(tiene, quiere, mu) {
  return (tiene === quiere ? 1 - mu : 0) + mu * FRECUENCIAS[quiere];
}

const NADA = Object.freeze({ ya: 0, mejora: 0, codigo: 0, conMadre: 0, viable: 0, intacta: 0 });

/**
 * Vecindario del cromosoma `letras` (Uint8Array de L letras) para la resistencia `toxico`
 * («toxico1» o «toxico2»). `otras`: capacidades que no debe perder la cría «intacta».
 * Devuelve { ya, mejora, codigo, conMadre, viable, intacta }: `ya` es 0 o 1; lo demás,
 * probabilidades por nacimiento.
 */
export function vecindario(p, tabla, letras, capacidad, toxico, otras = []) {
  const L = letras.length;
  const mu = p.mutacionLetra;
  const sec = tabla[toxico];
  const f = nivelDe(letras, 0, L, tabla.fotosintesis);
  const r = nivelDe(letras, 0, L, sec);
  if (margenConToxico(p, capacidad, f, r) > 0) return { ...NADA, ya: 1 };
  const v = letras.slice();
  const res = { ...NADA };
  if (r > 0) {
    for (let k = 0; k < L; k++) {
      const habia = v[k];
      for (let nueva = 0; nueva < LETRAS; nueva++) {
        if (nueva === habia) continue;
        v[k] = nueva;
        if (margenConToxico(p, capacidad, nivelDe(v, 0, L, tabla.fotosintesis), nivelDe(v, 0, L, sec)) > 0) res.mejora += mu * FRECUENCIAS[nueva];
      }
      v[k] = habia;
    }
    return res;
  }
  const antes = otras.map((c) => nivelDe(letras, 0, L, tabla[c]));
  for (let i = 0; i < L; i++) {
    let prob = 1;
    for (let k = 0; k < LARGO_CODIGO; k++) prob *= probLetra(letras[(i + k) % L], sec[k], mu);
    for (let k = 0; k < LARGO_CODIGO; k++) v[(i + k) % L] = sec[k];
    const rCria = nivelDe(v, 0, L, sec);
    const fCria = nivelDe(v, 0, L, tabla.fotosintesis);
    res.codigo += prob;
    if (margenConToxico(p, capacidad, f, rCria) > 0) {
      res.conMadre += prob;
      if (margenConToxico(p, capacidad, fCria, rCria) > 0) {
        res.viable += prob;
        if (otras.every((c, j) => nivelDe(v, 0, L, tabla[c]) >= antes[j])) res.intacta += prob;
      }
    }
    for (let k = 0; k < LARGO_CODIGO; k++) v[(i + k) % L] = letras[(i + k) % L];
  }
  return res;
}

/**
 * Probabilidad por nacimiento de ganar el código de una capacidad que no se tiene (0 si ya se
 * tiene). Con la capacidad sin efecto es la vara de medir de `codigo`.
 */
export function ganarCodigo(p, letras, secuencia) {
  const L = letras.length;
  if (nivelDe(letras, 0, L, secuencia) > 0) return 0;
  let suma = 0;
  for (let i = 0; i < L; i++) {
    let prob = 1;
    for (let k = 0; k < LARGO_CODIGO; k++) prob *= probLetra(letras[(i + k) % L], secuencia[k], p.mutacionLetra);
    suma += prob;
  }
  return suma;
}

/**
 * Letras libres: aquellas que se pueden cambiar por cualquier otra sin que baje el nivel de
 * ninguna de las capacidades `cuales`.
 */
export function letrasLibres(letras, tabla, cuales) {
  const L = letras.length;
  const antes = cuales.map((c) => nivelDe(letras, 0, L, tabla[c]));
  const v = letras.slice();
  let libres = 0;
  for (let k = 0; k < L; k++) {
    let libre = true;
    for (let nueva = 0; nueva < LETRAS && libre; nueva++) {
      if (nueva === letras[k]) continue;
      v[k] = nueva;
      for (let j = 0; j < cuales.length && libre; j++) if (antes[j] > 0 && nivelDe(v, 0, L, tabla[cuales[j]]) < antes[j]) libre = false;
    }
    v[k] = letras[k];
    if (libre) libres++;
  }
  return libres;
}
