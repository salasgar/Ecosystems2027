// Rutas metabólicas al azar (experimento 17): recuento exacto de los subconjuntos
// de rutas viables de una tabla y de sus «maneras mínimas» de vivir. Es un
// cálculo, no una simulación. Lo usan rutas-al-azar.mjs (el cálculo previo) y
// rutas.mjs (las corridas).
//
// Un subconjunto es VIABLE si la energía neta que saca de la luz en régimen
// estacionario supera el gasto fijo más el coste de sus rutas. Es una MANERA
// MÍNIMA si además ningún subconjunto suyo es viable.

import { tablaDeRutas, LUZ, ENERGIA } from '../js/motor/rutas.js';

export const bits = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
const indice = (bit) => 31 - Math.clz32(bit);
export const combinaciones = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; };

/**
 * Devuelve la función `evalua(mascara, luz)`: la energía neta por ciclo de un
 * subconjunto, como `energiaNeta` de js/motor/rutas.js pero sin recorrer las
 * rutas que no tiene. `q` es `capacidadRuta`.
 */
export function crearEvaluador(tabla, q) {
  const S = tabla.nSustancias, R = tabla.nRutas;
  const { reactivo, producto, rendimiento } = tabla;
  const mR = new Int32Array(R), mP = new Int32Array(R), mY = new Float64Array(R);
  const entra = new Float64Array(S), nueva = new Float64Array(S), sale = new Float64Array(S), cuantas = new Int32Array(S);
  return (mascara, luz) => {
    let n = 0;
    cuantas.fill(0);
    for (let m = mascara; m; m &= m - 1) {
      const r = indice(m & -m);
      mR[n] = reactivo[r]; mP[n] = producto[r]; mY[n] = rendimiento[r]; n++;
      cuantas[reactivo[r]]++;
    }
    entra.fill(0);
    const parteLuz = cuantas[LUZ] ? Math.min(q, luz / cuantas[LUZ]) : 0;
    for (let vuelta = 0; vuelta < 5000; vuelta++) {
      sale[LUZ] = parteLuz; sale[ENERGIA] = cuantas[ENERGIA] ? q : 0;
      for (let s = 2; s < S; s++) sale[s] = cuantas[s] ? Math.min(q, entra[s] / cuantas[s]) : 0;
      nueva.fill(0);
      for (let i = 0; i < n; i++) nueva[mP[i]] += mY[i] * sale[mR[i]];
      let cambio = 0;
      for (let s = 2; s < S; s++) { const d = Math.abs(nueva[s] - entra[s]); if (d > cambio) cambio = d; entra[s] = nueva[s]; }
      if (cambio < 1e-12) break;
    }
    return nueva[ENERGIA] - cuantas[ENERGIA] * q;
  };
}

/**
 * Subconjuntos de rutas que con la luz `luzMax` sacan más que `gasto` (sin contar
 * el coste de las rutas). Con menos luz sacan menos, así que los demás no pueden
 * ser viables con ninguna luz menor. Recorre todos los subconjuntos, podando los
 * que llevan rutas que queman más reserva de la que la luz puede dar.
 */
export function candidatosDe(tabla, q, luzMax, gasto, evalua) {
  const S = tabla.nSustancias, R = tabla.nRutas;
  const { reactivo, producto, rendimiento } = tabla;
  // Mejor rendimiento posible de cada sustancia a energía, por cualquier cadena de la
  // tabla entera (sirve de cota: tener menos rutas, repartir o topar solo quita).
  const hasta = new Float64Array(S);
  hasta[ENERGIA] = 1;
  for (let vuelta = 0; vuelta < S; vuelta++) {
    for (let r = 0; r < R; r++) {
      if (reactivo[r] === ENERGIA || producto[r] === LUZ) continue;
      const v = rendimiento[r] * hasta[producto[r]];
      if (v > hasta[reactivo[r]]) hasta[reactivo[r]] = v;
    }
  }
  let deLuz = 0, aEnergia = 0, deEnergia = 0;
  for (let r = 0; r < R; r++) {
    if (reactivo[r] === LUZ) deLuz |= 1 << r;
    if (producto[r] === ENERGIA) aEnergia |= 1 << r;
    if (reactivo[r] === ENERGIA) deEnergia |= 1 << r;
  }
  const resto = ((2 ** R) - 1) & ~deEnergia;
  const candidatos = [];
  for (let subE = deEnergia; ; subE = (subE - 1) & deEnergia) {
    // Cota: de la luz no sale más que luzMax · hasta[LUZ], y lo que una ruta quema de
    // la reserva vuelve, como mucho, por la mejor cadena desde su producto.
    let quema = 0;
    for (let m = subE; m; m &= m - 1) {
      const r = indice(m & -m);
      quema += q * (1 - rendimiento[r] * (producto[r] === LUZ ? 0 : hasta[producto[r]]));
    }
    if (luzMax * hasta[LUZ] - quema > gasto) {
      for (let sub = resto; ; sub = (sub - 1) & resto) {
        const mascara = sub | subE;
        if ((mascara & deLuz) && (mascara & aEnergia) && evalua(mascara, luzMax) > gasto) candidatos.push(mascara);
        if (sub === 0) break;
      }
    }
    if (subE === 0) break;
  }
  return candidatos;
}

