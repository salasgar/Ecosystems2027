// Estado del mundo: tablero cilíndrico y organismos, en arrays tipados
// (estructura de arrays). Sin DOM: funciona igual en el navegador y en Node.

import { validar } from './parametros.js';
import { crearArmas, sortearArmas, colocarArmas, derivarArmas, invariantesArmas } from './armas.js';
import { crearAzar, uniforme, geometrica } from './azar.js';
import { luzDelDia, diasDeSolsticio } from './astronomia.js';
import { prepararTrueque, sortearTrueque, ponerTrueque, datosTrueque, fallosDeTrueque } from './trueque.js';
import { sortearCapacidades, TOTAL_CAPACIDADES } from './capacidades.js';
import { prepararCromosomas, ponerCromosoma, cambiarLongitudDe, letrasDeClon, parentescoDeClon, cromosomaDe, fallosDeCromosoma, LETRAS, LARGO_MINIMO } from './cromosoma.js';
import { prepararUniones, ponerUniones, fallosDeUniones, cuantosUnidos } from './uniones.js';
import { prepararCarrona, ponerCarrona, fallosDeCarrona } from './carrona.js';
import { prepararRutas, ponerRutas, derivarRutas, rutasDeClon, cuantasRutas, mascaraDe } from './rutas.js';
import { prepararParasitos, ponerSinParasitos, fallosDeParasitos, parasitosDe } from './parasitos.js';
import { nivelesDe } from './cromosoma.js';
import { prepararLuz, ponerLuz, derivarLuz, fallosDeLuz } from './luz.js';
import { prepararSuelo, sinSembrar, ponerSuelo, derivarSuelo, datosSuelo, fallosDeSuelo } from './suelo.js';
import { conTamano, ponerCuerpo } from './tamano.js';
import { prepararRecursos, ponerRecursos, datosRecursos, fallosDeRecursos } from './recursos.js';

/** Arrays con un dato por organismo. Los que se copian al compactar. */
export const CAMPOS_REALES = [
  'x', 'y',            // posición en coma flotante; la casilla es su redondeo
  'energia',           // reserva energética
  'vel', 'cap', 'umbral', 'reserva', // genes
  'testigoVel',        // gen testigo de la velocidad (ver TESTIGO_DE)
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
  'ataque', 'fotosintesis', 'defensa', // genes: reparto de 100 unidades (ver capacidades.js)
  'parentesco',        // gen: cadena de 32 bits, guardada como entero sin signo
  'umbralParentesco',  // gen: no ataca a quien tenga un grado de parentesco menor que este
  'ataque2', 'defensa2', // genes: el segundo tipo de ataque y su defensa (0 si solo hay un tipo)
  'neutra',            // gen: característica sin efecto que entra en el reparto (0 si no la hay)
  'preferenciaAtaque1', // gen: probabilidad de usar el ataque 1 (solo con eleccionAtaque = hereditaria)
  // Cadena trófica (experimento 4). Fuera de ella, todos son de nivel 0 y lo demás no se usa.
  'nivel',             // 0 = planta (o autótrofo), 1 = herbívoro, 2 = carnívoro (ver NIVELES)
  'fuerza',            // gen de los carnívoros: probabilidad de cazar F/(1+F); pesa
  'distSemilla',       // gen de las plantas: distancia a la que lanzan la semilla
  'distCria', 'testigoDistCria', // gen: distancia a la que nacen sus crías, y su testigo (distanciaHeredable = si)
  'tramo',             // gen de los «por tramos»: ciclos que mantienen cada rumbo
  'finTramo',          // ciclo en que el «por tramos» sortea un rumbo nuevo
  'giro',              // gen de los «con giro»: desviación del giro de su rumbo en cada ciclo (radianes)
  // Un testigo por gen (testigos = cinco). Con testigos = uno valen 0 y no se usan.
  'testigoCap', 'testigoUmbral', 'testigoReserva', 'testigoFidelidad',
  'gastoTestigo',      // derivado: b·(testigo de la capacidad), si los testigos pagan
  'kv3Testigo',        // derivado: k·(testigo de la velocidad)^α, si los testigos pagan
  'pesoTestigo',       // derivado: a·(testigo de la capacidad), si los testigos pagan
  // Tamaño del cuerpo (tamano = si; ver tamano.js). Sin él valen 0 y no se usan.
  'tamano', 'testigoTamano', // gen y su testigo
  'captacion', 'fuerzaCuerpo', // derivados: tamaño^expCaptacion y tamaño^expFuerza
];

/**
 * Gen testigo de cada gen. Un testigo muta igual que su gen pero no hace nada: ni
 * mueve, ni almacena, ni decide cuándo reproducirse, ni da reserva a la cría, ni
 * influye en el rumbo. Con `testigos = uno` (por defecto) solo hay el de la
 * velocidad, y es gratis. Con `testigos = cinco` hay uno por gen y, si
 * `costeTestigos = si`, cada uno paga lo que pagaría su gen con ese valor: el de
 * la velocidad, el salto; el de la capacidad, su gasto y su peso; el de la
 * reserva, el coste proporcional de la cría. El umbral y la fidelidad no cuestan
 * nada, así que sus testigos solo derivan.
 */
export const TESTIGO_DE = {
  vel: 'testigoVel', cap: 'testigoCap', umbral: 'testigoUmbral', reserva: 'testigoReserva', fidelidad: 'testigoFidelidad',
};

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
/** Solo en la cadena trófica: rumbo al azar que se cambia por otro cada `tramo` ciclos. */
export const POR_TRAMOS = 3;
/** Solo en la cadena trófica: el rumbo gira en cada ciclo un ángulo normal de desviación `giro`. */
export const CON_GIRO = 4;
export const ESPECIES = ['Errantes', 'Con rumbo', 'Herederos', 'Por tramos', 'Con giro'];
export const CAMPOS_ENTEROS = ['celda', 'fila', 'col'];

/**
 * Niveles de la cadena trófica. Las plantas ocupan la rejilla de siempre; los
 * animales, otra (`rejillaAnimal`), de modo que en una casilla caben una planta
 * y un animal. Los animales son errantes o herederos (ver arriba).
 */
export const PLANTA = 0;
export const HERBIVORO = 1;
export const CARNIVORO = 2;
export const NIVELES = ['Plantas', 'Herbívoros', 'Carnívoros'];

/** Si la distancia de nacimiento es un gen (con la cadena trófica no actúa). */
export function conDistanciaHeredable(p) {
  const enCromosoma = p.cromosoma === 'si' && p.distanciaCromosoma === 'si'; // la lee cromosoma.js
  return (p.distanciaHeredable === 'si' || enCromosoma) && p.cadenaTrofica !== 'si';
}

