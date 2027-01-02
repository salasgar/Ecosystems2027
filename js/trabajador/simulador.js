// Worker de la simulación. El motor corre aquí para no bloquear la interfaz.
//
// Mensajes que recibe ({ tipo, ... }):
//   crear       { parametros, semilla, barreras }   mundo nuevo con ese mapa de barreras (o sin), sembrado
//   reproducir  / pausa
//   ritmo       { valor }                 ciclos por segundo, o 0 para «máximo»
//   paso        { ciclos }                avanza y se queda en pausa
//   parametros  { cambios }               cambio en caliente
//   paradas     { anios, extincion }      cuándo pararse sola (0 y false: nunca)
//   fotograma   { modo, bufer }           pide el mapa; devuelve el mismo búfer
//   series      { partes }                pide las estadísticas
//   inspeccionar { celda }
//   exportarParametros                    semilla, parámetros y cambios hechos en marcha
//   guardar     /  cargar { buffer }
//   barreras    { celdas, valor }         pone (1) o quita (0) barreras en esas casillas
//   quitarBarreras                        deja el tablero sin barreras
//   mapaBarreras { mapa }                 deja las barreras como el mapa (Uint8Array, 1 = barrera)
//
// Mensajes que envía: creado, estado, parametros, fotograma, series,
// organismo, parametrosEnMarcha, guardado, barreras (con el mapa entero), error. Todos los que llevan el resumen traen también las
// extinciones de especie anotadas y, si se ha parado sola, el motivo.

import { campoConRgb, histogramaTriangulo } from './capacidades.js';
import { MODOS_PARASITOS, campoDeParasitos } from './parasitos.js';
import { MODOS_UNIONES, campoDeUniones } from './uniones.js';
import { MODOS_LUZ, campoDeLuz } from './luz.js';
import { MODOS_TRUEQUE, campoDeTrueque } from './trueque.js';
import { MODOS_SUELO, campoDeSuelo } from './suelo.js';
import { MODOS_CARRONA, campoDeCarrona } from './carrona.js';
import { MODOS_RECURSOS, campoDeRecursos } from './recursos.js';
import { MODOS_RUTAS, campoDeRutas, combinacionesCorrientes } from './rutas.js';
import { crearMundo, sembrar, cambiarParametros, campo, organismoEn, recalcularLuz } from '../motor/mundo.js';
import { DEFINICIONES, avisos } from '../motor/parametros.js';
import { Registro, avanzarConRegistro, muestrearSiToca } from '../motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion } from '../motor/serializar.js';
import { pintarBarreras, aplicarMapaDeBarreras } from '../motor/barreras.js';

const PRESUPUESTO_MS = 12; // duración de cada tramo de cálculo

let mundo = null;
let registro = null;
let enMarcha = false;
let ritmo = 0;            // ciclos por segundo; 0 = lo más rápido posible
let deuda = 0;            // ciclos pendientes cuando hay ritmo fijo
let instante = 0;
let ciclosPorMs = 0.2;    // estimación para dimensionar cada tramo
let programado = false;
// Velocidad real, medida en ventanas de medio segundo.
let ventanaInicio = 0;
let ventanaCiclos = 0;
let ciclosPorSegundo = 0;
// Paradas automáticas.
let paradaAnios = 0;          // parar al cumplirse estos años de simulación (0 = no)
let paradaExtincion = false;  // parar cuando desaparezca una especie
let motivo = null;            // por qué se paró sola la última vez, o null

const canal = new MessageChannel();
canal.port1.onmessage = tramo;

function programar(esperaMs = 0) {
  if (programado) return;
  programado = true;
  if (esperaMs > 0) setTimeout(() => canal.port2.postMessage(0), esperaMs);
  else canal.port2.postMessage(0);
}

