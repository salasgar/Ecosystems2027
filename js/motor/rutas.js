// Rutas metabólicas al azar (experimento 17).
//
// El mundo tiene una tabla de rutas sorteada con `semillaRutas`. Cada ruta
// transforma un reactivo en un producto con un rendimiento entre 0 y 1; lo que
// falta se pierde como calor, así que ninguna ruta crea energía de la nada.
// Todas las sustancias se miden en unidades de energía.
//
// Las sustancias 0 y 1 son especiales:
//   LUZ      llega de fuera en cada ciclo y no se guarda. Si una ruta da luz,
//            esa luz se pierde.
//   ENERGIA  es la reserva E del organismo, la de siempre. Una ruta que la tiene
//            de reactivo quema reserva.
// Las demás (A, B, C…) son intermedias: solo sirven de paso.
//
// El genoma de un organismo es qué rutas tiene: una máscara de bits, el bit r
// para la ruta r. Detrás de las rutas de la tabla van las rutas testigo, que
// cuestan lo mismo y no hacen nada.
//
// Con el parámetro `rutas` en «no» (por defecto), nada de este archivo
// interviene, no se gasta ni un número al azar y el motor hace lo mismo que
// antes, número a número.
//
// La tabla sale de un generador propio, no del de la simulación. En ciclo.js no
// se toca el turno de cada organismo: el metabolismo de todos se hace al
// principio de cada ciclo (`metabolizarTodos`) y lo que cuestan las rutas va
// dentro del gasto fijo de cada uno. Los demás enganches son el nacimiento y la
// compactación.
//
// Con `medio` (experimento 32), además de luz entran en cada organismo las
// sustancias que haya en su casilla: los nutrientes A y B y el tóxico C, que cuesta
// energía según cuánto se lleve acumulado. Con `medio` en «no» (por defecto) nada de
// eso interviene. No gasta azar.

import { crearAzar, entero32, enteroMenorQue, geometrica, uniforme } from './azar.js';

export const LUZ = 0;
export const ENERGIA = 1;
/** Las sustancias que puede haber en el medio (experimento 32): dos nutrientes y un tóxico. */
export const NUTRIENTE_OESTE = 2; // A
export const NUTRIENTE_ESTE = 3;  // B
export const TOXICO = 4;          // C

const DOS32 = 4294967296;

/** Nombre de la sustancia `s`: luz, energía, A, B, C… */
export function nombreSustancia(s) {
  return s === LUZ ? 'luz' : s === ENERGIA ? 'energía' : String.fromCharCode(65 + s - 2);
}

/**
 * Tabla de rutas de una `semillaRutas`. De cada ruta se sortean, en este orden,
 * el reactivo (entre todas las sustancias), el producto (entre las demás) y el
 * rendimiento (uniforme, mayor que 0 y hasta 1).
 */
export function tablaDeRutas(semillaRutas, nSustancias, nRutas) {
  const est = crearAzar(semillaRutas >>> 0);
  const reactivo = new Uint8Array(nRutas);
  const producto = new Uint8Array(nRutas);
  const rendimiento = new Float64Array(nRutas);
  for (let r = 0; r < nRutas; r++) {
    reactivo[r] = enteroMenorQue(est, nSustancias);
    const otro = enteroMenorQue(est, nSustancias - 1);
    producto[r] = otro >= reactivo[r] ? otro + 1 : otro;
    rendimiento[r] = (entero32(est) + 1) / DOS32;
  }
  return { nSustancias, nRutas, reactivo, producto, rendimiento };
}

/** Texto de una ruta: «luz → A (0,83)». */
export function textoRuta(tabla, r) {
  return `${nombreSustancia(tabla.reactivo[r])} → ${nombreSustancia(tabla.producto[r])} (${tabla.rendimiento[r].toFixed(2).replace('.', ',')})`;
}

/**
 * Energía neta por ciclo que saca de la luz, en régimen estacionario, un
 * organismo con las rutas de `mascara`: la que le entra a la reserva menos la
 * que sus rutas queman. No descuenta el gasto fijo ni el coste de las rutas.
 *
 * Regla del turno: cada ruta transforma hasta `capacidadRuta` unidades de su
 * reactivo; si varias piden la misma sustancia y no hay para todas, se la
 * reparten a partes iguales. Todas actúan a la vez, así que lo que entra de una
 * sustancia en un ciclo es lo que sale en el siguiente, con el tope de lo que
 * sus rutas pueden transformar. De la reserva se supone que siempre hay.
 *
 * `trabajo` es un objeto { entra, sale, cuantas } de arrays de `nSustancias`
 * para no reservar memoria en cada llamada (opcional). `aporte`, también opcional,
 * es lo que entra del medio en cada ciclo de cada sustancia intermedia (un array de
 * `nSustancias`; ver `aporteEn`). Después de la llamada, `trabajo.entra` es lo que
 * entra por ciclo de cada intermedia, entre el medio y las rutas.
 */