/** Partidas de la contabilidad de energía y contadores de sucesos. */
export function contabilidadVacia() {
  return {
    pasos: 0,            // pasos de organismo (organismos × ciclos)
    ingreso: 0,          // energía realmente almacenada
    desperdicio: 0,      // luz que no cupo por el tope de capacidad
    gastoFijo: 0,        // mantenimiento + capacidad + tamaño de la reserva + rutas metabólicas
    gastoCapacidad: 0,   // la parte del gasto fijo debida a la capacidad
    gastoReserva: 0,     // la parte del gasto fijo debida al tamaño de la reserva (costeReserva)
    gastoDefensa: 0,     // la parte del gasto fijo debida a la defensa de pago (experimento 16)
    movimiento: 0,       // coste de los saltos
    testigos: 0,         // lo que cuestan los genes testigo (capacidad, salto y cría); 0 si son gratis
    reproduccion: 0,     // coste de reproducirse (sin contar lo que recibe la cría)
    recorteCria: 0,      // reserva dada que no cupo en la cría
    energiaMuertos: 0,   // energía que tenían al morir (negativa si fue por inanición)
    nacimientos: 0,
    muertesInanicion: 0,
    muertesAzar: 0,
    muertesBarrera: 0,   // organismos muertos al pintar una barrera encima
    // Cadena trófica:
    comida: 0,           // energía que ganan los animales al comer (lo que les cabe)
    ataque: 0,           // coste de los intentos de caza
    semillasPerdidas: 0, // reserva de las semillas que cayeron en mal sitio
    introducido: 0,      // energía de los organismos añadidos con la simulación en marcha
    repuestos: 0,        // organismos añadidos por la reposición del arranque (experimentos 4 y 6)
    plantasComidas: 0,
    ataques: 0,          // intentos de caza
    cazas: 0,            // intentos con éxito
    semillas: 0,         // semillas lanzadas (se pierdan o no)
    saltos: 0,           // saltos dados (velocidad > 0)
    cambiosIntentados: 0, // saltos que caían en otra casilla (o fuera del tablero)
    cambiosLogrados: 0,   // de ellos, los que encontraron la casilla libre
    // Experimento 6 (ataque, fotosíntesis y defensa) y fase de arranque:
    muertesDepredacion: 0, // organismos comidos por otro
    encuentros: 0,         // intentos de ataque que encontraron a alguien en la casilla
    perdonados: 0,         // de ellos, los que no se atacaron por parentesco
    ingresoPresas: 0,      // energía ganada comiendo
    energiaRepuestos: 0,   // la energía con la que entraron
    peleasTipo2: 0,        // ataques resueltos con el ataque 2 (solo con dos tipos de ataque)
    muertesTipo2: 0,       // de los comidos, los que cayeron por un ataque 2
    peleasTipo3: 0,        // lo mismo con los ataques 3 y 4 (solo con cromosoma)
    muertesTipo3: 0,
    peleasTipo4: 0,
    muertesTipo4: 0,
    // Experimento 8 (cromosoma circular):
    clonados: 0,           // clones de organismos vivos añadidos por la reposición del arranque
    gastoCromosoma: 0,     // la parte del gasto fijo que cuestan las letras del cromosoma (costeLetra)
    gastoToxicos: 0,       // la parte del gasto fijo que se debe a los tóxicos
    ingresoNutrientes: 0,  // la parte del ingreso que viene de los nutrientes
    // Experimento 28 (carroña): generada = comida + descompuesta + la que queda en el tablero.
    carronaGenerada: 0,
    ingresoCarrona: 0,     // la que se comen (energía ganada)
    carronaDescompuesta: 0,
    // Experimento 17 (rutas metabólicas). Con ellas, `ingreso` es la energía que las rutas dejan en la reserva.
    gastoRutas: 0,         // la parte del gasto fijo debida a las rutas y testigos que se tienen (costeRuta)
    quemaRutas: 0,         // energía de la reserva gastada por las rutas que la tienen de reactivo
    // Experimento 25 (uniones entre madre e hija).
    nacidosUnidos: 0,      // de los nacimientos, los que nacen unidos a su madre
    defendidos: 0,         // ataques que habrían ganado a la presa sola y pararon los unidos a ella
    // Experimento 24 (parásitos). Lo robado sale de la energía de los hospedadores y entra en la reserva de los parásitos.
    robado: 0,
    gastoCriasParasitos: 0,       // lo que gastan los parásitos en criar, entre la cría o se pierda
    energiaParasitosMuertos: 0,   // la reserva que tenían los parásitos al morir
    energiaParasitosSembrados: 0, // la reserva con la que entraron los sembrados (0 en la siembra normal)
    parasitosSembrados: 0,
    criasParasitos: 0,            // crías de parásito que han encontrado hospedador
    criasParasitosPerdidas: 0,    // y las que no
    muertesParasitos: 0,
    muertesInfectados: 0,         // organismos que han muerto con algún parásito dentro
    danoToxico: 0,         // energía perdida por el tóxico C acumulado (experimento 32; no va en el gasto fijo)
    // Experimento 27 (luz por zonas). Las tres primeras, antes de mirar si cabe en la reserva.
    luzLlega: 0,           // luz que ha llegado a las zonas, haya o no quien la tome
    luzCapturada: 0,       // la que se ha quitado a los de detrás (sin el exceso, si vuelve a la zona)
    luzAprovechada: 0,     // la que le ha servido a quien la capturó
    gastoLuz: 0,           // la parte del gasto fijo debida a los genes de la captura y de la altura
    gastoPedir: 0,         // experimento 30: la parte del gasto fijo que se paga por pedir suelo
  };
}

/** Crea un mundo vacío con los parámetros y la semilla dados. */
export function crearMundo(parametros, semilla = 1) {
  const p = validar(parametros);
  const n = p.columnas;
  const m = p.filas;
  // Los muertos del ciclo conviven con las crías; con la cadena trófica hay dos capas.
  const capacidad = (p.cadenaTrofica === 'si' ? 4 : 2) * n * m;
  const mundo = {
    p, n, m, capacidad,
    semilla: semilla >>> 0,
    t: p.diaInicial * p.ciclosPorDia, // ciclo de reloj actual
    N: 0,                             // número de organismos
    rejilla: new Int32Array(n * m).fill(-1), // plantas: índice del ocupante, -1 si está libre, -2 si es barrera
    rejillaAnimal: new Int32Array(n * m).fill(-1), // lo mismo para los animales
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
    // Armas y talones de Aquiles (experimento 16): null si `armas` = 0. Ver armas.js.
    armas: crearArmas(p, capacidad),
    // Reposición del arranque: ciclo hasta el que se repone cada nivel (-1: nunca).
    finArranque: [-1, -1, -1],
    // Rastro de linaje (opcional, para análisis): ver activarRastro.
    rastro: null,
    rastroLargo: 0,
    // Seguimiento de vida (opcional, para análisis): ver activarSeguimiento.
    vida: null,
    alMorir: null,
    // Fase de arranque con reposición (ver reponerArranque). `diaFin`: día en que acabó, o -1.
    arranque: { activo: p.poblacionArranque > 0, diasSinReponer: 0, diaFin: -1 },
    // Cambios de parámetros hechos en marcha (ver cambiarParametros), en orden:
    // { ciclo, cambios: { clave: { de, a } } }. `completo` es falso si viene de un
    // archivo guardado antes de que se anotaran.
    historial: { completo: true, cambios: [] },
    // Cromosoma circular (experimento 8; ver cromosoma.js). Sin él, null.
    // (El estado de los minerales y el trueque, experimento 26, en trueque.js. Sin él, null.)
    trueque: null,
    cromosoma: null,
    fundador: null,
    largoCromosoma: 0,
    letras: null,          // cuántas letras tiene cada organismo
    cambiaLongitud: false, // si se insertan y borran letras (experimento 19)
    nFundadores: 0,
    tablaCodigo: null,
    // Capacidades del cromosoma que se encienden por separado (ver cromosoma.js).
    genesLeidos: [], // genes que se leen del cromosoma (almacenamiento, umbral, dote, distancia, longevidad)
    riesgo: null,    // con longevidad: por cuánto se multiplica la probabilidad de morir al azar de cada uno
    cromAtaque: false,
    ataques: null,  // con varios tipos de ataque: la cifra de cada tipo, un array por tipo
    defensas: null, // y la de su defensa
    cromMovilidad: false,
    cromSuma: false, // si las copias repetidas de un gen se suman
    cria: null,
    umbralCria: null,
    // Reproducción sexual y ambiente que cambia (experimento 23; ver sexo.js y ambiente.js).
    conSexo: false,
    pareja: -1,
    probSexo: null,
    alCruzar: null,        // para las herramientas: se llama en cada cruce con (progenitor, pareja, cría)
    cambiosAmbiente: null, // cuántos cambios de ambiente ha habido; null si no cambia
    tablaInicial: null,
    // Sustancias repartidas por el tablero (tóxicos y nutrientes; ver cromosoma.js).
    campoToxico1: null,
    campoToxico2: null,
    sinResistencia1: null,
    sinResistencia2: null,
    campoNutriente1: null,
    campoNutriente2: null,
    absorcion1: null,
    absorcion2: null,
    // Si hay gen de tamaño (experimento 31; ver tamano.js).
    conCuerpo: conTamano(p),
    // Carroña (experimento 28; ver carrona.js). Sin ella, null.
    carrona: null,
    carronero: null,
    luzGanada: null,
    cazaDe: null,
    carronaDe: null,
    marcaCarrona: null,
    // Anotaciones de quién era la carroña que hay en cada casilla y la que ha comido cada uno.
    parteCaza: null,
    parteAltos: null,
    parteDudosa: null,
    parteAutor: null,
    autor: null,
    propiaDe: null,
    dudosaDe: null,
    restosDe: null,
    altosDe: null,
    numeroCarrona: null,
    numerosCarrona: 0,
    // Rutas metabólicas (experimento 17; ver rutas.js). Sin ellas, null.
    tablaRutas: null,
    rutasDe: null,
    costeRutas: null,
    sustancias: null,
    sumasRutas: null,
    medio: null, // con sustancias en el medio (experimento 32): qué parte de A, B y C hay en cada casilla
    metabolismo: null,
    intermedias: 0,
    bitsRutas: 0,
    mascaraRutas: 0,
    // Uniones entre madre e hija (experimento 25; ver uniones.js). Sin ellas, null.
    uniones: null,
    apego: null,
    testigoApego: null,
    apegoMadre: null,
    nacioUnido: null,
    // Parásitos (experimento 24; ver parasitos.js). Sin ellos, null.
    parasitos: null,
    // Luz por zonas (experimento 27; ver luz.js). Sin ellas, null.
    luz: null,
    captura: null,
    altura: null,
    testigoCaptura: null,
    testigoAltura: null,
    sorteoLuz: null,
    gastoLuz: null,
    luzDe: null,
    // Suelo que hacen los muertos (experimento 30; ver suelo.js). Sin él, null.
    suelo: null,
    // Recursos que se agotan (experimento 29; ver recursos.js). Sin ellos, null.
    recursos: null,
  };
  for (const c of CAMPOS_REALES) mundo[c] = new Float64Array(capacidad);
  for (const c of CAMPOS_ENTEROS) mundo[c] = new Int32Array(capacidad);
  if (p.trueque === 'si') prepararTrueque(mundo);
  if (p.cromosoma === 'si') {
    prepararCromosomas(mundo);
    // El arranque no acaba sin que haya nacido alguien: ver reponerArranque.
    mundo.arranque.nacimientosAlReponer = 0;
  }
  if (p.suelo === 'si') prepararSuelo(mundo);
  if (p.carrona === 'si') prepararCarrona(mundo);
  if (p.recursos > 0) prepararRecursos(mundo);
  if (p.rutas === 'si') {
    prepararRutas(mundo);
    mundo.arranque.nacimientosAlReponer = 0; // como con cromosoma
  }
  if (p.uniones === 'si') prepararUniones(mundo);
  if (p.parasitos === 'si') prepararParasitos(mundo); // después de los cromosomas: usa su longitud
  if (p.zonasLuz === 'si') prepararLuz(mundo);
  return mundo;
}

