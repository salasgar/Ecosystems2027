// Guardar y restaurar una simulación completa (mundo y estadísticas), de modo
// que al reanudarla continúe exactamente igual que si no se hubiera parado.
//
// Formato del archivo: «ECO1», longitud de la cabecera (uint32), cabecera en
// JSON y, a continuación, los arrays tipados en binario. En la cabecera, cada
// array aparece como { __array: tipo, desde, n }.

import { crearMundo, CAMPOS_REALES, CAMPOS_ENTEROS } from './mundo.js';
import { Registro, ESCALARES, GENES, INTERVALOS } from './estadisticas.js';

const TIPOS = {
  Float64Array, Float32Array, Int32Array, Uint8Array,
};
const MAGIA = 'ECO1';
// Versión 2: un gen testigo por gen, con coste. Las de la versión 1 (un solo
// testigo, gratis) se convierten al cargarlas: ver `convertirVersion1`.
const VERSION = 2;

/** Canales de la serie de escalares en la versión 1, en su orden. */
const ESCALARES_V1 = [
  'poblacion', 'ocupacion', 'nacimientos', 'muertesInanicion', 'muertesAzar', 'exitoSaltos',
  'declinacion', 'latitudMedia', 'desplTotal', 'desplSaltos',
  'velMedia', 'velMediana', 'capMediana', 'umbralMediana', 'reservaMediana',
  'testigoMedia', 'testigoMediana', 'inmoviles', 'casiInmoviles', 'llenado',
  'ingreso', 'desperdicio', 'gastoBase', 'gastoCapacidad', 'movimiento',
  'reproduccion', 'recorteCria', 'energiaMuertos',
];
/** Canales que han cambiado de nombre: el testigo único era el de la velocidad. */
const RENOMBRADOS_V1 = { testigoMedia: 'testigoVelMedia', testigoMediana: 'testigoVelMediana' };

export const AVISO_VERSION_1 = 'Esta simulación se guardó con el modelo anterior, que tenía un solo gen testigo y sin coste. '
  + 'Se ha convertido y continúa con las mismas reglas: los genes testigo quedan gratis (parámetro «Genes testigo»). '
  + 'El testigo que tenía pasa a ser el de la velocidad; los otros tres empiezan iguales a su gen y desde ahora solo derivan.';

/**
 * Convierte los datos de un archivo de la versión 1 a la versión actual.
 *
 * La simulación se deja con los testigos gratis (`costeTestigos = 'no'`), que es
 * el modelo con el que se guardó. No se puede activar su coste sin más: al ser
 * gratis, el testigo antiguo había derivado a valores (mediana ≈ 0,24) que con
 * coste se llevan más energía de la que ingresa un organismo.
 *
 * El testigo antiguo pasa a ser el de la velocidad, que es lo que era. Los otros
 * tres no existían: cada organismo los recibe iguales a su gen, así que a partir
 * de aquí muestran lo que haría ese gen si solo derivara.
 *
 * La historia se conserva: la del testigo antiguo pasa a ser la del testigo de la
 * velocidad, y lo que antes no se medía queda sin dato.
 */
function convertirVersion1(datos) {
  const m = datos.mundo;
  const campos = { ...m.campos };
  campos.testigoVel = campos.testigo;
  delete campos.testigo;
  campos.testigoCap = campos.cap.slice();
  campos.testigoUmbral = campos.umbral.slice();
  campos.testigoReserva = campos.reserva.slice();
  // Derivados de los testigos: 0, porque son gratis.
  for (const c of CAMPOS_REALES) if (!(c in campos)) campos[c] = new Float64Array(m.N);
  const mundo = {
    ...m, campos,
    p: { ...m.p, costeTestigos: 'no' },
    cont: { ...m.cont, testigos: 0 },
  };

  let registro = datos.registro;
  if (registro) {
    // Escalares: cada canal antiguo va a su sitio nuevo; los nuevos, sin dato.
    const vieja = registro.escalares;
    const k = ESCALARES.length;
    const kv = ESCALARES_V1.length;
    if (vieja.canales !== kv) throw new Error('El archivo no tiene las series que se esperaban de la versión 1.');
    const destino = ESCALARES_V1.map((nombre) => ESCALARES.indexOf(RENOMBRADOS_V1[nombre] ?? nombre));
    const escalares = {
      ...vieja, canales: k,
      datos: new Float32Array(vieja.longitud * k).fill(NaN),
      suma: new Float64Array(k), cuenta: new Int32Array(k),
    };
    for (let c = 0; c < kv; c++) {
      const d = destino[c];
      if (d < 0) continue;
      for (let j = 0; j < vieja.longitud; j++) escalares.datos[j * k + d] = vieja.datos[j * kv + c];
      escalares.suma[d] = vieja.suma[c];
      escalares.cuenta[d] = vieja.cuenta[c];
    }
    // Histogramas de genes: el del testigo antiguo es el del testigo de la
    // velocidad; los otros tres testigos, vacíos y del mismo largo que los demás.
    const genes = { ...registro.genes, testigoVel: registro.genes.testigo };
    delete genes.testigo;
    const modelo = genes.vel;
    for (const g of GENES) {
      if (genes[g.clave]) continue;
      genes[g.clave] = {
        ...modelo,
        datos: new Float32Array(modelo.longitud * INTERVALOS).fill(NaN),
        suma: new Float64Array(INTERVALOS), cuenta: new Int32Array(INTERVALOS),
      };
    }
    registro = { ...registro, escalares, genes, contAnterior: { ...registro.contAnterior, testigos: 0 } };
  }
  return { version: VERSION, mundo, registro };
}

