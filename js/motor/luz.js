// Competencia por la luz (experimento 27): la luz llega a la zona, no a la casilla.
//
// El tablero se parte en zonas cuadradas de `ladoZona` casillas de lado. En cada ciclo, la
// luz de una zona es la suma de la que llegaría a sus casillas, ocupadas o no. Los que viven en
// ella la toman por orden: el primero captura una fracción de toda la luz de la zona, el
// segundo una fracción de la que ha dejado el primero, y así hasta el último. Lo que nadie
// captura llega al suelo y se pierde.
//
// De lo capturado se aprovechan como mucho `aprovechamientoLuz` unidades por ciclo. Lo que pasa
// de ahí es el exceso, y con `excesoLuz` = «pierde» no le sirve ni a él ni a nadie: es
// quitarles la luz a los de detrás. Con «vuelve» (control), el exceso queda para los siguientes.
//
// Dos genes, iguales para todos:
//   captura   fracción (0 a 1) que toma de la luz que queda cuando le llega el turno.
//   altura    0 o más. Con `ordenLuz` = «altura», el más alto de la zona va primero. Las
//             unidades son arbitrarias: solo cuenta quién es más alto que quién. Con `suerteAltura` = W > 0
//             cuenta la altura más W por un número de 0 a 1 que se saca al nacer: quien es más bajo puede ir delante si tuvo
//             suerte, y entonces ganar altura vale menos cuanto mayor es W.
// Cuestan, en cada ciclo, costeCaptura · captura + costeAltura · altura. Cada gen lleva un
// testigo que muta igual, no hace nada y es gratis.
//
// Los otros dos órdenes: «edad» (el más viejo primero, la idea de la nota de 2015) y «sorteo»
// (un número que se saca al nacer y dura toda la vida): en ninguno la prioridad se hereda.
//
// Con el parámetro `zonasLuz` en «no» (por defecto) nada de este archivo interviene, no se gasta ni
// un número al azar y el motor hace lo mismo que antes, número a número.
//
// El reparto se hace al principio de cada ciclo, antes de los turnos, y no gasta azar. En su
// turno, cada uno recibe lo que le ha tocado (`luzDe`) en lugar de la luz de su casilla. Los
// animales de la cadena trófica no entran en el reparto.

import { entero32 } from './azar.js';
import { rebotar } from './capacidades.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

/** Arrays por organismo que se copian al compactar y se guardan con la simulación. */
export const CAMPOS_LUZ = ['captura', 'altura', 'testigoCaptura', 'testigoAltura', 'sorteoLuz'];

/** Los genes que se miden, y sus testigos. */
export const GENES_LUZ = ['captura', 'altura', 'testigoCaptura', 'testigoAltura'];

// Partidas de `sumas`.
const LLEGA = 0;
const CAPTURA = 1;
const APROVECHA = 2;

/** Prepara el mundo para repartir la luz por zonas. Lo llama `crearMundo` si `zonasLuz` = «si». */
export function prepararLuz(mundo) {
  const { n, m, capacidad, p } = mundo;
  const L = p.ladoZona;
  const zonasPorFila = Math.ceil(n / L);
  const zonas = zonasPorFila * Math.ceil(m / L);
  // Las casillas, agrupadas por zonas: las de la zona z son casillas[inicio[z] .. inicio[z+1]−1].
  const zonaDe = new Int32Array(n * m);
  const inicio = new Int32Array(zonas + 1);
  for (let c = 0; c < n * m; c++) {
    zonaDe[c] = Math.floor(Math.floor(c / n) / L) * zonasPorFila + Math.floor((c % n) / L);
    inicio[zonaDe[c] + 1]++;
  }
  for (let z = 0; z < zonas; z++) inicio[z + 1] += inicio[z];
  const casillas = new Int32Array(n * m);
  const puesto = inicio.slice();
  for (let c = 0; c < n * m; c++) casillas[puesto[zonaDe[c]]++] = c;
  const mayor = L * L;
  mundo.luz = {
    zonas, zonaDe, inicio, casillas, mayor,
    ocupante: new Int32Array(mayor), // los de la zona que se está repartiendo, por orden
    clave: new Float64Array(mayor),  // y lo que decide su orden
    sumas: new Float64Array(3),      // luz que llega, capturada y aprovechada desde la última vez
    medida: null,                    // ver activarMedidaLuz
  };
  for (const c of CAMPOS_LUZ) mundo[c] = new Float64Array(capacidad);
  mundo.gastoLuz = new Float64Array(capacidad); // derivado: lo que cuestan sus dos genes por ciclo
  mundo.luzDe = new Float64Array(capacidad);    // lo que le ha tocado en este ciclo
}

