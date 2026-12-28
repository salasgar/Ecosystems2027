// Biblioteca común de las herramientas que simulan varias semillas y se pueden parar y seguir.
//
// Las sesiones automáticas no pueden dejar nada en segundo plano y una orden en primer plano dura
// diez minutos como mucho. Esta biblioteca da lo que necesita cualquier herramienta de medida:
//
//   - un hilo por semilla (`--hilos`);
//   - `--limite-minutos N` y `--estado <carpeta>`: cada hilo, al acabar un año simulado, si han pasado
//     N minutos desde que empezó la herramienta, guarda su estado y termina; la herramienta sale con
//     código 3. Repetir la misma orden sigue por donde iba. Con 0 se para tras cada año;
//   - `--parar-en A`: las semillas acaban en el año A en vez de en el de `--anios`; el estado queda
//     guardado, así que quitar la opción sigue desde ahí;
//   - una huella (hash) de los parámetros, la semilla, los años y las opciones que la herramienta
//     declare: un estado de otra huella es un error (código 1);
//   - el rastro de linaje y el seguimiento de vida del motor, que `guardarSimulacion` no guarda;
//   - los antepasados (`marcarAntepasados`, `antepasadoDe`) sobre ese rastro;
//   - `Acumulado`: un fichero de texto que crece (filas de un CSV) y que al reanudar se recorta a lo
//     que había al guardar, para que un corte a mitad no deje filas repetidas.
//
// Cómo la usa una herramienta (la misma pasa a ser el programa y el código de los hilos):
//
//   const HOOKS = {
//     datosIniciales: (mundo, trabajo) => ({ filas: 0 }),       // lo que se guarda con el mundo
//     preparar: (mundo, datos, trabajo) => {},                  // tras crear o cargar el mundo
//     alDia: (mundo, dia, datos, { finAnio, ultimo, extinto, acum, trabajo }) => acum.filas.anadir('...\n'),
//   };
//   if (!isMainThread) correrHilo(workerData, HOOKS);
//   else {
//     const r = await correr({ archivo: fileURLToPath(import.meta.url), semillas, hilos, anios,
//       pararEn, estado, limiteMinutos, parametros, opciones: { lo que cambia el resultado },
//       trabajo: { lo que necesitan los hooks }, acumulados: ['filas'], alProgreso });
//     if (r.pendientes.length) { console.error(mensajePendientes(r, anios)); process.exit(3); }
//     // r.resultados: Map semilla → { estado, dia, extincion, datos, textos, segundosPorAnio }
//   }
//
// Misma orden, partida o de un tirón, da los mismos ficheros: todo lo que sale de aquí es una función
// del estado guardado, que se escribe a un fichero temporal y se renombra.

