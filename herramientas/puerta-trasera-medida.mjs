// Medida automática de la «puerta trasera» (réplica del experimento 8, ficha en
// experimentos/08-cromosoma-circular/replica-puerta-trasera/REPLICA.md): sigue cada linaje de muestra en muestra y
// anota si una planta topada por la disposición de sus genes escapa del tope, y por qué camino. Nadie elige linajes.
//
// Definiciones (las palabras son las del artículo; lo que cambia, dicho en la ficha):
//   planta       la luz le cubre los gastos donde vive (nivel de fotosíntesis mayor que el umbral de SU FILA, de media anual:
//                con luz por latitud, hacia los polos hace falta más).
//   techo        la defensa máxima que permiten los sitios del gen de la fotosíntesis y del de la defensa a quien
//                sigue siendo planta, por muchas mutaciones que acumule sin moverlos (exacto). Se calcula con el umbral de la
//                fila con más luz: es una propiedad del cromosoma, y cambiar de latitud no la cambia.
//   topada       planta con los dos genes y techo menor que TOPE.
//   abre         un linaje que venía de topada pasa a ser planta con un techo de TOPE o más y al menos MARGEN
//                mayor que el de su antepasada topada. Da igual cuál de los dos genes se haya movido.
//   escapada     planta de un linaje que ha abierto, con una defensa DE VERDAD al menos MARGEN mayor que el techo
//                de su antepasada topada: algo que aquella no podía tener.
//   camino       por dónde fue el linaje entre su última muestra de planta topada y la primera ya abierta:
//                `caza`: estuvo SIN_LUZ_MIN muestras seguidas o más sin el gen de la fotosíntesis (con muestras cada
//                10 días son 20 días o más, y la reserva llena dura 16,5: tuvo que comer); `debil`: pasó por no poder ser
//                planta en ninguna fila, pero menos tiempo o con el gen; `latitud`: conservó siempre un nivel que en la fila
//                con más luz le daba para vivir, pero en alguna muestra no en la suya; `sinDefensa`: siempre planta, y perdió
//                el gen de la defensa por el camino; `directo`: siempre planta y con los dos genes.
// Además, sin que decida el camino, se apunta el ataque y la «dieta»: qué parte de lo que cuesta seguir vivo ha cubierto
// el linaje con presas en los últimos cien días, más o menos. Una planta puede comer y seguir siendo planta.
// También, sin decidir nada: en qué latitud están (franjas de 15°, y las dos filas del borde, que tienen menos vecinas) y cuántos
// descendientes vivos deja cada grupo de una muestra a la siguiente (`GRUPOS`), para saber si la etapa de cazadora cría menos.
// Solo mira: no gasta azar ni cambia el mundo.

import { nivelDe, posicionDe, tablaDeCodigo, nivelViable, LETRAS, CIFRA_POR_NIVEL } from '../js/motor/cromosoma.js';
import { luzDelDia, latitudDeFila } from '../js/motor/astronomia.js';

export const TOPE = 7;
export const MARGEN = 1;
export const SIN_LUZ_MIN = 3;
export const REF_BAJA = 5;   // techo de partida claramente bajo: esas escapadas se cuentan también aparte
const OLVIDO = 0.9;          // lo comido en cada muestra pesa 0,9 de lo que pesa lo de la siguiente
export const CAMINOS = ['caza', 'debil', 'sinDefensa', 'directo', 'latitud'];
/**
 * Grupos de los que se cuentan los descendientes. Los tres siguientes, solo en linajes topados que no han abierto: `recien`, sin el
 * gen de la fotosíntesis desde hace menos de SIN_LUZ_MIN muestras; `cazadoras`, desde hace más; `debiles`, con un gen que no da.
 * `escapadas`: las definidas arriba.
 */
export const GRUPOS = ['topadas', 'libres', 'recien', 'cazadoras', 'debiles', 'escapadas'];
const MINIMO_TOPADAS = 100;  // con menos topadas en una muestra no se compara con ellas
export const FRANJAS = 6;    // de 15°, del ecuador a los polos; detrás, los que están en las dos filas del borde
const CAMPOS = { ref: Float32Array, ev: Int32Array, mu: Int32Array, nl: Int32Array, sg: Int32Array, sgm: Int32Array, sd: Uint8Array, cz: Uint8Array, pF: Int32Array, pD: Int32Array, co: Float32Array, aT: Float32Array, dT: Float32Array, la: Int32Array, gr: Uint8Array };
const VACIO = { ref: -1, ev: -1, mu: -1, nl: 0, sg: 0, sgm: 0, sd: 0, cz: 0, pF: -1, pD: -1, co: 0, aT: 0, dT: 0, la: 0, gr: 0 }; // gr: grupo en la muestra anterior, más uno

