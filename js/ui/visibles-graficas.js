// Qué gráficas, qué líneas y qué pestañas tienen sentido con lo que hay en marcha.
//
// Igual que visibles.js (el panel y los colores del mapa): la regla no es una lista por
// experimento, sino por mecanismo. Una gráfica se esconde cuando lo que mide no existe en
// ese mundo (nadie ataca) o no puede cambiar (nadie se mueve, todos nacen con la misma
// capacidad y no muta), y una pestaña, cuando no le queda ninguna gráfica.
//
// Las claves de REGLAS son los `id` de los lienzos de index.html y los nombres de los
// ESCALARES que salen como una línea más. Lo que no esté en REGLAS se ve siempre: al añadir
// una gráfica o una línea que dependa de un mecanismo, hay que ponerle aquí su regla.
// tests/visibles-graficas.test.js comprueba que las líneas escondidas no tenían nada.
//
// Sin DOM: se prueba en Node.

import { conDistanciaHeredable } from '../motor/mundo.js';
import { CIFRAS } from '../motor/cifras.js';
import {
  conCromosoma, conRutas, conMedio, conReparto, conDosTipos, conAtaque, conCaza, conParentesco,
  testigosPagan, varia, velocidadEsGen, seMueven, conHerederos, conRumbo,
} from './visibles.js';

/** La luz depende de la latitud. */
const conSol = (p) => p.modoLuz !== 'uniforme';
const conEstaciones = (p) => conSol(p) && p.inclinacion > 0;
/** Las filas del tablero no son todas iguales: por el sol, o porque hay sustancias que van por mitades norte y sur. */
const conLatitudes = (p) => conSol(p)
  || (conCromosoma(p) && p.repartoSustancias === 'zonas' && (p.toxicos >= 2 || p.nutrientes >= 2))
  || (conMedio(p) && p.medio === 'zonas' && p.aporteToxico > 0);

const cinco = (p) => p.testigos === 'cinco';
const variaCapacidad = (p) => varia(p, 'capacidad');
const variaUmbral = (p) => varia(p, 'umbral');
const variaReserva = (p) => varia(p, 'reserva');
const testigoVelocidad = (p) => seMueven(p) && velocidadEsGen(p);

const REGLAS = {
  // Población
  muertesAzar: (p) => p.mortalidad > 0,
  muertesDepredacion: conCaza,

  // Genes. Uno que es igual en todos y no muta no enseña nada.
  'g-gen-vel': seMueven,
  'g-gen-testigoVel': testigoVelocidad,
  'g-gen-cap': variaCapacidad,
  'g-gen-testigoCap': (p) => cinco(p) && variaCapacidad(p),
  'g-gen-umbral': variaUmbral,
  'g-gen-testigoUmbral': (p) => cinco(p) && variaUmbral(p),
  'g-gen-reserva': variaReserva,
  'g-gen-testigoReserva': (p) => cinco(p) && variaReserva(p),
  'g-gen-distCria': conDistanciaHeredable,
  'g-gen-testigoDistCria': conDistanciaHeredable,

  // Latitud
  'g-lat-densidad': conLatitudes,
  'g-lat-vel': (p) => conLatitudes(p) && seMueven(p),
  'g-lat-cap': (p) => conLatitudes(p) && variaCapacidad(p),
  declinacion: conSol,

  // Migración. Sin estaciones no hay solsticio desde el que medir.
  'g-mig-latitud': conEstaciones,
  'g-mig-linaje': conEstaciones,
  desplSaltos: seMueven,
  'g-mig-velocidad': seMueven,
  testigoVelMedia: testigoVelocidad,
  'g-mig-fracciones': seMueven,

  // Energía
  gastoCapacidad: (p) => p.costeCapacidad > 0,
  gastoCromosoma: (p) => conCromosoma(p) && p.costeLetra > 0,
  gastoToxico: (p) => conMedio(p) && p.toxicidad > 0,
  movimiento: (p) => seMueven(p) && p.costeMovimiento > 0,
  gastoTestigos: testigosPagan,
  // Solo falta sitio en la cría si su capacidad puede ser menor que la reserva que recibe.
  recorteCria: (p) => variaCapacidad(p) || variaReserva(p) || p.reservaInicialMax > p.capacidadInicialMin,

  // Estrategias: almacenar o moverse. Si una de las dos cosas es igual en todos, no hay plano que ver.
  'g-estrategias': (p) => seMueven(p) && variaCapacidad(p),

  // Especies: solo se distinguen en el rumbo.
  'g-esp-poblacion': conRumbo,
  'g-esp-velocidad': conRumbo,
  'g-esp-fidelidad': conHerederos,

  // Capacidades
  'g-cap-medias': (p) => p.capacidades !== 'no',
  ataqueMedia: conAtaque,
  defensaMedia: conAtaque,
  ataque2Media: conDosTipos,
  defensa2Media: conDosTipos,
  preferenciaAtaque1Media: (p) => conDosTipos(p) && p.eleccionAtaque === 'hereditaria',
  neutraMedia: (p) => p.capacidades !== 'no' && p.caracteristicaNeutra === 'si',
  'g-cap-letras': (p) => conCromosoma(p) && p.herenciaCromosoma === 'si' && p.mutacionLongitud > 0,
  'g-cap-genoma': (p) => conCromosoma(p) && p.herenciaCromosoma === 'si' && p.mutacionLongitud > 0,
  'g-cap-muertes': conAtaque,
  // En el triángulo, la fotosíntesis es lo que les falta al ataque y a la defensa para sumar
  // 100. Con cromosoma son niveles sueltos, que no suman 100: diría una fotosíntesis falsa.
  'g-cap-triangulo': conReparto,
  'g-cap-parentesco': conParentesco,
  'g-cap-perdonados': conParentesco,
};
// El reparto de cada capacidad y su media por latitud, si la hay en ese mundo.
for (const { clave, hay } of CIFRAS) {
  REGLAS[`g-gen-${clave}`] = hay;
  REGLAS[`g-lat-${clave}`] = (p) => conLatitudes(p) && hay(p);
}

