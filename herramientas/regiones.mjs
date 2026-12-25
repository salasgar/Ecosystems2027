// Mide un ecosistema por regiones (experimento 5: barreras geográficas). Ejecuta varias
// semillas en paralelo, una disposición de barreras cada vez, y cada pocos días mide el
// tablero entero y cada región: cuántas estrategias conviven y cuánto se separan unas
// regiones de otras en los genes (y en sus testigos, que no hacen nada y miden la deriva).
//
//   node herramientas/regiones.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 40] [--muestra 30] [--hilos N] [--lados 16] [--salida carpeta/nombre]
//        [--barreras mapa.txt|mapa-s{s}.txt|ninguna] [--estado carpeta] [--limite-minutos N]
//        [clave=valor ...]
//
//   --lados     lado de las cuadrículas con que se miden las regiones (lista). Con barreras, el de su
//               cuadrícula; en el control (--barreras ninguna) se miden las mismas simulaciones con
//               cada división, p. ej. 32,16,8. Los organismos en sitio de pared (región −1) no cuentan
//               en ninguna medida, tampoco en el control.
//   --barreras  si lleva «{s}», se cambia por la semilla (barreras/r16-h08-s{s}.txt): un mapa por semilla.
//   --salida    escribe <salida>.csv (una fila por semilla, muestra y lado) y <salida>.txt (resumen).
//               Sin ella, el resumen va a la salida estándar.
//   --estado    carpeta donde guardar el mundo de cada semilla cuando la corrida se para por tiempo.
//   --limite-minutos N   cada hilo, al acabar un año, si han pasado N minutos desde que empezó la
//               herramienta, guarda su mundo y sus muestras en --estado y termina; la herramienta
//               sale con código 3. Repetir la misma orden sigue desde ahí (con otros parámetros u
//               otro mapa que los del estado guardado, para con un error). 0 = parar tras cada año.
//
// Se muestrea cada --muestra días y al final de cada año (para el año 1, 10, 20...). Misma semilla
// y mismos parámetros dan los mismos ficheros, partidos o de un tirón.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync, readFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar, DEFINICIONES } from '../js/motor/parametros.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { regionesDeCuadricula } from '../experimentos/05-barreras-geograficas/hacer-barreras.mjs';
import { leerArgumentos, cargarBarreras, ponerBarreras, cifras as f, numeroCsv as num } from './argumentos.mjs';

// ---------------------------------------------------------------------------
// Constantes
// ---------------------------------------------------------------------------

const FOTOSINTESIS_PLANTA = 80;
const TIPOS = ['planta', 'cazador', 'acorazado', 'mixto'];
const UMBRAL_TIPO = 0.001;       // un tipo «baja» cuando es menos del 0,1 % de la población
const ANIOS_FINALES = 10;        // años sobre los que se promedian las estrategias
const ANIOS_DE_DERIVA = [1, 10, 20, 30]; // más el último
const CONTADORES = ['muertesDepredacion', 'muertesInanicion', 'muertesAzar'];

/** Genes de los que se mide la separación: [nombre, campo del mundo, ¿logaritmo?]. */
const GENES = [
  ['vel', 'vel', false], ['cap', 'cap', true], ['umbral', 'umbral', true], ['reserva', 'reserva', true],
  ['ataque', 'ataque', false], ['defensa', 'defensa', false],
];
const TESTIGOS = [
  ['testVel', 'testigoVel', false], ['testCap', 'testigoCap', true],
  ['testUmbral', 'testigoUmbral', true], ['testReserva', 'testigoReserva', true],
];
const SEPARADOS = [...GENES, ...TESTIGOS];
/** Solo con dos tipos de ataque; van en columnas aparte, al final del CSV. */
const GENES_DOS = [['ataque2', 'ataque2', false], ['defensa2', 'defensa2', false]];

// ---------------------------------------------------------------------------
// Medidas (funciones puras, exportadas para las pruebas)
// ---------------------------------------------------------------------------

/**
 * Tipo de un organismo según su reparto (a, fo, d): 0 planta (F ≥ 80), 1 cazador (A la mayor; gana A
 * en un empate), 2 acorazado (D la mayor; gana D frente a F), 3 mixto. Copia de `tipoDe` de
 * herramientas/capacidades.mjs, que no se exporta: si allí cambia, cambiarlo aquí. Con dos tipos de
 * ataque, `medir` le pasa la suma de los dos ataques y la de las dos defensas (capacidades.mjs, solo el primero).
 */
