// Dos minerales y trueque entre vecinos (experimento 26): el primer paso del comercio.
//
// Hay dos minerales, el A y el B. Cada casilla da en cada ciclo un poco de los dos, pero no
// lo mismo: el tablero está partido en zonas de columnas, y en unas abunda el A y en las
// otras el B (`contrasteMinerales` dice cuánto; con 0, todas las casillas dan lo mismo).
// Cada organismo guarda lo que recoge, hasta `reservaMineral` de cada uno. Tener una cría
// gasta `mineralPorCria` de A y otro tanto de B: sin las dos cosas, no se cría.
//
// Trueque. Cada organismo lleva el gen `disposicion`, entre 0 y 1, y hace dos cosas con él:
//   - ofrecer: en cada ciclo, con probabilidad `frecuenciaTrueque` · disposición, prueba con
//     una de sus 8 casillas vecinas. Con `turnoTrueque` = «si», en ese ciclo ya no puede criar:
//     es lo que cuesta, tenga suerte o no;
//   - aceptar: si le ofrecen, dice que sí con probabilidad igual a su disposición.
// Si los dos quieren, hay trato cuando a uno le sobra A y al otro le sobra B («le sobra»: tiene
// más de ese que del otro). Cada uno da `loteTrueque` y recibe lo mismo. Si a alguno no le
// queda bastante para dar, o no le cabe lo que recibe, no hay trato. Nadie regala nada.
// Con `tipoCambio` = «heredable» cada uno lleva además el gen `precio`: cuánto pide por cada
// unidad que da. Hay trato si el producto de los dos precios no pasa de 1, y se cierra en el
// punto medio (geométrico) entre lo que pide uno y lo que está dispuesto a dar el otro.
//
// No hay tipos de organismo: las reglas son iguales para todos y nadie sabe en qué zona está.
//
// Con el parámetro `trueque` en «no» nada de este archivo interviene, no se gasta ni un
// número al azar y el motor hace lo mismo que antes, número a número.
//
// Todo va antes de los turnos (`comerciarTodos`, una vez por ciclo) salvo la condición de
// criar, el nacimiento y la compactación. El estado está entero en `mundo.trueque`.

import { entero32 } from './azar.js';
import { rebotar } from './capacidades.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;
const DF = Int32Array.of(-1, -1, -1, 0, 0, 1, 1, 1);
const DC = Int32Array.of(-1, 0, 1, -1, 1, -1, 0, 1);

/** Lo que lleva cada organismo. Se copia al compactar y se guarda con la simulación. */
export const CAMPOS_TRUEQUE = [
  'disposicion', 'testigoDisposicion', // el gen y su testigo, que muta igual y no hace nada
  'precio', 'testigoPrecio',           // lo mismo con el precio (1 si no es heredable)
  'mineralA', 'mineralB',              // lo que tiene guardado
  // Para medir; no cambian nada:
  'dioA', 'dioB',    // tratos de su vida en los que dio A y en los que dio B
  'crias',           // crías que ha tenido
  'colNacer',        // columna en la que nació
  'zonaPrevia',      // zona en la que estaba en el ciclo anterior
  'marca',           // la pone la herramienta que quiera seguir a alguien; las crías nacen con -1
];

function cuentasVacias() {
  return {
    ofertas: 0,        // veces que alguien ofrece
    sinVecino: 0,      // de ellas, a una casilla vacía o fuera del tablero
    rechazos: 0,       // el otro no quiso
    sinComplemento: 0, // a los dos les sobraba lo mismo (o a uno no le sobraba nada)
    sinExistencias: 0, // no había bastante para dar, o no cabía
    sinPrecio: 0,      // los dos pedían demasiado
    tratos: 0,
    tratosEntreZonas: 0,     // entre dos organismos de zonas distintas
    tratosReventa: 0,        // en la misma zona: uno de los dos da allí el mineral que escasea
    truequeAhaciaB: 0,       // A que pasa por trueque de la zona de A a la de B, menos lo que vuelve
    truequeBhaciaA: 0,       // B que pasa por trueque de la zona de B a la de A, menos lo que vuelve
    cruces: 0,               // organismos que cambian de zona andando
    acarreoAhaciaB: 0,       // lo mismo que los dos de arriba, con lo que llevan encima los que cruzan
    acarreoBhaciaA: 0,
  };
}