import { Worker, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, truncateSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

import { crearMundo, sembrar, activarRastro, activarSeguimiento } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import { estadoDeMundo, mundoDeEstado, empaquetar, desempaquetar } from '../js/motor/serializar.js';

const FORMATO = 'reanudable-1';
const MAX_RASTRO = 32767; // el rastro es un Int16Array

/** Huella de cualquier objeto serializable en JSON. */
export function huellaDe(objeto) {
  return createHash('sha1').update(JSON.stringify(objeto)).digest('hex');
}

/** Hilos por defecto: los núcleos menos dos, entre 1 y 6. */
export function hilosPorDefecto() {
  return Math.max(1, Math.min(availableParallelism() - 2, 6));
}

// ---------------------------------------------------------------------------
// Antepasados
// ---------------------------------------------------------------------------

/**
 * Escribe en la ranura `ranura` del rastro de cada organismo vivo su propio índice. Las crías heredan el
 * rastro tal cual, así que después cada vivo sabe cuál era su antepasado (o él mismo) en este instante.
 */
export function marcarAntepasados(mundo, ranura) {
  if (!mundo.rastro) throw new Error('Los antepasados necesitan el rastro de linaje (activarRastro).');
  if (mundo.capacidad > MAX_RASTRO) {
    throw new Error(`El rastro es un Int16Array y no guarda índices de más de ${MAX_RASTRO}: la capacidad del mundo es ${mundo.capacidad}. Usa un tablero más pequeño.`);
  }
  if (!(ranura >= 0 && ranura < mundo.rastroLargo)) throw new Error(`Ranura ${ranura} fuera del rastro (largo ${mundo.rastroLargo}).`);
  const { rastro, rastroLargo, N } = mundo;
  for (let i = 0; i < N; i++) rastro[i * rastroLargo + ranura] = i;
}

/** Índice (en el instante de la marca) del antepasado del organismo `i`; −1 si su línea no estaba marcada. */
export function antepasadoDe(mundo, i, ranura) {
  return mundo.rastro[i * mundo.rastroLargo + ranura];
}

// ---------------------------------------------------------------------------
// Ficheros que crecen
// ---------------------------------------------------------------------------

/** Texto que se va añadiendo, en un fichero (o en memoria, sin ruta) y recortable al reanudar. */
export class Acumulado {
  constructor(ruta = null) {
    this.ruta = ruta;
    this.pendiente = '';
    this.memoria = '';
  }
  anadir(texto) { this.pendiente += texto; }
  /** Pasa lo pendiente al fichero y devuelve cuánto mide ahora (bytes; caracteres en memoria). */
  volcar() {
    if (this.ruta === null) { this.memoria += this.pendiente; this.pendiente = ''; return this.memoria.length; }
    if (this.pendiente) appendFileSync(this.ruta, this.pendiente);
    this.pendiente = '';
    return existsSync(this.ruta) ? statSync(this.ruta).size : 0;
  }
  /** Vuelve a lo que había cuando se guardó (`bytes`). */
  recortar(bytes) {
    this.pendiente = '';
    if (this.ruta === null) { this.memoria = this.memoria.slice(0, bytes); return; }
    if (!existsSync(this.ruta)) writeFileSync(this.ruta, '');
    truncateSync(this.ruta, bytes);
  }
  leer() { this.volcar(); return this.ruta === null ? this.memoria : readFileSync(this.ruta, 'utf8'); }
}

// ---------------------------------------------------------------------------
// Estado en disco
// ---------------------------------------------------------------------------

/** JSON guarda NaN como null: al leer, los null de los datos vuelven a NaN (los datos no usan null). */
function nulosANaN(x) {
  if (x === null) return NaN;
  if (ArrayBuffer.isView(x)) return x;
  if (Array.isArray(x)) return x.map(nulosANaN);
  if (typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, nulosANaN(v)]));
  return x;
}

function escribirAtomico(ruta, contenido) {
  const tmp = `${ruta}.tmp`;
  writeFileSync(tmp, contenido);
  renameSync(tmp, ruta);
}

const aBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);

// ---------------------------------------------------------------------------
// Hilo de trabajo: una semilla
// ---------------------------------------------------------------------------

/**
 * Simula una semilla y devuelve { estado, dia, extincion, datos, textos, segundosPorAnio, mundo }, con
 * `estado` = 'completa' (llegó a `anios` o se extinguió), 'parada' (llegó a `pararEn`) o 'tiempo'
 * (se pasó el límite; guardada para seguir). `trabajo`: { parametros, semilla, anios, pararEn, estado,
 * limite, huella, rastro, vida, acumulados, … lo que necesiten los hooks }. `enviar` recibe los avisos
 * de cada año ({ tipo: 'anio', semilla, anio, N }); por defecto, al hilo principal.
 */
