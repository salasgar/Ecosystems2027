// Un ambiente que cambia con el tiempo (experimento 23), solo con cromosoma circular.
//
// Con `aniosAmbiente` en 0 (por defecto), nada de este archivo interviene.
//
// Con otro valor, cada `aniosAmbiente` años cambia lo que hay que tener para vivir
// bien: en la secuencia de nivel de cada capacidad útil que esté encendida,
// `letrasAmbiente` de sus 13 letras pasan a ser otras. Quien las tenía deja de sacarles
// partido, y vuelve a ganar quien dé con las nuevas. El código (las 4 primeras letras) no
// cambia nunca: nadie pierde una capacidad entera por un cambio de ambiente. Tampoco
// cambian la capacidad sin efecto y la del sexo, que se comparan entre sí, ni la
// movilidad.
//
// Los cambios se sortean con un generador propio, que depende solo de la semilla del
// mundo y del número del cambio: no gastan azar de la simulación, y dos simulaciones con
// la misma semilla pasan por los mismos ambientes aunque en todo lo demás sean distintas.

import { crearAzar, entero32 } from './azar.js';
import { LARGO_CODIGO, LARGO_NIVEL, activas, leerCromosoma, letraAlAzar } from './cromosoma.js';
import { derivar } from './mundo.js';
import { seEstorban } from './sexo.js';

const DOS32 = 4294967296;
/** Capacidades cuya secuencia no cambia con el ambiente. */
const FIJAS = new Set(['neutra', 'sexo', 'movilidad']);

/** Cuántos cambios de ambiente ha habido al empezar el día `dia`. */
export function cambiosDeAmbiente(p, dia) {
  if (!(p.aniosAmbiente > 0) || dia <= 0) return 0;
  return Math.floor(dia / (p.aniosAmbiente * p.diasPorAnio) + 1e-9);
}

/** Prepara el mundo para que su ambiente cambie. Se llama al crearlo, con el cromosoma ya preparado. */
export function prepararAmbiente(mundo) {
  if (!(mundo.p.aniosAmbiente > 0)) return;
  mundo.cambiosAmbiente = 0;
  mundo.tablaInicial = mundo.tablaCodigo;
}

/**
 * La tabla del código después de un cambio de ambiente más, el número `cual` (1 es el
 * primero), a partir de la tabla `tabla`, que no se toca. Una secuencia nueva no se
 * puede estorbar con ninguna otra de las encendidas; si tras 200 sorteos no sale, esa
 * capacidad se queda como estaba en ese cambio.
 */
export function tablaTrasCambio(tabla, p, semilla, cual) {
  const nueva = { ...tabla };
  const lista = activas(p);
  const est = crearAzar((Math.imul(semilla ^ 0x0a3b1e47, 0x9e3779b1) + Math.imul(cual, 0x7f4a7c15)) >>> 0);
  for (const nombre of lista) {
    if (FIJAS.has(nombre)) continue;
    for (let intento = 0; intento < 200; intento++) {
      const v = nueva[nombre].slice();
      const sitios = Array.from({ length: LARGO_NIVEL }, (_, k) => LARGO_CODIGO + k);
      for (let k = 0; k < p.letrasAmbiente; k++) {
        const q = k + Math.floor((entero32(est) / DOS32) * (LARGO_NIVEL - k));
        [sitios[k], sitios[q]] = [sitios[q], sitios[k]];
        let letra = letraAlAzar(est);
        while (letra === v[sitios[k]]) letra = letraAlAzar(est);
        v[sitios[k]] = letra;
      }
      if (lista.every((otra) => otra === nombre || !seEstorban(v, nueva[otra]))) { nueva[nombre] = v; break; }
    }
  }
  return nueva;
}

/** Deja la tabla del código como tiene que estar después de `cuantos` cambios. No relee los cromosomas. */
export function ponerAmbiente(mundo, cuantos) {
  let tabla = cuantos >= mundo.cambiosAmbiente ? mundo.tablaCodigo : mundo.tablaInicial;
  for (let k = cuantos >= mundo.cambiosAmbiente ? mundo.cambiosAmbiente : 0; k < cuantos; k++) {
    tabla = tablaTrasCambio(tabla, mundo.p, mundo.semilla, k + 1);
  }
  mundo.tablaCodigo = tabla;
  mundo.cambiosAmbiente = cuantos;
}

/** Al empezar el día `dia`: si toca cambio de ambiente, lo hace y vuelve a leer todos los cromosomas. */
export function ambienteAlDia(mundo, dia) {
  const cuantos = cambiosDeAmbiente(mundo.p, dia);
  if (cuantos === mundo.cambiosAmbiente) return;
  ponerAmbiente(mundo, cuantos);
  for (let i = 0; i < mundo.N; i++) leerCromosoma(mundo, i);
  // Si del cromosoma salen también la capacidad y otros genes (GENES_LEIDOS), con ellos
  // cambian el gasto y lo que cabe: lo que ya no cabe se pierde, como al nacer.
  if (mundo.genesLeidos.length === 0) return;
  for (let i = 0; i < mundo.N; i++) {
    const antes = mundo.energia[i];
    mundo.energia[i] = Math.min(antes, mundo.cap[i]);
    mundo.cont.recorteCria += antes - mundo.energia[i];
    derivar(mundo, i);
  }
}
