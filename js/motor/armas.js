// Armas y talones de Aquiles (experimento 16).
//
// Con el parámetro `armas` = n > 0, cada organismo tiene dos repartos de cifras
// no negativas:
//   - fotosíntesis y armas: F + w₁ + … + wₙ = 100. F se guarda en el campo
//     `fotosintesis` del mundo (el mismo del experimento 6, que aquí está
//     apagado); las armas, en `mundo.armas.w`.
//   - vulnerabilidades: v₁ + … + vₙ = 100, en `mundo.armas.v`. Se pueden
//     concentrar en un arma (un talón de Aquiles) o repartir, pero no eliminar.
//
// De la luz se recibe la parte (F/100)^γF. Con W = w₁ + … + wₙ y sᵢ = wᵢ/W, la
// eficacia del arma i es eᵢ = (W/100)^γF · sᵢ^γ. Un atacante se come a un
// vecino con probabilidad V′ · (e₁·v′₁ + … + eₙ·v′ₙ) / 100, donde v′ son las
// vulnerabilidades del otro y V′ su vulnerabilidad total: 1, o 1/(1 + m′/k) con
// la defensa de pago, siendo m′ la energía por ciclo que el otro gasta en
// defenderse (el gen `gasto`).
//
// Con `parentesco` = «si» (el gen del experimento 6; apagado por defecto), nadie
// ataca a otro cuyo grado de parentesco esté por debajo de su umbral.
//
// Con `armas` = 0, `mundo.armas` es null, nada de este archivo interviene y el
// motor hace lo mismo que antes, número a número.
//
// Aquí está lo que ocurre pocas veces (sembrar, nacer y atacar). Lo que ocurre
// en cada turno (la luz y el gasto en defensa) va escrito en línea en ciclo.js.

import { entero32, uniforme } from './azar.js';
import { rebotar, bitsDistintos, UMBRAL_PARENTESCO_MAX } from './capacidades.js';

/** Unidades que suma cada reparto. */
export const TOTAL_REPARTO = 100;
/** Máximo de tipos de arma. */
export const ARMAS_MAX = 8;

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

// Las 8 casillas vecinas (fila, columna), en el mismo orden que en capacidades.js.
const VECINA_DF = Int32Array.of(-1, -1, -1, 0, 0, 1, 1, 1);
const VECINA_DC = Int32Array.of(-1, 0, 1, -1, 1, -1, 0, 1);

/** Todas las parejas (a, b) con a < b de `k` cifras, una detrás de otra. */
function parejas(k) {
  const lista = [];
  for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) lista.push(a, b);
  return Int8Array.from(lista);
}

/**
 * Los arrays del mecanismo para un mundo con sitio para `capacidad` organismos,
 * o null si `armas` = 0. Los de `n` cifras por organismo guardan las del
 * organismo i en las posiciones i·n … i·n + n − 1.
 */
export function crearArmas(p, capacidad) {
  const n = p.armas;
  if (!(n > 0)) return null;
  const conTestigos = p.testigosArmas === 'si';
  return {
    n,
    // Genes.
    w: new Float64Array(capacidad * n),     // armas
    v: new Float64Array(capacidad * n),     // vulnerabilidades (suman 100)
    gasto: new Float64Array(capacidad),     // energía por ciclo gastada en defensa (0 sin defensa de pago)
    // Repartos testigo: mutan igual que el reparto entre armas y que las
    // vulnerabilidades, suman 100 y no hacen nada. null si no los hay.
    testigoW: conTestigos ? new Float64Array(capacidad * n) : null,
    testigoV: conTestigos ? new Float64Array(capacidad * n) : null,
    // Derivados (ver derivarArmas).
    total: new Float64Array(capacidad),         // W, el armamento total
    factorLuz: new Float64Array(capacidad),     // (F/100)^γF
    eficacia: new Float64Array(capacidad * n),  // eᵢ
    expuesta: new Float64Array(capacidad * n),  // V · vᵢ / 100
    // Parejas entre las que pasa la mutación.
    paresReparto: parejas(n + 1), // 0 es la fotosíntesis; 1 … n, las armas
    paresArmas: parejas(n),
    // Quién se ha comido a la última presa: vale mientras se llama a `alMorir`.
    atacante: -1,
  };
}