/** De una lista de viables [mascara, nº de rutas, margen], los mínimos: los que no contienen a otro viable. */
export function minimosDe(lista) {
  const orden = [...lista].sort((a, b) => a[1] - b[1]);
  const minimos = [];
  for (const x of orden) {
    let contiene = false;
    for (const m of minimos) if ((m[0] & x[0]) === m[0]) { contiene = true; break; }
    if (!contiene) minimos.push(x);
  }
  return minimos;
}

/**
 * Las maneras de vivir de la tabla de los parámetros `p` (ya validados), para
 * organismos de capacidad `capacidad` y con la luz uniforme de `p`:
 *
 *   fraccion     fracción de los genomas al azar (rutas y testigos) que es viable
 *   viables      subconjuntos de rutas viables (sin contar los testigos)
 *   maneras      las mínimas, de más a menos margen: { mascara, rutas, margen,
 *                genomas, probabilidad }. `genomas` es cuántos genomas viables la
 *                contienen y `probabilidad`, esa cuenta dividida por la suma de
 *                las de todas: lo que le tocaría a cada manera si se cayera en
 *                una al azar.
 *   coincidencia probabilidad de que dos ejecuciones caigan en la misma manera
 *                por azar: la suma de los cuadrados de esas probabilidades.
 */
export function manerasDe(p, capacidad) {
  const R = p.numeroRutas, T = p.rutasTestigo;
  if (R > 30) throw new Error('El recuento exacto admite como mucho 30 rutas.');
  const tabla = tablaDeRutas(p.semillaRutas, p.sustancias, R);
  const evalua = crearEvaluador(tabla, p.capacidadRuta);
  const luz = p.ganancia / 2;
  const gasto = p.mantenimiento + p.costeCapacidad * capacidad;
  const coste = p.costeRuta;
  const lista = [];
  let conTestigos = 0;
  const genomasDe = new Map(); // mascara → genomas viables (con testigos) que tienen justo esas rutas
  for (const mascara of candidatosDe(tabla, p.capacidadRuta, luz, gasto, evalua)) {
    const n = bits(mascara);
    const margen = evalua(mascara, luz) - gasto - coste * n;
    if (!(margen > 0)) continue;
    let g = 0;
    for (let t = 0; t <= T && coste * t < margen; t++) g += combinaciones(T, t);
    conTestigos += g;
    genomasDe.set(mascara, g);
    lista.push([mascara, n, margen]);
  }
  const maneras = minimosDe(lista).map(([mascara, rutas, margen]) => ({ mascara, rutas, margen, genomas: 0, probabilidad: 0 }));
  for (const [mascara, g] of genomasDe) {
    for (const m of maneras) if ((m.mascara & mascara) === m.mascara) m.genomas += g;
  }
  const total = maneras.reduce((a, m) => a + m.genomas, 0);
  for (const m of maneras) m.probabilidad = total > 0 ? m.genomas / total : 0;
  maneras.sort((a, b) => b.margen - a.margen);
  return {
    tabla, fraccion: conTestigos / 2 ** (R + T), viables: lista.length, maneras,
    coincidencia: maneras.reduce((a, m) => a + m.probabilidad * m.probabilidad, 0),
  };
}