export function tipoDe(a, fo, d) {
  if (fo >= FOTOSINTESIS_PLANTA) return 0;
  if (a >= d && a >= fo) return 1;
  if (d > a && d >= fo) return 2;
  return 3;
}

/** Número efectivo de clases: exp de la entropía de Shannon (k clases iguales dan k; ninguna, NaN). */
export function numeroEfectivo(cuentas) {
  let total = 0;
  for (const c of cuentas) total += c;
  if (total === 0) return NaN;
  let h = 0;
  for (const c of cuentas) if (c > 0) h -= (c / total) * Math.log(c / total);
  return Math.exp(h);
}

/**
 * Separación entre regiones: la parte de la varianza que está entre regiones (componentes de la
 * varianza de un ANOVA de un factor). `valores[i]` y `region[i]` son el dato y la región (0..nRegiones−1,
 * o negativa si no cuenta) del organismo i, para los `n` primeros. Con R regiones no vacías, n_r
 * organismos en cada una y N en total:
 *   MSd = SSdentro / (N − R)   MSe = SSentre / (R − 1)   n0 = (N − Σn_r²/N) / (R − 1)
 *   s² = max(0, (MSe − MSd) / n0)   separación = s² / (s² + MSd)
 * NaN si R < 2, si N = R, si algún valor no es finito o si no hay ninguna varianza.
 */
export function separacion(valores, region, nRegiones, n = valores.length) {
  const cuenta = new Float64Array(nRegiones);
  const suma = new Float64Array(nRegiones);
  let N = 0;
  let total = 0;
  for (let i = 0; i < n; i++) {
    const r = region[i];
    if (r < 0) continue;
    const v = valores[i];
    if (!Number.isFinite(v)) return NaN;
    cuenta[r]++; suma[r] += v; N++; total += v;
  }
  let R = 0;
  let sumaCuadrados = 0;
  for (let r = 0; r < nRegiones; r++) if (cuenta[r] > 0) { R++; sumaCuadrados += cuenta[r] * cuenta[r]; }
  if (R < 2 || N - R <= 0) return NaN;
  const gran = total / N;
  let ssEntre = 0;
  for (let r = 0; r < nRegiones; r++) if (cuenta[r] > 0) ssEntre += cuenta[r] * (suma[r] / cuenta[r] - gran) ** 2;
  let ssDentro = 0;
  for (let i = 0; i < n; i++) {
    const r = region[i];
    if (r >= 0) ssDentro += (valores[i] - suma[r] / cuenta[r]) ** 2;
  }
  const msd = ssDentro / (N - R);
  const mse = ssEntre / (R - 1);
  const n0 = (N - sumaCuadrados / N) / (R - 1);
  const s2 = Math.max(0, (mse - msd) / n0);
  return s2 + msd > 0 ? s2 / (s2 + msd) : NaN;
}

/**
 * Clase de estrategia de cada organismo (los `n` primeros). Con un tipo de ataque, tramos de 10
 * unidades de ataque y de defensa; con dos, tramos de 20 de ataque, defensa, ataque2 y defensa2.
 * El 100 va en el último tramo. Devuelve { clase: Int32Array, nClases }.
 */
export function clasesDeEstrategia(mundo, n = mundo.N) {
  const dos = mundo.p.tiposAtaque === 'dos';
  const ancho = dos ? 20 : 10;
  const tramos = 100 / ancho;
  const tramo = (v) => Math.min(tramos - 1, Math.floor(v / ancho));
  const clase = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    let c = tramo(mundo.ataque[i]) * tramos + tramo(mundo.defensa[i]);
    if (dos) c = (c * tramos + tramo(mundo.ataque2[i])) * tramos + tramo(mundo.defensa2[i]);
    clase[i] = c;
  }
  return { clase, nClases: dos ? tramos ** 4 : tramos ** 2 };
}

/** Número efectivo de estrategias en el tablero y por región (la media de las entropías ponderada por organismos). */
export function estrategias(clase, nClases, region, nRegiones, n = clase.length) {
  const tablero = new Float64Array(nClases);
  const porRegion = new Float64Array(nRegiones * nClases);
  const enRegion = new Float64Array(nRegiones);
  let N = 0;
  for (let i = 0; i < n; i++) {
    const r = region[i];
    if (r < 0) continue;
    tablero[clase[i]]++; porRegion[r * nClases + clase[i]]++; enRegion[r]++; N++;
  }
  let h = 0;
  for (let r = 0; r < nRegiones; r++) {
    if (enRegion[r] === 0) continue;
    let hr = 0;
    for (let c = 0; c < nClases; c++) {
      const v = porRegion[r * nClases + c];
      if (v > 0) hr -= (v / enRegion[r]) * Math.log(v / enRegion[r]);
    }
    h += (enRegion[r] / N) * hr;
  }
  return { tablero: numeroEfectivo(tablero), region: N > 0 ? Math.exp(h) : NaN, organismos: N };
}