/** Estado del mundo como objeto plano con copias de los arrays. */
export function estadoDeMundo(mundo) {
  const e = {
    p: { ...mundo.p },
    semilla: mundo.semilla,
    t: mundo.t,
    N: mundo.N,
    diaVisto: mundo.diaVisto,
    cont: { ...mundo.cont },
    azar: mundo.azar.slice(),
    campos: {},
  };
  for (const c of CAMPOS_REALES) e.campos[c] = mundo[c].slice(0, mundo.N);
  for (const c of CAMPOS_ENTEROS) e.campos[c] = mundo[c].slice(0, mundo.N);
  return e;
}

/** Reconstruye un mundo a partir de su estado. */
export function mundoDeEstado(e) {
  const mundo = crearMundo(e.p, e.semilla);
  mundo.t = e.t;
  mundo.N = e.N;
  mundo.diaVisto = e.diaVisto;
  mundo.cont = { ...mundo.cont, ...e.cont };
  mundo.azar.set(e.azar);
  for (const c of [...CAMPOS_REALES, ...CAMPOS_ENTEROS]) mundo[c].set(e.campos[c]);
  for (let i = 0; i < mundo.N; i++) mundo.rejilla[mundo.celda[i]] = i;
  return mundo;
}

/** Empaqueta un árbol de objetos con arrays tipados en un único ArrayBuffer. */
export function empaquetar(objeto) {
  const trozos = [];
  let desde = 0;
  const cabecera = JSON.stringify(objeto, (clave, valor) => {
    if (ArrayBuffer.isView(valor)) {
      const tipo = valor.constructor.name;
      if (!TIPOS[tipo]) throw new Error(`Tipo de array no previsto: ${tipo}`);
      const bytes = new Uint8Array(valor.buffer, valor.byteOffset, valor.byteLength);
      const ref = { __array: tipo, desde, n: valor.length };
      trozos.push(bytes);
      desde += Math.ceil(bytes.length / 8) * 8; // alineado a 8 bytes
      return ref;
    }
    if (valor === Infinity) return { __infinito: 1 };
    if (valor === -Infinity) return { __infinito: -1 };
    return valor;
  });
  const cab = new TextEncoder().encode(cabecera);
  const inicioDatos = Math.ceil((8 + cab.length) / 8) * 8;
  const salida = new Uint8Array(inicioDatos + desde);
  salida.set(new TextEncoder().encode(MAGIA), 0);
  new DataView(salida.buffer).setUint32(4, cab.length, true);
  salida.set(cab, 8);
  let pos = inicioDatos;
  for (const bytes of trozos) {
    salida.set(bytes, pos);
    pos += Math.ceil(bytes.length / 8) * 8;
  }
  return salida.buffer;
}

/** Operación inversa de `empaquetar`. */
export function desempaquetar(buffer) {
  const bytes = new Uint8Array(buffer);
  if (new TextDecoder().decode(bytes.subarray(0, 4)) !== MAGIA) {
    throw new Error('El archivo no es una simulación guardada.');
  }
  const largo = new DataView(buffer).getUint32(4, true);
  const inicioDatos = Math.ceil((8 + largo) / 8) * 8;
  const cabecera = new TextDecoder().decode(bytes.subarray(8, 8 + largo));
  return JSON.parse(cabecera, (clave, valor) => {
    if (valor && typeof valor === 'object') {
      if (valor.__array) {
        const Tipo = TIPOS[valor.__array];
        const desde = inicioDatos + valor.desde;
        return new Tipo(buffer.slice(desde, desde + valor.n * Tipo.BYTES_PER_ELEMENT));
      }
      if (valor.__infinito) return valor.__infinito * Infinity;
    }
    return valor;
  });
}

/** Simulación completa → ArrayBuffer. */
export function guardarSimulacion(mundo, registro) {
  return empaquetar({
    version: VERSION,
    mundo: estadoDeMundo(mundo),
    registro: registro ? registro.estado() : null,
  });
}

/**
 * ArrayBuffer → { mundo, registro, aviso }. `aviso` es un texto para el usuario
 * si el archivo era de una versión anterior y ha habido que convertirlo.
 */
export function cargarSimulacion(buffer) {
  let datos = desempaquetar(buffer);
  let aviso = null;
  if (datos.version === 1) {
    datos = convertirVersion1(datos);
    aviso = AVISO_VERSION_1;
  }
  if (datos.version !== VERSION) throw new Error('Versión de archivo no reconocida.');
  const mundo = mundoDeEstado(datos.mundo);
  const registro = datos.registro ? Registro.deEstado(mundo, datos.registro) : new Registro(mundo);
  return { mundo, registro, aviso };
}