/** Prepara el mundo. Lo llama `crearMundo` si `trueque` = «si». */
export function prepararTrueque(mundo) {
  const { p, n, capacidad } = mundo;
  const T = { cuentas: cuentasVacias() };
  for (const c of CAMPOS_TRUEQUE) T[c] = new Float64Array(capacidad);
  T.ocupado = new Uint8Array(capacidad); // 1 si en este ciclo ha gastado el turno de criar en ofrecer
  // Zona de cada columna (0: abunda el A; 1: abunda el B) y su distancia a la frontera más
  // cercana: 1 en las dos columnas que la tocan.
  T.zona = Uint8Array.from({ length: n }, (_, c) => Math.floor((c * 2 * p.franjasMinerales) / n) % 2);
  T.profundidad = Int32Array.from({ length: n }, (_, c) => {
    for (let d = 1; d < n; d++) {
      if (T.zona[(c + d) % n] !== T.zona[c] || T.zona[(c - d + n) % n] !== T.zona[c]) return d;
    }
    return 0;
  });
  T.daA = Float64Array.from(T.zona, (z) => p.aporteMineral * (z === 0 ? 1 + p.contrasteMinerales : 1 - p.contrasteMinerales));
  T.daB = Float64Array.from(T.zona, (z) => p.aporteMineral * (z === 1 ? 1 + p.contrasteMinerales : 1 - p.contrasteMinerales));
  T.tratosEn = new Float64Array(n + 1); // tratos según la profundidad de quien ofrece
  T.criasEn = new Float64Array(n + 1);  // y crías según la de la madre
  T.criasMarcadas = null; // opcional, para una herramienta: crías de cada marca, viva o muerta la madre
  mundo.trueque = T;
}

/** Genes de un organismo sembrado al azar. */
export function sortearTrueque(p, entre) {
  const g = { disposicion: entre(p.truequeInicialMin, p.truequeInicialMax), testigoDisposicion: entre(p.truequeInicialMin, p.truequeInicialMax) };
  if (p.tipoCambio === 'heredable') { g.precio = p.precioInicial; g.testigoPrecio = p.precioInicial; }
  return g;
}

/** Genes de un organismo colocado. Empieza con lo justo para una cría de cada mineral. */
export function ponerTrueque(mundo, i, genes) {
  const T = mundo.trueque;
  T.disposicion[i] = genes.disposicion ?? 0;
  T.testigoDisposicion[i] = genes.testigoDisposicion ?? T.disposicion[i];
  T.precio[i] = genes.precio ?? 1;
  T.testigoPrecio[i] = genes.testigoPrecio ?? T.precio[i];
  T.mineralA[i] = genes.mineralA ?? Math.min(mundo.p.mineralPorCria, mundo.p.reservaMineral);
  T.mineralB[i] = genes.mineralB ?? Math.min(mundo.p.mineralPorCria, mundo.p.reservaMineral);
  estrenar(T, i, mundo.col[i]);
}

function estrenar(T, i, columna) {
  T.dioA[i] = 0;
  T.dioB[i] = 0;
  T.crias[i] = 0;
  T.colNacer[i] = columna;
  T.zonaPrevia[i] = T.zona[columna];
  T.marca[i] = -1;
  T.ocupado[i] = 0;
}

/** Si el organismo `i` puede criar en este ciclo: tiene los dos minerales y no ha gastado el turno. */
export function puedeCriar(mundo, i) {
  const T = mundo.trueque;
  const q = mundo.p.mineralPorCria;
  return T.ocupado[i] === 0 && T.mineralA[i] >= q && T.mineralB[i] >= q;
}

