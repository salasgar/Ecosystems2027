// Guardar y restaurar una simulación completa (mundo y estadísticas), de modo
// que al reanudarla continúe exactamente igual que si no se hubiera parado.
//
// Formato del archivo: «ECO1», longitud de la cabecera (uint32), cabecera en
// JSON y, a continuación, los arrays tipados en binario. En la cabecera, cada
// array aparece como { __array: tipo, desde, n }.

import { rederivarCromosomas } from './cromosoma.js';
import { estadoDeTrueque, restaurarTrueque } from './trueque.js';
import { crearMundo, rejillaDe, CAMPOS_REALES, CAMPOS_ENTEROS } from './mundo.js';
import { Registro } from './estadisticas.js';
import { estadoDeArmas, restaurarArmas } from './armas.js';
import { estadoDeCarrona, restaurarCarrona } from './carrona.js';
import { derivarRutas } from './rutas.js';
import { estadoDeParasitos, restaurarParasitos } from './parasitos.js';
import { ponerAmbiente, cambiosDeAmbiente } from './ambiente.js';
import { CAMPOS_LUZ, derivarLuz } from './luz.js';
import { estadoDeSuelo, restaurarSuelo } from './suelo.js';
import { estadoDeRecursos, restaurarRecursos } from './recursos.js';

const TIPOS = {
  Float64Array, Float32Array, Int32Array, Uint8Array, Uint32Array,
};
const MAGIA = 'ECO1';

/** Estado del mundo como objeto plano con copias de los arrays. */
export function estadoDeMundo(mundo) {
  const e = {
    p: { ...mundo.p },
    semilla: mundo.semilla,
    t: mundo.t,
    N: mundo.N,
    diaVisto: mundo.diaVisto,
    finArranque: mundo.finArranque.slice(),
    cont: { ...mundo.cont },
    azar: mundo.azar.slice(),
    arranque: { ...mundo.arranque },
    armas: estadoDeArmas(mundo), // experimento 16; null sin armas
    historial: structuredClone(mundo.historial),
    campos: {},
  };
  if (mundo.nBarreras > 0) e.barrera = mundo.barrera.slice();
  for (const c of CAMPOS_REALES) e.campos[c] = mundo[c].slice(0, mundo.N);
  for (const c of CAMPOS_ENTEROS) e.campos[c] = mundo[c].slice(0, mundo.N);
  if (mundo.trueque !== null) e.trueque = estadoDeTrueque(mundo); // experimento 26
  if (mundo.cromosoma !== null) {
    // Cromosoma circular (experimento 8): las letras de cada organismo y su fundador.
    e.cromosoma = mundo.cromosoma.slice(0, mundo.N * mundo.largoCromosoma);
    e.letras = mundo.letras.slice(0, mundo.N);
    e.fundador = mundo.fundador.slice(0, mundo.N);
    e.nFundadores = mundo.nFundadores;
  }
  if (mundo.carrona !== null) e.carrona = estadoDeCarrona(mundo); // experimento 28
  if (mundo.rutasDe !== null) {
    // Rutas metabólicas (experimento 17): el genoma de cada organismo, sus reservas y su fundador.
    e.rutasDe = mundo.rutasDe.slice(0, mundo.N);
    e.sustancias = mundo.sustancias.slice(0, mundo.N * mundo.intermedias);
    e.fundador = mundo.fundador.slice(0, mundo.N);
    e.nFundadores = mundo.nFundadores;
  }
  if (mundo.uniones !== null) {
    // Uniones entre madre e hija (experimento 25): las de cada casilla y los genes.
    e.uniones = mundo.uniones.mascara.slice();
    for (const c of ['apego', 'testigoApego', 'apegoMadre', 'nacioUnido']) e[c] = mundo[c].slice(0, mundo.N);
  }
  if (mundo.parasitos !== null) e.parasitos = estadoDeParasitos(mundo); // experimento 24
  if (mundo.luz !== null) {
    // Luz por zonas (experimento 27): los genes, sus testigos y el número del sorteo.
    e.luz = {};
    for (const c of CAMPOS_LUZ) e.luz[c] = mundo[c].slice(0, mundo.N);
  }
  if (mundo.suelo !== null) e.suelo = estadoDeSuelo(mundo); // experimento 30
  if (mundo.recursos !== null) e.recursos = estadoDeRecursos(mundo); // experimento 29
  return e;
}

