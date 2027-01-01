// Qué parámetros del panel y qué colores del mapa tienen sentido con lo que hay puesto.
//
// La regla no es una lista por experimento, sino por mecanismo: un parámetro se
// esconde cuando, con los valores de los demás, cambiarlo no hace nada (o cuando es el
// interruptor de un mecanismo incompatible con el que ya está encendido). Así vale
// también para los parámetros libres y para los experimentos que vengan. Los
// interruptores de los demás mecanismos se ven siempre, para poder combinarlos.
//
// Un parámetro que no esté en REGLAS se ve siempre: al añadir uno que solo cuente con
// otro encendido, hay que ponerle aquí su regla. tests/visibles.test.js comprueba que
// cambiar lo que se esconde no cambia la simulación.
//
// Sin DOM: se prueba en Node.

import { DEFINICIONES } from '../motor/parametros.js';
import { conDistanciaHeredable } from '../motor/mundo.js';
import { puedeCambiarLongitud } from '../motor/cromosoma.js';
import { conTamano } from '../motor/tamano.js';

// --- Qué hay encendido. `p` son unos parámetros ya validados. Se exportan para que las
// gráficas y las pestañas puedan decidir con las mismas reglas.

export const conCadena = (p) => p.cadenaTrofica === 'si';
export const conCromosoma = (p) => p.cromosoma === 'si';
export const conRutas = (p) => p.rutas === 'si';
/** Con rutas metabólicas, hay sustancias en el medio además de luz (experimento 32). */
export const conMedio = (p) => conRutas(p) && p.medio !== 'no';
/** Hay reproducción sexual (experimento 23). */
export const conSexo = (p) => conCromosoma(p) && p.sexo !== 'no';
/** Hay parásitos dentro de los organismos (experimento 24). */
export const conParasitos = (p) => conCromosoma(p) && p.parasitos === 'si';
/** Las hijas pueden nacer unidas a su madre (experimento 25). */
export const conUniones = (p) => p.uniones === 'si';
/** La luz se reparte por zonas (experimento 27). */
export const conLuzPorZonas = (p) => p.zonasLuz === 'si';
/** Hay dos minerales y trueque entre vecinos (experimento 26). */
export const conTrueque = (p) => p.trueque === 'si';
/** Los muertos hacen suelo, y aprovechar la luz depende de él (experimento 30). */
export const conSuelo = (p) => p.suelo === 'si';
/** De los muertos queda carroña, y comerla es una cifra más del reparto (experimento 28). */
export const conCarrona = (p) => p.carrona === 'si';
export const conRecursos = (p) => p.recursos > 0;
/** Las 100 unidades se reparten y mutan (experimento 6); con cromosoma, las cifras salen de él. */
export const conReparto = (p) => p.capacidades !== 'no' && !conCromosoma(p);
export const conDosTipos = (p) => conReparto(p) && p.tiposAtaque === 'dos';
export const conAtaqueCromosoma = (p) => conCromosoma(p) && p.ataqueCromosoma === 'si';
/** Unos organismos pueden comerse a otros por su ataque y su defensa. */
export const conAtaque = (p) => conReparto(p) || conAtaqueCromosoma(p);
export const conParentesco = (p) => conAtaque(p) && p.parentesco === 'si';
/** Varias armas y talones de Aquiles (experimento 16): otra manera de que unos se coman a otros. */
export const conArmas = (p) => p.armas > 0;
/** Unos organismos se comen a sus vecinos, sea con el ataque y la defensa o con las armas. */
export const conCaza = (p) => conAtaque(p) || conArmas(p);
const conParentescoAlCazar = (p) => conCaza(p) && p.parentesco === 'si';
export const conArranque = (p) => p.poblacionArranque > 0;
/** Algo empieza o cambia en un año concreto, así que cuenta en qué día del año se empieza. */
export const conFechas = (p) => p.aniosCambioLuz > 0
  || (conCromosoma(p) && p.aniosAmbiente > 0)
  || (conCromosoma(p) && p.toxicos > 0 && (p.inicioToxicos > 0 || p.aniosSubidaToxicos > 0))
  || (conParasitos(p) && p.anioParasitos > 0);
