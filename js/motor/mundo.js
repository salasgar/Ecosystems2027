// Estado del mundo: tablero cilíndrico y organismos, en arrays tipados
// (estructura de arrays). Sin DOM: funciona igual en el navegador y en Node.

import { validar } from './parametros.js';
import { crearAzar, uniforme, geometrica } from './azar.js';
import { luzDelDia, diasDeSolsticio } from './astronomia.js';

/** Arrays con un dato por organismo. Los que se copian al compactar. */
export const CAMPOS_REALES = [
  'x', 'y',            // posición en coma flotante; la casilla es su redondeo
  'energia',           // reserva energética
  'vel', 'cap', 'umbral', 'reserva', 'testigo', // genes
  'gastoFijo',         // derivado: mantenimiento + b·capacidad
  'kv3',               // derivado: k·velocidad³
  'pesoFijo',          // derivado: a·capacidad + c
  'candidato',         // próximo ciclo en que puede morir por azar
  'nacimiento',        // ciclo en que nació
  'yRef',              // posición y de su linaje en el último solsticio
  'movAcum',           // desplazamiento en y por saltos de su linaje desde entonces
  'especie',           // 0 = errante, 1 = con rumbo, 2 = heredero (ver ESPECIES)
  'rumbo',             // ángulo de su dirección, en radianes (0 = este, π/2 = sur); 0 en los errantes
  'pasoX', 'pasoY',    // derivado: su avance por ciclo, velocidad·(cos rumbo, sen rumbo)
  'fidelidad',         // gen de los herederos: probabilidad de heredar el rumbo del progenitor
];

/**
 * Las especies. Solo se distinguen en cómo se mueven:
 *   errante    salta a ciegas, con una normal en cada eje;
 *   con rumbo  avanza siempre en la dirección con la que nació, sorteada al nacer;
 *   heredero   como el anterior, pero su gen `fidelidad` es la probabilidad de
 *              nacer con el mismo rumbo que su progenitor en vez de uno al azar.
 */
export const ERRANTE = 0;
export const CON_RUMBO = 1;
export const HEREDERO = 2;
export const ESPECIES = ['Errantes', 'Con rumbo', 'Herederos'];
export const CAMPOS_ENTEROS = ['celda', 'fila', 'col'];

/** Partidas de la contabilidad de energía y contadores de sucesos. */
export function contabilidadVacia() {
  return {
    pasos: 0,            // pasos de organismo (organismos × ciclos)
    ingreso: 0,          // energía realmente almacenada
    desperdicio: 0,      // luz que no cupo por el tope de capacidad
    gastoFijo: 0,        // mantenimiento + capacidad
    gastoCapacidad: 0,   // la parte del gasto fijo debida a la capacidad
    movimiento: 0,       // coste de los saltos
    reproduccion: 0,     // coste de reproducirse (sin contar lo que recibe la cría)
    recorteCria: 0,      // reserva dada que no cupo en la cría
    energiaMuertos: 0,   // energía que tenían al morir (negativa si fue por inanición)
    nacimientos: 0,
    muertesInanicion: 0,
    muertesAzar: 0,
    muertesBarrera: 0,   // organismos muertos al pintar una barrera encima
    saltos: 0,           // saltos dados (velocidad > 0)
    cambiosIntentados: 0, // saltos que caían en otra casilla (o fuera del tablero)
    cambiosLogrados: 0,   // de ellos, los que encontraron la casilla libre
  };
}

/** Crea un mundo vacío con los parámetros y la semilla dados. */
export function crearMundo(parametros, semilla = 1) {
  const p = validar(parametros);
  const n = p.columnas;
  const m = p.filas;
  const capacidad = 2 * n * m; // los muertos del ciclo conviven con las crías
  const mundo = {
    p, n, m, capacidad,
    semilla: semilla >>> 0,
    t: p.diaInicial * p.ciclosPorDia, // ciclo de reloj actual
    N: 0,                             // número de organismos
    rejilla: new Int32Array(n * m).fill(-1), // índice del ocupante, -1 si está libre, -2 si es barrera
    barrera: new Uint8Array(n * m),          // 1 = casilla prohibida (ver barreras.js)
    nBarreras: 0,
    muertos: new Int32Array(capacidad),
    azar: crearAzar(semilla),
    // Luz
    semiancho: new Float64Array(m),
    senSen: new Float64Array(m),
    cosCos: new Float64Array(m),
    distCol: new Float64Array(n),
    cosHora: new Float64Array(n),
    diaLuz: -1,        // día para el que está calculada la luz
    diaVisto: -1,      // último día cuyos sucesos (solsticios) se han atendido
    declinacion: 0,
    cont: contabilidadVacia(),
    // Rastro de linaje (opcional, para análisis): ver activarRastro.
    rastro: null,
    rastroLargo: 0,
    // Seguimiento de vida (opcional, para análisis): ver activarSeguimiento.
    vida: null,
    alMorir: null,
  };
  for (const c of CAMPOS_REALES) mundo[c] = new Float64Array(capacidad);
  for (const c of CAMPOS_ENTEROS) mundo[c] = new Int32Array(capacidad);
  return mundo;
}