/** La cría `j` del organismo `i`, en la columna `columna`: él paga los minerales y ella hereda los genes con mutación. */
export function nacerConTrueque(mundo, i, j, columna, est) {
  const T = mundo.trueque;
  const p = mundo.p;
  T.mineralA[i] -= p.mineralPorCria;
  T.mineralB[i] -= p.mineralPorCria;
  T.crias[i]++;
  T.criasEn[T.profundidad[mundo.col[i]]]++;
  if (T.criasMarcadas !== null && T.marca[i] >= 0) T.criasMarcadas[T.marca[i]]++;
  let radio = p.sigmaTrueque * Math.sqrt(-2 * Math.log((entero32(est) + 1) / (DOS32 + 1)));
  let ang = (DOS_PI * entero32(est)) / DOS32;
  T.disposicion[j] = rebotar(T.disposicion[i] + radio * Math.cos(ang), 1);
  T.testigoDisposicion[j] = rebotar(T.testigoDisposicion[i] + radio * Math.sin(ang), 1);
  T.precio[j] = T.precio[i];
  T.testigoPrecio[j] = T.testigoPrecio[i];
  if (p.tipoCambio === 'heredable') {
    radio = p.sigmaLog * Math.sqrt(-2 * Math.log((entero32(est) + 1) / (DOS32 + 1)));
    ang = (DOS_PI * entero32(est)) / DOS32;
    T.precio[j] *= Math.exp(radio * Math.cos(ang));
    T.testigoPrecio[j] *= Math.exp(radio * Math.sin(ang));
  }
  T.mineralA[j] = 0; // lo que ha pagado su madre es su cuerpo: nace sin nada guardado
  T.mineralB[j] = 0;
  estrenar(T, j, columna);
}

/** Al compactar la lista, el organismo `u` pasa al hueco. */
export function moverTrueque(mundo, hueco, u) {
  const T = mundo.trueque;
  for (let k = 0; k < CAMPOS_TRUEQUE.length; k++) {
    const a = T[CAMPOS_TRUEQUE[k]];
    a[hueco] = a[u];
  }
}

/**
 * Una vez por ciclo, antes de los turnos: cada organismo recoge los minerales de su casilla
 * y, después, los que quieren ofrecen. Se recorre la lista en el mismo orden que los turnos
 * (desde `inicio` y en el sentido `sentido`). Gasta azar del generador del mundo, `est`.
 */
export function comerciarTodos(mundo, N0, inicio, sentido, est) {
  const { p, col, trueque: T } = mundo;
  const { mineralA, mineralB, disposicion, zonaPrevia, ocupado, zona, daA, daB, cuentas } = T;
  const tope = p.reservaMineral;
  for (let i = 0; i < N0; i++) {
    const c = col[i];
    if (zonaPrevia[i] !== zona[c]) { // ha cruzado la frontera con lo que llevaba encima
      const s = zona[c] === 1 ? 1 : -1;
      cuentas.cruces++;
      cuentas.acarreoAhaciaB += s * mineralA[i];
      cuentas.acarreoBhaciaA -= s * mineralB[i];
      zonaPrevia[i] = zona[c];
    }
    const a = mineralA[i] + daA[c];
    const b = mineralB[i] + daB[c];
    mineralA[i] = a > tope ? tope : a;
    mineralB[i] = b > tope ? tope : b;
    ocupado[i] = 0;
  }
  const porUnidad = p.frecuenciaTrueque * DOS32;
  if (!(porUnidad > 0)) return;
  const conTurno = p.turnoTrueque === 'si' ? 1 : 0;
  // El sorteo de quién ofrece se hace con las cuentas de azar.js escritas en línea, como en ciclo.js.
  let ra = est[0], rb = est[1], rc = est[2], rd = est[3];
  for (let q = 0, i = inicio; q < N0; q++, i += sentido) {
    if (i === N0) i = 0;
    else if (i < 0) i = N0 - 1;
    const tt = (((ra + rb) | 0) + rd) | 0;
    rd = (rd + 1) | 0;
    ra = rb ^ (rb >>> 9);
    rb = (rc + (rc << 3)) | 0;
    rc = (rc << 21) | (rc >>> 11);
    rc = (rc + tt) | 0;
    if (!((tt >>> 0) < porUnidad * disposicion[i])) continue;
    est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
    ofrecer(mundo, i, conTurno, est);
    ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
  }
  est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
}

/** El organismo `i` ofrece a una de sus 8 vecinas al azar. */
function ofrecer(mundo, i, conTurno, est) {
  const { n, m, col, fila, rejilla, trueque: T } = mundo;
  const { cuentas } = T;
  T.ocupado[i] = conTurno;
  cuentas.ofertas++;
  const k = entero32(est) & 7;
  const f = fila[i] + DF[k];
  let c = col[i] + DC[k];
  if (c < 0) c += n;
  else if (c >= n) c -= n;
  const j = f < 0 || f >= m ? -1 : rejilla[f * n + c];
  if (j < 0) { cuentas.sinVecino++; return; }
  if (!(entero32(est) < DOS32 * T.disposicion[j])) { cuentas.rechazos++; return; }
  tratar(mundo, i, j);
}

