// Cromosoma circular (experimento 8): ¿se enciende la vida sola a partir de
// cromosomas al azar? Ejecuta varias semillas en paralelo y saca un informe:
// cuándo nace el primer organismo, cuándo acaba el arranque, cuántos organismos
// hubo que crear, de qué fundador desciende la población y cómo cambia el nivel
// de la fotosíntesis frente al de la capacidad sin efecto.
//
//   node herramientas/cromosoma.mjs [--parametros archivo.json] [--semillas 1,2,3,4,5,6]
//        [--anios 20] [--despues -1] [--muestra 10] [--hilos N] [--salida archivo.csv] [clave=valor ...]
//
//   --anios    años simulados como mucho
//   --despues  años que sigue cada semilla después de acabar su arranque (−1: hasta el final)
//   --muestra  cada cuántos días simulados se toma una muestra
//
// Ejemplo: node herramientas/cromosoma.mjs --parametros experimentos/08-cromosoma-circular/parametros.json
//
// Los días se cuentan desde 0, como en el motor (`mundo.arranque.diaFin`).
//
// Por la salida de errores va el seguimiento (una línea por semilla y año); por
// la estándar, el informe final. Misma semilla y mismos parámetros dan el mismo
// informe: todo se ordena por semilla y nada depende del reloj.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import {
  nivelDe, posicionDe, letraAlAzar, textoDeLetras, tablaDeCodigo, probabilidadDelCodigo, nivelViable,
  distanciaGenetica, distanciaAlAzar, CIFRA_POR_NIVEL, LARGO_CODIGO, LARGO_NIVEL, NIVEL_MAXIMO, FRECUENCIAS,
} from '../js/motor/cromosoma.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

// ---------------------------------------------------------------------------
// Constantes que se pueden cambiar
// ---------------------------------------------------------------------------

const PAREJAS_DISTANCIA = 300;     // parejas de organismos con que se estima la distancia genética media
const CROMOSOMAS_REFERENCIA = 20000; // cromosomas al azar con que se calcula la referencia de la cabecera
const SEMILLA_REFERENCIA = 20270108;
const FILAS_EVOLUCION = 20;        // filas de la tabla «Evolución»

const DOS32 = 4294967296;
const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
const mediana = (v) => {
  if (!v.length) return NaN;
  const o = Float64Array.from(v).sort();
  const k = o.length >> 1;
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
};

// ---------------------------------------------------------------------------
// Medidas de una muestra (hilo de trabajo)
// ---------------------------------------------------------------------------

/**
 * Medidas del estado actual. `azar` es un generador propio de la herramienta (no
 * el del mundo: medir no cambia la simulación), para elegir las parejas con que
 * se estima la distancia genética.
 */
export function medir(mundo, azar) {
  const N = mundo.N;
  let sumaF = 0, maxF = 0, conF = 0, viables = 0;
  let sumaNe = 0, maxNe = 0, conNe = 0;
  const linajes = new Map();
  for (let i = 0; i < N; i++) {
    const nf = mundo.fotosintesis[i] / CIFRA_POR_NIVEL;
    const nn = mundo.neutra[i] / CIFRA_POR_NIVEL;
    sumaF += nf;
    if (nf > maxF) maxF = nf;
    if (nf > 0) conF++;
    if (nf > nivelViable(mundo.p, mundo.cap[i], mundo.letras[i])) viables++;
    sumaNe += nn;
    if (nn > maxNe) maxNe = nn;
    if (nn > 0) conNe++;
    linajes.set(mundo.fundador[i], (linajes.get(mundo.fundador[i]) ?? 0) + 1);
  }
  let mayor = -1;
  let cuentaMayor = 0;
  for (const [fundador, cuenta] of linajes) {
    if (cuenta > cuentaMayor || (cuenta === cuentaMayor && fundador < mayor)) { mayor = fundador; cuentaMayor = cuenta; }
  }
  let distancia = NaN;
  if (N >= 2) {
    let suma = 0;
    for (let k = 0; k < PAREJAS_DISTANCIA; k++) {
      const a = Math.floor((entero32(azar) / DOS32) * N);
      let b = Math.floor((entero32(azar) / DOS32) * (N - 1));
      if (b >= a) b++;
      suma += distanciaGenetica(mundo, a, b);
    }
    distancia = suma / PAREJAS_DISTANCIA;
  }
  return {
    N,
    nivelF: N > 0 ? sumaF / N : NaN, maxF, conF: N > 0 ? conF / N : NaN, viables: N > 0 ? viables / N : NaN,
    nivelNe: N > 0 ? sumaNe / N : NaN, maxNe, conNe: N > 0 ? conNe / N : NaN,
    fundadores: linajes.size, fundadorMayor: mayor, fraccionMayor: N > 0 ? cuentaMayor / N : NaN,
    distancia,
    nacimientos: mundo.cont.nacimientos, repuestos: mundo.cont.repuestos, clonados: mundo.cont.clonados,
    arranque: mundo.arranque.activo,
  };
}