function tramo() {
  programado = false;
  if (!enMarcha || !mundo) return;
  const ahora = performance.now();
  const tope = Math.max(1, Math.round(ciclosPorMs * PRESUPUESTO_MS));
  let pedir = tope;
  if (ritmo > 0) {
    deuda = Math.min(deuda + (ritmo * (ahora - instante)) / 1000, Math.max(1, ritmo / 4));
    pedir = Math.min(tope, Math.floor(deuda));
  }
  instante = ahora;
  // Paradas automáticas: el tramo no pasa del ciclo en que se cumplen los años
  // pedidos ni, si se vigilan las extinciones, del final del día en curso (las
  // extinciones se anotan al empezar el día siguiente).
  const D = mundo.p.ciclosPorDia;
  const cicloParada = Math.round(paradaAnios * mundo.p.diasPorAnio * D);
  const hayParadaAnios = cicloParada > mundo.t;
  if (hayParadaAnios && pedir > cicloParada - mundo.t) pedir = cicloParada - mundo.t;
  if (paradaExtincion && pedir > D - (mundo.t % D)) pedir = D - (mundo.t % D);
  const recortado = pedir < tope; // el tramo es más corto de lo que daría el presupuesto
  if (pedir >= 1) {
    const anotadas = registro.extinciones.length;
    const hechos = avanzarConRegistro(mundo, registro, pedir);
    muestrearSiToca(mundo, registro);
    const fin = performance.now();
    const dt = fin - ahora;
    if (hechos > 0 && dt > 0.05) ciclosPorMs = 0.7 * ciclosPorMs + 0.3 * (hechos / dt);
    // Un tramo demasiado corto para medirlo solo dice que cabe más si se pidió entero:
    // si lo recortó el ritmo o una parada, doblar la estimación la haría crecer sin límite.
    else if (hechos > 0 && !recortado) ciclosPorMs *= 2;
    deuda -= hechos;
    ventanaCiclos += hechos;
    if (fin - ventanaInicio >= 500) {
      ciclosPorSegundo = (ventanaCiclos * 1000) / (fin - ventanaInicio);
      ventanaInicio = fin;
      ventanaCiclos = 0;
    }
    if (mundo.N === 0 && !mundo.arranque.activo) { // en el arranque, mañana se repone
      enMarcha = false;
      enviarEstado();
      return;
    }
    if (paradaExtincion && registro.extinciones.length > anotadas) {
      pararSola({ tipo: 'extincion', especies: registro.extinciones.slice(anotadas).map((x) => x.especie) });
      return;
    }
    if (hayParadaAnios && mundo.t >= cicloParada) {
      pararSola({ tipo: 'anios', anios: paradaAnios });
      return;
    }
  }
  programar(ritmo > 0 && deuda < 1 ? Math.max(1, Math.min(50, (1000 * (1 - deuda)) / ritmo)) : 0);
}

function resumen() {
  return {
    t: mundo.t,
    N: mundo.N,
    enMarcha,
    extinguida: mundo.N === 0 && !mundo.arranque.activo,
    arranque: { activo: mundo.arranque.activo, diaFin: mundo.arranque.diaFin, repuestos: mundo.cont.repuestos },
    ciclosPorSegundo: enMarcha ? ciclosPorSegundo : 0,
    extinciones: registro.extinciones.map((x) => ({ ...x })),
    motivo,
    nBarreras: mundo.nBarreras,
    muertesBarrera: mundo.cont.muertesBarrera,
  };
}

function pararSola(porQue) {
  enMarcha = false;
  motivo = porQue;
  enviarEstado();
}

function enviarEstado() {
  if (mundo) postMessage({ tipo: 'estado', ...resumen() });
}

function arrancar() {
  if (!mundo || (mundo.N === 0 && !mundo.arranque.activo)) return;
  enMarcha = true;
  motivo = null;
  instante = performance.now();
  ventanaInicio = instante;
  ventanaCiclos = 0;
  deuda = 0;
  programar();
}

function anunciarMundo(extra = {}) {
  postMessage({
    tipo: 'creado',
    parametros: { ...mundo.p },
    cambios: mundo.historial.cambios, // los hechos en marcha, si viene de un archivo
    semilla: mundo.semilla,
    columnas: mundo.n,
    filas: mundo.m,
    avisos: avisos(mundo.p),
    barreras: mundo.barrera.slice(),
    ...resumen(),
    ...extra,
  });
}

/** Manda a la interfaz el mapa de barreras entero tras un cambio. */
function anunciarBarreras(extra = {}) {
  postMessage({ tipo: 'barreras', mapa: mundo.barrera.slice(), ...resumen(), ...extra });
}