export function simularSemilla(trabajo, hooks, enviar = (m) => parentPort.postMessage(m)) {
  const { parametros, semilla, anios, pararEn = null, estado = null, limite = null, huella, rastro = 0, vida = false, acumulados = [] } = trabajo;
  const ruta = estado ? join(estado, `s${semilla}.eco`) : null;
  if (estado) mkdirSync(estado, { recursive: true });
  const acum = Object.fromEntries(acumulados.map((nombre) => [nombre, new Acumulado(estado ? join(estado, `s${semilla}.${nombre}`) : null)]));
  const leerAcumulados = () => Object.fromEntries(acumulados.map((nombre) => [nombre, acum[nombre].leer()]));

  let guardado = null;
  if (ruta && existsSync(ruta)) {
    guardado = desempaquetar(aBuffer(readFileSync(ruta)));
    if (guardado.formato !== FORMATO || guardado.huella !== huella) {
      throw new Error(`El estado de ${ruta} es de otros parámetros, semillas, años u opciones. Usa otra carpeta de --estado o ponla en la papelera.`);
    }
  }
  const p = validar(parametros);
  const A = p.diasPorAnio;
  const D = p.ciclosPorDia;
  const totalDias = anios * A;
  const metaDias = Math.min(pararEn ?? anios, anios) * A;

  if (guardado && guardado.completa) {
    return { estado: 'completa', dia: guardado.dia, extincion: guardado.extincion, datos: nulosANaN(guardado.datos),
      textos: leerAcumulados(), segundosPorAnio: nulosANaN(guardado.segundosPorAnio), mundo: null };
  }
  if (guardado && guardado.dia > metaDias) {
    throw new Error(`La semilla ${semilla} ya va por el año ${guardado.dia / A}, más allá de --parar-en ${pararEn}.`);
  }

  let mundo;
  let dia = 0;
  let datos;
  let segundosPorAnio = [];
  if (guardado) {
    mundo = mundoDeEstado(guardado.mundo);
    dia = guardado.dia;
    datos = nulosANaN(guardado.datos);
    segundosPorAnio = nulosANaN(guardado.segundosPorAnio);
    if (rastro > 0) { activarRastro(mundo, rastro); mundo.rastro.set(guardado.rastro); }
    if (vida) { activarSeguimiento(mundo, null); mundo.vida.set(guardado.vida); }
    for (const nombre of acumulados) acum[nombre].recortar(guardado.acumulados[nombre]);
  } else {
    mundo = crearMundo(parametros, semilla);
    sembrar(mundo);
    if (rastro > 0) activarRastro(mundo, rastro);
    if (vida) activarSeguimiento(mundo, null);
    datos = hooks.datosIniciales(mundo, trabajo);
    for (const nombre of acumulados) acum[nombre].recortar(0);
  }
  if (rastro > 0 && mundo.capacidad > MAX_RASTRO) {
    throw new Error(`El rastro es un Int16Array: la capacidad del mundo (${mundo.capacidad}) pasa de ${MAX_RASTRO}. Usa un tablero más pequeño.`);
  }
  hooks.preparar(mundo, datos, trabajo);

  const guardar = (completa, extincion) => {
    if (!ruta) return;
    mkdirSync(estado, { recursive: true });
    const bytes = Object.fromEntries(acumulados.map((nombre) => [nombre, acum[nombre].volcar()]));
    const cuerpo = { formato: FORMATO, huella, dia, completa, extincion, datos, segundosPorAnio, acumulados: bytes };
    if (!completa) {
      cuerpo.mundo = estadoDeMundo(mundo);
      if (rastro > 0) cuerpo.rastro = mundo.rastro;
      if (vida) cuerpo.vida = mundo.vida;
    }
    escribirAtomico(ruta, Buffer.from(empaquetar(cuerpo)));
  };

  let final = null;
  let extincion = null;
  let inicioAnio = Date.now();
  if (dia >= metaDias && dia > 0) final = dia >= totalDias ? 'completa' : 'parada';
  for (let d = dia + 1; final === null && d <= metaDias; d++) {
    avanzar(mundo, D);
    dia = d;
    // Con el arranque activo, quedarse sin nadie no es una extinción: se repone al día siguiente.
    const extinto = mundo.N === 0 && !mundo.arranque.activo;
    const finAnio = d % A === 0;
    const ultimo = extinto || d === metaDias;
    hooks.alDia(mundo, d, datos, { finAnio, ultimo, extinto, acum, trabajo });
    if (finAnio || extinto) {
      segundosPorAnio.push((Date.now() - inicioAnio) / 1000);
      inicioAnio = Date.now();
      enviar({ tipo: 'anio', semilla, anio: d / A, N: mundo.N });
    }
    if (extinto) { extincion = d; final = 'completa'; }
    else if (d === totalDias) final = 'completa';
    else if (d === metaDias) final = 'parada';
    else if (finAnio && limite !== null && Date.now() >= limite) final = 'tiempo';
  }
  guardar(final === 'completa', extincion ?? guardado?.extincion ?? null);
  return { estado: final, dia, extincion: extincion ?? guardado?.extincion ?? null, datos, segundosPorAnio,
    textos: final === 'tiempo' ? null : leerAcumulados(), mundo };
}