/**
 * El gen de la fotosíntesis en la población final: el del organismo de más nivel
 * (sus 17 letras y dónde empiezan) y, letra a letra de las 13 del nivel, qué
 * fracción de los organismos que tienen el código acierta esa letra.
 */
export function genFinal(mundo) {
  const L = mundo.largoCromosoma;
  const sec = mundo.tablaCodigo.fotosintesis;
  const total = sec.length;
  const aciertos = new Array(LARGO_NIVEL).fill(0);
  let conCodigo = 0;
  let mejor = -1;
  for (let i = 0; i < mundo.N; i++) {
    if (mejor < 0 || mundo.fotosintesis[i] > mundo.fotosintesis[mejor]) mejor = i;
    const n = mundo.letras[i];
    const pos = posicionDe(mundo.cromosoma, i * L, n, sec);
    if (pos < 0) continue;
    conCodigo++;
    for (let k = LARGO_CODIGO; k < total; k++) {
      if (mundo.cromosoma[i * L + ((pos + k) % n)] === sec[k]) aciertos[k - LARGO_CODIGO]++;
    }
  }
  let letras = null;
  let posicion = -1;
  if (mejor >= 0) {
    posicion = posicionDe(mundo.cromosoma, mejor * L, mundo.letras[mejor], sec);
    if (posicion >= 0) {
      const v = new Uint8Array(total);
      for (let k = 0; k < total; k++) v[k] = mundo.cromosoma[mejor * L + ((posicion + k) % mundo.letras[mejor])];
      letras = textoDeLetras(v);
    }
  }
  return {
    letras, posicion, nivel: mejor >= 0 ? mundo.fotosintesis[mejor] / CIFRA_POR_NIVEL : NaN,
    aciertos: aciertos.map((a) => (conCodigo > 0 ? a / conCodigo : NaN)),
  };
}

/**
 * El primer organismo nacido de otro: el más antiguo de los nacidos desde el ciclo
 * `desde` (el primero del día). Los que entran ese día por la reposición también
 * llevan ese ciclo de nacimiento, así que se les distingue por la referencia de su
 * linaje: un organismo colocado tiene `yRef` igual a su propia posición, y una cría
 * hereda la de su progenitor. Devuelve su fundador y su nivel de fotosíntesis (el
 * fundador −1 si no se le encuentra, porque ya ha muerto).
 */
export function primerNacido(mundo, desde) {
  let primero = -1;
  for (let i = 0; i < mundo.N; i++) {
    if (mundo.nacimiento[i] < desde || mundo.yRef[i] === mundo.y[i]) continue;
    if (primero < 0 || mundo.nacimiento[i] < mundo.nacimiento[primero]) primero = i;
  }
  if (primero < 0) return { fundador: -1, nivel: NaN };
  return { fundador: mundo.fundador[primero], nivel: mundo.fotosintesis[primero] / CIFRA_POR_NIVEL };
}

