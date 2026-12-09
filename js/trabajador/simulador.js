// Worker de la simulación. El motor corre aquí para no bloquear la interfaz.
//
// Mensajes que recibe ({ tipo, ... }):
//   crear       { parametros, semilla }   mundo nuevo, sembrado
//   reproducir  / pausa
//   ritmo       { valor }                 ciclos por segundo, o 0 para «máximo»
//   paso        { ciclos }                avanza y se queda en pausa
//   parametros  { cambios }               cambio en caliente
//   fotograma   { modo, bufer }           pide el mapa; devuelve el mismo búfer
//   series      { partes }                pide las estadísticas
//   inspeccionar { celda }
//   guardar     /  cargar { buffer }
//
// Mensajes que envía: creado, estado, parametros, fotograma, series,
// organismo, guardado, error.

import { crearMundo, sembrar, cambiarParametros, campo, organismoEn, recalcularLuz } from '../motor/mundo.js';
import { DEFINICIONES, avisos } from '../motor/parametros.js';
import { Registro, avanzarConRegistro } from '../motor/estadisticas.js';
import { guardarSimulacion, cargarSimulacion } from '../motor/serializar.js';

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
  if (pedir >= 1) {
    const hechos = avanzarConRegistro(mundo, registro, pedir);
    const fin = performance.now();
    const dt = fin - ahora;
    if (hechos > 0 && dt > 0.05) ciclosPorMs = 0.7 * ciclosPorMs + 0.3 * (hechos / dt);
    else if (hechos > 0) ciclosPorMs *= 2;
    deuda -= hechos;
    ventanaCiclos += hechos;
    if (fin - ventanaInicio >= 500) {
      ciclosPorSegundo = (ventanaCiclos * 1000) / (fin - ventanaInicio);
      ventanaInicio = fin;
      ventanaCiclos = 0;
    }
    if (mundo.N === 0) {
      enMarcha = false;
      enviarEstado();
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
    extinguida: mundo.N === 0,
    ciclosPorSegundo: enMarcha ? ciclosPorSegundo : 0,
  };
}

function enviarEstado() {
  if (mundo) postMessage({ tipo: 'estado', ...resumen() });
}

function arrancar() {
  if (!mundo || mundo.N === 0) return;
  enMarcha = true;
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
    semilla: mundo.semilla,
    columnas: mundo.n,
    filas: mundo.m,
    avisos: avisos(mundo.p),
    ...resumen(),
    ...extra,
  });
}

const ACCIONES = {
  crear({ parametros, semilla }) {
    enMarcha = false;
    mundo = crearMundo(parametros, semilla);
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
    avanzarConRegistro(mundo, registro, Math.max(1, Math.round(ciclos)));
    enviarEstado();
  },

  parametros({ cambios }) {
    if (!mundo) return;
    const resultado = cambiarParametros(mundo, cambios, DEFINICIONES);
    postMessage({ tipo: 'parametros', parametros: { ...mundo.p }, avisos: avisos(mundo.p), ...resultado });
  },

  fotograma({ modo, bufer }) {
    if (!mundo) return;
    const casillas = mundo.n * mundo.m;
    const salida = bufer && bufer.length === casillas ? bufer : new Float32Array(casillas);
    campo(mundo, modo, salida);
    // La luz del día en curso puede no estar calculada si aún no se ha avanzado
    // (mundo recién creado o cambio de parámetros). Recalcularla no altera nada.
    const dia = Math.floor(mundo.t / mundo.p.ciclosPorDia);
    if (mundo.diaLuz !== dia) recalcularLuz(mundo, dia);
    const semiancho = Float32Array.from(mundo.semiancho);
    postMessage({
      tipo: 'fotograma', modo, bufer: salida, semiancho,
      diaLuz: mundo.diaLuz, declinacion: mundo.declinacion, ...resumen(),
    }, [salida.buffer, semiancho.buffer]);
  },

  series({ partes }) {
    if (!mundo) return;
    const datos = registro.exportar(partes);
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

  guardar() {
    if (!mundo) return;
    const buffer = guardarSimulacion(mundo, registro);
    postMessage({ tipo: 'guardado', buffer }, [buffer]);
  },

  cargar({ buffer }) {
    enMarcha = false;
    const cargado = cargarSimulacion(buffer);
    mundo = cargado.mundo;
    registro = cargado.registro;
    anunciarMundo({ restaurada: true, avisoCarga: cargado.aviso });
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
