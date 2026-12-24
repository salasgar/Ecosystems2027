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
//   6. salto: a ciegas los errantes, en línea recta los que tienen rumbo
//   6b. ataque a una casilla vecina (solo con el reparto en ataque, fotosíntesis
//       y defensa; ver capacidades.js)
//   7. reproducción
//
// Orden entre organismos: cada ciclo se recorre la lista desde un punto al azar
// y en un sentido al azar. Para cualquier par, cada uno actúa antes que el otro
// la mitad de las veces. Las crías se añaden al final y no actúan en el ciclo
// en que nacen.

import { intentarAtaque, nacerConCapacidades } from './capacidades.js';
import { reponerArranque, gananciaEnDia } from './mundo.js';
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
    x, y, energia, vel, cap, umbral, reserva, testigo, gastoFijo, kv3, pesoFijo,
    candidato, nacimiento, yRef, movAcum, especie, rumbo, pasoX, pasoY, fidelidad,
    celda, fila, col, rejilla, muertos,
    semiancho, senSen, cosCos, distCol, cosHora, cont,
  } = mundo;
  const rastro = mundo.rastro || null; // rastro de linaje, si está activado
  const largoRastro = mundo.rastroLargo || 0;
  const vida = mundo.vida || null;       // seguimiento de vida, si está activado
  const alMorir = mundo.alMorir || null;
  // Ataque, fotosíntesis y defensa (experimento 6).
  const { ataque, fotosintesis, defensa, parentesco, umbralParentesco } = mundo;
  const { ataque2, defensa2, neutra, preferenciaAtaque1 } = mundo;

  // Parámetros que se leen en cada ciclo.
  const D = p.ciclosPorDia;
  // La luz puede cambiar con los años (aniosCambioLuz > 0): entonces se recalcula cada día.
  const luzCambia = p.aniosCambioLuz > 0;
  let g = luzCambia ? gananciaEnDia(p, Math.floor(mundo.t / p.ciclosPorDia)) : p.ganancia;
  const porElevacion = p.modoLuz === 'elevacion';
  let gElev = (g * Math.PI) / 2;
  const mant = p.mantenimiento;
  const bCap = p.costeCapacidad;
  const kMov = p.costeMovimiento;
  const aPeso = p.pesoCapacidad;
  const cPeso = p.pesoBase;
  const costeFijo = p.costeCriaFijo;
  const costeProp = p.costeCriaProporcional;
  const { df: vecDf, dc: vecDc, total: nVecinas } = vecindad(p.radioCria);
  const sigmaV = p.sigmaVelocidad;
  const sigmaLog = p.sigmaLog;
  const sigmaFid = p.sigmaFidelidad;
  // Capacidades: con «no», ninguna de las ramas `hayCap` se ejecuta ni se gasta azar.
  const hayCap = p.capacidades !== 'no';
  const capProporcional = p.capacidades === 'proporcionales';
  const umbralAtaque = p.frecuenciaAtaque * 536870912; // de 2^29: se compara con 29 bits del sorteo
  const porReserva = 0.01 / p.reservaReferencia;
  const dosTipos = hayCap && p.tiposAtaque === 'dos';
  const azarEnAtaque = dosTipos || p.combate === 'azar'; // el ataque gasta números al azar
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
  let cMovimiento = 0, cReproduccion = 0, cRecorte = 0, cEnergiaMuertos = 0;
  let cNacimientos = 0, cInanicion = 0, cAzar = 0;
  let cSaltos = 0, cIntentados = 0, cLogrados = 0;

  let N = mundo.N;
  let t = mundo.t;

  for (let paso = 0; paso < nCiclos; paso++) {
    // --- Principio de día: sucesos y luz por fila.
    const dia = Math.floor(t / D);
    if (dia !== mundo.diaVisto) {
      alEmpezarDia(mundo, dia);
      if (luzCambia) {
        g = gananciaEnDia(p, dia);
        gElev = (g * Math.PI) / 2;
      }
      if (mundo.arranque.activo) {
        // Fase de arranque: se completa la población con organismos al azar.
        // El mundo tiene que estar al día: los repuestos nacen en este ciclo.
        est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
        mundo.t = t;
        reponerArranque(mundo);
        ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
        N = mundo.N;
      }
    }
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
      if (hayCap && celda[i] < 0) {
        // Se lo han comido en este mismo ciclo, antes de que le tocara: no actúa.
        i += sentido;
        if (i === N0) i = 0;
        else if (i < 0) i = N0 - 1;
        continue;
      }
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
      // Con capacidades, de la luz solo se recibe la parte que diga la fotosíntesis.
      if (hayCap && gan > 0) gan *= capProporcional ? porReserva * fotosintesis[i] * E : 0.01 * fotosintesis[i];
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
        if (alMorir !== null) alMorir(i, t, E < 0);
        rejilla[celda[i]] = -1;
        celda[i] = -1;
        muertos[nMuertos++] = i;
      } else {
        // 6. Salto: a ciegas (errante) o un paso fijo en su rumbo (con rumbo).
        let ff = f;
        let cc = cl;
        if (k3 > 0) {
          let dx;
          let dy;
          if (especie[i] === 0) {
            tt = (((ra + rb) | 0) + rd) | 0;
            rd = (rd + 1) | 0;
            ra = rb ^ (rb >>> 9);
            rb = (rc + (rc << 3)) | 0;
            rc = (rc << 21) | (rc >>> 11);
            rc = (rc + tt) | 0;
            const v = vel[i];
            dy = v * TABLA_NORMAL[tt & 0xffff];
            dx = v * TABLA_NORMAL[tt >>> 16];
          } else {
            // Sin azar: siempre el mismo paso. Si no puede darlo, lo intenta al ciclo siguiente.
            dx = pasoX[i];
            dy = pasoY[i];
          }
          const ny = y[i] + dy;
          const nf = Math.floor(ny + 0.5);
          cSaltos++;
          if (nf >= 0 && nf < m) {
            let nx = x[i] + dx;
            if (nx < -0.5 || nx >= n - 0.5) nx -= n * Math.floor((nx + 0.5) / n);
            let nc = Math.floor(nx + 0.5);
            if (nc >= n) { nc = 0; nx -= n; }
            if (nf === f && nc === cl) {
              // Se ha movido dentro de su casilla.
              x[i] = nx;
              y[i] = ny;
              movAcum[i] += dy;
              if (vida !== null) { vida[4 * i] += dx; vida[4 * i + 1] += dy; vida[4 * i + 2] += Math.sqrt(dx * dx + dy * dy); }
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
                if (vida !== null) { vida[4 * i] += dx; vida[4 * i + 1] += dy; vida[4 * i + 2] += Math.sqrt(dx * dx + dy * dy); vida[4 * i + 3]++; }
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

        // 6b. Ataque. Con probabilidad `frecuenciaAtaque` prueba una de las 8 casillas
        // vecinas; si hay alguien, no es un pariente al que respete y su ataque
        // supera la defensa del otro, se lo come (capacidades.js, intentarAtaque).
        if (hayCap && (ataque[i] > 0 || (dosTipos && ataque2[i] > 0))) {
          tt = (((ra + rb) | 0) + rd) | 0;
          rd = (rd + 1) | 0;
          ra = rb ^ (rb >>> 9);
          rb = (rc + (rc << 3)) | 0;
          rc = (rc << 21) | (rc >>> 11);
          rc = (rc + tt) | 0;
          if ((tt >>> 3) < umbralAtaque) {
            mundo.nMuertosCiclo = nMuertos;
            if (azarEnAtaque) {
              est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
              E = intentarAtaque(mundo, i, tt & 7, ff, cc, E, C, t, est);
              ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
            } else {
              E = intentarAtaque(mundo, i, tt & 7, ff, cc, E, C, t, est);
            }
            nMuertos = mundo.nMuertosCiclo;
          }
        }

        // 7. Reproducción.
        if (E > umbral[i]) {
          const dada = reserva[i];
          const coste = costeFijo + costeProp * dada;
          if (E >= dada + coste) {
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
                dosNormales(est);
                let hTestigo = testigo[i] + sigmaV * Z[0];
                if (hTestigo < 0) hTestigo = 0;
                const zFid = Z[1]; // la otra normal de la pareja: para la fidelidad de los herederos
                const hE = dada > hC ? hC : dada;
                const hx = hc + entero32(est) / DOS32 - 0.5;
                const hy = hf + entero32(est) / DOS32 - 0.5;
                const hCandidato = t + geometrica(est, p8);
                // La cría es de la especie del progenitor. Con rumbo: el suyo se
                // sortea. Heredero: su fidelidad (la del progenitor, mutada, rebotando
                // en 0 y en 1) es la probabilidad de nacer con el rumbo del progenitor;
                // si no, se le sortea uno.
                const hEspecie = especie[i];
                let hRumbo = 0;
                let hFidelidad = 0;
                if (hEspecie === 1) {
                  hRumbo = (DOS_PI * entero32(est)) / DOS32;
                } else if (hEspecie === 2) {
                  hFidelidad = fidelidad[i] + sigmaFid * zFid;
                  hFidelidad -= 2 * Math.floor(hFidelidad / 2);
                  if (hFidelidad > 1) hFidelidad = 2 - hFidelidad;
                  hRumbo = entero32(est) < hFidelidad * DOS32 ? rumbo[i] : (DOS_PI * entero32(est)) / DOS32;
                }
                if (hayCap) {
                  nacerConCapacidades(mundo, i, j, est);
                } else {
                  ataque[j] = ataque[i]; fotosintesis[j] = fotosintesis[i]; defensa[j] = defensa[i];
                  parentesco[j] = parentesco[i]; umbralParentesco[j] = umbralParentesco[i];
                  ataque2[j] = ataque2[i]; defensa2[j] = defensa2[i]; neutra[j] = neutra[i];
                  preferenciaAtaque1[j] = preferenciaAtaque1[i];
                }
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
                testigo[j] = hTestigo;
                gastoFijo[j] = mant + bCap * hC;
                kv3[j] = kMov * hv * hv * hv;
                pesoFijo[j] = aPeso * hC + cPeso;
                candidato[j] = hCandidato;
                nacimiento[j] = t;
                yRef[j] = yRef[i];
                movAcum[j] = movAcum[i];
                especie[j] = hEspecie;
                rumbo[j] = hRumbo;
                fidelidad[j] = hFidelidad;
                pasoX[j] = hEspecie === 0 ? 0 : hv * Math.cos(hRumbo);
                pasoY[j] = hEspecie === 0 ? 0 : hv * Math.sin(hRumbo);
                if (rastro !== null) rastro.copyWithin(j * largoRastro, i * largoRastro, (i + 1) * largoRastro);
                if (vida !== null) vida.fill(0, 4 * j, 4 * j + 4);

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
        especie[hueco] = especie[u]; rumbo[hueco] = rumbo[u];
        pasoX[hueco] = pasoX[u]; pasoY[hueco] = pasoY[u]; fidelidad[hueco] = fidelidad[u];
        celda[hueco] = celda[u]; fila[hueco] = fila[u]; col[hueco] = col[u];
        if (rastro !== null) rastro.copyWithin(hueco * largoRastro, u * largoRastro, (u + 1) * largoRastro);
        if (vida !== null) vida.copyWithin(4 * hueco, 4 * u, 4 * u + 4);
        ataque[hueco] = ataque[u]; fotosintesis[hueco] = fotosintesis[u]; defensa[hueco] = defensa[u];
        parentesco[hueco] = parentesco[u]; umbralParentesco[hueco] = umbralParentesco[u];
        ataque2[hueco] = ataque2[u]; defensa2[hueco] = defensa2[u]; neutra[hueco] = neutra[u];
        preferenciaAtaque1[hueco] = preferenciaAtaque1[u];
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