const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);

/** Región de cada organismo (los `n` primeros) para unas regiones por casilla. */
export function regionDeOrganismos(mundo, regionDeCasilla, n = mundo.N) {
  const r = new Int32Array(n);
  for (let i = 0; i < n; i++) r[i] = regionDeCasilla[mundo.celda[i]];
  return r;
}

/**
 * Una muestra: lo del tablero entero y, por cada división en regiones (`divisiones` = [{ lado, region, total }]),
 * lo de las regiones. `dif` son las muertes desde la muestra anterior.
 */
export function medir(mundo, divisiones, dia, dif, diasIntervalo) {
  const N = mundo.N;
  const A = mundo.p.diasPorAnio;
  const dos = mundo.p.tiposAtaque === 'dos';
  const separados = dos ? [...SEPARADOS, ...GENES_DOS] : SEPARADOS;
  const tipos = [0, 0, 0, 0];
  let sa = 0, sf = 0, sd = 0, sa2 = 0, sd2 = 0;
  for (let i = 0; i < N; i++) {
    sa += mundo.ataque[i]; sf += mundo.fotosintesis[i]; sd += mundo.defensa[i];
    let a = mundo.ataque[i], d = mundo.defensa[i];
    if (dos) { sa2 += mundo.ataque2[i]; sd2 += mundo.defensa2[i]; a += mundo.ataque2[i]; d += mundo.defensa2[i]; }
    tipos[tipoDe(a, mundo.fotosintesis[i], d)]++;
  }
  const datos = {};
  for (const [nombre, campo, logaritmo] of separados) {
    const v = new Float64Array(N);
    for (let i = 0; i < N; i++) v[i] = logaritmo ? Math.log(mundo[campo][i]) : mundo[campo][i];
    datos[nombre] = v;
  }
  const { clase, nClases } = clasesDeEstrategia(mundo, N);
  const lados = divisiones.map(({ lado, region, total }) => {
    const r = regionDeOrganismos(mundo, region, N);
    const e = estrategias(clase, nClases, r, total, N);
    const seps = {};
    for (const [nombre] of separados) seps[nombre] = separacion(datos[nombre], r, total, N);
    seps.testMedia = media(TESTIGOS.map(([nombre]) => seps[nombre]).filter(Number.isFinite));
    if (TESTIGOS.some(([nombre]) => !Number.isFinite(seps[nombre]))) seps.testMedia = NaN;
    return { lado, regiones: total, enRegiones: e.organismos, estrategiasTablero: e.tablero, estrategiasRegion: e.region, sep: seps };
  });
  return {
    dia, anio: dia / A, N, A: N ? sa / N : NaN, F: N ? sf / N : NaN, D: N ? sd / N : NaN,
    ...(dos ? { A2: N ? sa2 / N : NaN, D2: N ? sd2 / N : NaN } : {}),
    tipos: tipos.map((t) => (N > 0 ? t / N : NaN)),
    depredacion: dif.muertesDepredacion, inanicion: dif.muertesInanicion, azar: dif.muertesAzar,
    diasIntervalo, lados,
  };
}

// ---------------------------------------------------------------------------
// Estado en disco (parar y seguir)
// ---------------------------------------------------------------------------