/** Calcula los valores derivados del organismo i a partir de sus genes. */
export function derivar(mundo, i) {
  const p = mundo.p;
  const v = mundo.vel[i];
  mundo.gastoFijo[i] = p.mantenimiento + p.costeCapacidad * mundo.cap[i];
  mundo.kv3[i] = p.costeMovimiento * v * v * v;
  mundo.pesoFijo[i] = p.pesoCapacidad * mundo.cap[i] + p.pesoBase;
  const conRumbo = mundo.especie[i] !== ERRANTE;
  mundo.pasoX[i] = conRumbo ? v * Math.cos(mundo.rumbo[i]) : 0;
  mundo.pasoY[i] = conRumbo ? v * Math.sin(mundo.rumbo[i]) : 0;
}

/** Recalcula los derivados de todos (tras cambiar parámetros en caliente). */
export function recalcularDerivados(mundo) {
  for (let i = 0; i < mundo.N; i++) derivar(mundo, i);
}

/** Vuelve a sortear el próximo ciclo candidato a muerte por azar de todos. */
export function resortearCandidatos(mundo) {
  const p8 = 8 * mundo.p.mortalidad;
  for (let i = 0; i < mundo.N; i++) {
    mundo.candidato[i] = mundo.t - 1 + geometrica(mundo.azar, p8);
  }
}

/** Recalcula la luz por fila para el día dado. */
export function recalcularLuz(mundo, dia) {
  mundo.declinacion = luzDelDia(dia, mundo.p, mundo.semiancho, mundo.senSen, mundo.cosCos);
  mundo.diaLuz = dia;
}

/**
 * Sucesos de principio de día. En cada solsticio se reinicia la referencia de
 * los linajes: a partir de ahí, y − yRef es lo que se ha desplazado cada línea.
 */
export function alEmpezarDia(mundo, dia) {
  mundo.diaVisto = dia;
  const delAnio = dia % mundo.p.diasPorAnio;
  const [junio, diciembre] = diasDeSolsticio(mundo.p.diasPorAnio);
  if (delAnio === junio || delAnio === diciembre) {
    for (let i = 0; i < mundo.N; i++) {
      mundo.yRef[i] = mundo.y[i];
      mundo.movAcum[i] = 0;
    }
  }
}

/**
 * Coloca un organismo nuevo en una casilla libre. `genes` = {vel, cap, umbral,
 * reserva, testigo} y, si no es un errante, {especie, rumbo} (y `fidelidad` en los
 * herederos); sin `especie` es un errante. `energia` se recorta a su capacidad.
 * Devuelve su índice, o -1 si la casilla está ocupada o es una barrera.
 */
export function colocar(mundo, fila, col, genes, energia) {
  const { n } = mundo;
  const celda = fila * n + col;
  if (mundo.rejilla[celda] !== -1) return -1;
  const i = mundo.N++;
  mundo.rejilla[celda] = i;
  mundo.celda[i] = celda;
  mundo.fila[i] = fila;
  mundo.col[i] = col;
  mundo.x[i] = col + uniforme(mundo.azar) - 0.5;
  mundo.y[i] = fila + uniforme(mundo.azar) - 0.5;
  mundo.vel[i] = genes.vel;
  mundo.cap[i] = genes.cap;
  mundo.umbral[i] = genes.umbral;
  mundo.reserva[i] = genes.reserva;
  mundo.testigo[i] = genes.testigo ?? genes.vel;
  mundo.especie[i] = genes.especie === CON_RUMBO || genes.especie === HEREDERO ? genes.especie : ERRANTE;
  mundo.rumbo[i] = mundo.especie[i] === ERRANTE ? 0 : (genes.rumbo ?? 0);
  mundo.fidelidad[i] = mundo.especie[i] === HEREDERO ? (genes.fidelidad ?? 0) : 0;
  mundo.energia[i] = Math.min(energia, genes.cap);
  mundo.nacimiento[i] = mundo.t;
  mundo.yRef[i] = mundo.y[i];
  mundo.movAcum[i] = 0;
  mundo.candidato[i] = mundo.t - 1 + geometrica(mundo.azar, 8 * mundo.p.mortalidad);
  if (mundo.rastro) mundo.rastro.fill(-1, i * mundo.rastroLargo, (i + 1) * mundo.rastroLargo);
  if (mundo.vida) mundo.vida.fill(0, 4 * i, 4 * i + 4);
  derivar(mundo, i);
  return i;
}