/** Lo que ejecuta cada hilo: simula su semilla y avisa al principal. */
export function correrHilo(trabajo, hooks) {
  const { mundo, ...fin } = simularSemilla(trabajo, hooks);
  parentPort.postMessage({ tipo: 'fin', semilla: trabajo.semilla, ...fin });
}

// ---------------------------------------------------------------------------
// Hilo principal
// ---------------------------------------------------------------------------

/**
 * Lanza un hilo por semilla (a lo sumo `hilos` a la vez) y espera. Devuelve { resultados, pendientes,
 * paradas }: `resultados` tiene lo de las semillas acabadas o paradas con `--parar-en`; `pendientes`,
 * las que se pararon por el límite de tiempo o ni se empezaron ({ semilla, dia, datos … }, dia = null y
 * sin datos si no se empezó); `paradas`, las semillas que acabaron por `--parar-en`. Un error de un hilo termina el programa
 * con código 1.
 */
export async function correr({ archivo, semillas, hilos = hilosPorDefecto(), anios, pararEn = null, estado = null, limiteMinutos = null,
  parametros, opciones = {}, trabajo = {}, rastro = 0, vida = false, acumulados = [], alProgreso = () => {} }) {
  if (limiteMinutos !== null && !estado) { console.error('--limite-minutos necesita --estado <carpeta>.'); process.exit(1); }
  if (pararEn !== null && !(pararEn > 0)) { console.error(`--parar-en no válido: ${pararEn}`); process.exit(1); }
  if (pararEn !== null && pararEn > anios) { console.error(`--parar-en ${pararEn} pasa de --anios ${anios}.`); process.exit(1); }
  const p = validar(parametros);
  const limite = limiteMinutos === null ? null : Date.now() + limiteMinutos * 60000;
  const ordenadas = [...semillas].sort((a, b) => a - b);
  const huellaDeSemilla = (s) => huellaDe({ p, semilla: s, anios, opciones, rastro, vida });

  const resultados = new Map();
  const pendientes = new Map(ordenadas.map((s) => [s, { semilla: s, dia: null }]));
  const paradas = [];
  let siguiente = 0;
  let avanzados = 0;
  await new Promise((resolver) => {
    let activos = 0;
    const lanzar = () => {
      // Pasado el tiempo no se empieza ninguna semilla nueva si alguna ya ha avanzado (así cada tanda avanza siempre).
      if (siguiente >= ordenadas.length || (limite !== null && Date.now() >= limite && avanzados > 0)) { if (activos === 0) resolver(); return; }
      const semilla = ordenadas[siguiente++];
      activos++;
      const hilo = new Worker(archivo, {
        workerData: { ...trabajo, parametros, semilla, anios, pararEn, estado, limite, huella: huellaDeSemilla(semilla), rastro, vida, acumulados },
      });
      hilo.on('message', (m) => {
        if (m.tipo === 'fin') {
          if (m.estado === 'tiempo') pendientes.set(m.semilla, { semilla: m.semilla, dia: m.dia, estado: 'tiempo', extincion: null, datos: m.datos, segundosPorAnio: m.segundosPorAnio });
          else {
            pendientes.delete(m.semilla);
            resultados.set(m.semilla, m);
            if (m.estado === 'parada') paradas.push(m.semilla);
          }
        } else {
          avanzados++;
          alProgreso(m);
        }
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
      hilo.once('exit', () => { activos--; lanzar(); });
    };
    for (let h = 0; h < Math.max(1, hilos); h++) lanzar();
  });
  return { resultados, pendientes: [...pendientes.values()], paradas, dias: p.diasPorAnio };
}

/** Qué decir cuando la corrida se para por el límite de tiempo (y se sale con código 3). */
export function mensajePendientes(r, anios) {
  const partes = r.pendientes.map((s) => (s.dia === null ? `semilla ${s.semilla} sin empezar`
    : `semilla ${s.semilla} en el año ${Math.floor(s.dia / r.dias)} de ${anios}`));
  return `Parado por el límite de tiempo. Sin acabar: ${partes.join('; ')}. Repite la misma orden para seguir.`;
}

/** «parada anticipada en el año A de N», o null si ninguna semilla acabó por `--parar-en`. */
export function mensajeParadaAnticipada(r, pararEn, anios) {
  return r.paradas.length > 0 ? `Parada anticipada en el año ${pararEn} de ${anios}.` : null;
}