/** Se siembran organismos de los de siempre (con la cadena trófica, solo si hay población de arranque). */
export const conSiembraNormal = (p) => !conCadena(p) || conArranque(p);
export const testigosPagan = (p) => p.testigos === 'cinco' && p.costeTestigos === 'si';
export const conMovilidadCromosoma = (p) => conCromosoma(p) && p.movilidadCromosoma === 'si';
/** El gen (`almacen`, `umbral`, `reserva`, `distancia` o `longevidad`) se lee del cromosoma. */
export const enCromosoma = (p, gen) => conCromosoma(p) && p[`${gen}Cromosoma`] === 'si';
/** Se insertan y borran letras del cromosoma: en vida o, con la regla antigua, al heredarlo (experimento 19). */
export const conLongitudVariable = (p) => conCromosoma(p)
  && (p.mutacionLongitudCiclo > 0 || (p.herenciaCromosoma === 'si' && p.mutacionLongitud > 0));
/** La velocidad es un gen (o, si sale del cromosoma, al menos cuenta lo que paga su testigo). */
export const velocidadEsGen = (p) => !conMovilidadCromosoma(p) || testigosPagan(p);
/** Alguien puede moverse. */
export const seMueven = (p) => (conMovilidadCromosoma(p) && p.velocidadCromosoma > 0)
  || (velocidadEsGen(p) && (p.sigmaVelocidad > 0
    || (conSiembraNormal(p) && p.velocidadInicialMax > 0)
    || (conCadena(p) && p.velocidadAnimalInicialMax > 0)));
export const conHerederos = (p) => seMueven(p) && ((conSiembraNormal(p) && p.fraccionHerederos > 0)
  || (conCadena(p) && p.fraccionHerederosAnimales > 0));
export const conRumbo = (p) => conHerederos(p) || (seMueven(p) && ((conSiembraNormal(p) && p.fraccionConRumbo > 0)
  || (conCadena(p) && p.fraccionTramosAnimales + p.fraccionGiroAnimales > 0)));

/**
 * Si los organismos pueden ser distintos en un gen (`capacidad`, `umbral` o `reserva`):
 * porque muta o porque se siembra con valores distintos. En la cadena trófica, siempre:
 * las plantas y los animales tienen cada uno su rango. Si se lee del cromosoma, también.
 */
export const varia = (p, gen) => p.sigmaLog > 0 || conCadena(p)
  || enCromosoma(p, gen === 'capacidad' ? 'almacen' : gen)
  || (conSiembraNormal(p) && p[`${gen}InicialMin`] < p[`${gen}InicialMax`]);

/**
 * Los parámetros del mundo en marcha, con la mayor mutación que ha tenido desde que se
 * creó: si se pone a 0 en marcha, los que ya se mueven o ya son distintos lo siguen siendo.
 * `antes` es lo que devolvió esta función con los parámetros anteriores del mismo mundo,
 * o null si se acaba de crear.
 */
export function conLoVivido(enMundo, antes = null) {
  return {
    ...enMundo,
    sigmaVelocidad: Math.max(enMundo.sigmaVelocidad, antes?.sigmaVelocidad ?? 0),
    sigmaLog: Math.max(enMundo.sigmaLog, antes?.sigmaLog ?? 0),
  };
}

// --- Cuándo interviene cada parámetro.