/** `k` cifras no negativas que suman 100, uniformes sobre todas las combinaciones. Gasta k − 1 números. */
function repartoAlAzar(azar, k) {
  const cortes = [];
  for (let a = 0; a < k - 1; a++) cortes.push(uniforme(azar));
  cortes.sort((x, y) => x - y);
  const cifras = [];
  let anterior = 0;
  for (let a = 0; a < k - 1; a++) {
    cifras.push(TOTAL_REPARTO * (cortes[a] - anterior));
    anterior = cortes[a];
  }
  cifras.push(TOTAL_REPARTO * (1 - anterior));
  return cifras;
}

/**
 * Sortea los genes de armas de un organismo sembrado: {armas, vulnerabilidades}
 * y, si hay repartos testigo, {testigoArmas, testigoVulnerabilidades}. Con
 * `siembraArmas` = «uniforme», fotosíntesis y armas salen uniformes sobre todas
 * las combinaciones que suman 100; con «plantas», todos empiezan sin armas
 * (F = 100). Las vulnerabilidades y los testigos, siempre uniformes. El gasto
 * en defensa empieza en 0.
 */
export function sortearArmas(p, azar) {
  const n = p.armas;
  const genes = {};
  genes.armas = p.siembraArmas === 'plantas' ? new Array(n).fill(0) : repartoAlAzar(azar, n + 1).slice(1);
  genes.vulnerabilidades = repartoAlAzar(azar, n);
  if (p.testigosArmas === 'si') {
    genes.testigoArmas = repartoAlAzar(azar, n);
    genes.testigoVulnerabilidades = repartoAlAzar(azar, n);
  }
  return genes;
}

/**
 * Pone al organismo `i`, recién colocado, sus genes de armas: `genes.armas`
 * (sin ellas, ninguna: una planta pura), `genes.vulnerabilidades` (sin ellas,
 * repartidas a partes iguales), `genes.gastoDefensa` (solo cuenta con la
 * defensa de pago) y los repartos testigo (a partes iguales si no se dan). No
 * calcula los derivados: lo hace `derivarArmas`, que `colocar` llama después.
 */
export function colocarArmas(mundo, i, genes) {
  const A = mundo.armas;
  const n = A.n;
  const b = i * n;
  const igual = TOTAL_REPARTO / n;
  const w = genes.armas;
  const v = genes.vulnerabilidades;
  let W = 0;
  for (let a = 0; a < n; a++) {
    const x = w ? (w[a] ?? 0) : 0;
    A.w[b + a] = x;
    W += x;
    A.v[b + a] = v ? (v[a] ?? 0) : igual;
  }
  A.gasto[i] = mundo.p.defensaDePago === 'si' ? (genes.gastoDefensa ?? 0) : 0;
  if (A.testigoW !== null) {
    const tw = genes.testigoArmas;
    const tv = genes.testigoVulnerabilidades;
    for (let a = 0; a < n; a++) {
      A.testigoW[b + a] = tw ? (tw[a] ?? 0) : igual;
      A.testigoV[b + a] = tv ? (tv[a] ?? 0) : igual;
    }
  }
  mundo.fotosintesis[i] = W < TOTAL_REPARTO ? TOTAL_REPARTO - W : 0;
}

/**
 * Calcula los derivados del organismo `i` a partir de sus genes y de los
 * parámetros: armamento total, factor de la luz, eficacia de cada arma y
 * vulnerabilidad expuesta a cada una.
 */
export function derivarArmas(mundo, i) {
  const A = mundo.armas;
  const p = mundo.p;
  const n = A.n;
  const b = i * n;
  const g = p.exponenteArmas;
  const gF = p.exponenteFotosintesis;
  let W = 0;
  for (let a = 0; a < n; a++) W += A.w[b + a];
  const F = mundo.fotosintesis[i];
  A.total[i] = W;
  A.factorLuz[i] = gF === 1 ? F / TOTAL_REPARTO : Math.pow(F / TOTAL_REPARTO, gF);
  const escala = W > 0 ? (gF === 1 ? W / TOTAL_REPARTO : Math.pow(W / TOTAL_REPARTO, gF)) : 0;
  const V = p.defensaDePago === 'si' ? 1 / (1 + A.gasto[i] / p.costeDefensaMitad) : 1;
  for (let a = 0; a < n; a++) {
    const s = W > 0 ? A.w[b + a] / W : 0;
    A.eficacia[b + a] = escala * (g === 1 ? s : Math.pow(s, g));
    A.expuesta[b + a] = (V * A.v[b + a]) / TOTAL_REPARTO;
  }
}