function simular({ parametros, semilla, anios, muestra, despues }) {
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  const D = mundo.p.ciclosPorDia;
  const A = mundo.p.diasPorAnio;
  const totalDias = Math.round(anios * A);
  const azar = crearAzar((semilla ^ 0x5eed0008) >>> 0);
  // limites[k]: fundadores creados hasta el final del día k − 1 (limites[0]: los de la siembra).
  const limites = [mundo.nFundadores];
  let primerNacimiento = null;   // día del primer nacimiento, organismos creados hasta entonces y quién es el nacido
  let ultimaReposicion = 0;
  let repuestosPrevios = mundo.cont.repuestos + mundo.cont.clonados;
  let extincion = null;
  let ultima = null;
  let diasSimulados = 0;
  parentPort.postMessage({ tipo: 'muestra', semilla, dia: 0, ...medir(mundo, azar) });
  for (let dia = 0; dia < totalDias; dia++) {
    avanzar(mundo, D);
    diasSimulados = dia + 1;
    limites.push(mundo.nFundadores);
    const repuestos = mundo.cont.repuestos + mundo.cont.clonados;
    if (repuestos !== repuestosPrevios) { ultimaReposicion = dia; repuestosPrevios = repuestos; }
    if (primerNacimiento === null && mundo.cont.nacimientos > 0) primerNacimiento = { dia, creados: repuestos, ...primerNacido(mundo, dia * D) };
    if (mundo.N === 0 && !mundo.arranque.activo) extincion = dia;
    const fin = mundo.arranque.diaFin;
    const basta = despues >= 0 && fin >= 0 && dia + 1 >= fin + Math.round(despues * A);
    const ultimo = dia + 1 === totalDias || extincion !== null || basta;
    if ((dia + 1) % muestra === 0 || ultimo) {
      ultima = { tipo: 'muestra', semilla, dia: dia + 1, ...medir(mundo, azar) };
      parentPort.postMessage(ultima);
    }
    if ((dia + 1) % A === 0 || ultimo) {
      const m = ultima ?? medir(mundo, azar);
      parentPort.postMessage({ tipo: 'anio', semilla, anio: (dia + 1) / A, N: mundo.N, nivelF: m.nivelF, maxF: m.maxF,
        nivelNe: m.nivelNe, fundadores: m.fundadores, arranque: mundo.arranque.activo });
    }
    if (ultimo) break;
  }
  // Día en que se creó un fundador: el primero cuyo límite lo incluye (0, la siembra).
  const diaDeFundador = (fundador) => {
    if (fundador < 0) return NaN;
    let a = 0, b = limites.length - 1;
    while (a < b) { const c = (a + b) >> 1; if (limites[c] > fundador) b = c; else a = c + 1; }
    return Math.max(0, a - 1);
  };
  const final = medir(mundo, azar);
  parentPort.postMessage({
    tipo: 'fin', semilla, extincion, diasSimulados,
    diaFinArranque: mundo.arranque.diaFin, arranqueActivo: mundo.arranque.activo,
    primerNacimiento, ultimaReposicion,
    repuestos: mundo.cont.repuestos, clonados: mundo.cont.clonados,
    fundadorMayor: final.fundadorMayor, diaFundadorMayor: diaDeFundador(final.fundadorMayor),
    diaFundadorPrimero: primerNacimiento ? diaDeFundador(primerNacimiento.fundador) : NaN,
    fraccionPrimero: primerNacimiento && mundo.N > 0 ? cuentaDe(mundo, primerNacimiento.fundador) / mundo.N : NaN,
    gen: genFinal(mundo),
  });
}

/** Cuántos organismos vivos descienden de un fundador. */
function cuentaDe(mundo, fundador) {
  let cuenta = 0;
  for (let i = 0; i < mundo.N; i++) if (mundo.fundador[i] === fundador) cuenta++;
  return cuenta;
}

/** Referencia: lo que traen `cuantos` cromosomas al azar de L letras, para una capacidad. */
function referencia(secuencia, L, cuantos, nivelMinimo, est) {
  const crom = new Uint8Array(L);
  let conCodigo = 0, suma = 0, viables = 0;
  for (let k = 0; k < cuantos; k++) {
    for (let i = 0; i < L; i++) crom[i] = letraAlAzar(est);
    const nivel = nivelDe(crom, 0, L, secuencia);
    if (nivel > 0) { conCodigo++; suma += nivel; }
    if (nivel > nivelMinimo) viables++;
  }
  return { conCodigo: conCodigo / cuantos, nivelMedio: conCodigo > 0 ? suma / conCodigo : NaN, viables: viables / cuantos, viablesN: viables };
}

