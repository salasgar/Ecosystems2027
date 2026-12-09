// El ciclo de reloj. Todo el bucle caliente está en una sola función para que
// el motor de JavaScript lo compile bien: nada de objetos ni de llamadas por
// organismo, solo arrays tipados y variables locales.
//
// Orden dentro del turno de cada organismo:
//   1. ingreso de luz (con tope en su capacidad)
//   2. gasto fijo (mantenimiento + capacidad)
//   3. coste del salto (k·v³·peso², con el peso ya actualizado)
//      En 2, 3 y 7 cada gen testigo paga lo mismo que pagaría su gen con ese
//      valor, sin hacer nada a cambio; va a la partida `testigos`.
//   4. muere si la reserva queda por debajo de 0
//   5. muerte al azar: probabilidad μ·(vecinas ocupadas)
//   6. salto a ciegas
//   7. reproducción
//
// Orden entre organismos: cada ciclo se recorre la lista desde un punto al azar
// y en un sentido al azar. Para cualquier par, cada uno actúa antes que el otro
// la mitad de las veces. Las crías se añaden al final y no actúan en el ciclo
// en que nacen.

import { TABLA_NORMAL, entero32, geometrica } from './azar.js';
import { recalcularLuz, alEmpezarDia } from './mundo.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

// Dos normales exactas (Box–Muller) para las mutaciones; quedan en Z[0] y Z[1].
const Z = new Float64Array(2);
function dosNormales(est) {
  const u1 = (entero32(est) + 1) / (DOS32 + 1);
  const u2 = entero32(est) / DOS32;
  const radio = Math.sqrt(-2 * Math.log(u1));
  Z[0] = radio * Math.cos(DOS_PI * u2);
  Z[1] = radio * Math.sin(DOS_PI * u2);
}

// Desplazamientos (fila, columna) de las casillas del cuadrado de radio R,
// sin la central. Se calculan una vez por radio.
const VECINDADES = new Map();
function vecindad(R) {
  let v = VECINDADES.get(R);
  if (!v) {
    const lado = 2 * R + 1;
    const df = [];
    const dc = [];
    for (let a = -R; a <= R; a++) {
      for (let b = -R; b <= R; b++) {
        if (a !== 0 || b !== 0) { df.push(a); dc.push(b); }
      }
    }
    v = { df: Int32Array.from(df), dc: Int32Array.from(dc), total: lado * lado - 1 };
    VECINDADES.set(R, v);
  }
  return v;
}