/** Claves que tienen regla. */
export const CON_REGLA = Object.keys(REGLAS);

/** Si la gráfica o la línea `clave` enseña algo en un mundo con los parámetros `p` (ya validados). */
export function graficaConSentido(clave, p) {
  return REGLAS[clave]?.(p) ?? true;
}

/**
 * Los parámetros que ha tenido un mundo desde que se creó: los de ahora y los de antes de
 * cada cambio en marcha (`cambios`, los de `mundo.historial`).
 */
export function etapas(p, cambios = []) {
  const lista = [p];
  for (let k = cambios.length - 1; k >= 0; k--) {
    const antes = { ...lista[lista.length - 1] };
    for (const [clave, { de }] of Object.entries(cambios[k].cambios)) antes[clave] = de;
    lista.push(antes);
  }
  return lista;
}

/**
 * Lo que hay que enseñar de un mundo. Las gráficas cuentan toda su historia: si algo dejó de
 * usarse con la simulación en marcha, se sigue viendo hasta que se reinicie.
 */
export class GraficasEnUso {
  constructor() {
    this.usadas = new Set();
  }

  /** Mundo nuevo (o cargado de un archivo, con los cambios que ya traía). */
  reiniciar(p, cambios) {
    this.usadas.clear();
    for (const etapa of etapas(p, cambios)) this.anotar(etapa);
  }

  /** Los parámetros han cambiado con la simulación en marcha. */
  anotar(p) {
    for (const clave of CON_REGLA) if (REGLAS[clave](p)) this.usadas.add(clave);
  }

  /** Si hay que enseñar la gráfica o la línea `clave`. */
  ve(clave) {
    return !(clave in REGLAS) || this.usadas.has(clave);
  }
}

/** Nombre del gasto fijo en la gráfica de energía: lleva dentro el de las rutas y el de los tóxicos. */
export function nombreGastoBase(p) {
  const partes = ['Seguir vivo'];
  if (p && conRutas(p) && p.costeRuta > 0) partes.push('mantener las rutas');
  if (p && conCromosoma(p) && p.toxicos > 0 && p.costeToxico > 0) partes.push('aguantar los tóxicos');
  return partes.length < 3 ? partes.join(' y ') : `${partes[0]}, ${partes[1]} y ${partes[2]}`;
}