/** Calcula los valores derivados del organismo i a partir de sus genes. */
export function derivar(mundo, i) {
  const p = mundo.p;
  const v = mundo.vel[i];
  const nivel = mundo.nivel[i];
  const mant = nivel === HERBIVORO ? p.mantenimientoHerbivoro : nivel === CARNIVORO ? p.mantenimientoCarnivoro : p.mantenimiento;
  const base = nivel === HERBIVORO ? p.pesoBaseHerbivoro : nivel === CARNIVORO ? p.pesoBaseCarnivoro : p.pesoBase;
  mundo.gastoFijo[i] = mant + p.costeCapacidad * mundo.cap[i];
  if (mundo.letras !== null && p.costeLetra > 0) mundo.gastoFijo[i] += p.costeLetra * mundo.letras[i];
  // Con α = 3 se multiplica a mano: Math.pow podría diferir en el último bit.
  mundo.kv3[i] = p.costeMovimiento * (p.expVelocidad === 3 ? v * v * v : Math.pow(v, p.expVelocidad));
  mundo.pesoFijo[i] = p.pesoCapacidad * mundo.cap[i] + base + (nivel === CARNIVORO ? p.pesoMusculo * mundo.fuerza[i] : 0);
  // Los testigos pagan lo que pagaría su gen con ese valor (si hay uno por gen y
  // pagan). El de la velocidad de una planta de la cadena trófica no paga: las
  // plantas no se mueven, su velocidad no es un gen.
  const pagan = p.testigos === 'cinco' && p.costeTestigos === 'si';
  const tv = mundo.testigoVel[i];
  const tc = mundo.testigoCap[i];
  const planta = nivel === PLANTA && p.cadenaTrofica === 'si';
  mundo.gastoTestigo[i] = pagan ? p.costeCapacidad * tc : 0;
  mundo.kv3Testigo[i] = pagan && !planta ? p.costeMovimiento * (p.expVelocidad === 3 ? tv * tv * tv : Math.pow(tv, p.expVelocidad)) : 0;
  mundo.pesoTestigo[i] = pagan ? p.pesoCapacidad * tc : 0;
  if (mundo.conCuerpo) ponerCuerpo(mundo, i); // capacidad, umbral, reserva y gasto salen del tamaño
  const conRumbo = mundo.especie[i] !== ERRANTE;
  mundo.pasoX[i] = conRumbo ? v * Math.cos(mundo.rumbo[i]) : 0;
  mundo.pasoY[i] = conRumbo ? v * Math.sin(mundo.rumbo[i]) : 0;
  if (mundo.armas !== null) derivarArmas(mundo, i);
  // Rutas metabólicas: lo que cuestan las que tiene va dentro de su gasto fijo.
  if (mundo.rutasDe !== null) {
    derivarRutas(mundo, i);
    mundo.gastoFijo[i] += mundo.costeRutas[i];
  }
  if (mundo.luz !== null) derivarLuz(mundo, i);
  if (mundo.suelo !== null) mundo.gastoFijo[i] += derivarSuelo(mundo, i); // lo que cuesta pedir suelo
}

/** Recalcula los derivados de todos (tras cambiar parámetros en caliente). */
export function recalcularDerivados(mundo) {
  for (let i = 0; i < mundo.N; i++) {
    const antes = mundo.energia[i];
    derivar(mundo, i);
    mundo.cont.recorteCria += antes - mundo.energia[i]; // con tamaño, la capacidad nueva puede ser menor
  }
}

/**
 * Mutación de la longitud del cromosoma en vida (`mutacionLongitudCiclo`): cada uno de
 * los `N` primeros organismos tiene esa probabilidad de ganar o perder una letra. En
 * vez de tirar un dado por organismo, se sortea a cuántos está el siguiente que muta.
 *
 * Con el almacenamiento leído del cromosoma puede bajar la capacidad del organismo: la
 * energía que ya no le cabe se pierde y se apunta en `recorteCria`, como en los cambios de
 * ambiente, y las reservas de sustancias (con rutas) se recortan igual.
 */