/** Defensa máxima que puede tener una planta con el gen de la fotosíntesis en `posF` y el de la defensa en `posD`. */
export function techoDeDefensa(posF, posD, L, tabla, viable) {
  const sF = tabla.fotosintesis, sD = tabla.defensa, conflicto = [];
  const v = new Uint8Array(L).fill(LETRAS); // letra que no es ninguna: nada coincide por casualidad
  for (let k = 0; k < sF.length; k++) v[(posF + k) % L] = sF[k];
  for (let k = 0; k < sD.length; k++) {
    const q = (posD + k) % L;
    if (v[q] !== LETRAS && v[q] !== sD[k]) conflicto.push([q, v[q], sD[k]]); else v[q] = sD[k];
  }
  let mejor = 0;
  for (let m = 0; m < 2 ** conflicto.length; m++) {
    conflicto.forEach(([q, a, b], k) => { v[q] = (m >> k) & 1 ? b : a; });
    if (nivelDe(v, 0, L, sF) > viable) mejor = Math.max(mejor, nivelDe(v, 0, L, sD));
  }
  return mejor;
}

/** Nivel de fotosíntesis que cubre los gastos en cada fila, con la luz media del año. */
export function umbralPorFila(p) {
  const n = p.filas, parejo = nivelViable(p, p.capacidadInicialMax);
  if (p.modoLuz === 'uniforme') return new Float64Array(n).fill(parejo);
  const luz = new Float64Array(n), semiancho = new Float64Array(n), sen = new Float64Array(n), cos = new Float64Array(n);
  for (let d = 0; d < p.diasPorAnio; d++) {
    luzDelDia(d, p, semiancho, sen, cos);
    for (let f = 0; f < n; f++) {
      if (p.modoLuz === 'binaria') { luz[f] += semiancho[f] < 0 ? 0 : semiancho[f] >= p.columnas ? 2 : (4 * semiancho[f]) / p.columnas; continue; }
      let x = 0;
      for (let h = 0; h < 96; h++) x += Math.max(0, sen[f] + cos[f] * Math.cos((2 * Math.PI * h) / 96));
      luz[f] += (Math.PI * x) / 96;
    }
  }
  // `luz`: suma de días de la luz media de cada fila, tomando como 1 la que supone `nivelViable` (la mitad de la ganancia).
  return luz.map((x) => (parejo * p.diasPorAnio) / x);
}

/** Foto de un mundo: lo que hace falta de cada organismo. */
export function fotoDeMundo(mundo) {
  const N = mundo.N, a = (v) => v.subarray(0, N);
  return { N, fila: a(mundo.fila), F: a(mundo.fotosintesis), A: a(mundo.ataque), D: a(mundo.defensa), porNivel: CIFRA_POR_NIVEL, crom: mundo.cromosoma, L: mundo.largoCromosoma };
}

/**
 * Seguidor de linajes. `estado`: el de otro seguidor (`guardar`), para continuar desde él. `sinLuzMin`: muestras
 * seguidas sin el gen que hacen falta para que el camino sea `caza`.
 */