export function energiaNeta(tabla, mascara, luz, capacidadRuta, trabajo, aporte = null) {
  const S = tabla.nSustancias, R = tabla.nRutas;
  const { reactivo, producto, rendimiento } = tabla;
  const entra = trabajo?.entra ?? new Float64Array(S);
  const sale = trabajo?.sale ?? new Float64Array(S);
  const cuantas = trabajo?.cuantas ?? new Int32Array(S);
  cuantas.fill(0);
  for (let r = 0; r < R; r++) if ((mascara >>> r) & 1) cuantas[reactivo[r]]++;
  entra.fill(0);
  if (aporte !== null) for (let s = 2; s < S; s++) entra[s] = aporte[s];
  for (let vuelta = 0; vuelta < 5000; vuelta++) {
    // Lo que cada ruta recibe de su reactivo.
    for (let s = 0; s < S; s++) {
      if (cuantas[s] === 0) { sale[s] = 0; continue; }
      const tope = capacidadRuta;
      const hay = s === LUZ ? luz : s === ENERGIA ? Infinity : entra[s];
      const parte = hay / cuantas[s];
      sale[s] = parte < tope ? parte : tope;
    }
    let cambio = 0;
    for (let s = 2; s < S; s++) {
      let suma = aporte !== null ? aporte[s] : 0;
      for (let r = 0; r < R; r++) {
        if (((mascara >>> r) & 1) && producto[r] === s) suma += rendimiento[r] * sale[reactivo[r]];
      }
      const d = suma - entra[s];
      if (d > cambio) cambio = d; else if (-d > cambio) cambio = -d;
      entra[s] = suma;
    }
    if (cambio < 1e-12) break;
  }
  for (let s = 0; s < S; s++) {
    if (cuantas[s] === 0) { sale[s] = 0; continue; }
    const hay = s === LUZ ? luz : s === ENERGIA ? Infinity : entra[s];
    const parte = hay / cuantas[s];
    sale[s] = parte < capacidadRuta ? parte : capacidadRuta;
  }
  let gana = 0;
  for (let r = 0; r < R; r++) {
    if (((mascara >>> r) & 1) && producto[r] === ENERGIA) gana += rendimiento[r] * sale[reactivo[r]];
  }
  return gana - cuantas[ENERGIA] * sale[ENERGIA];
}

// ---------------------------------------------------------------------------
// El genoma: qué rutas tiene cada uno
// ---------------------------------------------------------------------------

/** Máscara con los `n` bits más bajos a 1 (n de 0 a 32). */
export function mascaraDe(n) {
  return n >= 32 ? 0xffffffff : ((1 << n) >>> 0) - 1;
}

/** Cuántas rutas (y testigos) hay en una máscara. */
export function cuantasRutas(mascara) {
  let m = mascara | 0;
  let n = 0;
  for (; m !== 0; m &= m - 1) n++;
  return n;
}

/**
 * Un genoma al azar de `nBits` rutas, cada una con probabilidad `prob`. Con 1/2 gasta un
 * número del generador; con otra, uno por ruta.
 */
export function mascaraAlAzar(est, nBits, prob = 0.5) {
  if (prob === 0.5) return (entero32(est) & mascaraDe(nBits)) >>> 0;
  let m = 0;
  for (let r = 0; r < nBits; r++) if (uniforme(est) < prob) m |= 1 << r;
  return m >>> 0;
}

/**
 * Mutación de un genoma: cada una de sus `nBits` rutas se gana o se pierde con
 * probabilidad `mu`. En vez de tirar un dado por ruta, se sortea a cuántas rutas
 * está la siguiente que cambia. Devuelve la máscara nueva. Con `mu` = 0 no gasta azar.
 */
export function mutarRutas(mascara, nBits, mu, est) {
  if (!(mu > 0)) return mascara >>> 0;
  let m = mascara | 0;
  let pos = geometrica(est, mu) - 1;
  while (pos < nBits) {
    m ^= 1 << pos;
    pos += geometrica(est, mu);
  }
  return m >>> 0;
}