export function mutarLongitudEnVida(mundo, N, est) {
  const { energia, cap, cont, sustancias, intermedias: I } = mundo;
  const mu = mundo.p.mutacionLongitudCiclo;
  for (let i = geometrica(est, mu) - 1; i < N; i += geometrica(est, mu)) {
    if (!cambiarLongitudDe(mundo, i, est)) continue;
    const antes = energia[i];
    derivar(mundo, i);
    if (energia[i] > cap[i]) energia[i] = cap[i];
    cont.recorteCria += antes - energia[i];
    if (mundo.rutasDe !== null) {
      for (let k = i * I; k < (i + 1) * I; k++) if (sustancias[k] > cap[i]) sustancias[k] = cap[i];
    }
  }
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

/** Rejilla de la capa de un nivel: la de siempre para las plantas, la otra para los animales. */
export function rejillaDe(mundo, nivel) {
  return nivel === PLANTA ? mundo.rejilla : mundo.rejillaAnimal;
}

/**
 * Coloca un organismo nuevo en una casilla libre. `genes` = {vel, cap, umbral,
 * reserva, testigoVel} (sin `testigoVel`, el de la velocidad es igual a ella);
 * con `testigos = cinco`, también {testigoCap, testigoUmbral, testigoReserva,
 * testigoFidelidad} (el que no se da vale 0 y no cuesta nada). Si no es un errante, {especie, rumbo} (y `fidelidad` en los
 * herederos); sin `especie` es un errante. Con la cadena trófica, además, `nivel`
 * (sin él es una planta), `fuerza` (carnívoros) y `distSemilla` (plantas). Con
 * cromosoma, `cromosoma` (texto o array con sus letras; sin él, se sortea) y
 * `fundador` (el del organismo del que es clon; sin él, es un fundador nuevo); si
 * la movilidad se lee del cromosoma, su velocidad es la que salga de él y no `vel`,
 * y lo mismo con la capacidad, el umbral, la reserva y la distancia (cromosoma.js).
 * Con rutas metabólicas, `rutas` (la máscara de las que tiene; sin ella, se
 * sortea) y `fundador`, igual que con cromosoma.
 * `energia` se recorta a su capacidad. Devuelve su índice, o -1 si la casilla
 * de su capa está ocupada o es una barrera.
 */
export function colocar(mundo, fila, col, genes, energia) {
  const { n } = mundo;
  const celda = fila * n + col;
  const nivel = genes.nivel === HERBIVORO || genes.nivel === CARNIVORO ? genes.nivel : PLANTA;
  const rejilla = rejillaDe(mundo, nivel);
  if (rejilla[celda] !== -1) return -1;
  const i = mundo.N++;
  rejilla[celda] = i;
  mundo.celda[i] = celda;
  mundo.fila[i] = fila;
  mundo.col[i] = col;
  mundo.x[i] = col + uniforme(mundo.azar) - 0.5;
  mundo.y[i] = fila + uniforme(mundo.azar) - 0.5;
  mundo.vel[i] = genes.vel;
  mundo.cap[i] = genes.cap;
  mundo.umbral[i] = genes.umbral;
  mundo.reserva[i] = genes.reserva;
  mundo.testigoVel[i] = genes.testigoVel ?? genes.vel;
  mundo.especie[i] = [CON_RUMBO, HEREDERO, POR_TRAMOS, CON_GIRO].includes(genes.especie) ? genes.especie : ERRANTE;
  mundo.rumbo[i] = mundo.especie[i] === ERRANTE ? 0 : (genes.rumbo ?? 0);
  mundo.fidelidad[i] = mundo.especie[i] === HEREDERO ? (genes.fidelidad ?? 0) : 0;
  // Capacidades: sin datos, una planta pura (0, 100, 0) que no respeta a nadie.
  mundo.ataque[i] = genes.ataque ?? 0;
  mundo.defensa[i] = genes.defensa ?? 0;
  mundo.ataque2[i] = genes.ataque2 ?? 0;
  mundo.defensa2[i] = genes.defensa2 ?? 0;
  mundo.neutra[i] = genes.neutra ?? 0;
  mundo.fotosintesis[i] = Math.max(0, TOTAL_CAPACIDADES - mundo.ataque[i] - mundo.defensa[i]
    - mundo.ataque2[i] - mundo.defensa2[i] - mundo.neutra[i] - (mundo.carrona !== null ? genes.carronero ?? 0 : 0));
  mundo.preferenciaAtaque1[i] = genes.preferenciaAtaque1 ?? mundo.p.probAtaque1;
  mundo.parentesco[i] = (genes.parentesco ?? 0) >>> 0;
  mundo.umbralParentesco[i] = genes.umbralParentesco ?? 0;
  // Armas (experimento 16): sus genes y, con ellos, la fotosíntesis.
  if (mundo.armas !== null) colocarArmas(mundo, i, genes);
  mundo.nivel[i] = nivel;
  mundo.fuerza[i] = nivel === CARNIVORO ? (genes.fuerza ?? 0) : 0;
  mundo.distSemilla[i] = nivel === PLANTA ? (genes.distSemilla ?? 0) : 0;
  const distancia = conDistanciaHeredable(mundo.p);
  mundo.distCria[i] = distancia ? (genes.distCria ?? 1) : 0;
  mundo.testigoDistCria[i] = distancia ? (genes.testigoDistCria ?? mundo.distCria[i]) : 0;
  mundo.tramo[i] = mundo.especie[i] === POR_TRAMOS ? (genes.tramo ?? 1) : 0;
  mundo.finTramo[i] = mundo.t + mundo.tramo[i];
  mundo.giro[i] = mundo.especie[i] === CON_GIRO ? (genes.giro ?? 0) : 0;
  const cinco = mundo.p.testigos === 'cinco';
  mundo.testigoCap[i] = cinco ? (genes.testigoCap ?? 0) : 0;
  mundo.testigoUmbral[i] = cinco ? (genes.testigoUmbral ?? 0) : 0;
  mundo.testigoReserva[i] = cinco ? (genes.testigoReserva ?? 0) : 0;
  mundo.testigoFidelidad[i] = cinco && mundo.especie[i] === HEREDERO ? (genes.testigoFidelidad ?? 0) : 0;
  // Con tamaño, `derivar` (abajo) pone la capacidad que le toca y recorta la energía a ella.
  mundo.tamano[i] = mundo.conCuerpo ? (genes.tamano ?? 1) : 0;
  mundo.testigoTamano[i] = mundo.conCuerpo ? (genes.testigoTamano ?? mundo.tamano[i]) : 0;
  mundo.energia[i] = Math.min(energia, genes.cap);
  mundo.nacimiento[i] = mundo.t;
  mundo.yRef[i] = mundo.y[i];
  mundo.movAcum[i] = 0;
  mundo.candidato[i] = mundo.t - 1 + geometrica(mundo.azar, 8 * mundo.p.mortalidad);
  if (mundo.rastro) mundo.rastro.fill(-1, i * mundo.rastroLargo, (i + 1) * mundo.rastroLargo);
  if (mundo.vida) mundo.vida.fill(0, 4 * i, 4 * i + 4);
  if (mundo.trueque !== null) ponerTrueque(mundo, i, genes);
  // Con cromosoma, las cifras del reparto se leen de él: el de `genes.cromosoma` o,
  // sin él, uno al azar (es lo último que se sortea).
  if (mundo.cromosoma !== null) ponerCromosoma(mundo, i, genes.cromosoma, genes.fundador);
  if (mundo.carrona !== null) ponerCarrona(mundo, i, genes);
  // Con rutas metabólicas, lo mismo con su genoma: el de `genes.rutas` o uno al azar.
  if (mundo.rutasDe !== null) ponerRutas(mundo, i, genes.rutas, genes.fundador);
  if (mundo.uniones !== null) ponerUniones(mundo, i, genes);
  if (mundo.parasitos !== null) ponerSinParasitos(mundo, i);
  if (mundo.luz !== null) ponerLuz(mundo, i, genes);
  if (mundo.suelo !== null) ponerSuelo(mundo, i, genes);
  if (mundo.recursos !== null) ponerRecursos(mundo, i, genes);
  mundo.energia[i] = Math.min(energia, mundo.cap[i]); // la capacidad puede haber salido del cromosoma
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
 * `alMorir(i, t, porInanicion, porBarrera, porDepredacion)` con sus datos todavía en su sitio (salvo la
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
 * La velocidad (y su gen testigo) se sortean uniformes en su rango; los otros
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
  if (p.cadenaTrofica === 'si') return sembrarCadena(mundo);
  for (let f = 0; f < mundo.m; f++) {
    for (let c = 0; c < mundo.n; c++) {
      if (uniforme(s) >= p.densidadInicial) continue;
      if (mundo.suelo !== null && sinSembrar(mundo, c)) continue;
      const genes = genesAlAzar(mundo);
      colocar(mundo, f, c, genes, genes.umbral);
    }
  }
  // Con fase de arranque, la población se completa ya desde el instante 0, solo con
  // organismos al azar: los clones del cromosoma son cosa de la reposición diaria.
  if (mundo.arranque.activo) completarPoblacion(mundo, false);
  return mundo.N;
}

/** Genes de un organismo sembrado, sorteados en los rangos iniciales (ver `sembrar`). */
export function genesAlAzar(mundo) {
  const p = mundo.p;
  const s = mundo.azar;
  const entre = (a, b) => a + (b - a) * uniforme(s);
  const entreLog = (a, b) => Math.exp(entre(Math.log(a), Math.log(b)));
  const genes = {
    vel: entre(p.velocidadInicialMin, p.velocidadInicialMax),
    cap: entreLog(p.capacidadInicialMin, p.capacidadInicialMax),
    umbral: entreLog(p.umbralInicialMin, p.umbralInicialMax),
    reserva: entreLog(p.reservaInicialMin, p.reservaInicialMax),
    testigoVel: entre(p.velocidadInicialMin, p.velocidadInicialMax),
  };
  // Sin distancia heredable, la siembra gasta los mismos números al azar que sin este gen.
  if (conDistanciaHeredable(p)) {
    genes.distCria = entre(p.distanciaCriaInicialMin, p.distanciaCriaInicialMax);
    genes.testigoDistCria = entre(p.distanciaCriaInicialMin, p.distanciaCriaInicialMax);
  }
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
  if (p.trueque === 'si') Object.assign(genes, sortearTrueque(p, entre));
  // Con cromosoma no se sortean cifras: salen del cromosoma, que se sortea al colocarlo.
  if (p.capacidades !== 'no' && p.cromosoma !== 'si') {
    Object.assign(genes, sortearCapacidades(p, s));
    if (p.parentesco === 'si') {
      genes.parentesco = Math.floor(uniforme(s) * 4294967296);
      genes.umbralParentesco = entre(p.umbralParentescoInicialMin, p.umbralParentescoInicialMax);
    }
    if (p.tiposAtaque === 'dos' && p.eleccionAtaque === 'hereditaria') genes.preferenciaAtaque1 = uniforme(s);
  } else if (p.cromosoma === 'si' && p.parentesco === 'si') {
    // El gen de parentesco no se lee del cromosoma: se sortea como sin él.
    genes.parentesco = Math.floor(uniforme(s) * 4294967296);
    genes.umbralParentesco = entre(p.umbralParentescoInicialMin, p.umbralParentescoInicialMax);
  }
  sortearTestigos(mundo, genes, false);
  // Armas (experimento 16): lo último, para que sin ellas la siembra gaste los mismos números al azar.
  if (p.armas > 0) {
    Object.assign(genes, sortearArmas(p, s));
    if (p.parentesco === 'si') {
      genes.parentesco = Math.floor(uniforme(s) * 4294967296);
      genes.umbralParentesco = entre(p.umbralParentescoInicialMin, p.umbralParentescoInicialMax);
    }
  }
  if (p.uniones === 'si') {
    genes.apego = entre(p.apegoInicialMin, p.apegoInicialMax);
    genes.testigoApego = entre(p.apegoInicialMin, p.apegoInicialMax);
  }
  if (p.zonasLuz === 'si') {
    genes.captura = entre(p.capturaInicialMin, p.capturaInicialMax);
    genes.testigoCaptura = entre(p.capturaInicialMin, p.capturaInicialMax);
    genes.altura = entre(p.alturaInicialMin, p.alturaInicialMax);
    genes.testigoAltura = entre(p.alturaInicialMin, p.alturaInicialMax);
  }
  if (mundo.conCuerpo) {
    genes.tamano = entreLog(p.tamanoInicialMin, p.tamanoInicialMax);
    genes.testigoTamano = entreLog(p.tamanoInicialMin, p.tamanoInicialMax);
  }
  return genes;
}

/**
 * Con `testigos = cinco`, añade a `genes` los testigos de la capacidad, el umbral y
 * la reserva, sorteados en el rango inicial de su gen (el de los animales si
 * `animal`), y el de la fidelidad si es un heredero. Se sortean después de todo lo
 * demás, para que con `testigos = uno` la siembra gaste los mismos números al azar.
 */
function sortearTestigos(mundo, genes, animal) {
  const p = mundo.p;
  if (p.testigos !== 'cinco') return;
  const s = mundo.azar;
  const entre = (a, b) => a + (b - a) * uniforme(s);
  const entreLog = (a, b) => Math.exp(entre(Math.log(a), Math.log(b)));
  if (animal) {
    genes.testigoCap = entreLog(p.capacidadAnimalInicialMin, p.capacidadAnimalInicialMax);
    genes.testigoUmbral = entreLog(p.umbralAnimalInicialMin, p.umbralAnimalInicialMax);
    genes.testigoReserva = entreLog(p.reservaAnimalInicialMin, p.reservaAnimalInicialMax);
  } else {
    genes.testigoCap = entreLog(p.capacidadInicialMin, p.capacidadInicialMax);
    genes.testigoUmbral = entreLog(p.umbralInicialMin, p.umbralInicialMax);
    genes.testigoReserva = entreLog(p.reservaInicialMin, p.reservaInicialMax);
  }
  if (genes.especie === HEREDERO) genes.testigoFidelidad = entre(p.fidelidadInicialMin, p.fidelidadInicialMax);
}

/**
 * Añade organismos al azar (como los de la siembra, en casillas libres al azar)
 * hasta que haya `poblacionArranque`. Devuelve cuántos ha añadido. Si el tablero
 * está tan lleno que no encuentra sitio, deja de intentarlo. Con la cadena trófica,
 * los añadidos al azar son plantas como las sembradas.
 *
 * Con cromosoma o con rutas, y `clonesArranque` = «si», después añade otros tantos clones de
 * los que ya estaban vivos (ver `clonarVivos`), que también cuenta. Al sembrar
 * (`conClones` = false) no se clona, aunque la densidad inicial haya puesto a alguien.
 */
function completarPoblacion(mundo, conClones = true) {
  const { n, m, p } = mundo;
  const faltan = p.poblacionArranque - mundo.N;
  const vivos = mundo.N; // los que había antes de reponer
  let puestos = 0;
  for (let intento = 0; puestos < faltan && intento < 20 * faltan; intento++) {
    const f = Math.floor(uniforme(mundo.azar) * m);
    const c = Math.floor(uniforme(mundo.azar) * n);
    if (mundo.rejilla[f * n + c] !== -1) continue;
    const genes = p.cadenaTrofica === 'si' ? genesPlanta(mundo) : genesAlAzar(mundo);
    const i = colocar(mundo, f, c, genes, genes.umbral);
    if (i < 0) continue;
    mundo.cont.energiaRepuestos += mundo.energia[i];
    puestos++;
  }
  mundo.cont.repuestos += puestos;
  if (conClones && (mundo.cromosoma !== null || mundo.rutasDe !== null) && p.clonesArranque === 'si' && vivos > 0) puestos += clonarVivos(mundo, faltan, vivos);
  return puestos;
}

/**
 * Reposición de la nota «Código genético multifunción» (experimento 8): además de
 * los organismos al azar, se añaden `cuantos` clones de organismos vivos. Cada
 * clon copia a uno elegido al azar entre los `vivos` primeros (los que había
 * antes de reponer; puede repetirse): mismos genes, su cromosoma con las
 * mutaciones de un nacimiento (o sus rutas, en el experimento 17) y el mismo fundador (y, con el gen de parentesco, su
 * cadena con un bit cambiado y su mismo umbral). Entra en una casilla libre al
 * azar con la energía de un sembrado (su umbral), que se apunta en
 * `energiaRepuestos`. Devuelve cuántos ha añadido, y los cuenta en `clonados`.
 */
function clonarVivos(mundo, cuantos, vivos) {
  const { n, m } = mundo;
  let puestos = 0;
  for (let intento = 0; puestos < cuantos && intento < 20 * cuantos; intento++) {
    const f = Math.floor(uniforme(mundo.azar) * m);
    const c = Math.floor(uniforme(mundo.azar) * n);
    if (mundo.rejilla[f * n + c] !== -1) continue;
    const o = Math.floor(uniforme(mundo.azar) * vivos);
    const genes = {
      vel: mundo.vel[o], cap: mundo.cap[o], umbral: mundo.umbral[o], reserva: mundo.reserva[o],
      testigoVel: mundo.testigoVel[o],
      testigoCap: mundo.testigoCap[o], testigoUmbral: mundo.testigoUmbral[o], testigoReserva: mundo.testigoReserva[o],
      testigoFidelidad: mundo.testigoFidelidad[o],
      ...(mundo.conCuerpo ? { tamano: mundo.tamano[o], testigoTamano: mundo.testigoTamano[o] } : {}),
      especie: mundo.especie[o], rumbo: mundo.rumbo[o], fidelidad: mundo.fidelidad[o],
      distCria: mundo.distCria[o], testigoDistCria: mundo.testigoDistCria[o],
      // Con cromosoma, el reparto se vuelve a leer del suyo; sin él (rutas), es este.
      ataque: mundo.ataque[o], defensa: mundo.defensa[o], ataque2: mundo.ataque2[o], defensa2: mundo.defensa2[o],
      neutra: mundo.neutra[o], preferenciaAtaque1: mundo.preferenciaAtaque1[o],
      nivel: mundo.nivel[o], fuerza: mundo.fuerza[o], distSemilla: mundo.distSemilla[o],
      tramo: mundo.tramo[o], giro: mundo.giro[o],
      cromosoma: mundo.cromosoma !== null ? letrasDeClon(mundo, o) : undefined,
      fundador: mundo.fundador[o],
      ...parentescoDeClon(mundo, o),
      ...(mundo.trueque !== null ? { ...datosTrueque(mundo, o), mineralA: undefined, mineralB: undefined } : {}),
    };
    if (mundo.rutasDe !== null) genes.rutas = rutasDeClon(mundo, o);
    if (mundo.uniones !== null) { genes.apego = mundo.apego[o]; genes.testigoApego = mundo.testigoApego[o]; }
    if (mundo.luz !== null) for (const c of ['captura', 'altura', 'testigoCaptura', 'testigoAltura']) genes[c] = mundo[c][o];
    if (mundo.suelo !== null) Object.assign(genes, datosSuelo(mundo, o));
    if (mundo.carrona !== null) genes.carronero = mundo.carronero[o];
    if (mundo.recursos !== null) Object.assign(genes, datosRecursos(mundo, o));
    const i = colocar(mundo, f, c, genes, genes.umbral);
    if (i < 0) continue;
    mundo.cont.energiaRepuestos += mundo.energia[i];
    puestos++;
  }
  mundo.cont.clonados += puestos;
  return puestos;
}

/**
 * Fase de arranque con reposición (`poblacionArranque` > 0). Se llama al
 * principio de cada día mientras `mundo.arranque.activo`: si hay menos organismos
 * que `poblacionArranque`, se completa con organismos al azar. Cuando pasan
 * `diasEstablesArranque` días seguidos sin que haga falta añadir a nadie, la
 * población se mantiene sola: el arranque acaba y ya no se crea ninguno más.
 * Devuelve cuántos ha añadido.
 *
 * Con cromosoma o con rutas hace falta además que haya nacido alguien desde la última
 * reposición. Sin esa condición el arranque podría acabar en falso: un organismo
 * con algo de fotosíntesis, pero no la suficiente, tarda semanas en morir de
 * hambre, y una población de ellos aguanta 30 días sin reponer sin que ninguno
 * llegue a criar. (`cont.nacimientos` tiene que estar al día: ciclo.js lo vuelca
 * antes de llamar.)
 */
export function reponerArranque(mundo) {
  const a = mundo.arranque;
  if (!a.activo) return 0;
  const conCromosoma = mundo.cromosoma !== null || mundo.rutasDe !== null; // los dos arranques son iguales
  if (mundo.N >= mundo.p.poblacionArranque) {
    a.diasSinReponer++;
    if (a.diasSinReponer >= mundo.p.diasEstablesArranque
      && (!conCromosoma || mundo.cont.nacimientos > a.nacimientosAlReponer)) {
      a.activo = false;
      a.diaFin = Math.floor(mundo.t / mundo.p.ciclosPorDia);
    }
    return 0;
  }
  a.diasSinReponer = 0;
  if (conCromosoma) a.nacimientosAlReponer = mundo.cont.nacimientos;
  return completarPoblacion(mundo);
}

/**
 * Siembra de la cadena trófica: plantas con la densidad inicial (inmóviles, con su
 * distancia de semilla uniforme en su rango) y, encima, herbívoros y carnívoros.
 */
function sembrarCadena(mundo) {
  const p = mundo.p;
  const s = mundo.azar;
  for (let f = 0; f < mundo.m; f++) {
    for (let c = 0; c < mundo.n; c++) {
      if (uniforme(s) >= p.densidadInicial) continue;
      const genes = genesPlanta(mundo);
      colocar(mundo, f, c, genes, genes.umbral);
    }
  }
  if (p.densidadInicial > 0) abrirArranque(mundo, PLANTA);
  sembrarAnimales(mundo, HERBIVORO, p.densidadHerbivoros);
  sembrarAnimales(mundo, CARNIVORO, p.densidadCarnivoros);
  return mundo.N;
}

/**
 * Genes de una planta nueva de la cadena trófica, sorteados en los rangos iniciales:
 * inmóvil y con su distancia de semilla. Los usan la siembra y la reposición del arranque.
 */
function genesPlanta(mundo) {
  const p = mundo.p;
  const s = mundo.azar;
  const entre = (a, b) => a + (b - a) * uniforme(s);
  const entreLog = (a, b) => Math.exp(entre(Math.log(a), Math.log(b)));
  const genes = {
    vel: 0,
    cap: entreLog(p.capacidadInicialMin, p.capacidadInicialMax),
    umbral: entreLog(p.umbralInicialMin, p.umbralInicialMax),
    reserva: entreLog(p.reservaInicialMin, p.reservaInicialMax),
    testigoVel: entre(p.velocidadInicialMin, p.velocidadInicialMax),
    nivel: PLANTA,
    distSemilla: entre(p.distanciaInicialMin, p.distanciaInicialMax),
  };
  sortearTestigos(mundo, genes, false);
  return genes;
}

/**
 * Genes de un animal nuevo, sorteados en los rangos iniciales de los parámetros.
 * Sin `especie`, la modalidad de movimiento se sortea con las fracciones de los
 * parámetros; con ella, es esa. Los sorteos van en el mismo orden en los dos casos.
 */
function genesAnimal(mundo, nivel, especie) {
  const p = mundo.p;
  const s = mundo.azar;
  const entre = (a, b) => a + (b - a) * uniforme(s);
  const entreLog = (a, b) => Math.exp(entre(Math.log(a), Math.log(b)));
  const genes = {
    vel: entre(p.velocidadAnimalInicialMin, p.velocidadAnimalInicialMax),
    cap: entreLog(p.capacidadAnimalInicialMin, p.capacidadAnimalInicialMax),
    umbral: entreLog(p.umbralAnimalInicialMin, p.umbralAnimalInicialMax),
    reserva: entreLog(p.reservaAnimalInicialMin, p.reservaAnimalInicialMax),
    testigoVel: entre(p.velocidadAnimalInicialMin, p.velocidadAnimalInicialMax),
    nivel,
    especie: ERRANTE,
  };
  if (especie === undefined) {
    const u = uniforme(s);
    const fH = p.fraccionHerederosAnimales;
    const fT = fH + p.fraccionTramosAnimales;
    const fG = fT + p.fraccionGiroAnimales;
    especie = u < fH ? HEREDERO : u < fT ? POR_TRAMOS : u < fG ? CON_GIRO : ERRANTE;
  }
  if (especie !== ERRANTE) {
    genes.rumbo = 2 * Math.PI * uniforme(s);
    genes.especie = especie;
    if (especie === HEREDERO) genes.fidelidad = entre(p.fidelidadInicialMin, p.fidelidadInicialMax);
    else if (especie === POR_TRAMOS) genes.tramo = entreLog(p.tramoInicialMin, p.tramoInicialMax);
    else genes.giro = entre(p.giroInicialMin, p.giroInicialMax);
  }
  if (nivel === CARNIVORO) genes.fuerza = entre(p.fuerzaInicialMin, p.fuerzaInicialMax);
  sortearTestigos(mundo, genes, true);
  return genes;
}

/** Animales nuevos en casillas libres de la capa animal. Devuelve cuántos y su energía. */
function sembrarAnimales(mundo, nivel, densidad) {
  const s = mundo.azar;
  let cuantos = 0;
  let energia = 0;
  if (!(densidad > 0)) return { cuantos, energia };
  for (let f = 0; f < mundo.m; f++) {
    for (let c = 0; c < mundo.n; c++) {
      if (mundo.rejillaAnimal[f * mundo.n + c] !== -1 || uniforme(s) >= densidad) continue;
      const genes = genesAnimal(mundo, nivel);
      const i = colocar(mundo, f, c, genes, genes.umbral);
      cuantos++;
      energia += mundo.energia[i];
    }
  }
  abrirArranque(mundo, nivel);
  return { cuantos, energia };
}

/**
 * Añade herbívoros o carnívoros a un mundo en marcha: ocupa cada casilla libre de
 * la capa animal con probabilidad `densidad`, con los rangos iniciales de los
 * parámetros. Su energía se apunta en `cont.introducido`, para que la
 * contabilidad siga cuadrando. Si hay días de arranque, desde ahora se reponen
 * las especies de ese nivel durante ese tiempo. Devuelve cuántos se han añadido.
 */
export function introducir(mundo, nivel, densidad) {
  if (nivel !== HERBIVORO && nivel !== CARNIVORO) throw new Error('Solo se pueden introducir herbívoros o carnívoros.');
  const { cuantos, energia } = sembrarAnimales(mundo, nivel, densidad);
  mundo.cont.introducido += energia;
  return cuantos;
}

/** Abre (o vuelve a abrir) el arranque de un nivel: desde ahora y durante `diasArranque` días. */
function abrirArranque(mundo, nivel) {
  const dias = mundo.p.diasArranque;
  if (dias > 0) mundo.finArranque[nivel] = mundo.t + dias * mundo.p.ciclosPorDia;
}

/** Modalidades de movimiento que tienen los animales sembrados (fracción inicial mayor que 0). */
export function modalidadesAnimales(p) {
  const fH = p.fraccionHerederosAnimales;
  const fT = p.fraccionTramosAnimales;
  const fG = p.fraccionGiroAnimales;
  const lista = [];
  if (1 - fH - fT - fG > 1e-12) lista.push(ERRANTE);
  if (fH > 0) lista.push(HEREDERO);
  if (fT > 0) lista.push(POR_TRAMOS);
  if (fG > 0) lista.push(CON_GIRO);
  return lista;
}

/** Si algún nivel está todavía en su arranque. */
export function enArranque(mundo) {
  return mundo.finArranque.some((fin) => mundo.t < fin);
}

/**
 * Reposición del arranque: cada especie (las plantas, y cada nivel y modalidad de
 * animales) de un nivel que siga en su arranque y tenga menos de `minimoArranque`
 * individuos se repone hasta ese mínimo, en casillas libres de su capa elegidas al azar. Los
 * repuestos llevan genes nuevos de los rangos iniciales, como los sembrados, y
 * su energía se apunta en `cont.introducido`. El motor la llama al empezar cada
 * día. Devuelve cuántos ha añadido.
 */
export function reponer(mundo) {
  if (!enArranque(mundo)) return 0;
  const p = mundo.p;
  const s = mundo.azar;
  const casillas = mundo.n * mundo.m;
  const censo = censoCadena(mundo);
  const modalidades = modalidadesAnimales(p);
  let total = 0;
  for (const nivel of [PLANTA, HERBIVORO, CARNIVORO]) {
    if (!(mundo.t < mundo.finArranque[nivel])) continue;
    const rejilla = rejillaDe(mundo, nivel);
    for (const especie of nivel === PLANTA ? [ERRANTE] : modalidades) { // las plantas, todas en la especie 0
      let faltan = p.minimoArranque - censo[nivel][especie];
      // Casillas al azar hasta dar con libres; si la capa está casi llena, se desiste.
      for (let intentos = 0; faltan > 0 && intentos < 100 * p.minimoArranque; intentos++) {
        const k = Math.floor(uniforme(s) * casillas);
        if (rejilla[k] !== -1) continue;
        const genes = nivel === PLANTA ? genesPlanta(mundo) : genesAnimal(mundo, nivel, especie);
        const i = colocar(mundo, Math.floor(k / mundo.n), k % mundo.n, genes, genes.umbral);
        mundo.cont.introducido += mundo.energia[i];
        mundo.cont.repuestos++;
        total++;
        faltan--;
      }
    }
  }
  return total;
}

/**
 * Cuántos organismos hay de cada especie: `censo[nivel][especie]`, con los
 * índices de NIVELES y de ESPECIES (las plantas, todas en la especie 0).
 */
export function censoCadena(mundo) {
  const censo = NIVELES.map(() => ESPECIES.map(() => 0));
  for (let i = 0; i < mundo.N; i++) censo[mundo.nivel[i]][mundo.especie[i]]++;
  return censo;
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
  const fallos = [...(mundo.trueque !== null ? fallosDeTrueque(mundo) : []), ...(mundo.recursos !== null ? fallosDeRecursos(mundo) : [])];
  const { n, m, N } = mundo;
  let ocupadas = 0;
  let barreras = 0;
  for (let c = 0; c < n * m; c++) if (mundo.barrera[c] === 1) barreras++;
  for (const [nombre, rejilla, animal] of [['plantas', mundo.rejilla, false], ['animales', mundo.rejillaAnimal, true]]) {
    for (let c = 0; c < n * m; c++) {
      const i = rejilla[c];
      if (mundo.barrera[c] === 1) {
        if (i !== -2) fallos.push(`casilla ${c} (${nombre}): es barrera y su rejilla vale ${i}`);
        continue;
      }
      if (i === -2) { fallos.push(`casilla ${c} (${nombre}): marcada como barrera en la rejilla pero no en el mapa`); continue; }
      if (i === -1) continue;
      ocupadas++;
      if (i < 0 || i >= N) fallos.push(`casilla ${c} (${nombre}): índice ${i} fuera de 0..${N - 1}`);
      else if (mundo.celda[i] !== c) fallos.push(`casilla ${c} (${nombre}): el organismo ${i} dice estar en ${mundo.celda[i]}`);
      else if ((mundo.nivel[i] !== PLANTA) !== animal) fallos.push(`casilla ${c}: el organismo ${i} está en la capa que no es la suya`);
    }
  }
  if (ocupadas !== N) fallos.push(`hay ${ocupadas} casillas ocupadas y ${N} organismos`);
  if (barreras !== mundo.nBarreras) fallos.push(`hay ${barreras} casillas de barrera y nBarreras vale ${mundo.nBarreras}`);
  for (let i = 0; i < N && fallos.length < 20; i++) {
    const c = mundo.celda[i];
    if (c < 0 || c >= n * m) { fallos.push(`organismo ${i}: casilla ${c}`); continue; }
    const rejilla = rejillaDe(mundo, mundo.nivel[i]);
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
    if (mundo.cromosoma !== null) {
      // Con cromosoma, las cifras son las que se leen de él (no suman 100).
      const L = mundo.largoCromosoma;
      const largo = mundo.letras[i];
      if (mundo.cambiaLongitud ? largo < LARGO_MINIMO || largo > L : largo !== L) fallos.push(`organismo ${i}: cromosoma de ${largo} letras`);
      for (let k = 0; k < largo; k++) {
        if (mundo.cromosoma[i * L + k] >= LETRAS) { fallos.push(`organismo ${i}: letra ${mundo.cromosoma[i * L + k]} en su cromosoma`); break; }
      }
      for (const fallo of fallosDeCromosoma(mundo, i)) fallos.push(fallo);
      if (mundo.fundador[i] < 0 || mundo.fundador[i] >= mundo.nFundadores) fallos.push(`organismo ${i}: fundador ${mundo.fundador[i]} fuera de 0..${mundo.nFundadores - 1}`);
    } else if (mundo.p.capacidades !== 'no') {
      const a = mundo.ataque[i];
      const fo = mundo.fotosintesis[i];
      const d = mundo.defensa[i];
      const a2 = mundo.ataque2[i];
      const d2 = mundo.defensa2[i];
      const ne = mundo.neutra[i];
      if (a < 0 || fo < 0 || d < 0 || a2 < 0 || d2 < 0 || ne < 0) fallos.push(`organismo ${i}: capacidad negativa (${a}, ${fo}, ${d}, ${a2}, ${d2}, ${ne})`);
      const suma = a + fo + d + a2 + d2 + ne + (mundo.carronero !== null ? mundo.carronero[i] : 0);
      if (Math.abs(suma - TOTAL_CAPACIDADES) > 1e-9) fallos.push(`organismo ${i}: sus capacidades suman ${suma}`);
      if (mundo.p.tiposAtaque !== 'dos' && (a2 !== 0 || d2 !== 0)) fallos.push(`organismo ${i}: tiene ataque 2 o defensa 2 con un solo tipo de ataque`);
      if (mundo.p.caracteristicaNeutra !== 'si' && ne !== 0) fallos.push(`organismo ${i}: tiene característica sin efecto y no está activada`);
      const pr = mundo.preferenciaAtaque1[i];
      if (pr < 0 || pr > 1) fallos.push(`organismo ${i}: preferencia por el ataque 1 fuera de [0, 1] (${pr})`);
    }
    if (mundo.rutasDe !== null) {
      const I = mundo.intermedias;
      if ((mundo.rutasDe[i] & ~mascaraDe(mundo.bitsRutas)) !== 0) fallos.push(`organismo ${i}: tiene rutas que no existen (${mundo.rutasDe[i]})`);
      if (mundo.costeRutas[i] !== mundo.p.costeRuta * cuantasRutas(mundo.rutasDe[i])) fallos.push(`organismo ${i}: el coste de sus rutas (${mundo.costeRutas[i]}) no es el de las que tiene`);
      if (mundo.suelo === null && mundo.nivel[i] === PLANTA && mundo.gastoFijo[i] !== mundo.p.mantenimiento + mundo.p.costeCapacidad * mundo.cap[i] + mundo.costeRutas[i]) fallos.push(`organismo ${i}: su gasto fijo (${mundo.gastoFijo[i]}) no incluye el de sus rutas`);
      for (let s = 0; s < I; s++) {
        const v = mundo.sustancias[i * I + s];
        if (!(v >= 0) || v > mundo.cap[i] * (1 + 1e-12)) fallos.push(`organismo ${i}: reserva de la sustancia ${s + 2} fuera de 0..capacidad (${v})`);
      }
      if (mundo.fundador[i] < 0 || mundo.fundador[i] >= mundo.nFundadores) fallos.push(`organismo ${i}: fundador ${mundo.fundador[i]} fuera de 0..${mundo.nFundadores - 1}`);
    }
    if (mundo.fuerza[i] < 0) fallos.push(`organismo ${i}: fuerza negativa`);
    if (mundo.testigoVel[i] < 0 || mundo.testigoCap[i] < 0 || mundo.testigoUmbral[i] < 0 || mundo.testigoReserva[i] < 0) fallos.push(`organismo ${i}: gen testigo negativo`);
    if (mundo.testigoFidelidad[i] < 0 || mundo.testigoFidelidad[i] > 1) fallos.push(`organismo ${i}: testigo de la fidelidad fuera de [0, 1]`);
    if (mundo.p.testigos !== 'cinco' && (mundo.testigoCap[i] !== 0 || mundo.testigoUmbral[i] !== 0 || mundo.testigoReserva[i] !== 0 || mundo.testigoFidelidad[i] !== 0)) {
      fallos.push(`organismo ${i}: tiene testigos de más con testigos = ${mundo.p.testigos}`);
    }
    if (mundo.nivel[i] === PLANTA && mundo.p.cadenaTrofica === 'si' && mundo.vel[i] !== 0) fallos.push(`organismo ${i}: planta con velocidad`);
  }
  if (mundo.armas !== null) invariantesArmas(mundo, fallos);
  if (mundo.uniones !== null) fallos.push(...fallosDeUniones(mundo));
  if (mundo.parasitos !== null) for (const fallo of fallosDeParasitos(mundo)) fallos.push(fallo);
  if (mundo.luz !== null) fallos.push(...fallosDeLuz(mundo));
  if (mundo.suelo !== null) fallos.push(...fallosDeSuelo(mundo));
  if (mundo.carrona !== null) fallos.push(...fallosDeCarrona(mundo));
  return fallos;
}

/**
 * Cambia parámetros con la simulación en marcha. Devuelve las claves aplicadas
 * y las que no se pueden aplicar sin crear un mundo nuevo. Los aplicados se anotan
 * en `mundo.historial` con el ciclo exacto: actúan a partir de ese ciclo, incluido.
 */
export function cambiarParametros(mundo, cambios, definiciones) {
  const aplicados = [];
  const requierenReinicio = [];
  const candidata = validar({ ...mundo.p, ...cambios });
  const tipos = new Set();
  const anotados = {};
  for (const d of definiciones) {
    if (!(d.clave in cambios) || candidata[d.clave] === mundo.p[d.clave]) continue;
    if (d.cambio === 'reiniciar') { requierenReinicio.push(d.clave); continue; }
    anotados[d.clave] = { de: mundo.p[d.clave], a: candidata[d.clave] };
    mundo.p[d.clave] = candidata[d.clave];
    aplicados.push(d.clave);
    tipos.add(d.cambio);
  }
  if (aplicados.length > 0) mundo.historial.cambios.push({ ciclo: mundo.t, cambios: anotados });
  // Con tamaño, la capacidad y el umbral dependen también del coste de la cría.
  if (tipos.has('derivados') || mundo.conCuerpo) recalcularDerivados(mundo);
  if (tipos.has('mortalidad')) resortearCandidatos(mundo);
  if (tipos.has('luz')) mundo.diaLuz = -1;
  return { aplicados, requierenReinicio };
}

/**
 * Energía por ciclo de luz que corresponde al día `dia` (contado desde el
 * principio de la simulación). Sin cambio de luz (`aniosCambioLuz` = 0) es
 * siempre `ganancia`. Con él, vale `ganancia` hasta el año `inicioCambioLuz`,
 * pasa en línea recta a `gananciaFinal` durante `aniosCambioLuz` años y se queda
 * ahí. Cambia de día en día, no dentro de un día.
 */
export function gananciaEnDia(p, dia) {
  if (!(p.aniosCambioLuz > 0)) return p.ganancia;
  const avance = (dia / p.diasPorAnio - p.inicioCambioLuz) / p.aniosCambioLuz;
  if (avance <= 0) return p.ganancia;
  if (avance >= 1) return p.gananciaFinal;
  return p.ganancia + (p.gananciaFinal - p.ganancia) * avance;
}

/** Magnitudes que se pueden pintar en el mapa. */
export const MODOS_DE_CAMPO = ['vel', 'cap', 'llenado', 'umbral', 'reserva', 'testigoVel', 'edad', 'especie', 'cadena',
  'ataque', 'fotosintesis', 'defensa', 'umbralParentesco',
  'ataque2', 'defensa2', 'neutra', 'preferenciaAtaque1',
  'testigoCap', 'testigoUmbral', 'testigoReserva', 'fidelidad', 'testigoFidelidad',
  'distCria', 'testigoDistCria', 'tamano', 'testigoTamano'];

/** Posición de cada modalidad de movimiento en el modo 'cadena' (la «con rumbo», con los herederos). */
const MODALIDAD_EN_CADENA = [0, 1, 1, 2, 3];

/**
 * Rellena `salida` (un valor por casilla, NaN si está vacía) con la magnitud
 * pedida: un gen, 'llenado' (energía / capacidad), 'edad' (en días) o 'cadena'
 * (0: planta; 1-4: herbívoro errante, heredero, por tramos, con giro; 5-8: lo
 * mismo en carnívoros). Con la cadena trófica, el animal tapa a la planta de su
 * casilla.
 */
export function campo(mundo, modo, salida) {
  const { N, celda } = mundo;
  salida.fill(NaN);
  if (mundo.p.cadenaTrofica === 'si') {
    // Dos pasadas: primero las plantas y después los animales, que quedan encima.
    const { nivel, especie } = mundo;
    for (const animales of [false, true]) {
      for (let i = 0; i < N; i++) {
        if ((nivel[i] !== PLANTA) !== animales) continue;
        salida[celda[i]] = modo === 'cadena'
          ? (nivel[i] === PLANTA ? 0 : 1 + 4 * (nivel[i] - 1) + MODALIDAD_EN_CADENA[especie[i]])
          : valorDeCampo(mundo, modo, i);
      }
    }
    return;
  }
  if (modo === 'cadena') return;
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

/** Valor de la magnitud `modo` para el organismo i (lo mismo que `campo`, uno a uno). */
function valorDeCampo(mundo, modo, i) {
  if (modo === 'llenado') return mundo.energia[i] / mundo.cap[i];
  if (modo === 'edad') return (mundo.t - mundo.nacimiento[i]) / mundo.p.ciclosPorDia;
  return mundo[MODOS_DE_CAMPO.includes(modo) ? modo : 'vel'][i];
}

/**
 * Datos del organismo que ocupa una casilla, o null si está vacía. Con la cadena
 * trófica, el animal si lo hay (o la planta, con `capa = 'plantas'`).
 */
export function organismoEn(mundo, celda, capa = 'animales') {
  let i = mundo.rejilla[celda];
  if (capa === 'animales' && mundo.rejillaAnimal[celda] >= 0) i = mundo.rejillaAnimal[celda];
  if (i === undefined || i < 0) return null;
  return {
    fila: mundo.fila[i], col: mundo.col[i],
    energia: mundo.energia[i],
    vel: mundo.vel[i], cap: mundo.cap[i], umbral: mundo.umbral[i],
    reserva: mundo.reserva[i], testigoVel: mundo.testigoVel[i],
    testigoCap: mundo.testigoCap[i], testigoUmbral: mundo.testigoUmbral[i],
    testigoReserva: mundo.testigoReserva[i], testigoFidelidad: mundo.testigoFidelidad[i],
    especie: mundo.especie[i], rumbo: mundo.rumbo[i], fidelidad: mundo.fidelidad[i],
    ataque: mundo.ataque[i], fotosintesis: mundo.fotosintesis[i], defensa: mundo.defensa[i],
    parentesco: mundo.parentesco[i], umbralParentesco: mundo.umbralParentesco[i],
    ataque2: mundo.ataque2[i], defensa2: mundo.defensa2[i], neutra: mundo.neutra[i],
    preferenciaAtaque1: mundo.preferenciaAtaque1[i],
    nivel: mundo.nivel[i], fuerza: mundo.fuerza[i], distSemilla: mundo.distSemilla[i],
    distCria: mundo.distCria[i], testigoDistCria: mundo.testigoDistCria[i],
    tramo: mundo.tramo[i], giro: mundo.giro[i],
    ...(mundo.conCuerpo ? { tamano: mundo.tamano[i], testigoTamano: mundo.testigoTamano[i] } : {}),
    edadDias: (mundo.t - mundo.nacimiento[i]) / mundo.p.ciclosPorDia,
    gastoFijo: mundo.gastoFijo[i],
    // Con genes leídos del cromosoma: el nivel (0 a 14) de todas las capacidades encendidas.
    ...(mundo.genesLeidos.length > 0 ? { niveles: nivelesDe(mundo, i) } : {}),
    ...(mundo.cromosoma !== null ? { cromosoma: cromosomaDe(mundo, i), fundador: mundo.fundador[i] } : {}),
    ...(mundo.trueque !== null ? { trueque: datosTrueque(mundo, i) } : {}),
    ...(mundo.cria !== null ? { cria: mundo.cria[i] } : {}),
    ...(mundo.probSexo !== null ? { sexo: 100 * mundo.probSexo[i] } : {}), // como `cria`, de 0 a 100
    // Con varios tipos de ataque leídos del cromosoma: las cifras de cada tipo, por orden.
    ...(mundo.ataques !== null ? { ataques: mundo.ataques.map((a) => a[i]), defensas: mundo.defensas.map((d) => d[i]) } : {}),
    // Niveles (0 a 14) de resistencia a cada tóxico y de absorción de cada nutriente.
    ...(mundo.sinResistencia1 !== null ? { resistencia1: Math.round((1 - mundo.sinResistencia1[i]) * 14), resistencia2: Math.round((1 - mundo.sinResistencia2[i]) * 14) } : {}),
    ...(mundo.absorcion1 !== null ? { absorcion1: Math.round(mundo.absorcion1[i] * 14), absorcion2: Math.round(mundo.absorcion2[i] * 14) } : {}),
    ...(mundo.suelo !== null ? { ...datosSuelo(mundo, i), sueloDeCasilla: mundo.suelo.cantidad[celda], cuerpoSuelo: mundo.suelo.cuerpo[i] } : {}),
    ...(mundo.carrona !== null ? {
      carronero: mundo.carronero[i], luzGanada: mundo.luzGanada[i], cazaDe: mundo.cazaDe[i], carronaDe: mundo.carronaDe[i],
      carrona: mundo.carrona[mundo.celda[i]],
    } : {}),
    ...(mundo.recursos !== null ? datosRecursos(mundo, i) : {}),
    ...(mundo.rutasDe !== null ? {
      rutas: mundo.rutasDe[i], fundador: mundo.fundador[i], costeRutas: mundo.costeRutas[i],
      sustancias: Array.from(mundo.sustancias.subarray(i * mundo.intermedias, (i + 1) * mundo.intermedias)),
    } : {}),
    ...(mundo.uniones !== null ? { apego: mundo.apego[i], testigoApego: mundo.testigoApego[i], unidos: cuantosUnidos(mundo, i) } : {}),
    ...(mundo.parasitos !== null ? { parasitos: parasitosDe(mundo, i) } : {}),
    ...(mundo.luz !== null ? { captura: mundo.captura[i], altura: mundo.altura[i], testigoCaptura: mundo.testigoCaptura[i], testigoAltura: mundo.testigoAltura[i], luzDe: mundo.luzDe[i] } : {}),
  };
}
