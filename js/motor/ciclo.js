// El ciclo de reloj. Todo el bucle caliente está en una sola función para que
// el motor de JavaScript lo compile bien: nada de objetos ni de llamadas por
// organismo, solo arrays tipados y variables locales.
//
// Orden dentro del turno de cada organismo:
//   1. ingreso de luz (con tope en su capacidad); los animales no reciben luz
//      Con rutas metabólicas (experimento 17), la luz no va directa a la reserva:
//      al principio de cada ciclo, antes de los turnos, las rutas de cada
//      organismo transforman la luz que le toca (rutas.js, metabolizarTodos), y
//      en el turno no recibe nada más. En 2 paga además por cada ruta que tiene
//      (va dentro de su gasto fijo).
//      Con parásitos (experimento 24), también antes de los turnos cada parásito roba
//      a su hospedador y, si le llega, cría (parasitos.js, vivirParasitos).
//      Con zonas de luz (experimento 27), lo que recibe es lo que le ha tocado en el reparto de
//      su zona, hecho también antes de los turnos (luz.js, repartirLuz). En 2 paga además por sus
//      genes de captura y de altura.
//      Con suelo (experimento 30), la luz que aprovecha depende de lo que coja de su
//      casilla (suelo.js, cogerSuelo); lo que cuesta pedir va en el gasto fijo, y los
//      muertos dejan sus restos al acabar el ciclo.
//      Con recursos que se agotan (experimento 29), también antes de los turnos comen
//      todos, cada uno en una casilla de su vecindario (recursos.js, comerTodos).
//   2. gasto fijo (mantenimiento + capacidad)
//   3. coste del salto (k·v^α·peso^β, con el peso ya actualizado)
//      Con un testigo por gen que paga (testigos = cinco, costeTestigos = si),
//      en 2, 3 y 7 cada testigo paga lo que pagaría su gen con ese valor, sin
//      hacer nada a cambio; va a la partida `testigos`.
//   4. muere si la reserva queda por debajo de 0
//   5. muerte al azar: probabilidad μ·(vecinas ocupadas de su misma capa); con la
//      longevidad leída del cromosoma, por el riesgo que le deje su nivel
//   6. salto: a ciegas los errantes, en línea recta los que tienen rumbo
//      Con `anclaUnida` (experimento 25), quien está unido a alguien ni salta ni paga
//      el salto; quien cambia de casilla se suelta de los que tuviera unidos.
//   6b. (reparto en ataque, fotosíntesis y defensa) ataque a una casilla vecina;
//       ver capacidades.js
//   6b. (armas, experimento 16) ataque a una casilla vecina; ver armas.js
//   6c. (con carroña, experimento 28) prueba una casilla y come de su carroña; ver
//       carrona.js. Los que mueren en 5 y en 6b dejan la suya en su casilla, y al
//       principio de cada ciclo se descompone una parte de toda la que haya.
//   6b. (cadena trófica) el herbívoro se come la planta de su casilla; el
//       carnívoro intenta cazar a un herbívoro de una casilla vecina
//   7. reproducción (las plantas de la cadena trófica lanzan una semilla); con la
//      capacidad de reproducirse leída del cromosoma, solo con cierta probabilidad.
//      Con reproducción sexual (experimento 23), antes de nacer se elige pareja (sexo.js)
//
// Con la cadena trófica y días de arranque, al empezar cada día del arranque se
// reponen las especies de animales que hayan bajado del mínimo (mundo.js, reponer).
//
// Con la cadena trófica un organismo puede morir en el turno de otro (comido o
// cazado): si le llega el turno ya muerto, no hace nada.
//
// Orden entre organismos: cada ciclo se recorre la lista desde un punto al azar
// y en un sentido al azar. Para cualquier par, cada uno actúa antes que el otro
// la mitad de las veces. Las crías se añaden al final y no actúan en el ciclo
// en que nacen.
//
// Con trueque (experimento 26), para criar hacen falta además dos minerales, que se
// recogen y se cambian antes de los turnos (trueque.js, comerciarTodos).

import { intentarAtaque, nacerConCapacidades } from './capacidades.js';
import { nacerConCromosoma, moverCromosoma, tieneOtroAtaque, parteDeToxicos } from './cromosoma.js';
import { elegirPareja } from './sexo.js';
import { ambienteAlDia } from './ambiente.js';
import { comerCarrona, dejarCarrona, descomponer, moverCarrona, nacerConCarrona } from './carrona.js';
import { metabolizarTodos, nacerConRutas, moverRutas } from './rutas.js';
import { nacerConUniones, moverUniones, soltar } from './uniones.js';
import { vivirParasitos, nacerConParasitos, enterrarParasitos, moverParasitos } from './parasitos.js';
import { repartirLuz, anotarLuz, nacerConLuz, moverLuz } from './luz.js';
import { conTamano, nacerConTamano, ponerCuerpo } from './tamano.js';
import { reponerArranque, gananciaEnDia, mutarLongitudEnVida } from './mundo.js';
import { atacarConArmas, nacerConArmas, moverArmas } from './armas.js';
import { comerciarTodos, puedeCriar, nacerConTrueque, moverTrueque } from './trueque.js';
import { cogerSuelo, dejarRestos, nacerConSuelo, moverSuelo, gastoPorPedir } from './suelo.js';
import { comerTodos, nacerConRecursos, moverRecursos } from './recursos.js';
import { TABLA_NORMAL, entero32, geometrica } from './azar.js';
import { conDistanciaHeredable } from './mundo.js';
import { recalcularLuz, alEmpezarDia, reponer, PLANTA, HERBIVORO, CARNIVORO } from './mundo.js';
import { segmentoToca } from './barreras.js';

const DOS32 = 4294967296;
const DOS_PI = 6.283185307179586;