/** Avanza el mundo `nCiclos` ciclos de reloj. Devuelve el mundo. */
export function avanzar(mundo, nCiclos) {
  const p = mundo.p;
  const n = mundo.n;
  const m = mundo.m;
  const {
    x, y, energia, vel, cap, umbral, reserva, gastoFijo, kv3, pesoFijo,
    testigoVel, testigoCap, testigoUmbral, testigoReserva, gastoTestigo, kv3Testigo, pesoTestigo,
    candidato, nacimiento, yRef, movAcum, celda, fila, col, rejilla, muertos,
    semiancho, senSen, cosCos, distCol, cosHora, cont,
  } = mundo;
  const rastro = mundo.rastro || null; // rastro de linaje, si está activado
  const largoRastro = mundo.rastroLargo || 0;

  // Parámetros que se leen en cada ciclo.
  const D = p.ciclosPorDia;
  const g = p.ganancia;
  const porElevacion = p.modoLuz === 'elevacion';
  const gElev = (g * Math.PI) / 2;
  const mant = p.mantenimiento;
  const bCap = p.costeCapacidad;
  const kMov = p.costeMovimiento;
  const aPeso = p.pesoCapacidad;
  const cPeso = p.pesoBase;
  const costeFijo = p.costeCriaFijo;
  const costeProp = p.costeCriaProporcional;
  // Costes de los genes testigo: los de su gen, o 0 si son gratis.
  const pagan = p.costeTestigos === 'si';
  const bCapT = pagan ? bCap : 0;
  const kMovT = pagan ? kMov : 0;
  const aPesoT = pagan ? aPeso : 0;
  const costePropT = pagan ? costeProp : 0;
  const { df: vecDf, dc: vecDc, total: nVecinas } = vecindad(p.radioCria);
  const sigmaV = p.sigmaVelocidad;
  const sigmaLog = p.sigmaLog;
  const p8 = 8 * p.mortalidad;
  const mitad = n / 2;
  const dosPiSobreN = DOS_PI / n;

  // Estado del generador sfc32 en variables locales. En los dos puntos calientes
  // (salto y sondeo de casilla) las cuentas van escritas en línea, sin llamadas:
  // así no se captura ninguna variable y el compilador las deja en registros.
  // En los caminos raros (muerte al azar, nacimiento) se vuelca el estado en
  // `est`, se usan las funciones de azar.js y se vuelve a cargar.
  const est = mundo.azar;
  let ra = est[0], rb = est[1], rc = est[2], rd = est[3];
  let tt = 0;

  // Contabilidad en variables locales.
  let cPasos = 0, cIngreso = 0, cDesperdicio = 0, cGastoFijo = 0, cGastoCap = 0;
  let cMovimiento = 0, cReproduccion = 0, cRecorte = 0, cEnergiaMuertos = 0, cTestigos = 0;
  let cNacimientos = 0, cInanicion = 0, cAzar = 0;
  let cSaltos = 0, cIntentados = 0, cLogrados = 0;

  let N = mundo.N;
  let t = mundo.t;

  for (let paso = 0; paso < nCiclos; paso++) {
    // --- Principio de día: sucesos y luz por fila.
    const dia = Math.floor(t / D);
    if (dia !== mundo.diaVisto) alEmpezarDia(mundo, dia);
    if (dia !== mundo.diaLuz) recalcularLuz(mundo, dia);

    // --- Luz por columna: distancia de cada columna a la del mediodía.
    let cm = n * (0.5 - (t - dia * D) / D);
    if (cm < 0) cm += n;
    for (let c = 0; c < n; c++) {
      let dd = c - cm;
      if (dd < 0) dd = -dd;
      if (dd > mitad) dd = n - dd;
      distCol[c] = dd;
      if (porElevacion) cosHora[c] = Math.cos(dd * dosPiSobreN);
    }

    const N0 = N;
    if (N0 === 0) { t++; continue; }
    cPasos += N0;
    est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
    let i = Math.floor((entero32(est) / DOS32) * N0);
    const sentido = (entero32(est) & 1) === 1 ? 1 : -1;
    ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
    let nMuertos = 0;

    for (let q = 0; q < N0; q++) {
      const f = fila[i];
      const cl = col[i];
      const C = cap[i];
      let E = energia[i];

      // 1. Ingreso de luz.
      let gan = 0;
      if (porElevacion) {
        const senElev = senSen[f] + cosCos[f] * cosHora[cl];
        if (senElev > 0) gan = gElev * senElev;
      } else if (distCol[cl] < semiancho[f]) {
        gan = g;
      }
      if (gan > 0) {
        const hueco = C - E;
        if (gan > hueco) {
          cDesperdicio += gan - hueco;
          cIngreso += hueco;
          E = C;
        } else {
          cIngreso += gan;
          E += gan;
        }
      }

      // 2. Gasto fijo: el suyo y el del testigo de la capacidad.
      const gf = gastoFijo[i];
      const gt = gastoTestigo[i];
      E -= gf + gt;
      cGastoFijo += gf;
      cGastoCap += gf - mant;
      cTestigos += gt;

      // 3. Coste del salto. El testigo de la velocidad paga como si saltara, y
      //    el de la capacidad pesa como ella. A `movimiento` va lo que costaría
      //    el salto sin testigos; el resto, a `testigos`.
      const k3 = kv3[i];
      const k3t = kv3Testigo[i];
      if (k3 > 0 || k3t > 0) {
        const peso = E + pesoFijo[i];
        const pesoTotal = peso + pesoTestigo[i];
        const propio = k3 * peso * peso;
        const coste = (k3 + k3t) * pesoTotal * pesoTotal;
        E -= coste;
        cMovimiento += propio;
        cTestigos += coste - propio;
      }

      let vivo = true;
      if (E < 0) {
        // 4. Inanición.
        vivo = false;
        cInanicion++;
      } else if (t >= candidato[i]) {
        // 5. Muerte al azar: cuenta las vecinas ocupadas y muere con k/8.
        const oeste = cl === 0 ? n - 1 : cl - 1;
        const este = cl === n - 1 ? 0 : cl + 1;
        const base = f * n;
        let k = 0;
        if (rejilla[base + oeste] >= 0) k++;
        if (rejilla[base + este] >= 0) k++;
        if (f > 0) {
          const b2 = base - n;
          if (rejilla[b2 + oeste] >= 0) k++;
          if (rejilla[b2 + cl] >= 0) k++;
          if (rejilla[b2 + este] >= 0) k++;
        }
        if (f < m - 1) {
          const b2 = base + n;
          if (rejilla[b2 + oeste] >= 0) k++;
          if (rejilla[b2 + cl] >= 0) k++;
          if (rejilla[b2 + este] >= 0) k++;
        }
        est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
        if (entero32(est) < k * 536870912) { // k/8 de 2^32
          vivo = false;
          cAzar++;
        } else {
          candidato[i] = t + geometrica(est, p8);
        }
        ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
      }

      if (!vivo) {
        cEnergiaMuertos += E;
        rejilla[celda[i]] = -1;
        celda[i] = -1;
        muertos[nMuertos++] = i;
      } else {
        // 6. Salto a ciegas.
        let ff = f;
        let cc = cl;
        if (k3 > 0) {
          tt = (((ra + rb) | 0) + rd) | 0;
          rd = (rd + 1) | 0;
          ra = rb ^ (rb >>> 9);
          rb = (rc + (rc << 3)) | 0;
          rc = (rc << 21) | (rc >>> 11);
          rc = (rc + tt) | 0;
          const v = vel[i];
          const dy = v * TABLA_NORMAL[tt & 0xffff];
          const ny = y[i] + dy;
          const nf = Math.floor(ny + 0.5);
          cSaltos++;
          if (nf >= 0 && nf < m) {
            let nx = x[i] + v * TABLA_NORMAL[tt >>> 16];
            if (nx < -0.5 || nx >= n - 0.5) nx -= n * Math.floor((nx + 0.5) / n);
            let nc = Math.floor(nx + 0.5);
            if (nc >= n) { nc = 0; nx -= n; }
            if (nf === f && nc === cl) {
              // Se ha movido dentro de su casilla.
              x[i] = nx;
              y[i] = ny;
              movAcum[i] += dy;
            } else {
              cIntentados++;
              const destino = nf * n + nc;
              if (rejilla[destino] < 0) {
                rejilla[celda[i]] = -1;
                rejilla[destino] = i;
                celda[i] = destino;
                fila[i] = nf;
                col[i] = nc;
                x[i] = nx;
                y[i] = ny;
                movAcum[i] += dy;
                ff = nf;
                cc = nc;
                cLogrados++;
              }
              // Si está ocupada, el salto se revierte: energía gastada para nada.
            }
          } else {
            cIntentados++; // se salía por un polo: también se revierte
          }
        }

        // 7. Reproducción.
        if (E > umbral[i]) {
          const dada = reserva[i];
          const coste = costeFijo + costeProp * dada;
          // El testigo de la reserva paga el coste proporcional, pero no da nada a la cría.
          const costeT = costePropT * testigoReserva[i];
          if (E >= dada + coste + costeT) {
            // Se sondea una casilla al azar del cuadrado de radio R.
            tt = (((ra + rb) | 0) + rd) | 0;
            rd = (rd + 1) | 0;
            ra = rb ^ (rb >>> 9);
            rb = (rc + (rc << 3)) | 0;
            rc = (rc << 21) | (rc >>> 11);
            rc = (rc + tt) | 0;
            const idx = (tt >>> 1) % nVecinas; // 31 bits: módulo entero, sin pasar a coma flotante
            const hf = ff + vecDf[idx];
            if (hf >= 0 && hf < m) {
              let hc = cc + vecDc[idx];
              if (hc < 0) hc += n;
              else if (hc >= n) hc -= n;
              if (hc < 0 || hc >= n) hc = ((hc % n) + n) % n; // radios mayores que el tablero
              const destino = hf * n + hc;
              if (rejilla[destino] < 0) {
                const j = N++;
                est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
                dosNormales(est);
                let hv = vel[i] + sigmaV * Z[0];
                if (hv < 0) hv = 0;
                const hC = C * Math.exp(sigmaLog * Z[1]);
                dosNormales(est);
                const hUmbral = umbral[i] * Math.exp(sigmaLog * Z[0]);
                const hReserva = dada * Math.exp(sigmaLog * Z[1]);
                // Cada testigo muta igual que su gen.
                dosNormales(est);
                let hTVel = testigoVel[i] + sigmaV * Z[0];
                if (hTVel < 0) hTVel = 0;
                const hTCap = testigoCap[i] * Math.exp(sigmaLog * Z[1]);
                dosNormales(est);
                const hTUmbral = testigoUmbral[i] * Math.exp(sigmaLog * Z[0]);
                const hTReserva = testigoReserva[i] * Math.exp(sigmaLog * Z[1]);
                const hE = dada > hC ? hC : dada;
                const hx = hc + entero32(est) / DOS32 - 0.5;
                const hy = hf + entero32(est) / DOS32 - 0.5;
                const hCandidato = t + geometrica(est, p8);
                ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];

                rejilla[destino] = j;
                celda[j] = destino;
                fila[j] = hf;
                col[j] = hc;
                x[j] = hx;
                y[j] = hy;
                energia[j] = hE;
                vel[j] = hv;
                cap[j] = hC;
                umbral[j] = hUmbral;
                reserva[j] = hReserva;
                testigoVel[j] = hTVel;
                testigoCap[j] = hTCap;
                testigoUmbral[j] = hTUmbral;
                testigoReserva[j] = hTReserva;
                gastoFijo[j] = mant + bCap * hC;
                kv3[j] = kMov * hv * hv * hv;
                pesoFijo[j] = aPeso * hC + cPeso;
                gastoTestigo[j] = bCapT * hTCap;
                kv3Testigo[j] = kMovT * hTVel * hTVel * hTVel;
                pesoTestigo[j] = aPesoT * hTCap;
                candidato[j] = hCandidato;
                nacimiento[j] = t;
                yRef[j] = yRef[i];
                movAcum[j] = movAcum[i];
                if (rastro !== null) rastro.copyWithin(j * largoRastro, i * largoRastro, (i + 1) * largoRastro);

                E -= dada + coste + costeT;
                cReproduccion += coste;
                cTestigos += costeT;
                cRecorte += dada - hE;
                cNacimientos++;
              }
            }
          }
        }
        energia[i] = E;
      }

      i += sentido;
      if (i === N0) i = 0;
      else if (i < 0) i = N0 - 1;
    }

    // --- Compactación: cada hueco se rellena con el último organismo vivo.
    for (let h = 0; h < nMuertos; h++) {
      const hueco = muertos[h];
      while (N > 0 && celda[N - 1] === -1) N--;
      if (hueco < N) {
        const u = N - 1;
        x[hueco] = x[u]; y[hueco] = y[u]; energia[hueco] = energia[u];
        vel[hueco] = vel[u]; cap[hueco] = cap[u]; umbral[hueco] = umbral[u];
        reserva[hueco] = reserva[u];
        testigoVel[hueco] = testigoVel[u]; testigoCap[hueco] = testigoCap[u];
        testigoUmbral[hueco] = testigoUmbral[u]; testigoReserva[hueco] = testigoReserva[u];
        gastoFijo[hueco] = gastoFijo[u]; kv3[hueco] = kv3[u]; pesoFijo[hueco] = pesoFijo[u];
        gastoTestigo[hueco] = gastoTestigo[u]; kv3Testigo[hueco] = kv3Testigo[u];
        pesoTestigo[hueco] = pesoTestigo[u];
        candidato[hueco] = candidato[u]; nacimiento[hueco] = nacimiento[u];
        yRef[hueco] = yRef[u]; movAcum[hueco] = movAcum[u];
        celda[hueco] = celda[u]; fila[hueco] = fila[u]; col[hueco] = col[u];
        if (rastro !== null) rastro.copyWithin(hueco * largoRastro, u * largoRastro, (u + 1) * largoRastro);
        rejilla[celda[hueco]] = hueco;
        N--;
      }
    }

    t++;
    mundo.N = N; // alEmpezarDia lo necesita al día
  }

  // --- Se guarda el estado.
  est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
  mundo.N = N;
  mundo.t = t;
  cont.pasos += cPasos;
  cont.ingreso += cIngreso;
  cont.desperdicio += cDesperdicio;
  cont.gastoFijo += cGastoFijo;
  cont.gastoCapacidad += cGastoCap;
  cont.movimiento += cMovimiento;
  cont.testigos += cTestigos;
  cont.reproduccion += cReproduccion;
  cont.recorteCria += cRecorte;
  cont.energiaMuertos += cEnergiaMuertos;
  cont.nacimientos += cNacimientos;
  cont.muertesInanicion += cInanicion;
  cont.muertesAzar += cAzar;
  cont.saltos += cSaltos;
  cont.cambiosIntentados += cIntentados;
  cont.cambiosLogrados += cLogrados;
  return mundo;
}