const REGLAS = {
  // Tablero y energía
  inclinacion: (p) => p.modoLuz !== 'uniforme',
  inicioCambioLuz: (p) => p.aniosCambioLuz > 0,
  gananciaFinal: (p) => p.aniosCambioLuz > 0,
  costeTestigos: (p) => p.testigos === 'cinco',

  // Desplazamiento
  costeMovimiento: seMueven,
  expVelocidad: seMueven,
  expPeso: seMueven,
  pesoCapacidad: seMueven,
  // Es el peso de las plantas de la cadena trófica, que no se mueven.
  pesoBase: (p) => seMueven(p) && conSiembraNormal(p),
  saltarBarreras: seMueven, // si nadie salta, da igual si podría saltar una barrera
  rebotePolos: conRumbo,

  // Reproducción y mutación
  radioCria: (p) => !conDistanciaHeredable(p),
  sigmaVelocidad: velocidadEsGen,
  sigmaFidelidad: conHerederos,
  distanciaHeredable: (p) => !conCadena(p) && !enCromosoma(p, 'distancia'),
  distanciaCriaInicialMin: (p) => conDistanciaHeredable(p) && !enCromosoma(p, 'distancia'),
  distanciaCriaInicialMax: (p) => conDistanciaHeredable(p) && !enCromosoma(p, 'distancia'),

  // Ataque, fotosíntesis y defensa. El reparto y la cadena trófica son dos maneras
  // distintas de decidir quién se come a quién: con una encendida, la otra no se ofrece.
  capacidades: (p) => conReparto(p) || (!conCromosoma(p) && !conCadena(p) && !conArmas(p)),
  frecuenciaAtaque: conCaza,
  aprovechamientoPresa: conCaza,
  reservaReferencia: (p) => p.capacidades === 'proporcionales',
  costeReserva: (p) => p.capacidades === 'proporcionales',
  sigmaCapacidades: (p) => conReparto(p) || conArmas(p),
  parentesco: conCaza,
  sigmaUmbralParentesco: conParentescoAlCazar,
  combate: conAtaque,
  tiposAtaque: conReparto,
  eleccionAtaque: conDosTipos,
  // Con la cadena trófica, las plantas sembradas toman de aquí el gen aunque lo decida un gen.
  probAtaque1: (p) => conDosTipos(p) && (p.eleccionAtaque === 'fija' || conCadena(p)),
  sigmaProbAtaque1: (p) => conDosTipos(p) && p.eleccionAtaque === 'hereditaria',
  caracteristicaNeutra: conReparto,
  ataqueInicialMin: (p) => conReparto(p) && conSiembraNormal(p),
  ataqueInicialMax: (p) => conReparto(p) && conSiembraNormal(p),
  defensaInicialMin: (p) => conReparto(p) && conSiembraNormal(p),
  defensaInicialMax: (p) => conReparto(p) && conSiembraNormal(p),
  umbralParentescoInicialMin: (p) => conParentescoAlCazar(p) && conSiembraNormal(p),
  umbralParentescoInicialMax: (p) => conParentescoAlCazar(p) && conSiembraNormal(p),

  // Cromosoma circular. Encenderlo apaga la cadena trófica: con ella puesta no se ofrece.
  cromosoma: (p) => !conCadena(p) && !conArmas(p),
  longitudCromosoma: conCromosoma,
  mutacionLetra: (p) => conCromosoma(p) && p.herenciaCromosoma === 'si',
  mutacionLongitudCiclo: conCromosoma,
  mutacionLongitud: (p) => conCromosoma(p) && p.herenciaCromosoma === 'si',
  costeLetra: conCromosoma,
  longitudMaxima: conLongitudVariable,
  herenciaCromosoma: conCromosoma,
  semillaCodigo: conCromosoma,
  ataqueCromosoma: conCromosoma,
  tiposAtaqueCromosoma: conAtaqueCromosoma,
  usoAtaques: (p) => conAtaqueCromosoma(p) && p.tiposAtaqueCromosoma > 1,
  movilidadCromosoma: conCromosoma,
  velocidadCromosoma: conMovilidadCromosoma,
  almacenCromosoma: conCromosoma,
  almacenSinCodigo: (p) => enCromosoma(p, 'almacen'),
  almacenNivelMaximo: (p) => enCromosoma(p, 'almacen'),
  umbralCromosoma: conCromosoma,
  umbralSinCodigo: (p) => enCromosoma(p, 'umbral'),
  umbralNivelMaximo: (p) => enCromosoma(p, 'umbral'),
  reservaCromosoma: conCromosoma,
  reservaSinCodigo: (p) => enCromosoma(p, 'reserva'),
  reservaNivelMaximo: (p) => enCromosoma(p, 'reserva'),
  distanciaCromosoma: conCromosoma,
  distanciaSinCodigo: (p) => enCromosoma(p, 'distancia'),
  distanciaNivelMaximo: (p) => enCromosoma(p, 'distancia'),
  longevidadCromosoma: conCromosoma,
  riesgoNivelMaximo: (p) => enCromosoma(p, 'longevidad'),
  reproduccionCromosoma: conCromosoma,
  probCriaSinCodigo: (p) => conCromosoma(p) && p.reproduccionCromosoma === 'si',
  toxicos: conCromosoma,
  costeToxico: (p) => conCromosoma(p) && p.toxicos > 0,
  inicioToxicos: (p) => conCromosoma(p) && p.toxicos > 0,
  aniosSubidaToxicos: (p) => conCromosoma(p) && p.toxicos > 0,
  nutrientes: conCromosoma,
  gananciaNutriente: (p) => conCromosoma(p) && p.nutrientes > 0,
  repartoSustancias: (p) => conCromosoma(p) && p.toxicos + p.nutrientes > 0,
  copiasGen: conCromosoma,
  sexo: conCromosoma, // experimento 23
  parejaSexo: (p) => conCromosoma(p) && p.sexo === 'gen',
  radioPareja: conSexo,
  costeSexo: conSexo,
  mezclaSexo: conSexo,
  aniosAmbiente: conCromosoma,
  letrasAmbiente: (p) => conCromosoma(p) && p.aniosAmbiente > 0,
  parasitos: conCromosoma, // experimento 24
  // Experimento 25. No conviven con la cadena trófica ni con la distancia de nacimiento heredable.
  uniones: (p) => !conCadena(p) && !conDistanciaHeredable(p) && !conArmas(p),
  defensaUnida: (p) => conUniones(p) && conAtaque(p),
  probDefensaUnida: (p) => conUniones(p) && conAtaque(p) && p.defensaUnida === 'si',
  anclaUnida: (p) => conUniones(p) && seMueven(p),
  // Experimento 27. Con rutas metabólicas, la luz la reparte el metabolismo.
  zonasLuz: (p) => !conRutas(p),
  suerteAltura: (p) => conLuzPorZonas(p) && p.ordenLuz === 'altura',
  // Experimento 28. Comer carroña es una cifra del reparto, y solo hay una capa de organismos.
  carrona: (p) => conReparto(p) && !conCadena(p),
  // Suelo (experimento 30): lo de la tierra nueva, si la hay.
  restosTierraNueva: (p) => conSuelo(p) && p.tierraNueva > 0,
  sueloTierraNueva: (p) => conSuelo(p) && p.tierraNueva > 0,

  // Armas y talones de Aquiles (experimento 16). Encenderlas apaga el reparto, el cromosoma, las rutas,
  // las uniones y la cadena trófica: con alguno de ellos puesto no se ofrecen.
  armas: (p) => conArmas(p) || !(p.capacidades !== 'no' || conCromosoma(p) || conRutas(p) || conUniones(p) || conCadena(p)),
  costeDefensaMitad: (p) => conArmas(p) && p.defensaDePago === 'si',
  sigmaGastoDefensa: (p) => conArmas(p) && p.defensaDePago === 'si',

  // Rutas metabólicas
  rutas: (p) => !conArmas(p),
  semillaRutas: conRutas,
  sustancias: conRutas,
  numeroRutas: conRutas,
  rutasTestigo: conRutas,
  capacidadRuta: conRutas,
  costeRuta: conRutas,
  mutacionRuta: (p) => conRutas(p) && p.herenciaRutas === 'si',
  herenciaRutas: conRutas,
  probRutaInicial: conRutas,
  medio: conRutas,
  aporteNutriente: conMedio,
  aporteToxico: conMedio,
  toxicidad: conMedio,

  // Con luz uniforme no hay estaciones: el día en que se empieza solo cuenta si algo depende de la fecha.
  diaInicial: (p) => p.modoLuz !== 'uniforme' || conFechas(p),

  // Población inicial. Las especies solo se distinguen en cómo se mueven.
  fraccionConRumbo: (p) => conSiembraNormal(p) && seMueven(p),
  fraccionHerederos: (p) => conSiembraNormal(p) && seMueven(p),
  velocidadInicialMin: (p) => conSiembraNormal(p) && velocidadEsGen(p),
  velocidadInicialMax: (p) => conSiembraNormal(p) && velocidadEsGen(p),
  // Si el gen sale del cromosoma, su rango solo cuenta para lo que paga su testigo. El del
  // umbral se ve siempre: de él sale la energía con la que entran los sembrados.
  capacidadInicialMin: (p) => !enCromosoma(p, 'almacen') || testigosPagan(p),
  capacidadInicialMax: (p) => !enCromosoma(p, 'almacen') || testigosPagan(p),
  reservaInicialMin: (p) => !enCromosoma(p, 'reserva') || testigosPagan(p),
  reservaInicialMax: (p) => !enCromosoma(p, 'reserva') || testigosPagan(p),
  fidelidadInicialMin: conHerederos,
  fidelidadInicialMax: conHerederos,
  // La cadena trófica tiene su propio arranque (diasArranque).
  poblacionArranque: conSiembraNormal,
  diasEstablesArranque: conArranque,
  clonesArranque: (p) => conArranque(p) && (conCromosoma(p) || conRutas(p)),

  // Recursos que se agotan: lo que solo cuenta con algunas opciones del grupo
  reposicionRecurso: (p) => conRecursos(p) && p.agotamientoRecursos !== 'no',
  exponenteRecursos: (p) => conRecursos(p) && p.efectoRecursos === 'si',

  // Cadena trófica
  cadenaTrofica: (p) => conCadena(p) || (p.capacidades === 'no' && !conArmas(p)),
  tramoInicialMin: (p) => conCadena(p) && p.fraccionTramosAnimales > 0,
  tramoInicialMax: (p) => conCadena(p) && p.fraccionTramosAnimales > 0,
  giroInicialMin: (p) => conCadena(p) && p.fraccionGiroAnimales > 0,
  giroInicialMax: (p) => conCadena(p) && p.fraccionGiroAnimales > 0,
  sigmaGiro: (p) => conCadena(p) && p.fraccionGiroAnimales > 0,
  minimoArranque: (p) => conCadena(p) && p.diasArranque > 0,
};
// Lo demás de la cadena trófica, solo con ella.
for (const d of DEFINICIONES) if (d.grupo === 'cadena') REGLAS[d.clave] ??= conCadena;
// Por grupo, su interruptor y cuándo está encendido: los demás parámetros del grupo solo se ven con él.
const MECANISMOS = {
  parasitos: ['parasitos', conParasitos], // experimento 24
  uniones: ['uniones', conUniones],       // experimento 25
  trueque: ['trueque', conTrueque],       // experimento 26
  luz: ['zonasLuz', conLuzPorZonas],      // experimento 27
  carrona: ['carrona', conCarrona],       // experimento 28
  recursos: ['recursos', conRecursos],    // experimento 29
  suelo: ['suelo', conSuelo],             // experimento 30
  cuerpo: ['tamano', conTamano],          // experimento 31
  armas: ['armas', conArmas],             // experimento 16
};
for (const d of DEFINICIONES) {
  const [interruptor, encendido] = MECANISMOS[d.grupo] ?? [];
  if (encendido && d.clave !== interruptor) REGLAS[d.clave] ??= encendido;
}