/** Lista de las rutas de una máscara: «3, 7, 15, t0» (se numeran desde 0, como en la tabla; las testigo, «t0», «t1»…). */
export function textoMascara(mascara, nRutas, nTestigos = 0) {
  const lista = [];
  for (let r = 0; r < nRutas + nTestigos; r++) {
    if ((mascara >>> r) & 1) lista.push(r < nRutas ? String(r) : `t${r - nRutas}`);
  }
  return lista.join(', ');
}

// ---------------------------------------------------------------------------
// Las rutas de cada organismo del mundo
// ---------------------------------------------------------------------------

/** Reserva en el mundo el sitio de las rutas. Se llama al crear el mundo, solo con `rutas` = «si». */
export function prepararRutas(mundo) {
  const p = mundo.p;
  const S = p.sustancias;
  mundo.tablaRutas = tablaDeRutas(p.semillaRutas, S, p.numeroRutas);
  mundo.bitsRutas = p.numeroRutas + p.rutasTestigo;            // largo del genoma
  mundo.mascaraRutas = mascaraDe(p.numeroRutas) | 0;           // los bits de las rutas de la tabla (sin los testigos)
  mundo.rutasDe = new Uint32Array(mundo.capacidad);            // el genoma de cada organismo
  mundo.costeRutas = new Float64Array(mundo.capacidad);        // derivado: costeRuta · (rutas y testigos que tiene)
  mundo.intermedias = S - 2;
  // Reserva de la sustancia s (s ≥ 2) del organismo i: en i·(S − 2) + s − 2.
  mundo.sustancias = new Float64Array(mundo.capacidad * Math.max(1, S - 2));
  // Sumas de la contabilidad del metabolismo, que ciclo.js vuelca al acabar: ingreso,
  // desperdicio, quema, coste de las rutas y daño del tóxico.
  mundo.sumasRutas = new Float64Array(5);
  // Lo que usa `metabolizar`, en un objeto pequeño: el mundo tiene tantos campos
  // que leerlos de él en cada turno de cada organismo sale caro.
  mundo.metabolismo = {
    rutasDe: mundo.rutasDe, mascara: mundo.mascaraRutas,
    reactivo: mundo.tablaRutas.reactivo, producto: mundo.tablaRutas.producto, rendimiento: mundo.tablaRutas.rendimiento,
    S, intermedias: mundo.intermedias, sustancias: mundo.sustancias, sumas: mundo.sumasRutas,
  };
  if (p.medio !== 'no') mundo.medio = repartoDelMedio(p, mundo.m, mundo.n);
  if (mundo.fundador === null) {
    mundo.fundador = new Int32Array(mundo.capacidad); // número del organismo al azar del que desciende
    mundo.nFundadores = 0;
  }
}

/** Calcula lo que cuestan por ciclo las rutas del organismo `i` (`derivar`, en mundo.js, lo suma a su gasto fijo). */
export function derivarRutas(mundo, i) {
  mundo.costeRutas[i] = mundo.p.costeRuta * cuantasRutas(mundo.rutasDe[i]);
}

/**
 * Rutas de un organismo recién colocado (`colocar`, en mundo.js). Con `mascara`,
 * esas; sin ella, un genoma al azar, con el generador del mundo. Empieza sin
 * reservas de sustancias intermedias. Con `fundador`, desciende de ese organismo
 * al azar (es un clon); sin él, es un fundador nuevo. (Si hay además cromosoma,
 * el fundador ya lo ha puesto `ponerCromosoma`.)
 */
export function ponerRutas(mundo, i, mascara, fundador) {
  mundo.rutasDe[i] = mascara === undefined || mascara === null
    ? mascaraAlAzar(mundo.azar, mundo.bitsRutas, mundo.p.probRutaInicial)
    : (mascara & mascaraDe(mundo.bitsRutas)) >>> 0;
  const I = mundo.intermedias;
  mundo.sustancias.fill(0, i * I, (i + 1) * I);
  if (mundo.cromosoma === null) mundo.fundador[i] = fundador === undefined || fundador === null ? mundo.nFundadores++ : fundador;
  derivarRutas(mundo, i);
}