/** Lo que cuestan por ciclo los genes del organismo i. */
export function derivarLuz(mundo, i) {
  mundo.gastoLuz[i] = mundo.p.costeCaptura * mundo.captura[i] + mundo.p.costeAltura * mundo.altura[i];
}

/** Genes de un organismo colocado. El número del sorteo se saca siempre, sea cual sea el orden. */
export function ponerLuz(mundo, i, genes) {
  mundo.captura[i] = genes.captura ?? 0.5;
  mundo.altura[i] = genes.altura ?? 0;
  mundo.testigoCaptura[i] = genes.testigoCaptura ?? mundo.captura[i];
  mundo.testigoAltura[i] = genes.testigoAltura ?? mundo.altura[i];
  mundo.sorteoLuz[i] = entero32(mundo.azar) / DOS32;
}

/**
 * Genes de la cría `j` del organismo `i`: los suyos con mutación. La captura y su testigo, una
 * normal de desviación `sigmaCaptura` que rebota en 0 y en 1; la altura y el suyo, una de
 * desviación `sigmaAltura` que rebota en 0. Gasta cinco números al azar.
 */
export function nacerConLuz(mundo, i, j, est) {
  const { sigmaCaptura, sigmaAltura } = mundo.p;
  let r = Math.sqrt(-2 * Math.log((entero32(est) + 1) / (DOS32 + 1)));
  let a = (DOS_PI * entero32(est)) / DOS32;
  mundo.captura[j] = rebotar(mundo.captura[i] + sigmaCaptura * r * Math.cos(a), 1);
  mundo.testigoCaptura[j] = rebotar(mundo.testigoCaptura[i] + sigmaCaptura * r * Math.sin(a), 1);
  r = Math.sqrt(-2 * Math.log((entero32(est) + 1) / (DOS32 + 1)));
  a = (DOS_PI * entero32(est)) / DOS32;
  mundo.altura[j] = Math.abs(mundo.altura[i] + sigmaAltura * r * Math.cos(a));
  mundo.testigoAltura[j] = Math.abs(mundo.testigoAltura[i] + sigmaAltura * r * Math.sin(a));
  mundo.sorteoLuz[j] = entero32(est) / DOS32;
  derivarLuz(mundo, j);
  const { medida } = mundo.luz;
  if (medida !== null) {
    medida.nacimientos[medida.donde[i]]++;
    anotarCambio(mundo, i, 1);
    medida.donde[j] = 0; // todavía no ha tenido puesto
  }
}

/** Al compactar la lista, el organismo `u` pasa al hueco. */
export function moverLuz(mundo, hueco, u) {
  mundo.captura[hueco] = mundo.captura[u];
  mundo.altura[hueco] = mundo.altura[u];
  mundo.testigoCaptura[hueco] = mundo.testigoCaptura[u];
  mundo.testigoAltura[hueco] = mundo.testigoAltura[u];
  mundo.sorteoLuz[hueco] = mundo.sorteoLuz[u];
  mundo.gastoLuz[hueco] = mundo.gastoLuz[u];
  const { medida } = mundo.luz;
  if (medida !== null) {
    medida.donde[hueco] = medida.donde[u];
    medida.zona[hueco] = medida.zona[u];
  }
}