const ACCIONES = {
  crear({ parametros, semilla, barreras }) {
    enMarcha = false;
    motivo = null;
    mundo = crearMundo(parametros, semilla);
    if (barreras && barreras.length === mundo.n * mundo.m) aplicarMapaDeBarreras(mundo, barreras);
    sembrar(mundo);
    registro = new Registro(mundo);
    anunciarMundo();
  },

  reproducir() {
    arrancar();
    enviarEstado();
  },

  pausa() {
    enMarcha = false;
    enviarEstado();
  },

  ritmo({ valor }) {
    ritmo = valor > 0 ? valor : 0;
    deuda = 0;
    instante = performance.now();
  },

  paso({ ciclos }) {
    if (!mundo) return;
    enMarcha = false;
    motivo = null;
    avanzarConRegistro(mundo, registro, Math.max(1, Math.round(ciclos)));
    muestrearSiToca(mundo, registro);
    enviarEstado();
  },

  paradas({ anios, extincion }) {
    paradaAnios = anios > 0 ? anios : 0;
    paradaExtincion = Boolean(extincion);
  },

  parametros({ cambios }) {
    if (!mundo) return;
    const resultado = cambiarParametros(mundo, cambios, DEFINICIONES);
    postMessage({ tipo: 'parametros', parametros: { ...mundo.p }, avisos: avisos(mundo.p), ...resultado });
  },

  fotograma({ modo, bufer, colores }) {
    if (!mundo) return;
    const casillas = mundo.n * mundo.m;
    const salida = bufer && bufer.length === casillas ? bufer : new Float32Array(casillas);
    if (MODOS_RUTAS.includes(modo)) campoDeRutas(mundo, modo, salida);
    else if (MODOS_PARASITOS.includes(modo)) campoDeParasitos(mundo, salida);
    else if (MODOS_UNIONES.includes(modo)) campoDeUniones(mundo, modo, salida);
    else if (MODOS_LUZ.includes(modo)) campoDeLuz(mundo, modo, salida);
    else if (MODOS_TRUEQUE.includes(modo)) campoDeTrueque(mundo, modo, salida);
    else if (MODOS_SUELO.includes(modo)) campoDeSuelo(mundo, modo, salida);
    else if (MODOS_CARRONA.includes(modo)) campoDeCarrona(mundo, modo, salida);
    else if (MODOS_RECURSOS.includes(modo)) campoDeRecursos(mundo, modo, salida);
    else campoConRgb(mundo, modo, salida, colores);
    // La luz del día en curso puede no estar calculada si aún no se ha avanzado
    // (mundo recién creado o cambio de parámetros). Recalcularla no altera nada.
    const dia = Math.floor(mundo.t / mundo.p.ciclosPorDia);
    if (mundo.diaLuz !== dia) recalcularLuz(mundo, dia);
    const semiancho = Float32Array.from(mundo.semiancho);
    postMessage({
      tipo: 'fotograma', modo, bufer: salida, semiancho,
      combinaciones: modo === 'rutas' ? combinacionesCorrientes(mundo) : null,
      diaLuz: mundo.diaLuz, declinacion: mundo.declinacion, ...resumen(),
    }, [salida.buffer, semiancho.buffer]);
  },

  series({ partes }) {
    if (!mundo) return;
    const datos = registro.exportar(partes);
    if (partes.includes('triangulo')) datos.triangulo = histogramaTriangulo(mundo);
    const transferibles = [];
    const recoger = (o) => {
      for (const v of Object.values(o)) {
        if (ArrayBuffer.isView(v)) transferibles.push(v.buffer);
        else if (v && typeof v === 'object') recoger(v);
      }
    };
    recoger(datos);
    postMessage({
      tipo: 'series', ...datos,
      diasPorAnio: mundo.p.diasPorAnio, filas: mundo.m, ...resumen(),
    }, transferibles);
  },

  inspeccionar({ celda }) {
    if (!mundo) return;
    postMessage({ tipo: 'organismo', celda, datos: organismoEn(mundo, celda) });
  },

  barreras({ celdas, valor }) {
    if (!mundo) return;
    const { muertos } = pintarBarreras(mundo, celdas, valor === 1 ? 1 : 0);
    anunciarBarreras({ muertos });
  },

  quitarBarreras() {
    if (!mundo) return;
    aplicarMapaDeBarreras(mundo, new Uint8Array(mundo.n * mundo.m));
    anunciarBarreras();
  },

  mapaBarreras({ mapa }) {
    if (!mundo || mapa.length !== mundo.n * mundo.m) throw new Error('Ese mapa de barreras no es de este tablero.');
    const { muertos } = aplicarMapaDeBarreras(mundo, mapa);
    anunciarBarreras({ muertos });
  },

  // Lo pide la app al exportar en vez de usar su copia: los mensajes se atienden en
  // orden, así que la respuesta incluye los cambios enviados justo antes.
  exportarParametros() {
    if (!mundo) return;
    postMessage({ tipo: 'parametrosEnMarcha', semilla: mundo.semilla, parametros: { ...mundo.p }, historial: mundo.historial });
  },

  guardar() {
    if (!mundo) return;
    const buffer = guardarSimulacion(mundo, registro);
    postMessage({ tipo: 'guardado', buffer }, [buffer]);
  },

  cargar({ buffer }) {
    enMarcha = false;
    motivo = null;
    const cargado = cargarSimulacion(buffer);
    mundo = cargado.mundo;
    registro = cargado.registro;
    anunciarMundo({ restaurada: true });
  },
};

self.onmessage = (suceso) => {
  const mensaje = suceso.data;
  const accion = ACCIONES[mensaje.tipo];
  if (!accion) return;
  try {
    accion(mensaje);
  } catch (error) {
    postMessage({ tipo: 'error', texto: String(error && error.message ? error.message : error) });
  }
};