/** Probabilidad de que el organismo `i` se coma al `j` en un ataque. */
export function probabilidadDeComer(mundo, i, j) {
  const A = mundo.armas;
  const n = A.n;
  let prob = 0;
  for (let a = 0; a < n; a++) prob += A.eficacia[i * n + a] * A.expuesta[j * n + a];
  return prob;
}

/**
 * El organismo `i`, que está en la casilla (fila `f`, columna `c`) y tiene
 * reserva `E` y capacidad `C`, prueba la vecina número `k` (0 a 7). Si hay
 * alguien (y no es un pariente al que respete, con `parentesco` = «si»), se lo
 * come con la probabilidad de arriba (gasta un número de `est`,
 * el generador del mundo ya volcado): la presa muere en el acto (deja libre su
 * casilla y se apunta en `mundo.muertos`, en la posición `mundo.nMuertosCiclo`)
 * y el atacante gana `aprovechamientoPresa` de su reserva, sin pasar de su
 * capacidad. Devuelve la reserva del atacante tras el intento. Lleva la cuenta
 * en `mundo.cont`. Mientras se llama a `mundo.alMorir`, `mundo.armas.atacante`
 * es `i`.
 */
export function atacarConArmas(mundo, i, k, f, c, E, C, t, est) {
  const vf = f + VECINA_DF[k];
  if (vf < 0 || vf >= mundo.m) return E;
  const nCol = mundo.n;
  let vc = c + VECINA_DC[k];
  if (vc < 0) vc += nCol;
  else if (vc >= nCol) vc -= nCol;
  const j = mundo.rejilla[vf * nCol + vc];
  if (j < 0) return E;
  const A = mundo.armas;
  const n = A.n;
  const cont = mundo.cont;
  cont.encuentros++;
  if (mundo.p.parentesco === 'si' && bitsDistintos(mundo.parentesco[i], mundo.parentesco[j]) < mundo.umbralParentesco[i]) {
    cont.perdonados++;
    return E;
  }
  let prob = 0;
  for (let a = 0, bi = i * n, bj = j * n; a < n; a++) prob += A.eficacia[bi + a] * A.expuesta[bj + a];
  if (!(entero32(est) < prob * DOS32)) return E;
  const presa = mundo.energia[j];
  let comido = mundo.p.aprovechamientoPresa * presa;
  if (comido > C - E) comido = C - E;
  cont.ingresoPresas += comido;
  cont.energiaMuertos += presa;
  cont.muertesDepredacion++;
  if (mundo.alMorir !== null) {
    A.atacante = i;
    mundo.alMorir(j, t, false, false, true, i, comido);
    A.atacante = -1;
  }
  mundo.rejilla[mundo.celda[j]] = -1;
  mundo.celda[j] = -1;
  mundo.muertos[mundo.nMuertosCiclo++] = j;
  return E + comido;
}

/**
 * Pasa `paso` unidades entre las dos cifras de la pareja número `pareja` de
 * `pares`, en el reparto que empieza en `cifras[base]`. La suma de las dos no
 * cambia; si una fuera a quedar por debajo de 0, rebota hacia dentro.
 */
function mutarPareja(cifras, base, pares, pareja, paso) {
  const ka = base + pares[2 * pareja];
  const kb = base + pares[2 * pareja + 1];
  const suma = cifras[ka] + cifras[kb];
  cifras[ka] = rebotar(cifras[ka] + paso, suma);
  cifras[kb] = suma - cifras[ka];
}

/**
 * Genes de armas de la cría `j` del organismo `i`, con el generador `est` (el
 * del mundo, ya volcado). Se llama solo con `armas` > 0.
 *
 * - Fotosíntesis y armas: se elige al azar una pareja de las n + 1 cifras y se
 *   pasan `sigmaCapacidades · N(0,1)` unidades de una a la otra.
 * - Vulnerabilidades: lo mismo con una pareja de las n (si n > 1) y
 *   `sigmaVulnerabilidad · N(0,1)`.
 * - Con la defensa de pago, el gasto en defensa es el del progenitor más
 *   `sigmaGastoDefensa · N(0,1)`; si sale negativo, rebota en 0.
 * - Con repartos testigo, cada uno muta como el suyo: el de las armas, entre
 *   una pareja de sus n cifras con `sigmaCapacidades`; el de las
 *   vulnerabilidades, con `sigmaVulnerabilidad`.
 * - Con `parentesco` = «si», a su cadena de 32 bits le cambia uno, elegido al
 *   azar, y su umbral es el del progenitor más `sigmaUmbralParentesco · N(0,1)`,
 *   rebotando en 0 y en 33 (como en el experimento 6). Se sortea lo último: con
 *   «no», no se gasta azar.
 *
 * Sin selección, los repartos acabarían uniformes sobre todas las
 * combinaciones posibles: lo que se aparte de eso es selección.
 */