/** Luz que llega en este ciclo a la casilla `c`, con las mismas cuentas que sin zonas. */
function luzDeCasilla(mundo, c, g) {
  const { n, p } = mundo;
  const f = Math.floor(c / n);
  const cl = c - f * n;
  if (p.modoLuz === 'elevacion') {
    const seno = mundo.senSen[f] + mundo.cosCos[f] * mundo.cosHora[cl];
    return seno > 0 ? ((g * Math.PI) / 2) * seno : 0;
  }
  return mundo.distCol[cl] < mundo.semiancho[f] ? g : 0;
}

/**
 * Reparte la luz de un ciclo entre los que viven en cada zona y deja en `mundo.luzDe` lo que
 * aprovecha cada uno. `g` es la energía por ciclo de luz de hoy. `distCol` y `cosHora` tienen que
 * estar ya calculados. Los empates de altura o de edad los deshace el número del sorteo, y si
 * también coincide, la casilla.
 */
export function repartirLuz(mundo, g) {
  const { p, rejilla, luz, luzDe, captura, altura, sorteoLuz, nacimiento } = mundo;
  const { zonas, inicio, casillas, ocupante, clave, sumas, medida, mayor } = luz;
  const uniforme = p.modoLuz === 'uniforme';
  const porAltura = p.ordenLuz === 'altura';
  const porEdad = p.ordenLuz === 'edad';
  const tope = p.aprovechamientoLuz;
  const vuelve = p.excesoLuz === 'vuelve';
  const fija = p.capturaFija;
  const suerte = p.suerteAltura;
  let llega = 0, capturada = 0, aprovechada = 0;
  if (medida !== null) medida.total.fill(0);
  for (let z = 0; z < zonas; z++) {
    const desde = inicio[z];
    const hasta = inicio[z + 1];
    // Los de la zona, ordenados por inserción: son pocos.
    let k = 0;
    let L = uniforme ? (g / 2) * (hasta - desde) : 0;
    for (let q = desde; q < hasta; q++) {
      const c = casillas[q];
      if (!uniforme) L += luzDeCasilla(mundo, c, g);
      const i = rejilla[c];
      if (i < 0) continue;
      const v = porAltura ? altura[i] + suerte * sorteoLuz[i] : porEdad ? -nacimiento[i] : sorteoLuz[i];
      let h = k++;
      while (h > 0 && (clave[h - 1] < v || (clave[h - 1] === v && sorteoLuz[ocupante[h - 1]] < sorteoLuz[i]))) {
        clave[h] = clave[h - 1];
        ocupante[h] = ocupante[h - 1];
        h--;
      }
      clave[h] = v;
      ocupante[h] = i;
    }
    llega += L;
    let queda = L;
    for (let h = 0; h < k; h++) {
      const i = ocupante[h];
      let toma = (fija > 0 ? fija : captura[i]) * queda;
      const usa = toma > tope ? tope : toma;
      if (vuelve) toma = usa;
      queda -= toma;
      luzDe[i] = usa;
      capturada += toma;
      aprovechada += usa;
      if (medida !== null) {
        const d = k * (mayor + 1) + h + 1;
        medida.donde[i] = d;
        medida.presencia[d]++;
        medida.capturada[d] += toma;
        medida.aprovechada[d] += usa;
        medida.zona[i] = z;
      }
    }
    if (medida !== null && k > 0) {
      GENES_LUZ.forEach((gen, e) => {
        let s = 0;
        for (let h = 0; h < k; h++) s += mundo[gen][ocupante[h]];
        medida.mediaZona[4 * z + e] = s / k;
        medida.total[e] += s;
      });
    }
  }
  if (medida !== null) for (let e = 0; e < 4; e++) medida.total[e] /= mundo.N;
  sumas[LLEGA] += llega;
  sumas[CAPTURA] += capturada;
  sumas[APROVECHA] += aprovechada;
}

/** Pasa a la contabilidad del mundo lo que han sumado los repartos. */
export function anotarLuz(mundo) {
  const { sumas } = mundo.luz;
  mundo.cont.luzLlega += sumas[LLEGA];
  mundo.cont.luzCapturada += sumas[CAPTURA];
  mundo.cont.luzAprovechada += sumas[APROVECHA];
  sumas.fill(0);
}