/** Si el parámetro `clave` hace algo con los parámetros `p` (ya validados). */
export function interviene(clave, p) {
  return REGLAS[clave]?.(p) ?? true;
}

/**
 * Claves de los parámetros que tiene que enseñar el panel. Los que solo se aplican al
 * reiniciar dependen de lo que dice el panel; los que se aplican en marcha, también del
 * mundo que está corriendo (`enMundo`, de conLoVivido, o null), porque sobre él siguen actuando.
 */
export function clavesVisibles(panel, enMundo = null) {
  return new Set(DEFINICIONES
    .filter((d) => interviene(d.clave, panel) || (enMundo && d.cambio !== 'reiniciar' && interviene(d.clave, enMundo)))
    .map((d) => d.clave));
}

// --- Colores del mapa. Los que no están aquí se ofrecen siempre.

const REGLAS_COLORES = {
  cap: (p) => varia(p, 'capacidad'),
  umbral: (p) => varia(p, 'umbral'),
  reserva: (p) => varia(p, 'reserva'),
  vel: seMueven,
  testigoVel: (p) => seMueven(p) && velocidadEsGen(p),
  testigoCap: (p) => p.testigos === 'cinco' && varia(p, 'capacidad'),
  testigoUmbral: (p) => p.testigos === 'cinco' && varia(p, 'umbral'),
  testigoReserva: (p) => p.testigos === 'cinco' && varia(p, 'reserva'),
  fidelidad: conHerederos,
  testigoFidelidad: (p) => p.testigos === 'cinco' && conHerederos(p),
  distCria: conDistanciaHeredable,
  testigoDistCria: conDistanciaHeredable,
  especie: conRumbo,
  cadena: conCadena,
  rgb: (p) => p.capacidades !== 'no',
  resistencias: (p) => conCromosoma(p) && p.toxicos > 0,
  rutas: conRutas,
  numeroRutas: conRutas,
  parasitos: conParasitos,
  colonia: conUniones,
  apego: conUniones,
  testigoApego: conUniones,
  disposicion: conTrueque,
  testigoDisposicion: conTrueque,
  captura: conLuzPorZonas,
  testigoCaptura: conLuzPorZonas,
  altura: conLuzPorZonas,
  testigoAltura: conLuzPorZonas,
  pide: conSuelo,
  testigoPide: conSuelo,
  sueloCasilla: conSuelo,
  carronero: conCarrona,
  carronaCasilla: conCarrona,
  tamano: conTamano,
  testigoTamano: conTamano,
  aptitudes: conRecursos,
  testigoAptitudes: conRecursos,
  letras: puedeCambiarLongitud,
  tipoAtaque: (p) => conAtaqueCromosoma(p) && p.tiposAtaqueCromosoma > 1,
  tipoDefensa: (p) => conAtaqueCromosoma(p) && p.tiposAtaqueCromosoma > 1,
  ataque: conAtaque,
  fotosintesis: (p) => p.capacidades !== 'no',
  defensa: conAtaque,
  ataque2: conDosTipos,
  defensa2: conDosTipos,
  neutra: (p) => p.capacidades !== 'no' && p.caracteristicaNeutra === 'si',
  preferenciaAtaque1: (p) => conDosTipos(p) && p.eleccionAtaque === 'hereditaria',
  umbralParentesco: conParentesco,
};

/** Si el mapa tiene algo que enseñar con el color `modo` en un mundo con los parámetros `p`. */
export function colorConSentido(modo, p) {
  return REGLAS_COLORES[modo]?.(p) ?? true;
}