/** Reconstruye un mundo a partir de su estado. */
export function mundoDeEstado(e) {
  const mundo = crearMundo(e.p, e.semilla);
  mundo.t = e.t;
  mundo.N = e.N;
  mundo.diaVisto = e.diaVisto;
  if (e.finArranque) mundo.finArranque = e.finArranque.slice(); // no lo traen los archivos anteriores
  mundo.cont = { ...mundo.cont, ...e.cont };
  mundo.azar.set(e.azar);
  if (e.arranque) mundo.arranque = { ...mundo.arranque, ...e.arranque }; // un archivo anterior no lo trae
  if (e.armas) restaurarArmas(mundo, e.armas, e.N); // experimento 16; un archivo anterior no lo trae
  // Un archivo anterior no trae los cambios de parámetros: no se sabe si los hubo.
  mundo.historial = e.historial ? structuredClone(e.historial) : { completo: false, cambios: [] };
  // Un archivo anterior a las especies o a la cadena trófica no trae sus campos:
  // se quedan a 0 (errantes; plantas).
  // El testigo de la velocidad se llamaba `testigo`.
  const campos = e.campos.testigoVel || !e.campos.testigo ? e.campos : { ...e.campos, testigoVel: e.campos.testigo };
  for (const c of [...CAMPOS_REALES, ...CAMPOS_ENTEROS]) if (campos[c]) mundo[c].set(campos[c]);
  // Un archivo anterior a las barreras no trae mapa: se carga sin barreras.
  if (e.barrera) {
    mundo.barrera.set(e.barrera);
    for (let c = 0; c < mundo.barrera.length; c++) {
      if (mundo.barrera[c] === 1) { mundo.rejilla[c] = -2; mundo.rejillaAnimal[c] = -2; mundo.nBarreras++; }
    }
  }
  for (let i = 0; i < mundo.N; i++) rejillaDe(mundo, mundo.nivel[i])[mundo.celda[i]] = i;
  if (mundo.trueque !== null && e.trueque) restaurarTrueque(mundo, e.trueque); // experimento 26
  // Cromosoma circular (experimento 8): letras y fundador de cada organismo.
  if (mundo.cromosoma !== null && e.cromosoma) {
    mundo.cromosoma.set(e.cromosoma);
    // Un archivo anterior al experimento 19 no trae las longitudes: todos tienen las del parámetro.
    if (e.letras) mundo.letras.set(e.letras);
    else mundo.letras.fill(mundo.p.longitudCromosoma, 0, mundo.N);
    mundo.fundador.set(e.fundador);
    mundo.nFundadores = e.nFundadores;
    if (mundo.cambiosAmbiente !== null) ponerAmbiente(mundo, cambiosDeAmbiente(mundo.p, mundo.diaVisto));
    rederivarCromosomas(mundo); // lo que sale del cromosoma y no se guarda
  }
  if (mundo.carrona !== null && e.carrona) restaurarCarrona(mundo, e.carrona); // experimento 28
  // Rutas metabólicas (experimento 17). El coste de las rutas es un derivado: se recalcula.
  if (mundo.rutasDe !== null && e.rutasDe) {
    mundo.rutasDe.set(e.rutasDe);
    mundo.sustancias.set(e.sustancias);
    mundo.fundador.set(e.fundador);
    mundo.nFundadores = e.nFundadores;
    for (let i = 0; i < mundo.N; i++) derivarRutas(mundo, i);
  }
  if (mundo.uniones !== null && e.uniones) {
    mundo.uniones.mascara.set(e.uniones);
    for (const c of ['apego', 'testigoApego', 'apegoMadre', 'nacioUnido']) mundo[c].set(e[c]);
  }
  if (mundo.parasitos !== null && e.parasitos) restaurarParasitos(mundo, e.parasitos);
  if (mundo.luz !== null && e.luz) {
    for (const c of CAMPOS_LUZ) mundo[c].set(e.luz[c]);
    for (let i = 0; i < mundo.N; i++) derivarLuz(mundo, i);
  }
  if (mundo.suelo !== null && e.suelo) restaurarSuelo(mundo, e.suelo); // experimento 30
  if (mundo.recursos !== null && e.recursos) restaurarRecursos(mundo, e.recursos); // experimento 29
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
    version: 1,
    mundo: estadoDeMundo(mundo),
    registro: registro ? registro.estado() : null,
  });
}

/** ArrayBuffer → { mundo, registro }. */
export function cargarSimulacion(buffer) {
  const datos = desempaquetar(buffer);
  if (datos.version !== 1) throw new Error('Versión de archivo no reconocida.');
  const mundo = mundoDeEstado(datos.mundo);
  const registro = datos.registro ? Registro.deEstado(mundo, datos.registro) : new Registro(mundo);
  return { mundo, registro };
}