export function nacerConArmas(mundo, i, j, est) {
  const A = mundo.armas;
  const p = mundo.p;
  const n = A.n;
  const bi = i * n;
  const bj = j * n;
  A.w.copyWithin(bj, bi, bi + n);
  A.v.copyWithin(bj, bi, bi + n);

  // Fotosíntesis y armas.
  const pares = A.paresReparto;
  const pareja = Math.floor((entero32(est) / DOS32) * (pares.length >> 1));
  let u1 = (entero32(est) + 1) / (DOS32 + 1);
  let u2 = entero32(est) / DOS32;
  let radio = Math.sqrt(-2 * Math.log(u1));
  const z0 = radio * Math.cos(DOS_PI * u2);
  const z1 = radio * Math.sin(DOS_PI * u2);
  const paso = p.sigmaCapacidades * z0;
  const una = pares[2 * pareja];
  if (una === 0) {
    // La fotosíntesis ↔ un arma.
    const kb = bj + pares[2 * pareja + 1] - 1;
    A.w[kb] = rebotar(A.w[kb] + paso, A.w[kb] + mundo.fotosintesis[i]);
  } else {
    // Entre dos armas: en `pares` las armas van de 1 a n.
    mutarPareja(A.w, bj - 1, pares, pareja, paso);
  }
  let W = 0;
  for (let a = 0; a < n; a++) W += A.w[bj + a];
  mundo.fotosintesis[j] = W < TOTAL_REPARTO ? TOTAL_REPARTO - W : 0;

  // Vulnerabilidades.
  if (n > 1) {
    const cuantas = A.paresArmas.length >> 1;
    mutarPareja(A.v, bj, A.paresArmas, Math.floor((entero32(est) / DOS32) * cuantas), p.sigmaVulnerabilidad * z1);
  }

  // Gasto en defensa.
  if (p.defensaDePago === 'si') {
    u1 = (entero32(est) + 1) / (DOS32 + 1);
    u2 = entero32(est) / DOS32;
    const m = A.gasto[i] + p.sigmaGastoDefensa * Math.sqrt(-2 * Math.log(u1)) * Math.cos(DOS_PI * u2);
    A.gasto[j] = m < 0 ? -m : m;
  } else {
    A.gasto[j] = A.gasto[i];
  }

  // Repartos testigo.
  if (A.testigoW !== null) {
    A.testigoW.copyWithin(bj, bi, bi + n);
    A.testigoV.copyWithin(bj, bi, bi + n);
    if (n > 1) {
      const cuantas = A.paresArmas.length >> 1;
      const parejaW = Math.floor((entero32(est) / DOS32) * cuantas);
      const parejaV = Math.floor((entero32(est) / DOS32) * cuantas);
      u1 = (entero32(est) + 1) / (DOS32 + 1);
      u2 = entero32(est) / DOS32;
      radio = Math.sqrt(-2 * Math.log(u1));
      mutarPareja(A.testigoW, bj, A.paresArmas, parejaW, p.sigmaCapacidades * radio * Math.cos(DOS_PI * u2));
      mutarPareja(A.testigoV, bj, A.paresArmas, parejaV, p.sigmaVulnerabilidad * radio * Math.sin(DOS_PI * u2));
    }
  }

  // Parentesco (con «no», la cría ya lleva copiado el del progenitor: ciclo.js).
  if (p.parentesco === 'si') {
    const bit = entero32(est) >>> 27; // 0..31
    u1 = (entero32(est) + 1) / (DOS32 + 1);
    u2 = entero32(est) / DOS32;
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(DOS_PI * u2);
    mundo.parentesco[j] = (mundo.parentesco[i] ^ (1 << bit)) >>> 0;
    mundo.umbralParentesco[j] = rebotar(mundo.umbralParentesco[i] + p.sigmaUmbralParentesco * z, UMBRAL_PARENTESCO_MAX);
  }

  derivarArmas(mundo, j);
}