/**
 * Activa el rastro de linaje: cada organismo lleva `largo` anotaciones que sus
 * crías heredan tal cual. Anotando la fila de todos en instantes sucesivos
 * (anotarRastro), cada organismo acaba sabiendo por qué filas pasó su línea de
 * antepasados. No altera la simulación ni se guarda con ella.
 */
export function activarRastro(mundo, largo) {
  mundo.rastroLargo = largo;
  mundo.rastro = new Int16Array(mundo.capacidad * largo).fill(-1);
}

/**
 * Activa el seguimiento de vida: de cada organismo se acumula lo que se mueve él
 * mismo desde que nace, en `mundo.vida` (cuatro valores por organismo: Δx y Δy
 * netos sin dar la vuelta al cilindro, camino recorrido sumando todos sus saltos
 * y número de cambios de casilla). Cada vez que muere uno se llama a
 * `alMorir(i, t, porInanicion, porBarrera)` con sus datos todavía en su sitio (salvo la
 * energía, que es la del ciclo anterior). No altera la simulación ni se guarda
 * con ella.
 */
export function activarSeguimiento(mundo, alMorir = null) {
  mundo.vida = new Float64Array(mundo.capacidad * 4);
  mundo.alMorir = alMorir;
}

/** Anota en la posición `s` del rastro la fila actual de cada organismo. */
export function anotarRastro(mundo, s) {
  const { rastro, rastroLargo, fila, N } = mundo;
  for (let i = 0; i < N; i++) rastro[i * rastroLargo + s] = fila[i];
}

/**
 * Población inicial: cada casilla se ocupa con probabilidad `densidadInicial`.
 * La velocidad (y el gen testigo) se sortean uniformes en su rango; los otros
 * genes, uniformes en escala logarítmica. Cada organismo empieza con la energía
 * de su umbral de reproducción (o su capacidad, si es menor). Con probabilidad
 * `fraccionConRumbo` es de la especie con rumbo y con probabilidad
 * `fraccionHerederos` es un heredero; en los dos casos, con un rumbo al azar, y
 * el heredero con una fidelidad uniforme en su rango. Si las dos fracciones son
 * 0 no se sortea nada más: la siembra es la del experimento 1.
 */
export function sembrar(mundo) {
  const p = mundo.p;
  const s = mundo.azar;
  const entre = (a, b) => a + (b - a) * uniforme(s);
  const entreLog = (a, b) => Math.exp(entre(Math.log(a), Math.log(b)));
  for (let f = 0; f < mundo.m; f++) {
    for (let c = 0; c < mundo.n; c++) {
      if (uniforme(s) >= p.densidadInicial) continue;
      const genes = {
        vel: entre(p.velocidadInicialMin, p.velocidadInicialMax),
        cap: entreLog(p.capacidadInicialMin, p.capacidadInicialMax),
        umbral: entreLog(p.umbralInicialMin, p.umbralInicialMax),
        reserva: entreLog(p.reservaInicialMin, p.reservaInicialMax),
        testigo: entre(p.velocidadInicialMin, p.velocidadInicialMax),
      };
      if (p.fraccionConRumbo + p.fraccionHerederos > 0) {
        const u = uniforme(s);
        if (u < p.fraccionConRumbo) {
          genes.especie = CON_RUMBO;
          genes.rumbo = 2 * Math.PI * uniforme(s);
        } else if (u < p.fraccionConRumbo + p.fraccionHerederos) {
          genes.especie = HEREDERO;
          genes.rumbo = 2 * Math.PI * uniforme(s);
          genes.fidelidad = entre(p.fidelidadInicialMin, p.fidelidadInicialMax);
        }
      }
      colocar(mundo, f, c, genes, genes.umbral);
    }
  }
  return mundo.N;
}

/** Suma de las reservas de todos los organismos. */
export function energiaTotal(mundo) {
  let suma = 0;
  for (let i = 0; i < mundo.N; i++) suma += mundo.energia[i];
  return suma;
}

/**
 * Comprueba la coherencia interna del estado. Devuelve la lista de fallos
 * (vacía si todo está bien). Para tests y depuración; no se usa en el bucle.
 */