/** JSON no guarda NaN (lo escribe como null): al leer se vuelve a NaN. */
function nulosANaN(x) {
  if (x === null) return NaN;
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

function simular({ parametros, semilla, anios, muestra, lados, barreras, estado, limite, huella }) {
  const rutaJson = estado ? join(estado, `s${semilla}.json`) : null;
  const rutaMundo = estado ? join(estado, `s${semilla}.eco`) : null;
  let mundo = null;
  let seguimiento = { dia: 0, muestras: [], previo: null, nPrevio: 0, diaPrevio: 0, extincion: null, completa: false };

  if (rutaJson && existsSync(rutaJson)) {
    const guardado = JSON.parse(readFileSync(rutaJson, 'utf8'));
    if (guardado.huella !== huella) {
      throw new Error(`El estado de ${rutaJson} es de otros parámetros u otro mapa de barreras. Usa otra carpeta de --estado o ponla en la papelera.`);
    }
    seguimiento = { ...guardado.seguimiento, muestras: nulosANaN(guardado.seguimiento.muestras) };
    if (!seguimiento.completa) {
      mundo = cargarSimulacion(aBuffer(readFileSync(rutaMundo))).mundo;
      if (mundo.t !== seguimiento.dia * mundo.p.ciclosPorDia) throw new Error(`${rutaMundo} no coincide con ${rutaJson}: están a medio escribir.`);
    }
  }
  const mundoInicial = mundo === null;
  if (mundoInicial && !seguimiento.completa) {
    mundo = crearMundo(parametros, semilla);
    ponerBarreras(mundo, barreras);
    sembrar(mundo);
  }
  const p = mundo ? mundo.p : validar(parametros);
  const A = p.diasPorAnio;
  const D = p.ciclosPorDia;
  const totalDias = anios * A;

  if (!seguimiento.completa) {
    const divisiones = lados.map((lado) => ({ lado, ...regionesDeCuadricula(p.columnas, p.filas, lado) }));
    if (mundoInicial) seguimiento.previo = Object.fromEntries(CONTADORES.map((c) => [c, mundo.cont[c] ?? 0]));
    const guardar = () => {
      mkdirSync(estado, { recursive: true });
      escribirAtomico(rutaMundo, Buffer.from(guardarSimulacion(mundo, null)));
      escribirAtomico(rutaJson, JSON.stringify({ huella, seguimiento }));
    };
    for (let dia = seguimiento.dia + 1; dia <= totalDias; dia++) {
      avanzar(mundo, D);
      seguimiento.dia = dia;
      // Con el arranque activo, quedarse sin nadie no es una extinción: se repone al día siguiente.
      if (mundo.N === 0 && !mundo.arranque.activo) seguimiento.extincion = dia;
      const finAnio = dia % A === 0;
      if (dia % muestra === 0 || finAnio || dia === totalDias || seguimiento.extincion !== null) {
        const dif = {};
        for (const c of CONTADORES) { const v = mundo.cont[c] ?? 0; dif[c] = v - seguimiento.previo[c]; seguimiento.previo[c] = v; }
        seguimiento.muestras.push(medir(mundo, divisiones, dia, dif, dia - seguimiento.diaPrevio));
        seguimiento.diaPrevio = dia;
      }
      if (finAnio || dia === totalDias || seguimiento.extincion !== null) {
        const ultima = seguimiento.muestras.at(-1);
        parentPort.postMessage({ tipo: 'anio', semilla, anio: dia / A, N: mundo.N, A: ultima.A, F: ultima.F, D: ultima.D, depredacion: ultima.depredacion });
      }
      if (seguimiento.extincion !== null || dia === totalDias) { seguimiento.completa = true; break; }
      if (finAnio && limite !== null && Date.now() >= limite) break;
    }
    if (estado) guardar();
  } else if (estado === null) {
    throw new Error('Estado completo sin carpeta de estado.');
  }
  parentPort.postMessage({ tipo: 'fin', semilla, completa: seguimiento.completa, dia: seguimiento.dia, extincion: seguimiento.extincion,
    muestras: seguimiento.completa ? seguimiento.muestras : null });
}

// ---------------------------------------------------------------------------
// Resultados (hilo principal)
// ---------------------------------------------------------------------------

const COLUMNAS_SEP = SEPARADOS.map(([n]) => n);

/** Una fila de CSV por semilla, muestra y lado. `dos`: con las columnas del segundo tipo de ataque. */
export function filaCsv(semilla, barreras, m, l, dos = false) {
  return [
    semilla, m.dia, num(m.anio), l.lado, barreras, l.regiones, m.N, l.enRegiones,
    num(m.A), num(m.F), num(m.D), ...m.tipos.map(num),
    m.depredacion, m.inanicion, m.azar, m.diasIntervalo,
    num(l.estrategiasTablero), num(l.estrategiasRegion),
    ...COLUMNAS_SEP.map((n) => num(l.sep[n])), num(l.sep.testMedia),
    ...(dos ? [num(m.A2), num(m.D2), ...GENES_DOS.map(([n]) => num(l.sep[n]))] : []),
  ].join(';');
}

export const CABECERA_CSV = [
  'semilla', 'dia', 'anio', 'lado', 'barreras', 'regiones', 'organismos', 'organismosEnRegiones',
  'A', 'F', 'D', ...TIPOS.map((t) => `tipo_${t}`),
  'muertesDepredacion', 'muertesInanicion', 'muertesAzar', 'diasIntervalo',
  'estrategiasTablero', 'estrategiasRegion', ...COLUMNAS_SEP.map((n) => `sep_${n}`), 'sep_testMedia',
].join(';');
const CABECERA_DOS = ['A2', 'D2', ...GENES_DOS.map(([n]) => `sep_${n}`)].join(';');

/** Año en que el tipo baja de UMBRAL_TIPO y ya no vuelve a superarlo: '—' si al final sigue por encima. */
export function anioDeBaja(muestras, tipo) {
  let ultimoAlto = -1;
  muestras.forEach((m, k) => { if (m.tipos[tipo] >= UMBRAL_TIPO) ultimoAlto = k; });
  if (ultimoAlto === muestras.length - 1) return '—';
  return f(muestras[ultimoAlto + 1].anio);
}

function informe({ semillas, resultados, barrerasDe, opciones, p, extinciones }) {
  const { anios, muestra, lados } = opciones;
  const genes = p.tiposAtaque === 'dos' ? [...GENES, ...GENES_DOS] : GENES;
  const cambiados = DEFINICIONES.filter((d) => p[d.clave] !== d.defecto).map((d) => `${d.clave}=${p[d.clave]}`);
  const lineas = [
    `# Mide por regiones: ${semillas.length} semillas, ${anios} años, muestra cada ${muestra} días, lados ${lados.join(',')}`,
    `# Parámetros distintos de los de por defecto: ${cambiados.join(' ')}`,
    '',
  ];
  const desde = anios - ANIOS_FINALES;
  for (const s of semillas) {
    const muestras = resultados.get(s);
    const ultima = muestras.at(-1);
    lineas.push(`Semilla ${s} · barreras: ${barrerasDe.get(s)} · ${muestras.length} muestras, hasta el año ${f(ultima.anio)}${extinciones.get(s) !== null ? ` (EXTINCIÓN en el día ${extinciones.get(s)})` : ''}`);
    lineas.push(`  año en que baja del ${f(100 * UMBRAL_TIPO)} % y no vuelve a superarlo: ${TIPOS.map((t, k) => `${t} ${anioDeBaja(muestras, k)}`).join(' · ')}`);
    const finales = muestras.filter((m) => m.anio > desde);
    lados.forEach((lado, k) => {
      lineas.push(`  lado ${lado} (${ultima.lados[k].regiones} regiones)`);
      lineas.push(`    estrategias, media de los últimos ${ANIOS_FINALES} años: tablero ${f(media(finales.map((m) => m.lados[k].estrategiasTablero)))} · por región ${f(media(finales.map((m) => m.lados[k].estrategiasRegion)))}`);
      const anios5 = [...new Set([...ANIOS_DE_DERIVA.filter((a) => a < ultima.anio), Math.round(ultima.anio * 1000) / 1000])];
      lineas.push(`    separación entre regiones, año:  ${anios5.map((a) => String(f(a)).padStart(7)).join('')}`);
      const filaDe = (nombre) => anios5.map((a) => {
        const m = muestras.find((x) => Math.abs(x.anio - a) < 1e-9) ?? muestras.at(-1);
        return String(f(m.lados[k].sep[nombre], 2)).padStart(7);
      }).join('');
      for (const [nombre] of TESTIGOS) lineas.push(`      ${nombre.padEnd(12)}${filaDe(nombre)}`);
      lineas.push(`      ${'testigos'.padEnd(12)}${filaDe('testMedia')}   (media de los cuatro)`);
      for (const [nombre] of genes) lineas.push(`      ${nombre.padEnd(12)}${filaDe(nombre)}`);
    });
    lineas.push('');
  }
  return lineas.join('\n');
}

// ---------------------------------------------------------------------------
// Programa principal
// ---------------------------------------------------------------------------

async function principal() {
  const argv = process.argv.slice(2);
  // `leerArgumentos` lee un solo fichero de barreras: el de «{s}» se resuelve aquí.
  let plantilla = null;
  const i = argv.indexOf('--barreras');
  if (i >= 0 && argv[i + 1]?.includes('{s}')) { plantilla = argv[i + 1]; argv[i + 1] = 'ninguna'; }
  const { parametros, opciones, barreras } = leerArgumentos(argv, {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 40,
    muestra: 30,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
    lados: [16],
    salida: null,
    estado: null,
    'limite-minutos': null,
  });
  const { anios, muestra, hilos, lados, salida, estado } = opciones;
  const semillas = [...opciones.semillas].sort((a, b) => a - b);
  const minutos = opciones['limite-minutos'];
  if (minutos !== null && !estado) { console.error('--limite-minutos necesita --estado <carpeta>.'); process.exit(1); }
  const limite = minutos === null ? null : Date.now() + minutos * 60000;
  const p = validar(parametros);
  for (const lado of lados) if (!(lado >= 1)) { console.error(`Lado no válido: ${lado}`); process.exit(1); }

  const mapas = new Map(semillas.map((s) => [s, plantilla ? cargarBarreras(plantilla.replaceAll('{s}', String(s)), parametros) : barreras]));
  const nombre = (s) => mapas.get(s)?.archivo ?? 'ninguna';
  const huellaDe = (s) => createHash('sha1').update(JSON.stringify({ p, semilla: s, anios, muestra, lados, barreras: mapas.get(s)?.texto ?? null })).digest('hex');

  const resultados = new Map();
  const extinciones = new Map();
  const parciales = new Map();
  console.error(`# ${semillas.length} semillas, ${anios} años, lados ${lados.join(',')}, ${hilos} hilos${estado ? `, estado en ${estado}` : ''}`);
  console.error(['semilla', 'año', 'N', 'A', 'F', 'D', 'depredación'].map((t, k) => t.padStart(k < 3 ? 7 : 8)).join(' '));

  let siguiente = 0;
  let avanzados = 0;
  await new Promise((resolver) => {
    let activos = 0;
    const lanzar = () => {
      // Pasado el tiempo no se empieza ninguna semilla nueva si alguna ya ha avanzado (así cada tanda avanza siempre).
      if (siguiente >= semillas.length || (limite !== null && Date.now() >= limite && avanzados > 0)) { if (activos === 0) resolver(); return; }
      const semilla = semillas[siguiente++];
      activos++;
      const hilo = new Worker(fileURLToPath(import.meta.url), {
        workerData: { parametros, semilla, anios, muestra, lados, barreras: mapas.get(semilla)?.texto ?? null, estado, limite, huella: huellaDe(semilla) },
      });
      hilo.on('message', (m) => {
        if (m.tipo === 'fin') {
          if (m.completa) { resultados.set(m.semilla, m.muestras); extinciones.set(m.semilla, m.extincion); }
          else parciales.set(m.semilla, m.dia);
        } else {
          avanzados++;
          console.error([String(m.semilla).padStart(7), f(m.anio).padStart(7), String(m.N).padStart(7),
            f(m.A).padStart(8), f(m.F).padStart(8), f(m.D).padStart(8), String(m.depredacion).padStart(8)].join(' '));
        }
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
      hilo.once('exit', () => { activos--; lanzar(); });
    };
    for (let h = 0; h < hilos; h++) lanzar();
  });

  const pendientes = semillas.filter((s) => !resultados.has(s));
  if (pendientes.length > 0) {
    const A = p.diasPorAnio;
    console.error(`Parado por el límite de tiempo. Sin acabar: ${pendientes.map((s) => (parciales.has(s)
      ? `semilla ${s} en el año ${Math.floor(parciales.get(s) / A)} de ${anios}` : `semilla ${s} sin empezar`)).join('; ')}. Repite la misma orden para seguir.`);
    process.exit(3);
  }

  const texto = informe({ semillas, resultados, barrerasDe: new Map(semillas.map((s) => [s, nombre(s)])), opciones, p, extinciones });
  if (salida) {
    mkdirSync(dirname(resolve(salida)), { recursive: true });
    const dos = p.tiposAtaque === 'dos';
    const filas = [dos ? `${CABECERA_CSV};${CABECERA_DOS}` : CABECERA_CSV];
    for (const s of semillas) for (const m of resultados.get(s)) for (const l of m.lados) filas.push(filaCsv(s, nombre(s), m, l, dos));
    writeFileSync(`${salida}.csv`, `${filas.join('\n')}\n`);
    writeFileSync(`${salida}.txt`, `${texto}\n`);
    console.error(`Escrito ${salida}.csv y ${salida}.txt`);
  } else {
    console.log(texto);
  }
}

if (!isMainThread) {
  simular(workerData);
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await principal();
}