/**
 * Rutas de la cría `j` del organismo `i`, con el generador `est` (el del mundo,
 * ya volcado). Son las del progenitor, y cada una se gana o se pierde con
 * probabilidad `mutacionRuta`; con `herenciaRutas` = «no» (el control), un
 * genoma nuevo al azar. La cría no hereda las reservas de sustancias
 * intermedias. Desciende del mismo fundador que su progenitor. (El coste de sus
 * rutas lo suma ciclo.js a su gasto fijo, que se calcula después.)
 */
export function nacerConRutas(mundo, i, j, est) {
  const p = mundo.p;
  mundo.rutasDe[j] = p.herenciaRutas === 'no'
    ? mascaraAlAzar(est, mundo.bitsRutas, p.probRutaInicial)
    : mutarRutas(mundo.rutasDe[i], mundo.bitsRutas, p.mutacionRuta, est);
  const I = mundo.intermedias;
  mundo.sustancias.fill(0, j * I, (j + 1) * I);
  mundo.fundador[j] = mundo.fundador[i];
  derivarRutas(mundo, j);
}

/**
 * Genoma del clon del organismo `i`: el suyo con las mutaciones de un
 * nacimiento (o al azar, en el control sin herencia). Usa el generador del mundo.
 */
export function rutasDeClon(mundo, i) {
  const p = mundo.p;
  return p.herenciaRutas === 'no'
    ? mascaraAlAzar(mundo.azar, mundo.bitsRutas, p.probRutaInicial)
    : mutarRutas(mundo.rutasDe[i], mundo.bitsRutas, p.mutacionRuta, mundo.azar);
}

/** Copia las rutas, las reservas y el fundador del organismo `u` en el hueco `h` (compactación, en ciclo.js). */
export function moverRutas(mundo, h, u) {
  mundo.rutasDe[h] = mundo.rutasDe[u];
  mundo.costeRutas[h] = mundo.costeRutas[u];
  const I = mundo.intermedias;
  mundo.sustancias.copyWithin(h * I, u * I, (u + 1) * I);
  mundo.fundador[h] = mundo.fundador[u];
}

// ---------------------------------------------------------------------------
// Las sustancias del medio (experimento 32)
// ---------------------------------------------------------------------------

/**
 * Qué parte de cada sustancia del medio hay en la casilla de la fila `f` y la columna
 * `c` de un tablero de `m` filas y `n` columnas: { A, B, C }, de 0 (nada) a 1 (toda).
 * Con «zonas», A está en la mitad oeste, B en la este y C en la mitad sur; con
 * «uniforme», la mitad de cada una en todas partes; con «no», nada.
 */
export function medioEn(p, f, c, n, m) {
  if (p.rutas !== 'si' || p.medio === 'no') return { A: 0, B: 0, C: 0 };
  if (p.medio === 'uniforme') return { A: 0.5, B: 0.5, C: 0.5 };
  const este = c >= n / 2;
  return { A: este ? 0 : 1, B: este ? 1 : 0, C: f >= m / 2 ? 1 : 0 };
}

/** Lo que entra por ciclo de cada sustancia en una casilla con esas partes (lo que da `medioEn`): un array por sustancia. */
export function aporteEn(p, hay) {
  const v = new Float64Array(p.sustancias);
  if (p.medio === 'no') return v;
  v[NUTRIENTE_OESTE] = p.aporteNutriente * hay.A;
  v[NUTRIENTE_ESTE] = p.aporteNutriente * hay.B;
  v[TOXICO] = p.aporteToxico * hay.C;
  return v;
}

/** Las partes de `medioEn` de todas las casillas, en tres arrays. */
function repartoDelMedio(p, m, n) {
  const medio = { A: new Float64Array(n * m), B: new Float64Array(n * m), C: new Float64Array(n * m) };
  for (let f = 0; f < m; f++) {
    for (let c = 0; c < n; c++) {
      const hay = medioEn(p, f, c, n, m);
      for (const s of ['A', 'B', 'C']) medio[s][f * n + c] = hay[s];
    }
  }
  return medio;
}

/** Mete en la reserva de una sustancia lo que entra del medio. Lo que pasa de la capacidad se pierde. */
function tragar(sust, k, entra, C) {
  const v = sust[k] + entra;
  sust[k] = v > C ? C : v;
}

// ---------------------------------------------------------------------------
// El metabolismo de un turno
// ---------------------------------------------------------------------------