/** Las 65 536 direcciones en que puede nacer una cría con distancia heredable. */
const TABLA_SENO = Float64Array.from({ length: 65536 }, (_, k) => Math.sin((DOS_PI * k) / 65536));
const TABLA_COSENO = Float64Array.from({ length: 65536 }, (_, k) => Math.cos((DOS_PI * k) / 65536));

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
    x, y, energia, vel, cap, umbral, reserva, testigoVel, gastoFijo, kv3, pesoFijo,
    testigoCap, testigoUmbral, testigoReserva, testigoFidelidad, gastoTestigo, kv3Testigo, pesoTestigo,
    candidato, nacimiento, yRef, movAcum, especie, rumbo, pasoX, pasoY, fidelidad,
    nivel, fuerza, distSemilla, tramo, finTramo, giro,
    celda, fila, col, rejilla, rejillaAnimal, muertos, barrera,
    semiancho, senSen, cosCos, distCol, cosHora, cont,
  } = mundo;
  const rastro = mundo.rastro || null; // rastro de linaje, si está activado
  const largoRastro = mundo.rastroLargo || 0;
  const vida = mundo.vida || null;       // seguimiento de vida, si está activado
  const alMorir = mundo.alMorir || null;
  // Ataque, fotosíntesis y defensa (experimento 6).
  const { ataque, fotosintesis, defensa, parentesco, umbralParentesco } = mundo;
  const { ataque2, defensa2, neutra, preferenciaAtaque1 } = mundo;
  const { distCria, testigoDistCria } = mundo;

  // Parámetros que se leen en cada ciclo.
  const D = p.ciclosPorDia;
  // La luz puede cambiar con los años (aniosCambioLuz > 0): entonces se recalcula cada día.
  const luzCambia = p.aniosCambioLuz > 0;
  let g = luzCambia ? gananciaEnDia(p, Math.floor(mundo.t / p.ciclosPorDia)) : p.ganancia;
  const porElevacion = p.modoLuz === 'elevacion';
  const luzUniforme = p.modoLuz === 'uniforme';
  let gMitad = g / 2;
  let gElev = (g * Math.PI) / 2;
  // Rutas metabólicas (experimento 17). Con ellas la luz la reparte `metabolizarTodos`
  // al principio de cada ciclo: en el turno no se recibe nada (g = 0). Sin ellas no
  // se ejecuta ninguna de las ramas `conRutas`, que están todas fuera del turno
  // (una por ciclo, el nacimiento y la compactación).
  const conRutas = mundo.rutasDe !== null;
  let gRutas = g;
  const conTrueque = mundo.trueque !== null; // dos minerales y trueque (experimento 26)
  const conRecursos = mundo.recursos !== null; // recursos que se agotan (experimento 29)
  if (conRutas) { g = 0; gMitad = 0; gElev = 0; }
  const conParasitos = mundo.parasitos !== null; // parásitos (experimento 24): tampoco hay ninguna rama en el turno
  // Luz por zonas (experimento 27). Sin ellas, las dos valen `null`.
  const luzDe = mundo.luz === null ? null : mundo.luzDe;
  const { gastoLuz } = mundo;
  let cGenesLuz = 0;
  const conSuelo = mundo.suelo !== null; // suelo que hacen los muertos (experimento 30)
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
  // Distancia de nacimiento heredable: apagada, no se gasta azar.
  const distHeredable = conDistanciaHeredable(p);
  const sigmaFid = p.sigmaFidelidad;
  // Un testigo por gen (testigos = cinco). Con «uno», ninguna de las ramas `cinco`
  // se ejecuta ni se gasta azar, y los costes de los testigos valen 0.
  const cinco = p.testigos === 'cinco';
  const costePropT = cinco && p.costeTestigos === 'si' ? costeProp : 0;
  const bCapT = cinco && p.costeTestigos === 'si' ? bCap : 0;
  const kMovT = cinco && p.costeTestigos === 'si' ? kMov : 0;
  const aPesoT = cinco && p.costeTestigos === 'si' ? aPeso : 0;
  // Capacidades: con «no», ninguna de las ramas `hayCap` se ejecuta ni se gasta azar.
  const hayCap = p.capacidades !== 'no';
  const capProporcional = p.capacidades === 'proporcionales';
  const umbralAtaque = p.frecuenciaAtaque * 536870912; // de 2^29: se compara con 29 bits del sorteo
  const porReserva = 0.01 / p.reservaReferencia;
  // Freno del tamaño (costeReserva): gasto extra por ciclo = frenoReserva · E². 0 = apagado.
  const frenoReserva = capProporcional ? p.costeReserva / (p.reservaReferencia * p.reservaReferencia) : 0;
  const dosTipos = hayCap && p.tiposAtaque === 'dos';
  const variosAtaques = mundo.ataques !== null; // varios tipos de ataque leídos del cromosoma
  // El ataque gasta números al azar.
  const azarEnAtaque = dosTipos || variosAtaques || p.combate === 'azar'
    || (mundo.uniones !== null && p.defensaUnida === 'si' && p.probDefensaUnida < 1);
  // Cromosoma circular (experimento 8): las cifras del reparto se leen del cromosoma.
  const conCromosoma = mundo.cromosoma !== null;
  // Capacidades que el cromosoma puede dar además (apagadas: `false` y `null`).
  const conGenesLeidos = mundo.genesLeidos.length > 0; // capacidad, umbral, reserva, distancia o riesgo
  const riesgo = mundo.riesgo; // con longevidad leída del cromosoma; si no, null
  const movilidadCromosoma = mundo.cromMovilidad;
  const umbralCria = mundo.umbralCria;
  const conSexo = mundo.conSexo; // reproducción sexual (experimento 23)
  // Sustancias repartidas por el tablero (`null` si no hay): lo que cuesta o da cada casilla.
  const { campoToxico1, campoToxico2, sinResistencia1, sinResistencia2 } = mundo;
  // Ciclo en que aparecen los tóxicos (experimento 21); 0 = desde el principio.
  const desdeToxicos = p.inicioToxicos * p.diasPorAnio * D;
  // Con subida, la parte de su coste que tienen ya: se calcula al empezar cada día.
  const subenToxicos = campoToxico1 !== null && p.aniosSubidaToxicos > 0;
  let parteToxicos = subenToxicos ? parteDeToxicos(p, Math.floor(mundo.t / D)) : 1;
  const { campoNutriente1, campoNutriente2, absorcion1, absorcion2 } = mundo;
  let cToxicos = 0, cNutrientes = 0;
  // Lo que cuesta cada letra del cromosoma (experimento 19); 0 = nada, y no se toca ninguna cuenta.
  const cLetra = conCromosoma ? p.costeLetra : 0;
  const letras = mundo.letras;
  let cGastoCrom = 0;
  const mutaEnVida = conCromosoma && p.mutacionLongitudCiclo > 0;
  // Uniones entre madre e hija (experimento 25). Apagadas, las dos valen `null`.
  const uniones = mundo.uniones === null ? null : mundo.uniones.mascara;
  const ancla = p.anclaUnida === 'si' ? uniones : null;
  const { apego } = mundo;
  const { df: vecDf1, dc: vecDc1 } = vecindad(1);
  // Tamaño del cuerpo (experimento 31): apagado, ninguna rama `conCuerpo` se ejecuta ni se gasta azar.
  const conCuerpo = conTamano(p);
  const { tamano, testigoTamano, captacion, fuerzaCuerpo } = mundo;
  // Carroña (experimento 28). Apagada, `null`, y no se ejecuta ninguna de sus ramas.
  const { carronero, luzGanada } = mundo;
  const p8 = 8 * p.mortalidad;
  // Armas y talones de Aquiles (experimento 16): con 0 armas, ninguna de las ramas
  // `conArmas` se ejecuta ni se gasta azar.
  const conArmas = mundo.armas !== null;
  const armTotal = conArmas ? mundo.armas.total : null;
  const armLuz = conArmas ? mundo.armas.factorLuz : null;
  const armGasto = conArmas && p.defensaDePago === 'si' ? mundo.armas.gasto : null;
  const kMinimo = p.vecinasMinimas;
  const alfa = p.expVelocidad;
  const beta = p.expPeso;
  const beta2 = beta === 2;
  const rebote = p.rebotePolos === 'si';
  // Cadena trófica.
  const cadena = p.cadenaTrofica === 'si';
  const mantH = p.mantenimientoHerbivoro;
  const mantC = p.mantenimientoCarnivoro;
  const baseH = p.pesoBaseHerbivoro;
  const baseC = p.pesoBaseCarnivoro;
  const efH = p.eficienciaHerbivoro;
  const efC = p.eficienciaCarnivoro;
  const pesoMus = p.pesoMusculo;
  const costeAt = p.costeAtaque;
  const sigmaF = p.sigmaFuerza;
  const cSem = p.costeSemilla;
  const kSem = p.expSemilla;
  const sigmaGiro = p.sigmaGiro;
  const presas = new Int32Array(8); // herbívoros vecinos de un carnívoro
  const mitad = n / 2;
  const dosPiSobreN = DOS_PI / n;
  // Barreras: en las dos rejillas valen -2 (ni libres ni ocupadas). Sin barreras no se hace ningún trabajo extra.
  const hayBarreras = mundo.nBarreras > 0;
  const cortaSalto = hayBarreras && p.saltarBarreras === 'no';
  const cortaCria = hayBarreras && p.criasTrasBarrera === 'no';

  // Estado del generador sfc32 en variables locales. En los dos puntos calientes
  // (salto y sondeo de casilla) las cuentas van escritas en línea, sin llamadas:
  // así no se captura ninguna variable y el compilador las deja en registros.
  // En los caminos raros (muerte al azar, nacimiento) se vuelca el estado en
  // `est`, se usan las funciones de azar.js y se vuelve a cargar.
  const est = mundo.azar;
  let ra = est[0], rb = est[1], rc = est[2], rd = est[3];
  let tt = 0;

  // Contabilidad en variables locales.
  let cPasos = 0, cIngreso = 0, cDesperdicio = 0, cGastoFijo = 0, cGastoCap = 0, cGastoReserva = 0;
  let cMovimiento = 0, cReproduccion = 0, cRecorte = 0, cEnergiaMuertos = 0, cTestigos = 0;
  let cNacimientos = 0, cInanicion = 0, cAzar = 0;
  let cSaltos = 0, cIntentados = 0, cLogrados = 0;
  let cComida = 0, cAtaque = 0, cSemPerdidas = 0, cPlantasComidas = 0, cAtaques = 0, cCazas = 0, cSemillas = 0;
  let cGastoDefensa = 0;

  let N = mundo.N;
  let t = mundo.t;

  for (let paso = 0; paso < nCiclos; paso++) {
    // --- Principio de día: sucesos y luz por fila.
    const dia = Math.floor(t / D);
    if (dia !== mundo.diaVisto) {
      alEmpezarDia(mundo, dia);
      if (mundo.cambiosAmbiente !== null) ambienteAlDia(mundo, dia);
      if (subenToxicos) parteToxicos = parteDeToxicos(p, dia);
      if (luzCambia) {
        g = gananciaEnDia(p, dia);
        gMitad = g / 2;
        gElev = (g * Math.PI) / 2;
        if (conRutas) { gRutas = g; g = 0; gMitad = 0; gElev = 0; }
      }
      if (mundo.arranque.activo) {
        // Fase de arranque: se completa la población con organismos al azar.
        // El mundo tiene que estar al día: los repuestos nacen en este ciclo.
        est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
        mundo.t = t;
        if (conCromosoma || conRutas) {
          // Con cromosoma o con rutas, el arranque mira si ha nacido alguien: la cuenta, al día.
          cont.nacimientos += cNacimientos;
          cNacimientos = 0;
        }
        reponerArranque(mundo);
        ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
        N = mundo.N;
      }
      // Reposición del arranque (cadena trófica): los repuestos entran al final de
      // la lista, como las crías, y actúan ya en este ciclo.
      if (cadena && mundo.finArranque.some((fin) => t < fin)) {
        est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
        mundo.t = t;
        mundo.N = N;
        reponer(mundo);
        N = mundo.N;
        ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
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
    if (conParasitos) vivirParasitos(mundo, N0, t);
    let i = Math.floor((entero32(est) / DOS32) * N0);
    const sentido = (entero32(est) & 1) === 1 ? 1 : -1;
    // Letras que se insertan o se borran en vida (experimento 19), antes de los turnos.
    if (mutaEnVida) mutarLongitudEnVida(mundo, N0, est);
    if (conTrueque) comerciarTodos(mundo, N0, i, sentido, est);
    if (conRecursos) { mundo.t = t; comerTodos(mundo, N0, i, sentido, est); }
    ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
    let nMuertos = 0;
    // Metabolismo de todos, antes de los turnos (no gasta azar).
    if (conRutas) metabolizarTodos(mundo, N0, gRutas);
    // Reparto de la luz de cada zona, también antes de los turnos y sin azar.
    if (luzDe !== null) repartirLuz(mundo, g);
    if (carronero !== null) descomponer(mundo);

    for (let q = 0; q < N0; q++) {
      if (celda[i] === -1) {
        // Comido o cazado antes de que le llegara el turno.
        if (conRutas) mundo.sumasRutas[3] -= mundo.costeRutas[i]; // no llega a pagar por sus rutas
        i += sentido;
        if (i === N0) i = 0;
        else if (i < 0) i = N0 - 1;
        continue;
      }
      const nv = cadena ? nivel[i] : PLANTA;
      const rej = nv === PLANTA ? rejilla : rejillaAnimal;
      const f = fila[i];
      const cl = col[i];
      const C = cap[i];
      let E = energia[i];
      // El freno del tamaño se calcula con la misma reserva que la luz: la del principio del turno.
      const gr = frenoReserva > 0 ? frenoReserva * E * E : 0;

      // 1. Ingreso de luz.
      let gan = 0;
      if (nv !== PLANTA) {
        // Los animales no reciben luz.
      } else if (luzDe !== null) {
        gan = luzDe[i];
      } else if (luzUniforme) {
        gan = gMitad;
      } else if (porElevacion) {
        const senElev = senSen[f] + cosCos[f] * cosHora[cl];
        if (senElev > 0) gan = gElev * senElev;
      } else if (distCol[cl] < semiancho[f]) {
        gan = g;
      }
      // Con capacidades, de la luz solo se recibe la parte que diga la fotosíntesis.
      if (hayCap && gan > 0) gan *= capProporcional ? porReserva * fotosintesis[i] * E : 0.01 * fotosintesis[i];
      // Con armas, lo mismo: la parte (F/100)^γF.
      if (conArmas && gan > 0) gan *= armLuz[i];
      if (conSuelo) gan = cogerSuelo(mundo, i, f * n + cl, gan);
      if (conCuerpo) gan *= captacion[i]; // la luz, según la superficie del cuerpo
      // Nutrientes de la casilla: se suman a la luz, según lo que el organismo absorba.
      let nut = 0;
      if (campoNutriente1 !== null) {
        const cc = f * n + cl;
        nut = campoNutriente1[cc] * absorcion1[i] + campoNutriente2[cc] * absorcion2[i];
        gan += nut;
      }
      if (gan > 0) {
        const hueco = C - E;
        if (gan > hueco) {
          cDesperdicio += gan - hueco;
          cIngreso += hueco;
          if (nut > 0) cNutrientes += (nut * hueco) / gan;
          E = C;
        } else {
          cIngreso += gan;
          cNutrientes += nut;
          E += gan;
        }
      }

      if (carronero !== null) luzGanada[i] += E - energia[i];

      // 2. Gasto fijo: el suyo y el del testigo de la capacidad (0 si no paga).
      const gf = gastoFijo[i];
      const gt = gastoTestigo[i];
      E -= gf + gt;
      cGastoFijo += gf;
      cTestigos += gt;
      if (cLetra > 0) {
        const gl = cLetra * letras[i];
        cGastoCrom += gl;
        cGastoCap += bCap * C;
      } else if (conCuerpo) {
        cGastoCap += bCap * C;
      } else {
        cGastoCap += gf - (nv === PLANTA ? mant : nv === HERBIVORO ? mantH : mantC);
      }
      if (gr > 0) {
        E -= gr;
        cGastoFijo += gr;
        cGastoReserva += gr;
      }
      // Defensa de pago (experimento 16): lo que el gen de cada uno diga, en cada ciclo.
      if (armGasto !== null) {
        const gd = armGasto[i];
        E -= gd;
        cGastoFijo += gd;
        cGastoDefensa += gd;
      }
      // Lo que cuestan los genes de la captura y de la altura.
      if (luzDe !== null && nv === PLANTA) {
        const gl = gastoLuz[i];
        E -= gl;
        cGastoFijo += gl;
        cGenesLuz += gl;
      }
      // Tóxicos de la casilla: cuestan según lo que al organismo le falte de resistencia.
      if (campoToxico1 !== null && t >= desdeToxicos) {
        const cc = f * n + cl;
        const tx = parteToxicos * (campoToxico1[cc] * sinResistencia1[i] + campoToxico2[cc] * sinResistencia2[i]);
        if (tx > 0) {
          E -= tx;
          cGastoFijo += tx;
          cToxicos += tx;
        }
      }

      // 3. Coste del salto. Si los testigos pagan, el de la velocidad paga como si
      //    saltara y el de la capacidad pesa como ella: a `movimiento` va lo que
      //    costaría el salto sin testigos; el resto, a `testigos`.
      const k3 = ancla !== null && ancla[celda[i]] !== 0 ? 0 : kv3[i];
      const k3t = kv3Testigo[i];
      const pt = pesoTestigo[i];
      if (k3t > 0 || pt > 0) {
        const peso = E + pesoFijo[i];
        const pesoTotal = peso + pt;
        const propio = k3 * (beta2 ? peso * peso : Math.pow(peso, beta));
        const coste = (k3 + k3t) * (beta2 ? pesoTotal * pesoTotal : Math.pow(pesoTotal, beta));
        E -= coste;
        cMovimiento += propio;
        cTestigos += coste - propio;
      } else if (k3 > 0) {
        const peso = E + pesoFijo[i];
        const coste = k3 * (beta2 ? peso * peso : Math.pow(peso, beta));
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
        if (rej[base + oeste] >= 0) k++;
        if (rej[base + este] >= 0) k++;
        if (f > 0) {
          const b2 = base - n;
          if (rej[b2 + oeste] >= 0) k++;
          if (rej[b2 + cl] >= 0) k++;
          if (rej[b2 + este] >= 0) k++;
        }
        if (f < m - 1) {
          const b2 = base + n;
          if (rej[b2 + oeste] >= 0) k++;
          if (rej[b2 + cl] >= 0) k++;
          if (rej[b2 + este] >= 0) k++;
        }
        est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
        if (k < kMinimo) k = kMinimo; // como si tuviera al menos esas vecinas (0: nada cambia)
        // k/8 de 2^32; con longevidad, por el riesgo que le deje la suya.
        if (entero32(est) < (riesgo === null ? k * 536870912 : k * 536870912 * riesgo[i])) {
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
        if (uniones !== null) soltar(mundo, celda[i]);
        if (carronero !== null) dejarCarrona(mundo, celda[i], E);
        rej[celda[i]] = -1;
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
            // Con rumbo. «Por tramos»: al acabar el tramo, rumbo nuevo al azar.
            // «Con giro»: el rumbo gira un ángulo normal de desviación `giro`.
            const es = especie[i];
            if ((es === 3 && t >= finTramo[i]) || (es === 4 && giro[i] > 0)) {
              tt = (((ra + rb) | 0) + rd) | 0;
              rd = (rd + 1) | 0;
              ra = rb ^ (rb >>> 9);
              rb = (rc + (rc << 3)) | 0;
              rc = (rc << 21) | (rc >>> 11);
              rc = (rc + tt) | 0;
              let r;
              if (es === 3) {
                r = (DOS_PI * (tt >>> 0)) / DOS32;
                finTramo[i] = t + tramo[i];
              } else {
                r = rumbo[i] + giro[i] * TABLA_NORMAL[tt & 0xffff];
                if (r > 1e6 || r < -1e6) r -= DOS_PI * Math.floor(r / DOS_PI);
              }
              rumbo[i] = r;
              pasoX[i] = vel[i] * Math.cos(r);
              pasoY[i] = vel[i] * Math.sin(r);
            }
            // Sin azar: el paso de su rumbo. Si no puede darlo, lo intenta al ciclo siguiente.
            dx = pasoX[i];
            dy = pasoY[i];
          }
          let ny = y[i] + dy;
          let nf = Math.floor(ny + 0.5);
          if (rebote && (nf < 0 || nf >= m) && especie[i] !== 0) {
            // Rebote en el polo: se invierte la componente norte-sur del rumbo.
            rumbo[i] = -rumbo[i];
            pasoY[i] = -pasoY[i];
            dy = -dy;
            ny = y[i] + dy;
            nf = Math.floor(ny + 0.5);
          }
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
              // `< 0` primero: sin barreras basta, y es más rápido que `=== -1` (una barrera vale -2).
              if (rej[destino] < 0 && (!hayBarreras || (rej[destino] === -1 && !(cortaSalto && segmentoToca(barrera, n, m, x[i], y[i], dx, dy))))) {
                if (uniones !== null) soltar(mundo, celda[i]);
                rej[celda[i]] = -1;
                rej[destino] = i;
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
              // Si está ocupada o hay una barrera, el salto se revierte: energía gastada para nada.
            }
          } else {
            cIntentados++; // se salía por un polo: también se revierte
          }
        }

        // 6b. Ataque. Con probabilidad `frecuenciaAtaque` prueba una de las 8 casillas
        // vecinas; si hay alguien, no es un pariente al que respete y su ataque
        // supera la defensa del otro, se lo come (capacidades.js, intentarAtaque).
        if (hayCap && (ataque[i] > 0 || (dosTipos && ataque2[i] > 0) || (variosAtaques && tieneOtroAtaque(mundo, i)))) {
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

        // 6b. Ataque con armas (experimento 16). Con probabilidad `frecuenciaAtaque` prueba
        // una de las 8 casillas vecinas; si hay alguien, se lo come con la probabilidad
        // que den sus armas y las vulnerabilidades del otro (armas.js, atacarConArmas).
        if (conArmas && armTotal[i] > 0) {
          tt = (((ra + rb) | 0) + rd) | 0;
          rd = (rd + 1) | 0;
          ra = rb ^ (rb >>> 9);
          rb = (rc + (rc << 3)) | 0;
          rc = (rc << 21) | (rc >>> 11);
          rc = (rc + tt) | 0;
          if ((tt >>> 3) < umbralAtaque) {
            mundo.nMuertosCiclo = nMuertos;
            est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
            E = atacarConArmas(mundo, i, tt & 7, ff, cc, E, C, t, est);
            ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
            nMuertos = mundo.nMuertosCiclo;
          }
        }
        // 6c. Comer carroña (experimento 28).
        if (carronero !== null && carronero[i] > 0) {
          est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
          E = comerCarrona(mundo, i, ff, cc, E, C, est);
          ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
        }

        // 6b. Comer (herbívoros) o cazar (carnívoros).
        if (nv === HERBIVORO) {
          const cel = celda[i];
          const pj = rejilla[cel];
          if (pj >= 0) {
            // Se come la planta entera: muere, y él gana una fracción de su energía.
            const Ep = energia[pj];
            cEnergiaMuertos += Ep;
            if (alMorir !== null) alMorir(pj, t, false);
            rejilla[cel] = -1;
            celda[pj] = -1;
            muertos[nMuertos++] = pj;
            cPlantasComidas++;
            let gana = efH * Ep;
            if (gana > C - E) gana = C - E;
            if (gana > 0) { E += gana; cComida += gana; }
          }
        } else if (nv === CARNIVORO && E >= costeAt) {
          // Herbívoros en las 8 casillas vecinas.
          let nPresas = 0;
          const oeste = cc === 0 ? n - 1 : cc - 1;
          const este = cc === n - 1 ? 0 : cc + 1;
          for (let df = -1; df <= 1; df++) {
            const hf = ff + df;
            if (hf < 0 || hf >= m) continue;
            const b = hf * n;
            for (const hc of df === 0 ? [oeste, este] : [oeste, cc, este]) {
              const a = rejillaAnimal[b + hc];
              if (a >= 0 && nivel[a] === HERBIVORO) presas[nPresas++] = a;
            }
          }
          if (nPresas > 0) {
            E -= costeAt;
            cAtaque += costeAt;
            cAtaques++;
            est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
            const victima = presas[Math.floor((entero32(est) / DOS32) * nPresas)];
            const F = fuerza[i];
            const exito = entero32(est) / DOS32 < F / (1 + F);
            ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
            if (exito) {
              const Ev = energia[victima];
              cEnergiaMuertos += Ev;
              if (alMorir !== null) alMorir(victima, t, false);
              rejillaAnimal[celda[victima]] = -1;
              celda[victima] = -1;
              muertos[nMuertos++] = victima;
              cCazas++;
              let gana = efC * Ev;
              if (gana > C - E) gana = C - E;
              if (gana > 0) { E += gana; cComida += gana; }
            }
          }
        }

        // 7. Reproducción. Con la capacidad de reproducirse leída del cromosoma, quien
        // pasa del umbral solo lo intenta con la probabilidad que le dé su nivel.
        let cria = E > umbral[i] && (!conTrueque || puedeCriar(mundo, i));
        if (cria && umbralCria !== null) {
          tt = (((ra + rb) | 0) + rd) | 0;
          rd = (rd + 1) | 0;
          ra = rb ^ (rb >>> 9);
          rb = (rc + (rc << 3)) | 0;
          rc = (rc << 21) | (rc >>> 11);
          rc = (rc + tt) | 0;
          cria = (tt >>> 0) < umbralCria[i];
        }
        if (cria) {
          const dada = reserva[i];
          const coste = costeFijo + costeProp * dada;
          // El testigo de la reserva paga el coste proporcional, pero no da nada a la cría.
          const costeT = costePropT * testigoReserva[i];
          const semilla = nv === PLANTA && cadena;
          // Casilla de la cría (-1 si no hay sitio) y, para la semilla, dónde cae.
          let destino = -1;
          let hf = 0;
          let hc = 0;
          let sx = 0;
          let sy = 0;
          let naceUnida = false; // unida a su madre, en su vecina número `vecinaUnida`
          let vecinaUnida = 0;
          if (semilla) {
            // Lanza una semilla a distancia d en una dirección al azar. Se paga
            // siempre: si cae en mal sitio, se pierde.
            const d = distSemilla[i];
            const cs = coste + cSem * Math.pow(d, kSem);
            if (E >= dada + cs + costeT) {
              E -= dada + cs + costeT;
              cReproduccion += cs;
              cTestigos += costeT;
              cSemillas++;
              est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
              const ang = (DOS_PI * entero32(est)) / DOS32;
              ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
              const sdy = d * Math.sin(ang);
              sy = y[i] + sdy;
              hf = Math.floor(sy + 0.5);
              if (hf >= 0 && hf < m) {
                const sdx = d * Math.cos(ang);
                sx = x[i] + sdx;
                if (sx < -0.5 || sx >= n - 0.5) sx -= n * Math.floor((sx + 0.5) / n);
                hc = Math.floor(sx + 0.5);
                if (hc >= n) { hc = 0; sx -= n; }
                const de = hf * n + hc;
                // Ocupada también si cae en la suya. La semilla es una cría: `criasTrasBarrera` dice si cruza barreras.
                if (rejilla[de] < 0 && (!hayBarreras || (rejilla[de] === -1 && !(cortaCria && segmentoToca(barrera, n, m, x[i], y[i], sdx, sdy))))) destino = de;
              }
              if (destino < 0) cSemPerdidas += dada;
            }
          } else if (distHeredable) {
            // La cría cae a la distancia del gen, en una dirección al azar.
            if (E >= dada + coste + costeT) {
              const d = distCria[i];
              // La dirección sale de una tabla: se intenta en cada ciclo, casi siempre
              // contra una casilla ocupada, y calcular seno y coseno cada vez pesa.
              tt = (((ra + rb) | 0) + rd) | 0;
              rd = (rd + 1) | 0;
              ra = rb ^ (rb >>> 9);
              rb = (rc + (rc << 3)) | 0;
              rc = (rc << 21) | (rc >>> 11);
              rc = (rc + tt) | 0;
              const ang = tt >>> 16;
              sy = y[i] + d * TABLA_SENO[ang];
              hf = Math.floor(sy + 0.5);
              if (hf >= 0 && hf < m) {
                sx = x[i] + d * TABLA_COSENO[ang];
                if (sx < -0.5 || sx >= n - 0.5) sx -= n * Math.floor((sx + 0.5) / n);
                hc = Math.floor(sx + 0.5);
                if (hc >= n) { hc = 0; sx -= n; }
                const de = hf * n + hc;
                // Ocupada también si cae en la suya; una barrera (-2) no es libre, y `criasTrasBarrera` dice si cruza barreras.
                if (rej[de] < 0 && (!hayBarreras || (rej[de] === -1 && !(cortaCria && segmentoToca(barrera, n, m, x[i], y[i], d * TABLA_COSENO[ang], d * TABLA_SENO[ang]))))) destino = de;
              }
            }
          } else if (E >= dada + coste + costeT) {
            // Se sondea una casilla al azar del cuadrado de radio R.
            tt = (((ra + rb) | 0) + rd) | 0;
            rd = (rd + 1) | 0;
            ra = rb ^ (rb >>> 9);
            rb = (rc + (rc << 3)) | 0;
            rc = (rc << 21) | (rc >>> 11);
            rc = (rc + tt) | 0;
            let idx = (tt >>> 1) % nVecinas; // 31 bits: módulo entero, sin pasar a coma flotante
            let df = vecDf;
            let dc = vecDc;
            if (uniones !== null) {
              // Se sortea antes de mirar la casilla: la que vaya a nacer unida la busca
              // entre las 8 vecinas; la suelta, en el cuadrado de radio R.
              const resto = tt >>> 1;
              tt = (((ra + rb) | 0) + rd) | 0;
              rd = (rd + 1) | 0;
              ra = rb ^ (rb >>> 9);
              rb = (rc + (rc << 3)) | 0;
              rc = (rc << 21) | (rc >>> 11);
              rc = (rc + tt) | 0;
              if ((tt >>> 0) < apego[i] * DOS32) {
                naceUnida = true;
                idx = resto % 8;
                vecinaUnida = idx;
                df = vecDf1;
                dc = vecDc1;
              }
            }
            hf = ff + df[idx];
            if (hf >= 0 && hf < m) {
              hc = cc + dc[idx];
              if (hc < 0) hc += n;
              else if (hc >= n) hc -= n;
              if (hc < 0 || hc >= n) hc = ((hc % n) + n) % n; // radios mayores que el tablero
              const de = hf * n + hc;
              if (rej[de] < 0 && (!hayBarreras || (rej[de] === -1 && !(cortaCria && segmentoToca(barrera, n, m, cc, ff, dc[idx], df[idx]))))) destino = de; // dc y df: las de la que nace unida, si es el caso
            }
          }
          // Reproducción sexual (experimento 23): con quién se cruza, si se cruza, y lo que cuesta.
          let costeSexo = 0;
          if (conSexo && destino >= 0) {
            est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
            costeSexo = elegirPareja(mundo, i, ff, cc, E - (dada + coste + costeT), est);
            ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];
            if (costeSexo < 0) destino = -1; // no le llega para pagarlo: en este ciclo no cría
          }
          if (destino >= 0) {
              {
                const j = N++;
                est[0] = ra; est[1] = rb; est[2] = rc; est[3] = rd;
                dosNormales(est);
                let hv = vel[i] + sigmaV * Z[0];
                if (hv < 0 || semilla) hv = 0; // las plantas no se mueven
                let hC = C * Math.exp(sigmaLog * Z[1]);
                dosNormales(est);
                let hUmbral = umbral[i] * Math.exp(sigmaLog * Z[0]);
                let hReserva = dada * Math.exp(sigmaLog * Z[1]);
                dosNormales(est);
                let hTestigo = testigoVel[i] + sigmaV * Z[0];
                if (hTestigo < 0) hTestigo = 0;
                const zFid = Z[1]; // la otra normal de la pareja: para la fidelidad de los herederos
                // Los demás testigos (testigos = cinco) mutan igual que su gen, con
                // normales propias. Con «uno» no se sortea nada.
                let hTCap = 0;
                let hTUmbral = 0;
                let hTReserva = 0;
                let hTFid = 0;
                if (cinco) {
                  dosNormales(est);
                  hTCap = testigoCap[i] * Math.exp(sigmaLog * Z[0]);
                  hTUmbral = testigoUmbral[i] * Math.exp(sigmaLog * Z[1]);
                  dosNormales(est);
                  hTReserva = testigoReserva[i] * Math.exp(sigmaLog * Z[0]);
                  if (especie[i] === 2) {
                    hTFid = testigoFidelidad[i] + sigmaFid * Z[1];
                    hTFid -= 2 * Math.floor(hTFid / 2);
                    if (hTFid > 1) hTFid = 2 - hTFid;
                  }
                }
                let hFuerza = 0;
                let hDist = 0;
                let hTramo = 0;
                let hGiro = 0;
                if (cadena) {
                  dosNormales(est);
                  if (nv === CARNIVORO) {
                    hFuerza = fuerza[i] + sigmaF * Z[0];
                    if (hFuerza < 0) hFuerza = 0;
                  }
                  if (nv === PLANTA) {
                    hDist = distSemilla[i] * Math.exp(sigmaLog * Z[1]);
                  } else if (especie[i] === 3) {
                    hTramo = tramo[i] * Math.exp(sigmaLog * Z[1]);
                  } else if (especie[i] === 4) {
                    hGiro = giro[i] + sigmaGiro * Z[1];
                    if (hGiro < 0) hGiro = 0;
                  }
                }
                let hDistCria = 0;
                let hTDistCria = 0;
                if (distHeredable) {
                  dosNormales(est);
                  // Por debajo de 1 rebota (en escala logarítmica).
                  hDistCria = distCria[i] * Math.exp(sigmaLog * Z[0]);
                  if (hDistCria < 1) hDistCria = 1 / hDistCria;
                  hTDistCria = testigoDistCria[i] * Math.exp(sigmaLog * Z[1]);
                  if (hTDistCria < 1) hTDistCria = 1 / hTDistCria;
                }
                let hE = dada > hC ? hC : dada;
                // Con distancia (semilla o gen), nace en el punto al que se ha lanzado.
                const lanzada = semilla || distHeredable;
                const hx = lanzada ? sx : hc + entero32(est) / DOS32 - 0.5;
                const hy = lanzada ? sy : hf + entero32(est) / DOS32 - 0.5;
                const hCandidato = t + geometrica(est, p8);
                // La cría es de la especie del progenitor. Con rumbo: el suyo se
                // sortea. Heredero: su fidelidad (la del progenitor, mutada, rebotando
                // en 0 y en 1) es la probabilidad de nacer con el rumbo del progenitor;
                // si no, se le sortea uno.
                const hEspecie = especie[i];
                let hRumbo = 0;
                let hFidelidad = 0;
                if (hEspecie === 1 || hEspecie === 3 || hEspecie === 4) {
                  hRumbo = (DOS_PI * entero32(est)) / DOS32;
                } else if (hEspecie === 2) {
                  hFidelidad = fidelidad[i] + sigmaFid * zFid;
                  hFidelidad -= 2 * Math.floor(hFidelidad / 2);
                  if (hFidelidad > 1) hFidelidad = 2 - hFidelidad;
                  hRumbo = entero32(est) < hFidelidad * DOS32 ? rumbo[i] : (DOS_PI * entero32(est)) / DOS32;
                }
                if (conCromosoma) {
                  nacerConCromosoma(mundo, i, j, est);
                  if (movilidadCromosoma) hv = vel[j]; // la velocidad sale del cromosoma de la cría
                  if (conGenesLeidos) {
                    // Los genes que se lean del cromosoma, también; los demás son los de arriba.
                    if (p.almacenCromosoma === 'si') { hC = cap[j]; hE = dada > hC ? hC : dada; }
                    if (p.umbralCromosoma === 'si') hUmbral = umbral[j];
                    if (p.reservaCromosoma === 'si') hReserva = reserva[j];
                    if (p.distanciaCromosoma === 'si') hDistCria = distCria[j];
                  }
                } else if (hayCap) {
                  nacerConCapacidades(mundo, i, j, est);
                } else {
                  ataque[j] = ataque[i]; fotosintesis[j] = fotosintesis[i]; defensa[j] = defensa[i];
                  parentesco[j] = parentesco[i]; umbralParentesco[j] = umbralParentesco[i];
                  ataque2[j] = ataque2[i]; defensa2[j] = defensa2[i]; neutra[j] = neutra[i];
                  preferenciaAtaque1[j] = preferenciaAtaque1[i];
                }
                if (conArmas) nacerConArmas(mundo, i, j, est);
                if (conTrueque) nacerConTrueque(mundo, i, j, hc, est);
                if (carronero !== null) nacerConCarrona(mundo, i, j);
                if (conRutas) nacerConRutas(mundo, i, j, est);
                if (uniones !== null) nacerConUniones(mundo, i, j, naceUnida, vecinaUnida, est);
                if (conParasitos) nacerConParasitos(mundo, i, j, est);
                if (luzDe !== null) nacerConLuz(mundo, i, j, est);
                if (conSuelo) nacerConSuelo(mundo, i, j, est);
                if (conCuerpo) nacerConTamano(mundo, i, j, est);
                if (conRecursos) nacerConRecursos(mundo, i, j, est);
                ra = est[0]; rb = est[1]; rc = est[2]; rd = est[3];

                rej[destino] = j;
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
                testigoVel[j] = hTestigo;
                testigoCap[j] = hTCap;
                testigoUmbral[j] = hTUmbral;
                testigoReserva[j] = hTReserva;
                testigoFidelidad[j] = hTFid;
                gastoTestigo[j] = bCapT * hTCap;
                kv3Testigo[j] = semilla ? 0 : kMovT * (alfa === 3 ? hTestigo * hTestigo * hTestigo : Math.pow(hTestigo, alfa));
                pesoTestigo[j] = aPesoT * hTCap;
                if (nv === PLANTA) {
                  gastoFijo[j] = mant + bCap * hC;
                  pesoFijo[j] = aPeso * hC + cPeso;
                } else if (nv === HERBIVORO) {
                  gastoFijo[j] = mantH + bCap * hC;
                  pesoFijo[j] = aPeso * hC + baseH;
                } else {
                  gastoFijo[j] = mantC + bCap * hC;
                  pesoFijo[j] = aPeso * hC + baseC + pesoMus * hFuerza;
                }
                if (cLetra > 0) gastoFijo[j] += cLetra * letras[j];
                if (conRutas) gastoFijo[j] += mundo.costeRutas[j]; // lo que cuestan sus rutas
                if (conCuerpo) cRecorte += ponerCuerpo(mundo, j); // capacidad, umbral, reserva y gasto, según su tamaño
                if (conSuelo) gastoFijo[j] += mundo.suelo.coste[j]; // lo que cuesta pedir
                kv3[j] = kMov * (alfa === 3 ? hv * hv * hv : Math.pow(hv, alfa));
                candidato[j] = hCandidato;
                nacimiento[j] = t;
                yRef[j] = yRef[i];
                movAcum[j] = movAcum[i];
                especie[j] = hEspecie;
                rumbo[j] = hRumbo;
                fidelidad[j] = hFidelidad;
                pasoX[j] = hEspecie === 0 ? 0 : hv * Math.cos(hRumbo);
                pasoY[j] = hEspecie === 0 ? 0 : hv * Math.sin(hRumbo);
                nivel[j] = nv;
                fuerza[j] = hFuerza;
                distSemilla[j] = hDist;
                distCria[j] = hDistCria;
                testigoDistCria[j] = hTDistCria;
                tramo[j] = hTramo;
                finTramo[j] = t + hTramo;
                giro[j] = hGiro;
                if (rastro !== null) rastro.copyWithin(j * largoRastro, i * largoRastro, (i + 1) * largoRastro);
                if (vida !== null) vida.fill(0, 4 * j, 4 * j + 4);

                if (!semilla) {
                  E -= dada + coste + costeT + costeSexo;
                  cReproduccion += coste + costeSexo;
                  cTestigos += costeT;
                }
                cRecorte += dada - hE;
                cNacimientos++;
              }
          }
        }
        energia[i] = E;
      }

      i += sentido;
      if (i === N0) i = 0;
      else if (i < 0) i = N0 - 1;
    }

    if (conParasitos && nMuertos > 0) enterrarParasitos(mundo, muertos, nMuertos);
    if (conSuelo) dejarRestos(mundo, nMuertos);

    // --- Compactación: cada hueco se rellena con el último organismo vivo.
    for (let h = 0; h < nMuertos; h++) {
      const hueco = muertos[h];
      while (N > 0 && celda[N - 1] === -1) N--;
      if (hueco < N) {
        const u = N - 1;
        x[hueco] = x[u]; y[hueco] = y[u]; energia[hueco] = energia[u];
        vel[hueco] = vel[u]; cap[hueco] = cap[u]; umbral[hueco] = umbral[u];
        reserva[hueco] = reserva[u]; testigoVel[hueco] = testigoVel[u];
        testigoCap[hueco] = testigoCap[u]; testigoUmbral[hueco] = testigoUmbral[u];
        testigoReserva[hueco] = testigoReserva[u]; testigoFidelidad[hueco] = testigoFidelidad[u];
        gastoTestigo[hueco] = gastoTestigo[u]; kv3Testigo[hueco] = kv3Testigo[u]; pesoTestigo[hueco] = pesoTestigo[u];
        gastoFijo[hueco] = gastoFijo[u]; kv3[hueco] = kv3[u]; pesoFijo[hueco] = pesoFijo[u];
        candidato[hueco] = candidato[u]; nacimiento[hueco] = nacimiento[u];
        yRef[hueco] = yRef[u]; movAcum[hueco] = movAcum[u];
        especie[hueco] = especie[u]; rumbo[hueco] = rumbo[u];
        pasoX[hueco] = pasoX[u]; pasoY[hueco] = pasoY[u]; fidelidad[hueco] = fidelidad[u];
        nivel[hueco] = nivel[u]; fuerza[hueco] = fuerza[u]; distSemilla[hueco] = distSemilla[u];
        distCria[hueco] = distCria[u]; testigoDistCria[hueco] = testigoDistCria[u];
        tramo[hueco] = tramo[u]; finTramo[hueco] = finTramo[u]; giro[hueco] = giro[u];
        celda[hueco] = celda[u]; fila[hueco] = fila[u]; col[hueco] = col[u];
        if (rastro !== null) rastro.copyWithin(hueco * largoRastro, u * largoRastro, (u + 1) * largoRastro);
        if (vida !== null) vida.copyWithin(4 * hueco, 4 * u, 4 * u + 4);
        if (conArmas) moverArmas(mundo, hueco, u);
        ataque[hueco] = ataque[u]; fotosintesis[hueco] = fotosintesis[u]; defensa[hueco] = defensa[u];
        parentesco[hueco] = parentesco[u]; umbralParentesco[hueco] = umbralParentesco[u];
        ataque2[hueco] = ataque2[u]; defensa2[hueco] = defensa2[u]; neutra[hueco] = neutra[u];
        preferenciaAtaque1[hueco] = preferenciaAtaque1[u];
        if (conTrueque) moverTrueque(mundo, hueco, u);
        if (conCromosoma) moverCromosoma(mundo, hueco, u);
        if (conCuerpo) {
          tamano[hueco] = tamano[u]; testigoTamano[hueco] = testigoTamano[u];
          captacion[hueco] = captacion[u]; fuerzaCuerpo[hueco] = fuerzaCuerpo[u];
        }
        if (carronero !== null) moverCarrona(mundo, hueco, u);
        if (conRutas) moverRutas(mundo, hueco, u);
        if (uniones !== null) moverUniones(mundo, hueco, u);
        if (conParasitos) moverParasitos(mundo, hueco, u);
        if (luzDe !== null) moverLuz(mundo, hueco, u);
        if (conSuelo) moverSuelo(mundo, hueco, u);
        if (conRecursos) moverRecursos(mundo, hueco, u);
        (nivel[hueco] === PLANTA ? rejilla : rejillaAnimal)[celda[hueco]] = hueco;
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
  cont.gastoReserva += cGastoReserva;
  cont.movimiento += cMovimiento;
  cont.testigos += cTestigos;
  cont.reproduccion += cReproduccion;
  cont.recorteCria += cRecorte;
  cont.energiaMuertos += cEnergiaMuertos;
  cont.nacimientos += cNacimientos;
  cont.muertesInanicion += cInanicion;
  cont.muertesAzar += cAzar;
  cont.gastoCromosoma += cGastoCrom;
  cont.gastoToxicos += cToxicos;
  cont.ingresoNutrientes += cNutrientes;
  cont.saltos += cSaltos;
  cont.cambiosIntentados += cIntentados;
  cont.cambiosLogrados += cLogrados;
  cont.comida += cComida;
  cont.ataque += cAtaque;
  cont.semillasPerdidas += cSemPerdidas;
  cont.plantasComidas += cPlantasComidas;
  cont.ataques += cAtaques;
  cont.cazas += cCazas;
  cont.semillas += cSemillas;
  cont.gastoDefensa += cGastoDefensa;
  if (luzDe !== null) {
    cont.gastoLuz += cGenesLuz;
    anotarLuz(mundo);
  }
  if (conRutas) {
    // Lo que ha sumado el metabolismo. El coste de las rutas ha ido dentro del gasto
    // fijo de cada uno, y de ahí a `gastoCapacidad`: se pasa a su partida.
    const sumas = mundo.sumasRutas;
    cont.ingreso += sumas[0];
    cont.desperdicio += sumas[1];
    cont.quemaRutas += sumas[2];
    cont.gastoRutas += sumas[3];
    cont.gastoCapacidad -= sumas[3];
    cont.danoToxico += sumas[4];
    sumas.fill(0);
  }
  if (conSuelo) {
    // Lo que cuesta pedir ha ido en el gasto fijo y de ahí a `gastoCapacidad`: a su partida.
    const gasto = gastoPorPedir(mundo);
    cont.gastoPedir += gasto;
    cont.gastoCapacidad -= gasto;
  }
  return mundo;
}
