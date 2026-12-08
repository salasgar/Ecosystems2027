// El ciclo de reloj. Todo el bucle caliente está en una sola función para que
// el motor de JavaScript lo compile bien: nada de objetos ni de llamadas por
// organismo, solo arrays tipados y variables locales.
//
// Orden dentro del turno de cada organismo:
//   1. ingreso de luz (con tope en su capacidad)
//   2. gasto fijo (mantenimiento + capacidad)
//   3. coste del salto (k·v³·peso², con el peso ya actualizado)
//   4. muere si la reserva queda por debajo de 0
//   5. muerte al azar: probabilidad μ·(vecinas ocupadas)
//   6. salto a ciegas
//   7. reproducción
//
// Orden entre organismos: cada ciclo se recorre la lista desde un punto al azar
// y en un sentido al azar. Para cualquier par, cada uno actúa antes que el otro
// la mitad de las veces. Las crías se añaden al final y no actúan en el ciclo
// en que nacen.

import { TABLA_NORMAL } from './azar.js';
import { recalcularLuz, alEmpezarDia } from './mundo.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

/** Avanza el mundo `nCiclos` ciclos de reloj. Devuelve el mundo. */
export function avanzar(mundo, nCiclos) {
  const p = mundo.p;
  const n = mundo.n;
  const m = mundo.m;
  const {
    x, y, energia, vel, cap, umbral, reserva, testigo, gastoFijo, kv3, pesoFijo,
    candidato, nacimiento, yRef, movAcum, celda, fila, col, rejilla, muertos,
    semiancho, senSen, cosCos, distCol, cosHora, cont,
  } = mundo;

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
  const R = p.radioCria;
  const lado = 2 * R + 1;
  const nVecinas = lado * lado - 1;
  const centro = nVecinas / 2; // posición de la propia casilla en el cuadrado
  const sigmaV = p.sigmaVelocidad;
  const sigmaLog = p.sigmaLog;
  const p8 = 8 * p.mortalidad;
  const lnQ = p8 > 0 && p8 < 1 ? Math.log(1 - p8) : 0;
  const mitad = n / 2;
  const dosPiSobreN = DOS_PI / n;

  // Estado del generador sfc32 en variables locales (mismas cuentas que azar.js).
  const est = mundo.azar;
  let ra = est[0], rb = est[1], rc = est[2], rd = est[3];
  const r32 = () => {
    const tt = (((ra + rb) | 0) + rd) | 0;
    rd = (rd + 1) | 0;
    ra = rb ^ (rb >>> 9);
    rb = (rc + (rc << 3)) | 0;
    rc = (rc << 21) | (rc >>> 11);
    rc = (rc + tt) | 0;
    return tt >>> 0;
  };
  let z0 = 0, z1 = 0;
  const dosNormales = () => {
    const u1 = (r32() + 1) / (DOS32 + 1);
    const u2 = r32() / DOS32;
    const radio = Math.sqrt(-2 * Math.log(u1));
    z0 = radio * Math.cos(DOS_PI * u2);
    z1 = radio * Math.sin(DOS_PI * u2);
  };
  const espera = () => {
    if (!(p8 > 0)) return Infinity;
    if (p8 >= 1) return 1;
    return 1 + Math.floor(Math.log((r32() + 1) / (DOS32 + 1)) / lnQ);
  };

  // Contabilidad en variables locales.
  let cPasos = 0, cIngreso = 0, cDesperdicio = 0, cGastoFijo = 0, cGastoCap = 0;
  let cMovimiento = 0, cReproduccion = 0, cRecorte = 0, cEnergiaMuertos = 0;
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
    let i = Math.floor((r32() / DOS32) * N0);
    const sentido = (r32() & 1) === 1 ? 1 : -1;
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

      // 2. Gasto fijo.
      const gf = gastoFijo[i];
      E -= gf;
      cGastoFijo += gf;
      cGastoCap += gf - mant;

      // 3. Coste del salto.
      const k3 = kv3[i];
      if (k3 > 0) {
        const peso = E + pesoFijo[i];
        const coste = k3 * peso * peso;
        E -= coste;
        cMovimiento += coste;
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
        if (r32() < k * 536870912) { // k/8 de 2^32
          vivo = false;
          cAzar++;
        } else {
          candidato[i] = t + espera();
        }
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
          const r = r32();
          const v = vel[i];
          const dy = v * TABLA_NORMAL[r & 0xffff];
          const ny = y[i] + dy;
          const nf = Math.floor(ny + 0.5);
          cSaltos++;
          if (nf >= 0 && nf < m) {
            let nx = x[i] + v * TABLA_NORMAL[r >>> 16];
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
          if (E >= dada + coste) {
            // Se sondea una casilla al azar del cuadrado de radio R.
            let idx = Math.floor((r32() / DOS32) * nVecinas);
            if (idx >= centro) idx++;
            const hf = ff + Math.floor(idx / lado) - R;
            if (hf >= 0 && hf < m) {
              let hc = (cc + (idx % lado) - R) % n;
              if (hc < 0) hc += n;
              const destino = hf * n + hc;
              if (rejilla[destino] < 0) {
                const j = N++;
                dosNormales();
                let hv = vel[i] + sigmaV * z0;
                if (hv < 0) hv = 0;
                const hC = C * Math.exp(sigmaLog * z1);
                dosNormales();
                const hUmbral = umbral[i] * Math.exp(sigmaLog * z0);
                const hReserva = dada * Math.exp(sigmaLog * z1);
                dosNormales();
                let hTestigo = testigo[i] + sigmaV * z0;
                if (hTestigo < 0) hTestigo = 0;
                const hE = dada > hC ? hC : dada;

                rejilla[destino] = j;
                celda[j] = destino;
                fila[j] = hf;
                col[j] = hc;
                x[j] = hc + r32() / DOS32 - 0.5;
                y[j] = hf + r32() / DOS32 - 0.5;
                energia[j] = hE;
                vel[j] = hv;
                cap[j] = hC;
                umbral[j] = hUmbral;
                reserva[j] = hReserva;
                testigo[j] = hTestigo;
                gastoFijo[j] = mant + bCap * hC;
                kv3[j] = kMov * hv * hv * hv;
                pesoFijo[j] = aPeso * hC + cPeso;
                candidato[j] = t + espera();
                nacimiento[j] = t;
                yRef[j] = yRef[i];
                movAcum[j] = movAcum[i];

                E -= dada + coste;
                cReproduccion += coste;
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
        reserva[hueco] = reserva[u]; testigo[hueco] = testigo[u];
        gastoFijo[hueco] = gastoFijo[u]; kv3[hueco] = kv3[u]; pesoFijo[hueco] = pesoFijo[u];
        candidato[hueco] = candidato[u]; nacimiento[hueco] = nacimiento[u];
        yRef[hueco] = yRef[u]; movAcum[hueco] = movAcum[u];
        celda[hueco] = celda[u]; fila[hueco] = fila[u]; col[hueco] = col[u];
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