// Trabajo del metabolismo, por sustancia: cuántas rutas la piden, cuánto recibe
// cada una, cuánto se gasta en total y cuánto se produce.
const CUANTAS = new Int32Array(64);
const PARTE = new Float64Array(64);
const GASTA = new Float64Array(64);
const ENTRA = new Float64Array(64);

/**
 * Metabolismo del organismo `i` en un ciclo. `mt` es `mundo.metabolismo`; `luz`,
 * la luz que recibe en este ciclo; `E`, su reserva al empezar el ciclo; `C`, su
 * capacidad, y `q`, el parámetro `capacidadRuta`. Devuelve la reserva después
 * del metabolismo.
 *
 * Cada ruta que tiene transforma hasta `capacidadRuta` unidades de su reactivo;
 * si varias piden la misma sustancia y no hay para todas, se la reparten a
 * partes iguales. Todas actúan a la vez sobre lo que había al empezar el ciclo:
 * la luz del ciclo, la reserva `E` y las reservas de las intermedias. Lo
 * producido se suma después: la energía, a la reserva (lo que no cabe en `C` es
 * desperdicio); cada intermedia, a su reserva (lo que pasa de `C` se pierde); la
 * luz producida se pierde. La luz que no se usa también se pierde.
 *
 * Suma en `mundo.sumasRutas` lo que entra en la reserva, lo que se desperdicia
 * por el tope y lo que las rutas queman de la reserva.
 */
export function metabolizar(mt, i, luz, E, C, q) {
  const m0 = mt.rutasDe[i] & mt.mascara;
  if (m0 === 0) return E;
  const reactivo = mt.reactivo;
  const producto = mt.producto;
  const rendimiento = mt.rendimiento;
  const S = mt.S;
  const sust = mt.sustancias;
  const base = i * mt.intermedias - 2;
  for (let s = 0; s < S; s++) { CUANTAS[s] = 0; ENTRA[s] = 0; }
  for (let m = m0; m !== 0; m &= m - 1) CUANTAS[reactivo[31 - Math.clz32(m & -m)]]++;
  for (let s = 0; s < S; s++) {
    const k = CUANTAS[s];
    if (k === 0) { PARTE[s] = 0; GASTA[s] = 0; continue; }
    const hay = s === LUZ ? luz : s === ENERGIA ? E : sust[base + s];
    if (hay < k * q) {
      // No hay para todas: se lo reparten entero.
      PARTE[s] = hay / k;
      GASTA[s] = hay;
    } else {
      PARTE[s] = q;
      GASTA[s] = k * q;
    }
  }
  for (let m = m0; m !== 0; m &= m - 1) {
    const r = 31 - Math.clz32(m & -m);
    ENTRA[producto[r]] += rendimiento[r] * PARTE[reactivo[r]];
  }
  for (let s = 2; s < S; s++) {
    const v = sust[base + s] - GASTA[s] + ENTRA[s];
    sust[base + s] = v > C ? C : v;
  }
  const sumas = mt.sumas;
  const quema = GASTA[ENERGIA];
  const produce = ENTRA[ENERGIA];
  let E2 = E - quema + produce;
  if (E2 > C) {
    sumas[1] += E2 - C;
    sumas[0] += produce - (E2 - C);
    E2 = C;
  } else {
    sumas[0] += produce;
  }
  sumas[2] += quema;
  return E2;
}

/**
 * Metabolismo de todos los organismos, al principio de un ciclo y antes de los
 * turnos: a cada uno, la luz que le toca en este ciclo (la misma que recibiría
 * sin rutas: según el modo de luz y, con capacidades, su fotosíntesis; los
 * animales de la cadena trófica, ninguna) la transforman sus rutas. `N0` son los
 * organismos que hay al empezar el ciclo y `g`, la energía por ciclo de luz de
 * hoy. No gasta azar. `distCol` y `cosHora` tienen que estar ya calculados.
 *
 * Con sustancias en el medio, a cada uno le cuesta además `toxicidad` por cada unidad
 * de C que llevaba al empezar el ciclo (como mucho, toda la reserva que le quede), y
 * al final entran en sus reservas las de su casilla: sus rutas las usan en el
 * ciclo siguiente.
 */