/** Copia todo lo del organismo `desde` al hueco `hueco` (al compactar la lista). */
export function moverArmas(mundo, hueco, desde) {
  const A = mundo.armas;
  const n = A.n;
  const bh = hueco * n;
  const bd = desde * n;
  A.w.copyWithin(bh, bd, bd + n);
  A.v.copyWithin(bh, bd, bd + n);
  A.eficacia.copyWithin(bh, bd, bd + n);
  A.expuesta.copyWithin(bh, bd, bd + n);
  if (A.testigoW !== null) {
    A.testigoW.copyWithin(bh, bd, bd + n);
    A.testigoV.copyWithin(bh, bd, bd + n);
  }
  A.gasto[hueco] = A.gasto[desde];
  A.total[hueco] = A.total[desde];
  A.factorLuz[hueco] = A.factorLuz[desde];
}

/** Los genes de armas de los `N` organismos, para guardar la simulación (null si no hay armas). */
export function estadoDeArmas(mundo) {
  const A = mundo.armas;
  if (A === null) return null;
  const N = mundo.N;
  return {
    n: A.n,
    w: A.w.slice(0, N * A.n),
    v: A.v.slice(0, N * A.n),
    gasto: A.gasto.slice(0, N),
    testigoW: A.testigoW !== null ? A.testigoW.slice(0, N * A.n) : null,
    testigoV: A.testigoV !== null ? A.testigoV.slice(0, N * A.n) : null,
  };
}

/**
 * Operación inversa de `estadoDeArmas`, para los `N` organismos guardados. No
 * necesita que los campos del mundo estén ya puestos: la fotosíntesis de cada
 * uno es lo que le falta a su armamento hasta 100, calculada igual que al nacer.
 */
export function restaurarArmas(mundo, e, N) {
  const A = mundo.armas;
  if (A === null || !e) return;
  const n = A.n;
  A.w.set(e.w);
  A.v.set(e.v);
  A.gasto.set(e.gasto);
  if (A.testigoW !== null && e.testigoW) {
    A.testigoW.set(e.testigoW);
    A.testigoV.set(e.testigoV);
  }
  for (let i = 0; i < N; i++) {
    let W = 0;
    for (let a = 0; a < n; a++) W += A.w[i * n + a];
    mundo.fotosintesis[i] = W < TOTAL_REPARTO ? TOTAL_REPARTO - W : 0;
    derivarArmas(mundo, i);
  }
}

/** Añade a `fallos` las incoherencias de los genes de armas (para tests y depuración). */
export function invariantesArmas(mundo, fallos) {
  const A = mundo.armas;
  const n = A.n;
  for (let i = 0; i < mundo.N && fallos.length < 20; i++) {
    const b = i * n;
    let W = 0;
    let V = 0;
    let tW = 0;
    let tV = 0;
    let mal = false;
    for (let a = 0; a < n; a++) {
      const w = A.w[b + a];
      const v = A.v[b + a];
      if (!(w >= 0) || !(v >= 0)) mal = true;
      W += w;
      V += v;
      if (A.testigoW !== null) {
        if (!(A.testigoW[b + a] >= 0) || !(A.testigoV[b + a] >= 0)) mal = true;
        tW += A.testigoW[b + a];
        tV += A.testigoV[b + a];
      }
    }
    if (mal) fallos.push(`organismo ${i}: arma, vulnerabilidad o testigo negativo o NaN`);
    const F = mundo.fotosintesis[i];
    if (!(F >= 0)) fallos.push(`organismo ${i}: fotosíntesis negativa (${F})`);
    if (Math.abs(F + W - TOTAL_REPARTO) > 1e-9) fallos.push(`organismo ${i}: fotosíntesis y armas suman ${F + W}`);
    if (Math.abs(V - TOTAL_REPARTO) > 1e-9) fallos.push(`organismo ${i}: sus vulnerabilidades suman ${V}`);
    if (A.testigoW !== null && (Math.abs(tW - TOTAL_REPARTO) > 1e-9 || Math.abs(tV - TOTAL_REPARTO) > 1e-9)) {
      fallos.push(`organismo ${i}: sus repartos testigo suman ${tW} y ${tV}`);
    }
    if (!(A.gasto[i] >= 0)) fallos.push(`organismo ${i}: gasto en defensa negativo o NaN`);
    if (mundo.p.defensaDePago !== 'si' && A.gasto[i] !== 0) fallos.push(`organismo ${i}: gasta en defensa sin defensa de pago`);
    if (Math.abs(A.total[i] - W) > 1e-9) fallos.push(`organismo ${i}: su armamento total derivado no coincide`);
  }
}