export function crearSeguidor(p, estado = null, sinLuzMin = SIN_LUZ_MIN) {
  const L = p.longitudCromosoma, tabla = tablaDeCodigo(p.semillaCodigo), umbral = umbralPorFila(p), viable = Math.min(...umbral); // `viable`: en la fila con más luz
  const franja = Uint8Array.from(umbral, (_, f) => Math.min(FRANJAS - 1, Math.floor(Math.abs(latitudDeFila(f, p.filas)) / 15)));
  const techos = new Map();
  const techo = (a, b) => { const k = a * L + b; let x = techos.get(k); if (x === undefined) techos.set(k, x = techoDeDefensa(a, b, L, tabla, viable)); return x; };
  const gastoMuestra = 10 * p.ciclosPorDia * (p.mantenimiento + p.costeCapacidad * p.capacidadInicialMax);
  let s = estado?.s ?? null;
  const aperturas = estado?.aperturas ?? []; // { t, camino, mueve, de, a, ref, techo, sinGen, cazadora, previa, max, maxReal }
  const mudanzas = estado?.mudanzas ?? [];   // cambios de sitio de cualquier planta: { t, camino, mueve, topada, max }
  const expuesto = estado?.expuesto ?? { topadas: 0, cazadoras: 0 }; // organismos × muestras
  // Descendencia, solo en las muestras en que hay topadas con las que comparar. Por grupo: organismos, descendientes vivos una muestra
  // después (ellos mismos incluidos), los nacidos entre medias, y cuántos habría de cada cosa si dejaran tantos como las topadas.
  const descendencia = estado?.descendencia ?? Object.fromEntries(GRUPOS.map((g) => [g, [0, 0, 0, 0, 0]]));
  const caminoDe = (e, i) => (e.nl[i] === 0 ? (e.la[i] > 0 ? 'latitud' : e.sd[i] ? 'sinDefensa' : 'directo') : e.sgm[i] >= sinLuzMin ? 'caza' : 'debil');

  /**
   * Una muestra. `padre[i]`: número que tenía en la muestra anterior el antepasado del organismo `i` (−1: no hay).
   * `foto.comido[i]`, si está: energía que ha sacado de presas ese linaje desde la muestra anterior.
   * `foto.fila[i]`: su fila (si no viene, la de más luz). `foto.nacido[i]`, si está: nació después de la muestra anterior.
   * Devuelve la cuenta de la muestra; `nuevas` son los organismos que abren en ella por la caza (`caza` o `debil`).
   */
  function muestra(t, foto, padre) {
    const { N, crom } = foto;
    const e = {};
    for (const c in CAMPOS) e[c] = new CAMPOS[c](N).fill(VACIO[c]);
    const c = { N, topadas: 0, libres: 0, sinDefensa: 0, cazadoras: 0, nada: 0, previas: 0, abiertas: {}, reales: {}, defensaPlantas: 0, plantas: 0, conAtaque: 0, nuevas: [], nuevasDebil: 0, reales5: {}, perfil: {}, soloLatitud: [0, 0], franjas: {}, crias: {} };
    const apunta = (k, A, dieta) => { const v = (c.perfil[k] ??= [0, 0, 0, 0]); v[0]++; v[1] += A; if (A > 0) v[2]++; v[3] += dieta; }; // cuántas, suma del ataque, con ataque, suma de la dieta
    const situa = (k, i) => { if (!foto.fila) return; const v = (c.franjas[k] ??= new Array(FRANJAS + 1).fill(0)), f = foto.fila[i]; v[franja[f]]++; if (f === 0 || f === p.filas - 1) v[FRANJAS]++; };
    const previos = GRUPOS.map(() => [0, 0, 0]); // de cada grupo de la muestra anterior: cuántos eran, descendientes vivos, nacidos
    if (s !== null) for (const g of s.gr) if (g > 0) previos[g - 1][0]++;
    for (const k of CAMINOS) { c.abiertas[k] = 0; c.reales[k] = 0; c.reales5[k] = 0; }
    const clavesA = new Map(), clavesM = new Map(), nA = new Map(), nR = new Map(), nM = new Map();
    for (let i = 0; i < N; i++) {
      const F = foto.F[i] / foto.porNivel, A = foto.A[i] / foto.porNivel, D = foto.D[i] / foto.porNivel;
      const a = s === null ? -1 : padre[i];
      if (a >= 0) {
        for (const k in CAMPOS) e[k][i] = s[k][a];
        const g = e.gr[i];
        if (g > 0) { previos[g - 1][1]++; if (foto.nacido?.[i]) previos[g - 1][2]++; }
        e.gr[i] = 0;
      }
      situa('todos', i);
      if (A > 0) c.conAtaque++;
      e.co[i] = OLVIDO * e.co[i] + (foto.comido ? foto.comido[i] : 0);
      const dieta = ((1 - OLVIDO) * e.co[i]) / gastoMuestra;
      if (!(F > (foto.fila ? umbral[foto.fila[i]] : viable) + 1e-9)) {
        const enNingunSitio = !(F > viable + 1e-9), delTope = e.ref[i] >= 0 && e.ev[i] < 0;
        if (enNingunSitio) e.nl[i]++; else { e.la[i]++; c.soloLatitud[0]++; if (A > 0) c.soloLatitud[1]++; }
        if (F === 0) { e.sg[i]++; if (e.sg[i] > e.sgm[i]) e.sgm[i] = e.sg[i]; } else e.sg[i] = 0;
        if (A > 0) { e.cz[i] = 1; c.cazadoras++; situa('cazadoras', i); if (delTope && enNingunSitio) expuesto.cazadoras++; } else c.nada++;
        if (delTope && enNingunSitio) e.gr[i] = 1 + (F > 0 ? 4 : e.sg[i] < SIN_LUZ_MIN ? 2 : 3);
        continue;
      }
      c.plantas++; c.defensaPlantas += D;
      const f = posicionDe(crom, i * L, L, tabla.fotosintesis), d = posicionDe(crom, i * L, L, tabla.defensa);
      if (d < 0) { e.sd[i] = 1; e.sg[i] = 0; c.sinDefensa++; continue; } // el camino se sigue apuntando hasta que vuelva a tener los dos genes
      const T = techo(f, d);
      if (e.pF[i] >= 0 && (f !== e.pF[i] || d !== e.pD[i])) {
        const clave = `${a}:${f}:${d}`;
        let k = clavesM.get(clave);
        if (k === undefined) {
          clavesM.set(clave, k = mudanzas.length);
          mudanzas.push({ t, camino: caminoDe(e, i), mueve: (f !== e.pF[i] ? 'F' : '') + (d !== e.pD[i] ? 'D' : ''), topada: techo(e.pF[i], e.pD[i]) < TOPE, max: 0 });
        }
        e.mu[i] = k;
      }
      if (e.ev[i] >= 0) {
        if (T < TOPE) { e.ev[i] = -1; e.ref[i] = T; }
      } else if (T < TOPE) e.ref[i] = T;
      else if (e.ref[i] >= 0 && T >= e.ref[i] + MARGEN) {
        const clave = `${a}:${f}:${d}`;
        let k = clavesA.get(clave);
        if (k === undefined) {
          clavesA.set(clave, k = aperturas.length);
          aperturas.push({ t, camino: caminoDe(e, i), mueve: (f !== e.pF[i] ? 'F' : '') + (d !== e.pD[i] ? 'D' : ''), de: [e.pF[i], e.pD[i]], a: [f, d], ref: +e.ref[i].toFixed(3), techo: T, sinGen: e.sgm[i], cazadora: e.cz[i], ataqueTopada: +e.aT[i].toFixed(2), ataqueAbrir: +A.toFixed(2), dietaTopada: +e.dT[i].toFixed(3), dietaAbrir: +dieta.toFixed(3), fila: foto.fila ? foto.fila[i] : null, previa: false, max: 0, maxReal: 0 });
        }
        e.ev[i] = k;
        if (aperturas[k].camino === 'caza' || aperturas[k].camino === 'debil') { c.nuevas.push(i); if (aperturas[k].camino === 'debil') c.nuevasDebil++; }
      }
      e.pF[i] = f; e.pD[i] = d; e.nl[i] = 0; e.la[i] = 0; e.sg[i] = 0; e.sgm[i] = 0; e.sd[i] = 0; e.cz[i] = 0;
      if (T < TOPE) { c.topadas++; expuesto.topadas++; e.aT[i] = A; e.dT[i] = dieta; e.gr[i] = 1; apunta('topadas', A, dieta); situa('topadas', i); } else if (e.ev[i] < 0) { c.libres++; e.gr[i] = 2; }
      if (e.mu[i] >= 0) nM.set(e.mu[i], (nM.get(e.mu[i]) ?? 0) + 1);
      if (e.ev[i] >= 0) {
        const x = aperturas[e.ev[i]], real = D >= e.ref[i] + MARGEN - 1e-6;
        if (x.previa) c.previas++; else { c.abiertas[x.camino]++; if (real) { e.gr[i] = 6; c.reales[x.camino]++; if (e.ref[i] <= REF_BAJA) c.reales5[x.camino]++; apunta(x.camino, A, dieta); situa(x.camino, i); } }
        nA.set(e.ev[i], (nA.get(e.ev[i]) ?? 0) + 1);
        if (real) nR.set(e.ev[i], (nR.get(e.ev[i]) ?? 0) + 1);
      }
    }
    for (const [k, n] of nA) if (n / N > aperturas[k].max) aperturas[k].max = n / N;
    for (const [k, n] of nR) if (n / N > aperturas[k].maxReal) aperturas[k].maxReal = n / N;
    for (const [k, n] of nM) if (n / N > mudanzas[k].max) mudanzas[k].max = n / N;
    const [n0, v0, h0] = previos[0];
    GRUPOS.forEach((g, k) => {
      const [n, v, h] = c.crias[g] = previos[k];
      if (n > 0 && n0 >= MINIMO_TOPADAS) [n, v, h, (n * v0) / n0, (n * h0) / n0].forEach((x, j) => { descendencia[g][j] += x; });
    });
    s = e;
    return c;
  }
  /** Las aperturas de antes de la bifurcación no cuentan después: se marcan, y las cuentas empiezan de cero. */
  function bifurcar() { for (const x of aperturas) x.previa = true; expuesto.topadas = 0; expuesto.cazadoras = 0; for (const g of GRUPOS) descendencia[g].fill(0); }
  return { muestra, bifurcar, aperturas, mudanzas, expuesto, descendencia, viable, umbral, techo, guardar: () => ({ s, aperturas, mudanzas, expuesto, descendencia }) };
}

/** Resumen de una lista de aperturas o mudanzas: por camino, cuántas hay y cuántas llegan al 0,1 %, al 1 % y al 5 % de la población. */
export function porCamino(lista, campo) {
  const r = {};
  for (const k of CAMINOS) r[k] = [0, 0, 0, 0];
  for (const x of lista) { const v = r[x.camino]; v[0]++; if (x[campo] >= 0.001) v[1]++; if (x[campo] >= 0.01) v[2]++; if (x[campo] >= 0.05) v[3]++; }
  return r;
}