export function metabolizarTodos(mundo, N0, g) {
  const p = mundo.p;
  const mt = mundo.metabolismo;
  const q = p.capacidadRuta;
  const { energia, cap, fila, col, nivel, fotosintesis, costeRutas } = mundo;
  const { semiancho, senSen, cosCos, distCol, cosHora } = mundo;
  const luzUniforme = p.modoLuz === 'uniforme';
  const porElevacion = p.modoLuz === 'elevacion';
  const gMitad = g / 2;
  const gElev = (g * Math.PI) / 2;
  const cadena = p.cadenaTrofica === 'si';
  const hayCap = p.capacidades !== 'no';
  const capProporcional = p.capacidades === 'proporcionales';
  const porReserva = 0.01 / p.reservaReferencia;
  const { medio, celda, sustancias, intermedias } = mundo;
  const hayMedio = medio !== null;
  const nutriente = p.aporteNutriente, toxico = p.aporteToxico, toxicidad = p.toxicidad;
  let costes = 0, dano = 0;
  for (let i = 0; i < N0; i++) {
    const E = energia[i];
    const base = i * intermedias - 2; // la reserva de la sustancia s, en base + s
    const llevaba = hayMedio ? sustancias[base + TOXICO] : 0;
    let gan = 0;
    if (cadena && nivel[i] !== 0) {
      // Los animales no reciben luz.
    } else if (luzUniforme) {
      gan = gMitad;
    } else if (porElevacion) {
      const f = fila[i];
      const senElev = senSen[f] + cosCos[f] * cosHora[col[i]];
      if (senElev > 0) gan = gElev * senElev;
    } else if (distCol[col[i]] < semiancho[fila[i]]) {
      gan = g;
    }
    if (hayCap && gan > 0) gan *= capProporcional ? porReserva * fotosintesis[i] * E : 0.01 * fotosintesis[i];
    energia[i] = metabolizar(mt, i, gan, E, cap[i], q);
    if (hayMedio) {
      const d = Math.min(energia[i], toxicidad * llevaba);
      energia[i] -= d;
      dano += d;
      const casilla = celda[i];
      tragar(sustancias, base + NUTRIENTE_OESTE, nutriente * medio.A[casilla], cap[i]);
      tragar(sustancias, base + NUTRIENTE_ESTE, nutriente * medio.B[casilla], cap[i]);
      tragar(sustancias, base + TOXICO, toxico * medio.C[casilla], cap[i]);
    }
    costes += costeRutas[i];
  }
  // Lo que van a pagar por sus rutas en su turno, dentro del gasto fijo. Si a alguno
  // se lo comen antes de que le llegue, ciclo.js lo descuenta.
  mt.sumas[3] += costes;
  mt.sumas[4] += dano;
}

/**
 * Lo que le sobra por ciclo, en régimen estacionario, a un organismo con el
 * genoma `mascara` y la capacidad de almacenamiento `capacidad`, con la luz
 * uniforme de los parámetros `p`: la energía neta de sus rutas menos el gasto
 * por seguir vivo, el de la capacidad y el de sus rutas y testigos. Es viable
 * si es mayor que 0.
 */
export function margenDe(p, tabla, mascara, capacidad, trabajo) {
  const neta = energiaNeta(tabla, (mascara & mascaraDe(tabla.nRutas)) >>> 0, p.ganancia / 2, p.capacidadRuta, trabajo);
  return neta - p.mantenimiento - p.costeCapacidad * capacidad - p.costeRuta * cuantasRutas(mascara);
}

/**
 * Como `margenDe`, en una casilla con sustancias en el medio: `hay` es lo que da
 * `medioEn`. Descuenta también el daño del tóxico que se lleva dentro en régimen
 * estacionario: lo que entra en un ciclo, si sus rutas lo gastan todo; si no, se
 * acumula hasta llenar la capacidad.
 */
export function margenEnMedio(p, tabla, mascara, capacidad, hay) {
  if (p.medio === 'no') return margenDe(p, tabla, mascara, capacidad);
  const S = tabla.nSustancias;
  const trabajo = { entra: new Float64Array(S), sale: new Float64Array(S), cuantas: new Int32Array(S) };
  const rutas = (mascara & mascaraDe(tabla.nRutas)) >>> 0;
  const neta = energiaNeta(tabla, rutas, p.ganancia / 2, p.capacidadRuta, trabajo, aporteEn(p, hay));
  const entra = trabajo.entra[TOXICO];
  const seAcumula = entra > 1e-9 && entra > trabajo.cuantas[TOXICO] * p.capacidadRuta + 1e-9;
  return neta - p.mantenimiento - p.costeCapacidad * capacidad - p.costeRuta * cuantasRutas(mascara)
    - p.toxicidad * (seAcumula ? capacidad : entra);
}