export function comprobarInvariantes(mundo) {
  const fallos = [];
  const { n, m, N, rejilla } = mundo;
  let ocupadas = 0;
  let barreras = 0;
  for (let c = 0; c < n * m; c++) {
    const i = rejilla[c];
    if (mundo.barrera[c] === 1) {
      barreras++;
      if (i !== -2) fallos.push(`casilla ${c}: es barrera y su rejilla vale ${i}`);
      continue;
    }
    if (i === -2) { fallos.push(`casilla ${c}: marcada como barrera en la rejilla pero no en el mapa`); continue; }
    if (i === -1) continue;
    ocupadas++;
    if (i < 0 || i >= N) fallos.push(`casilla ${c}: índice ${i} fuera de 0..${N - 1}`);
    else if (mundo.celda[i] !== c) fallos.push(`casilla ${c}: el organismo ${i} dice estar en ${mundo.celda[i]}`);
  }
  if (ocupadas !== N) fallos.push(`hay ${ocupadas} casillas ocupadas y ${N} organismos`);
  if (barreras !== mundo.nBarreras) fallos.push(`hay ${barreras} casillas de barrera y nBarreras vale ${mundo.nBarreras}`);
  for (let i = 0; i < N && fallos.length < 20; i++) {
    const c = mundo.celda[i];
    if (c < 0 || c >= n * m) { fallos.push(`organismo ${i}: casilla ${c}`); continue; }
    if (rejilla[c] !== i) fallos.push(`organismo ${i}: su casilla ${c} tiene a ${rejilla[c]}`);
    if (mundo.fila[i] * n + mundo.col[i] !== c) fallos.push(`organismo ${i}: fila y columna no coinciden con su casilla`);
    if (Math.floor(mundo.x[i] + 0.5) !== mundo.col[i] || Math.floor(mundo.y[i] + 0.5) !== mundo.fila[i]) {
      fallos.push(`organismo ${i}: su posición (${mundo.x[i]}, ${mundo.y[i]}) no redondea a su casilla`);
    }
    for (const campo of CAMPOS_REALES) {
      if (Number.isNaN(mundo[campo][i])) fallos.push(`organismo ${i}: ${campo} es NaN`);
    }
    if (mundo.energia[i] < 0) fallos.push(`organismo ${i}: energía negativa`);
    if (mundo.energia[i] > mundo.cap[i] * (1 + 1e-12)) fallos.push(`organismo ${i}: energía por encima de su capacidad`);
    if (mundo.vel[i] < 0) fallos.push(`organismo ${i}: velocidad negativa`);
  }
  return fallos;
}

/**
 * Cambia parámetros con la simulación en marcha. Devuelve las claves aplicadas
 * y las que no se pueden aplicar sin crear un mundo nuevo.
 */
export function cambiarParametros(mundo, cambios, definiciones) {
  const aplicados = [];
  const requierenReinicio = [];
  const candidata = validar({ ...mundo.p, ...cambios });
  const tipos = new Set();
  for (const d of definiciones) {
    if (!(d.clave in cambios) || candidata[d.clave] === mundo.p[d.clave]) continue;
    if (d.cambio === 'reiniciar') { requierenReinicio.push(d.clave); continue; }
    mundo.p[d.clave] = candidata[d.clave];
    aplicados.push(d.clave);
    tipos.add(d.cambio);
  }
  if (tipos.has('derivados')) recalcularDerivados(mundo);
  if (tipos.has('mortalidad')) resortearCandidatos(mundo);
  if (tipos.has('luz')) mundo.diaLuz = -1;
  return { aplicados, requierenReinicio };
}

/** Magnitudes que se pueden pintar en el mapa. */
export const MODOS_DE_CAMPO = ['vel', 'cap', 'llenado', 'umbral', 'reserva', 'testigo', 'edad', 'especie'];

/**
 * Rellena `salida` (un valor por casilla, NaN si está vacía) con la magnitud
 * pedida: un gen, 'llenado' (energía / capacidad) o 'edad' (en días).
 */
export function campo(mundo, modo, salida) {
  const { N, celda } = mundo;
  salida.fill(NaN);
  if (modo === 'llenado') {
    for (let i = 0; i < N; i++) salida[celda[i]] = mundo.energia[i] / mundo.cap[i];
  } else if (modo === 'edad') {
    const D = mundo.p.ciclosPorDia;
    for (let i = 0; i < N; i++) salida[celda[i]] = (mundo.t - mundo.nacimiento[i]) / D;
  } else {
    const origen = mundo[MODOS_DE_CAMPO.includes(modo) ? modo : 'vel'];
    for (let i = 0; i < N; i++) salida[celda[i]] = origen[i];
  }
  return salida;
}

/** Datos del organismo que ocupa una casilla, o null si está vacía. */
export function organismoEn(mundo, celda) {
  const i = mundo.rejilla[celda];
  if (i === undefined || i < 0) return null;
  return {
    fila: mundo.fila[i], col: mundo.col[i],
    energia: mundo.energia[i],
    vel: mundo.vel[i], cap: mundo.cap[i], umbral: mundo.umbral[i],
    reserva: mundo.reserva[i], testigo: mundo.testigo[i],
    especie: mundo.especie[i], rumbo: mundo.rumbo[i], fidelidad: mundo.fidelidad[i],
    edadDias: (mundo.t - mundo.nacimiento[i]) / mundo.p.ciclosPorDia,
    gastoFijo: mundo.gastoFijo[i],
  };
}