/**
 * Activa la medida por puestos: cuánto se cría, se muere y se recibe según el puesto en el
 * orden y cuántos hay en la zona. Cada cuenta es una tabla en la que la posición
 * `cuantos · (ladoZona² + 1) + puesto` (puesto 1 = el primero) es la de los que en ese ciclo ocupaban ese
 * puesto en una zona con `cuantos` organismos. A igual `cuantos`, cada zona y cada ciclo ponen un
 * organismo en cada puesto: comparar puestos es comparar dentro de la misma zona y el mismo momento.
 *
 * Y la selección de cada gen (ecuación de Price, suceso a suceso). Cada nacimiento y cada muerte cambia la
 * media del gen en la población según lo que se aparte de ella el que cría o el que muere. Esa diferencia se parte en dos:
 *   dentro   lo que se aparta de la media de su zona: ganar o perder frente a los vecinos de zona;
 *   entre    lo que se aparta la media de su zona de la de todos: que a la zona entera le vaya mejor o peor.
 * Se suma en los nacimientos y se resta en las muertes. Dividido entre la población es lo que la
 * selección ha movido la media; la mutación va aparte.
 *
 * No altera la simulación ni se guarda con ella. Las muertes las anota quien mide, con
 * `anotarMuerteLuz` desde `alMorir` (ver activarSeguimiento en mundo.js).
 */
export function activarMedidaLuz(mundo) {
  const largo = (mundo.luz.mayor + 1) ** 2;
  mundo.luz.medida = {
    donde: new Int32Array(mundo.capacidad), // la posición de cada uno en el último reparto; 0 = ninguno
    presencia: new Float64Array(largo),
    nacimientos: new Float64Array(largo),
    muertes: new Float64Array(largo),
    capturada: new Float64Array(largo),
    aprovechada: new Float64Array(largo),
    zona: new Int32Array(mundo.capacidad), // la zona de cada uno en el último reparto
    mediaZona: new Float64Array(4 * mundo.luz.zonas), // media de cada gen en cada zona, en este ciclo
    total: new Float64Array(4),            // y en toda la población
    dentro: new Float64Array(4),           // por gen, en el orden de GENES_LUZ
    entre: new Float64Array(4),
  };
  return mundo.luz.medida;
}

/** Anota un nacimiento (signo 1; `i` es el progenitor) o una muerte (−1) en la cuenta de la selección. */
function anotarCambio(mundo, i, signo) {
  const { medida } = mundo.luz;
  if (medida.donde[i] === 0) return; // ha muerto antes de su primer reparto
  const z = medida.zona[i];
  for (let e = 0; e < 4; e++) {
    const zona = medida.mediaZona[4 * z + e];
    medida.dentro[e] += signo * (mundo[GENES_LUZ[e]][i] - zona);
    medida.entre[e] += signo * (zona - medida.total[e]);
  }
}

/** Anota la muerte del organismo i en el puesto que tenía. */
export function anotarMuerteLuz(mundo, i) {
  const { medida } = mundo.luz;
  medida.muertes[medida.donde[i]]++;
  anotarCambio(mundo, i, -1);
}

/** Fallos de coherencia (lista vacía si todo está bien). */
export function fallosDeLuz(mundo) {
  const fallos = [];
  for (let i = 0; i < mundo.N; i++) {
    for (const gen of ['captura', 'testigoCaptura', 'sorteoLuz']) {
      if (!(mundo[gen][i] >= 0 && mundo[gen][i] <= 1)) fallos.push(`organismo ${i}: ${gen} fuera de [0, 1] (${mundo[gen][i]})`);
    }
    for (const gen of ['altura', 'testigoAltura']) {
      if (!(mundo[gen][i] >= 0 && Number.isFinite(mundo[gen][i]))) fallos.push(`organismo ${i}: ${gen} no válida (${mundo[gen][i]})`);
    }
    if (mundo.gastoLuz[i] !== mundo.p.costeCaptura * mundo.captura[i] + mundo.p.costeAltura * mundo.altura[i]) fallos.push(`organismo ${i}: gasto de sus genes de la luz desfasado`);
  }
  return fallos;
}