// ---------------------------------------------------------------------------
// Hilo principal
// ---------------------------------------------------------------------------

export async function programa(argumentos) {
  const { parametros, opciones } = leerArgumentos(argumentos, {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 20,
    despues: -1,
    muestra: 10,
    hilos: Math.max(1, Math.min(availableParallelism() - 2, 6)),
    salida: null,
  });
  const { anios, despues, muestra, hilos, salida } = opciones;
  const semillas = [...opciones.semillas].sort((a, b) => a - b); // el informe va siempre ordenado por semilla
  const p = crearMundo(parametros, 1).p;
  if (p.cromosoma !== 'si') {
    console.error('Este experimento necesita cromosoma = si.');
    process.exit(1);
  }
  if (!(p.poblacionArranque > 0)) {
    console.error('Este experimento necesita fase de arranque (poblacionArranque mayor que 0).');
    process.exit(1);
  }

  const muestras = new Map(semillas.map((s) => [s, []]));
  const fines = new Map();
  console.error(`# cromosoma: ganancia=${p.ganancia} mutacionLetra=${p.mutacionLetra} herencia=${p.herenciaCromosoma} clones=${p.clonesArranque}  ${semillas.length} semillas, ${anios} años, ${hilos} hilos`);
  console.error(['semilla', 'año', 'N', 'nivel F', 'máx F', 'sin ef.', 'fundad.', 'arranque'].map((t) => t.padStart(8)).join(' '));

  let siguiente = 0;
  await new Promise((resolver) => {
    let activos = 0;
    const lanzar = () => {
      if (siguiente >= semillas.length) { if (activos === 0) resolver(); return; }
      const semilla = semillas[siguiente++];
      activos++;
      const hilo = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios, muestra, despues } });
      hilo.on('message', (m) => {
        if (m.tipo === 'muestra') muestras.get(m.semilla).push(m);
        else if (m.tipo === 'fin') fines.set(m.semilla, m);
        else {
          console.error([String(m.semilla), f(m.anio), String(m.N), f(m.nivelF), f(m.maxF), f(m.nivelNe), String(m.fundadores),
            m.arranque ? 'sigue' : 'acabado'].map((t) => t.padStart(8)).join(' '));
        }
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
      hilo.once('exit', () => { activos--; lanzar(); });
    };
    for (let h = 0; h < hilos; h++) lanzar();
  });

  // --- Cabecera ---
  const A = p.diasPorAnio;
  const L = p.longitudCromosoma;
  const tabla = tablaDeCodigo(p.semillaCodigo);
  const escribir = (sec) => `${textoDeLetras(sec, 0, LARGO_CODIGO)} ${textoDeLetras(sec, LARGO_CODIGO)}`;
  const porcentaje = (v, n = 3) => (Number.isFinite(v) ? `${f(100 * v, n)} %` : '—');
  // Todos los organismos de la base tienen la misma capacidad; si no, se toma el centro del rango.
  const capacidad = Math.sqrt(p.capacidadInicialMin * p.capacidadInicialMax);
  const minimo = nivelViable(p, capacidad);
  const est = crearAzar(SEMILLA_REFERENCIA);
  const refF = referencia(tabla.fotosintesis, L, CROMOSOMAS_REFERENCIA, minimo, est);
  const refNe = referencia(tabla.neutra, L, CROMOSOMAS_REFERENCIA, minimo, est);

  console.log('# Experimento 8: cromosoma circular');
  console.log(`# cromosoma=${p.cromosoma} longitudCromosoma=${L} mutacionLetra=${p.mutacionLetra} herenciaCromosoma=${p.herenciaCromosoma} clonesArranque=${p.clonesArranque} semillaCodigo=${p.semillaCodigo}`);
  console.log(`# letras 0-4 con frecuencias ${FRECUENCIAS.map((x) => `${f(100 * x)} %`).join(', ')}`);
  console.log(`# fotosíntesis: ${escribir(tabla.fotosintesis)}   sin efecto: ${escribir(tabla.neutra)}   (código de 4 letras y 13 de nivel; nivel máximo ${NIVEL_MAXIMO})`);
  console.log(`# luz: modoLuz=${p.modoLuz} ganancia=${p.ganancia} mantenimiento=${p.mantenimiento} costeCapacidad=${p.costeCapacidad}`);
  console.log(`# genes fijos: velocidad ${p.velocidadInicialMin}-${p.velocidadInicialMax} capacidad ${p.capacidadInicialMin}-${p.capacidadInicialMax} umbral ${p.umbralInicialMin}-${p.umbralInicialMax} reserva ${p.reservaInicialMin}-${p.reservaInicialMax} sigmaVelocidad=${p.sigmaVelocidad} sigmaLog=${p.sigmaLog}`);
  console.log(`# costeCriaFijo=${p.costeCriaFijo} costeCriaProporcional=${p.costeCriaProporcional} radioCria=${p.radioCria} mortalidad=${p.mortalidad}`);
  console.log(`# tablero ${p.columnas}x${p.filas}, ${p.ciclosPorDia} ciclos por día, ${A} días por año`);
  console.log(`# arranque: poblacionArranque=${p.poblacionArranque} diasEstablesArranque=${p.diasEstablesArranque}`);
  console.log(`# semillas ${semillas.join(',')}, ${anios} años como mucho${despues >= 0 ? `, ${despues} después de acabar el arranque` : ''}, muestra cada ${muestra} días`);
  console.log(`# nivel de fotosíntesis necesario para cubrir gastos: más de ${f(minimo)} (con capacidad ${f(capacidad)})`);
  console.log(`# de ${CROMOSOMAS_REFERENCIA} cromosomas al azar: con el código de la fotosíntesis ${porcentaje(refF.conCodigo)} (nivel medio ${f(refF.nivelMedio)}), con nivel suficiente ${refF.viablesN}`);
  console.log(`#   y con el código de la capacidad sin efecto ${porcentaje(refNe.conCodigo)} (nivel medio ${f(refNe.nivelMedio)})`);
  console.log(`# probabilidad de que 4 letras al azar sean el código: ${f(probabilidadDelCodigo(tabla.fotosintesis), 2)}; distancia genética entre dos cromosomas al azar: ${porcentaje(distanciaAlAzar())}`);
  console.log('');

  // --- Por semilla ---
  const dia = (v) => (v === null || v === undefined || !Number.isFinite(v) || v < 0 ? '—' : String(v));
  const filas = semillas.map((s) => {
    const fin = fines.get(s);
    const ultima = muestras.get(s).at(-1);
    const pn = fin.primerNacimiento;
    return { s, fin, ultima, pn, encendida: fin.diaFinArranque >= 0 };
  });
  const cab = ['semilla', 'primer nac.', 'creados', 'fin arranque', 'al azar', 'clones', 'fundador', 'días clon.', 'nivel 1.º', 'años', 'N', 'nivel F', 'máx F', 'sin ef.', 'con sin ef.', 'fundad.', 'del 1.º', 'distancia'];
  const anchos = cab.map((t) => Math.max(t.length, 9));
  const linea = (celdas) => celdas.map((t, k) => String(t).padStart(anchos[k])).join('  ');
  console.log('## Por semilla');
  console.log('');
  console.log(linea(cab));
  for (const { s, fin, ultima, pn } of filas) {
    console.log(linea([
      s, dia(pn?.dia), pn ? pn.creados : '—', dia(fin.diaFinArranque), fin.repuestos, fin.clonados,
      pn ? dia(fin.diaFundadorPrimero) : '—', pn ? dia(pn.dia - fin.diaFundadorPrimero) : '—', pn ? f(pn.nivel) : '—',
      f(fin.diasSimulados / A), ultima.N, f(ultima.nivelF), f(ultima.maxF), f(ultima.nivelNe), porcentaje(ultima.conNe),
      ultima.fundadores, porcentaje(fin.fraccionPrimero), porcentaje(ultima.distancia),
    ]));
  }
  console.log('');
  console.log('primer nac.: día del primer nacimiento. creados: organismos que la reposición había creado hasta ese día,');
  console.log('entre los sorteados y los clones. fin arranque: día en que acaba el arranque (30 días seguidos sin reponer y');
  console.log('con algún nacimiento). al azar y clones: organismos creados por la reposición en toda la simulación.');
  console.log('fundador: día en que se creó el organismo al azar del que desciende el primer nacido. días clon.: días que ese');
  console.log('linaje pasó sin criar, mantenido por la clonación. nivel 1.º: nivel de fotosíntesis del primer nacido. Lo demás,');
  console.log('al final: años simulados, población, nivel medio y máximo de la fotosíntesis, nivel medio de la capacidad sin');
  console.log('efecto y organismos que tienen su código, fundadores con descendientes vivos, parte de la población que');
  console.log('desciende del fundador del primer nacido y distancia genética media.');
  console.log('');

  // --- Resumen ---
  const encendidas = filas.filter((x) => x.encendida);
  const extinguidas = filas.filter((x) => x.fin.extincion !== null);
  console.log('## Resumen');
  console.log('');
  console.log(`Se enciende (acaba el arranque) en ${encendidas.length} de ${filas.length} semillas.`);
  if (encendidas.length > 0) {
    const fines2 = encendidas.map((x) => x.fin.diaFinArranque);
    const nacs = encendidas.map((x) => x.pn.dia);
    const creados = encendidas.map((x) => x.fin.repuestos + x.fin.clonados);
    console.log(`Primer nacimiento: mediana día ${f(mediana(nacs))} (de ${Math.min(...nacs)} a ${Math.max(...nacs)}). Fin del arranque: mediana día ${f(mediana(fines2))} (de ${Math.min(...fines2)} a ${Math.max(...fines2)}).`);
    const antes = encendidas.map((x) => x.pn.creados);
    console.log(`Organismos creados (al azar más clones) hasta el primer nacimiento: mediana ${f(mediana(antes))} (de ${Math.min(...antes)} a ${Math.max(...antes)}); hasta el fin del arranque: mediana ${f(mediana(creados))} (de ${Math.min(...creados)} a ${Math.max(...creados)}).`);
    const niveles1 = encendidas.map((x) => x.pn.nivel).filter(Number.isFinite);
    const esperas = encendidas.map((x) => x.pn.dia - x.fin.diaFundadorPrimero).filter(Number.isFinite);
    if (niveles1.length > 0) console.log(`Nivel de fotosíntesis del primer nacido: de ${f(Math.min(...niveles1))} a ${f(Math.max(...niveles1))}. Su linaje llevaba sin criar, mantenido por la clonación, una mediana de ${f(mediana(esperas))} días (de ${Math.min(...esperas)} a ${Math.max(...esperas)}).`);
    console.log(`Al final: nivel medio de fotosíntesis ${f(media(encendidas.map((x) => x.ultima.nivelF)))} (de ${f(Math.min(...encendidas.map((x) => x.ultima.nivelF)))} a ${f(Math.max(...encendidas.map((x) => x.ultima.nivelF)))}); de la capacidad sin efecto, ${f(media(encendidas.map((x) => x.ultima.nivelNe)))}.`);
  }
  const sinEncender = filas.filter((x) => !x.encendida);
  if (sinEncender.length > 0) {
    console.log(`Sin encender al acabar (semillas ${sinEncender.map((x) => x.s).join(', ')}): nivel de fotosíntesis más alto entre ${f(Math.min(...sinEncender.map((x) => x.ultima.maxF)))} y ${f(Math.max(...sinEncender.map((x) => x.ultima.maxF)))}, con ${f(media(sinEncender.map((x) => x.fin.repuestos)))} organismos al azar y ${f(media(sinEncender.map((x) => x.fin.clonados)))} clones de media; nacimientos en total, ${sinEncender.reduce((a, x) => a + x.ultima.nacimientos, 0)}.`);
  }
  if (extinguidas.length > 0) console.log(`Extinguidas después de acabar el arranque: semillas ${extinguidas.map((x) => `${x.s} (día ${x.fin.extincion})`).join(', ')}.`);
  console.log('');

  // --- El gen al final ---
  console.log('## El gen de la fotosíntesis al final');
  console.log('');
  console.log(`secuencia de la capacidad:    ${escribir(tabla.fotosintesis)}`);
  for (const { s, fin } of filas) {
    const g = fin.gen;
    if (g.letras === null) { console.log(`semilla ${String(s).padStart(3)}: nadie tiene el código`); continue; }
    const marcas = [...g.letras].map((c, k) => (Number(c) === tabla.fotosintesis[k] ? c : '·')).join('');
    console.log(`semilla ${String(s).padStart(3)}, el de más nivel:  ${marcas.slice(0, LARGO_CODIGO)} ${marcas.slice(LARGO_CODIGO)}   nivel ${f(g.nivel)}, en la posición ${g.posicion}`);
    console.log(`  aciertan cada letra del nivel (% de quienes tienen el código): ${g.aciertos.map((a) => (Number.isFinite(a) ? String(Math.round(100 * a)) : '—')).join(' ')}`);
  }
  console.log('');
  console.log('Un punto es una letra que no coincide con la secuencia.');
  console.log('');

  // --- Evolución ---
  const maxDia = Math.max(...filas.map((x) => x.ultima.dia));
  const paso = Math.max(muestra, Math.ceil(maxDia / FILAS_EVOLUCION / muestra) * muestra);
  console.log('## Evolución (media de las semillas que tienen muestra ese día)');
  console.log('');
  const cabE = ['día', 'año', 'semillas', 'en arranque', 'N', 'nivel F', 'máx F', 'sin ef.', 'con sin ef.', 'fundad.', 'distancia'];
  const anchosE = cabE.map((t) => Math.max(t.length, 9));
  console.log(cabE.map((t, k) => t.padStart(anchosE[k])).join('  '));
  for (let d = 0; d <= maxDia; d += paso) {
    const ms = semillas.map((s) => muestras.get(s).find((m) => m.dia === d)).filter(Boolean);
    if (ms.length === 0) continue;
    const con = ms.filter((m) => m.N > 0);
    console.log([d, f(d / A), ms.length, ms.filter((m) => m.arranque).length, f(media(ms.map((m) => m.N)), 5),
      f(media(con.map((m) => m.nivelF))), f(media(con.map((m) => m.maxF))), f(media(con.map((m) => m.nivelNe))),
      porcentaje(media(con.map((m) => m.conNe))), f(media(con.map((m) => m.fundadores))),
      porcentaje(media(con.map((m) => m.distancia)))].map((t, k) => String(t).padStart(anchosE[k])).join('  '));
  }

  // --- CSV ---
  if (salida) {
    const columnas = ['semilla', 'dia', 'anio', 'N', 'nivelF', 'maxF', 'conF', 'viables', 'nivelNe', 'maxNe', 'conNe',
      'fundadores', 'fraccionMayor', 'distancia', 'nacimientos', 'repuestos', 'clonados', 'arranque'];
    const lineas = [columnas.join(';')];
    for (const s of semillas) {
      for (const m of muestras.get(s)) {
        lineas.push([m.semilla, m.dia, num(m.dia / A), m.N, num(m.nivelF), num(m.maxF), num(m.conF), num(m.viables),
          num(m.nivelNe), num(m.maxNe), num(m.conNe), m.fundadores, num(m.fraccionMayor), num(m.distancia),
          m.nacimientos, m.repuestos, m.clonados, m.arranque ? 1 : 0].join(';'));
      }
    }
    writeFileSync(salida, lineas.join('\n') + '\n');
    console.error(`Serie guardada en ${salida}`);
  }
}

if (!isMainThread) simular(workerData);
else if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