/** Trato entre `i`, que ofrece, y `j`, que ha aceptado. Devuelve si se ha cerrado. */
export function tratar(mundo, i, j) {
  const { p, col, trueque: T } = mundo;
  const { mineralA, mineralB, cuentas } = T;
  const sobraI = mineralA[i] - mineralB[i];
  const sobraJ = mineralA[j] - mineralB[j];
  if (!(sobraI * sobraJ < 0)) { cuentas.sinComplemento++; return false; }
  const daA = sobraI > 0 ? i : j; // el que da A y recibe B
  const daB = sobraI > 0 ? j : i;
  let x = p.loteTrueque; // el A que cambia de manos
  let y = x;             // y el B
  if (p.tipoCambio === 'heredable') {
    const pa = T.precio[daA]; // B que pide por cada unidad de A
    const pb = T.precio[daB]; // A que pide por cada unidad de B
    if (pa * pb > 1) { cuentas.sinPrecio++; return false; }
    const r = Math.sqrt(Math.sqrt(pa / pb)); // B por unidad de A: r² = √(pa · 1/pb). Se intercambian x e y con x · y = lote²
    x /= r;
    y *= r;
  }
  const tope = p.reservaMineral;
  if (mineralA[daA] < x || mineralB[daB] < y || mineralB[daA] + y > tope || mineralA[daB] + x > tope) {
    cuentas.sinExistencias++;
    return false;
  }
  if (p.truequeMueve === 'si') {
    mineralA[daA] -= x;
    mineralB[daA] += y;
    mineralA[daB] += x;
    mineralB[daB] -= y;
  }
  T.dioA[daA]++;
  T.dioB[daB]++;
  cuentas.tratos++;
  T.tratosEn[T.profundidad[col[i]]]++;
  const za = T.zona[col[daA]];
  if (za === T.zona[col[daB]]) cuentas.tratosReventa++;
  else {
    cuentas.tratosEntreZonas++;
    const s = za === 0 ? 1 : -1; // −1: el que da A está en la zona de B
    if (p.truequeMueve === 'si') {
      cuentas.truequeAhaciaB += s * x;
      cuentas.truequeBhaciaA += s * y;
    }
  }
  return true;
}

/** Datos del organismo `i` (para la ficha de la app y para clonarlo). */
export function datosTrueque(mundo, i) {
  const d = {};
  for (const c of CAMPOS_TRUEQUE) if (c !== 'marca' && c !== 'zonaPrevia') d[c] = mundo.trueque[c][i];
  return d;
}

/** Lo que hay que guardar para seguir igual. */
export function estadoDeTrueque(mundo) {
  const T = mundo.trueque;
  const e = { cuentas: { ...T.cuentas }, tratosEn: T.tratosEn.slice(), criasEn: T.criasEn.slice() };
  for (const c of CAMPOS_TRUEQUE) e[c] = T[c].slice(0, mundo.N);
  return e;
}

export function restaurarTrueque(mundo, e) {
  const T = mundo.trueque;
  T.cuentas = { ...T.cuentas, ...e.cuentas };
  T.tratosEn.set(e.tratosEn);
  T.criasEn.set(e.criasEn);
  for (const c of CAMPOS_TRUEQUE) T[c].set(e[c]);
}

/** Fallos de coherencia (lista vacía si todo está bien). */
export function fallosDeTrueque(mundo) {
  const fallos = [];
  const T = mundo.trueque;
  const tope = mundo.p.reservaMineral * (1 + 1e-12);
  for (let i = 0; i < mundo.N; i++) {
    for (const c of CAMPOS_TRUEQUE) if (!Number.isFinite(T[c][i])) fallos.push(`organismo ${i}: ${c} no es un número`);
    for (const c of ['disposicion', 'testigoDisposicion']) if (T[c][i] < 0 || T[c][i] > 1) fallos.push(`organismo ${i}: ${c} fuera de [0, 1] (${T[c][i]})`);
    for (const c of ['mineralA', 'mineralB']) if (T[c][i] < 0 || T[c][i] > tope) fallos.push(`organismo ${i}: ${c} fuera de 0..reserva (${T[c][i]})`);
    if (!(T.precio[i] > 0)) fallos.push(`organismo ${i}: precio ${T.precio[i]}`);
  }
  return fallos;
}
