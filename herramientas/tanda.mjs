// Mide un juego de parámetros con varias semillas, por grupos de organismos, y se puede parar y seguir
// (ver reanudable.mjs). Es la herramienta de medida general de los experimentos del plan del 25 de diciembre.
//
//   node herramientas/tanda.mjs --parametros X.json [clave=valor …] --semillas 1,2,3,4,5,6 --anios 40
//        --muestra 30 --hilos 4 [--franjas 8] [--edades si] [--media 10] [--bloque B] [--parar-en A]
//        --estado carpeta --limite-minutos 8 --salida carpeta/nombre
//
//   --muestra     cada cuántos días se mide (y siempre al acabar el año).
//   --franjas K   además, K franjas de latitud (la 0 es la más al norte).
//   --edades si   además, <salida>-edades.csv: por semilla y año, cuántos mueren y a qué edad.
//   --media N     años finales con los que se promedia cada campo en el informe (por defecto, 10).
//   --bloque B    años de cada bloque del vistazo (por defecto, un décimo de --anios, mínimo 5).
//
// Salidas: <salida>.csv («;» y coma decimal; una fila por semilla, muestra y grupo), <salida>.txt (cabecera,
// resumen por semilla y tiempos) y, con --edades, <salida>-edades.csv. Con código 3 (parada por tiempo) no
// se escribe nada: se repite la misma orden. Al parar y al acabar se escribe por la salida de errores un
// vistazo de cómo va la corrida.
//
// Cómo se añade un campo: una línea más en la tabla CAMPOS (abajo). Sus columnas salen solas en el CSV, el
// informe y el vistazo; las filas de un estado guardado antes del cambio dejan de valer (la huella incluye
// la tabla), así que la tarea que añade un gen empieza sus corridas de cero.

import { isMainThread, workerData } from 'node:worker_threads';
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearMundo, ESPECIES, NIVELES, HEREDERO, POR_TRAMOS, CON_GIRO, PLANTA, CARNIVORO } from '../js/motor/mundo.js';
import { validar, DEFINICIONES } from '../js/motor/parametros.js';
import { leerArgumentos, cifras as f, numeroCsv as num } from './argumentos.mjs';
import { correr, correrHilo, mensajePendientes, mensajeParadaAnticipada, hilosPorDefecto } from './reanudable.mjs';

// ---------------------------------------------------------------------------
// Tabla de campos
// ---------------------------------------------------------------------------
// nombre · array del mundo · ¿se mide su logaritmo? · a quién se aplica · siempre = se mide aunque valga 0 en todos.
// Un campo que no se usa (0 en todos los organismos del grupo, o con logaritmo que no existe) deja la celda vacía.

const enCadena = (m) => m.p.cadenaTrofica === 'si';
const CAMPOS = [
  { nombre: 'energia', array: 'energia', siempre: true },
  { nombre: 'edad', edad: true, siempre: true },
  { nombre: 'vel', array: 'vel' },
  { nombre: 'inmoviles', inmovil: true, siempre: true },
  { nombre: 'cap', array: 'cap', log: true },
  { nombre: 'umbral', array: 'umbral', log: true },
  { nombre: 'reserva', array: 'reserva', log: true },
  { nombre: 'fidelidad', array: 'fidelidad', aplica: (m, i) => m.especie[i] === HEREDERO },
  { nombre: 'testVel', array: 'testigoVel' },
  { nombre: 'testCap', array: 'testigoCap', log: true },
  { nombre: 'testUmbral', array: 'testigoUmbral', log: true },
  { nombre: 'testReserva', array: 'testigoReserva', log: true },
  { nombre: 'testFidelidad', array: 'testigoFidelidad', aplica: (m, i) => m.especie[i] === HEREDERO },
  { nombre: 'ataque', array: 'ataque' },
  { nombre: 'fotosintesis', array: 'fotosintesis' },
  { nombre: 'defensa', array: 'defensa' },
  { nombre: 'ataque2', array: 'ataque2' },
  { nombre: 'defensa2', array: 'defensa2' },
  { nombre: 'neutra', array: 'neutra' },
  { nombre: 'umbralParentesco', array: 'umbralParentesco' },
  { nombre: 'preferenciaAtaque', array: 'preferenciaAtaque1' },
  { nombre: 'fuerza', array: 'fuerza', aplica: (m, i) => enCadena(m) && m.nivel[i] === CARNIVORO },
  { nombre: 'distSemilla', array: 'distSemilla', log: true, aplica: (m, i) => enCadena(m) && m.nivel[i] === PLANTA },
  { nombre: 'tramo', array: 'tramo', log: true, aplica: (m, i) => m.especie[i] === POR_TRAMOS },
  { nombre: 'giro', array: 'giro', aplica: (m, i) => m.especie[i] === CON_GIRO },
];
const F = CAMPOS.length;
const ANCHO_CABECERA = ['semilla', 'anio', 'dia', 'grupo', 'organismos'];

/** Valor de un campo en un organismo (ya con el logaritmo, si lo lleva). */
function valorDe(mundo, campo, i) {
  let v;
  if (campo.edad) v = (mundo.t - mundo.nacimiento[i]) / mundo.p.ciclosPorDia;
  else if (campo.inmovil) v = mundo.vel[i] === 0 ? 1 : 0;
  else v = mundo[campo.array][i];
  return campo.log ? Math.log(v) : v;
}

// ---------------------------------------------------------------------------
// Grupos
// ---------------------------------------------------------------------------

/** Nombres de los grupos posibles, en orden fijo, según los parámetros. */
export function gruposDe(p, franjas) {
  const nombres = ['todos', ...ESPECIES.map((e) => `esp:${e}`)];
  if (p.cadenaTrofica === 'si') {
    nombres.push(...NIVELES.map((n) => `nivel:${n}`));
    for (const n of NIVELES) for (const e of ESPECIES) nombres.push(`nivel:${n}/esp:${e}`);
  }
  for (let k = 0; k < franjas; k++) nombres.push(`franja:${k}`);
  return nombres;
}

/** Índices de los grupos a los que pertenece el organismo i. */
function gruposDeOrganismo(mundo, i, franjas, salida) {
  const E = ESPECIES.length;
  let n = 0;
  salida[n++] = 0;
  const e = mundo.especie[i];
  salida[n++] = 1 + e;
  let base = 1 + E;
  if (mundo.p.cadenaTrofica === 'si') {
    salida[n++] = base + mundo.nivel[i];
    salida[n++] = base + NIVELES.length + mundo.nivel[i] * E + e;
    base += NIVELES.length + NIVELES.length * E;
  }
  if (franjas > 0) salida[n++] = base + Math.min(franjas - 1, Math.floor((mundo.fila[i] * franjas) / mundo.m));
  return n;
}

/**
 * Mide un instante: devuelve [{ grupo, n, medias[F], sds[F] }] de los grupos con organismos, en orden de
 * grupo. La desviación típica es la de los organismos (dividiendo por n). Celdas vacías = NaN.
 */
export function medirMuestra(mundo, franjas) {
  const nombres = gruposDe(mundo.p, franjas);
  const G = nombres.length;
  const cuenta = new Float64Array(G * F);
  const media = new Float64Array(G * F);
  const m2 = new Float64Array(G * F);
  const noCero = new Uint8Array(G * F);
  const malo = new Uint8Array(G * F);
  const total = new Float64Array(G);
  const gs = new Int32Array(8);
  for (let i = 0; i < mundo.N; i++) {
    const ng = gruposDeOrganismo(mundo, i, franjas, gs);
    for (let k = 0; k < ng; k++) total[gs[k]]++;
    for (let c = 0; c < F; c++) {
      const campo = CAMPOS[c];
      if (campo.aplica && !campo.aplica(mundo, i)) continue;
      const v = valorDe(mundo, campo, i);
      for (let k = 0; k < ng; k++) {
        const x = gs[k] * F + c;
        if (!Number.isFinite(v)) { malo[x] = 1; continue; }
        if (v !== 0) noCero[x] = 1;
        cuenta[x]++;
        const d = v - media[x];
        media[x] += d / cuenta[x];
        m2[x] += d * (v - media[x]);
      }
    }
  }
  const filas = [];
  for (let g = 0; g < G; g++) {
    if (total[g] === 0) continue;
    const medias = new Array(F);
    const sds = new Array(F);
    for (let c = 0; c < F; c++) {
      const x = g * F + c;
      const vacia = cuenta[x] === 0 || malo[x] === 1 || (!CAMPOS[c].siempre && noCero[x] === 0);
      medias[c] = vacia ? NaN : media[x];
      sds[c] = vacia ? NaN : Math.sqrt(m2[x] / cuenta[x]);
    }
    filas.push({ grupo: nombres[g], n: total[g], medias, sds });
  }
  return filas;
}

// ---------------------------------------------------------------------------
// Contadores y edades
// ---------------------------------------------------------------------------

/** Contadores de `mundo.cont` que son números, en el orden del mundo. */
export function clavesDeContadores(mundo) {
  return Object.keys(mundo.cont).filter((c) => typeof mundo.cont[c] === 'number');
}

const MUERTES = (claves) => claves.filter((c) => c.startsWith('muertes'));

function estadisticosDeEdades(hist, suma, n) {
  if (n === 0) return [0, NaN, NaN, NaN];
  const dias = Object.keys(hist).map(Number).sort((a, b) => a - b);
  const percentil = (q) => {
    const objetivo = Math.ceil(q * n);
    let acumulado = 0;
    for (const d of dias) { acumulado += hist[d]; if (acumulado >= objetivo) return d; }
    return dias.at(-1);
  };
  return [n, suma / n, percentil(0.5), percentil(0.9)];
}

function sumarHist(a, b) {
  const r = { ...a };
  for (const [d, c] of Object.entries(b)) r[d] = (r[d] ?? 0) + c;
  return r;
}

const CABECERA_EDADES = ['semilla', 'anio', ...['todas', 'inanicion', 'resto'].flatMap((g) =>
  [`muertes_${g}`, `edadMedia_${g}`, `edadMediana_${g}`, `edadP90_${g}`])].join(';');

function filaDeEdades(semilla, anio, e) {
  const clases = [
    estadisticosDeEdades(sumarHist(e.inan, e.resto), e.sumaInan + e.sumaResto, e.nInan + e.nResto),
    estadisticosDeEdades(e.inan, e.sumaInan, e.nInan),
    estadisticosDeEdades(e.resto, e.sumaResto, e.nResto),
  ];
  return `${[semilla, num(anio), ...clases.flatMap((c) => c.map((v, k) => (k === 0 ? String(v) : num(v))))].join(';')}\n`;
}

// ---------------------------------------------------------------------------
// Hooks del hilo de una semilla
// ---------------------------------------------------------------------------

const edadesVacias = () => ({ inan: {}, resto: {}, sumaInan: 0, sumaResto: 0, nInan: 0, nResto: 0 });

export const HOOKS = {
  datosIniciales(mundo, trabajo) {
    const claves = clavesDeContadores(mundo);
    return {
      previo: Float64Array.from(claves, (c) => mundo.cont[c]),   // contadores en la muestra anterior
      previoAnio: Float64Array.from(claves, (c) => mundo.cont[c]), // y al acabar el año anterior
      diaPrevio: 0,
      anual: [],      // una entrada por año: { anio, N, medias, muertes }
      recientes: [],  // muestras de los últimos --media años
      sumaN: 0, muestrasAnio: 0,
      edades: edadesVacias(),
    };
  },
  preparar(mundo, datos, trabajo) {
    if (trabajo.edades) {
      const D = mundo.p.ciclosPorDia;
      const e = datos.edades;
      mundo.alMorir = (i, t, inanicion) => {
        const edad = (t - mundo.nacimiento[i]) / D;
        const dia = Math.floor(edad);
        if (inanicion) { e.inan[dia] = (e.inan[dia] ?? 0) + 1; e.sumaInan += edad; e.nInan++; }
        else { e.resto[dia] = (e.resto[dia] ?? 0) + 1; e.sumaResto += edad; e.nResto++; }
      };
    }
  },
  alDia(mundo, dia, datos, { finAnio, ultimo, acum, trabajo }) {
    const { muestra, franjas, media, edades, semilla } = trabajo;
    const A = mundo.p.diasPorAnio;
    if (dia % muestra === 0 || finAnio || ultimo) {
      const claves = clavesDeContadores(mundo);
      const anio = dia / A;
      const grupos = medirMuestra(mundo, franjas);
      const actual = Float64Array.from(claves, (c) => mundo.cont[c]);
      const lineas = [];
      for (const g of grupos) {
        const celdas = [semilla, num(anio), dia, g.grupo, g.n];
        for (let c = 0; c < F; c++) celdas.push(num(g.medias[c]), num(g.sds[c]));
        if (g.grupo === 'todos') {
          celdas.push(dia - datos.diaPrevio);
          for (let k = 0; k < claves.length; k++) celdas.push(num(actual[k] - datos.previo[k]));
        } else {
          for (let k = 0; k < claves.length + 1; k++) celdas.push('');
        }
        lineas.push(celdas.join(';'));
      }
      if (lineas.length) acum.filas.anadir(`${lineas.join('\n')}\n`);
      datos.previo = actual;
      datos.diaPrevio = dia;
      datos.sumaN += mundo.N;
      datos.muestrasAnio++;
      const reciente = { anio, grupos: grupos.map((g) => ({ grupo: g.grupo, n: g.n, medias: g.medias })) };
      datos.recientes.push(reciente);
      while (datos.recientes.length && datos.recientes[0].anio <= anio - media) datos.recientes.shift();
      if (finAnio || ultimo) {
        const todos = grupos.find((g) => g.grupo === 'todos');
        datos.anual.push({
          anio, N: datos.sumaN / datos.muestrasAnio, medias: todos ? todos.medias : new Array(F).fill(NaN),
          muertes: MUERTES(claves).map((c) => actual[claves.indexOf(c)] - datos.previoAnio[claves.indexOf(c)]),
        });
        datos.previoAnio = actual;
        datos.sumaN = 0;
        datos.muestrasAnio = 0;
      }
    }
    if (edades && (finAnio || ultimo)) {
      acum.edades.anadir(filaDeEdades(semilla, dia / A, datos.edades));
      Object.assign(datos.edades, edadesVacias()); // en el mismo objeto: la función de las muertes lo tiene enganchado
    }
  },
};

// ---------------------------------------------------------------------------
// Informe y vistazo (hilo principal)
// ---------------------------------------------------------------------------

const media = (v) => { const x = v.filter(Number.isFinite); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : NaN; };
const desviacion = (v) => { const m = media(v); return v.length ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) : NaN; };

/** Cabecera del CSV de las muestras. */
export function cabeceraCsv(claves) {
  return [...ANCHO_CABECERA, ...CAMPOS.flatMap((c) => [`${c.nombre}_media`, `${c.nombre}_sd`]), 'diasIntervalo', ...claves.map((c) => `dif_${c}`)].join(';');
}

function bloques(serie, B) {
  const n = serie.length;
  const ultimo = serie.slice(Math.max(0, n - B));
  const anterior = n >= 2 * B ? serie.slice(n - 2 * B, n - B) : null;
  const mu = media(ultimo);
  if (!anterior) return { ultimo: mu, anterior: NaN, dif: NaN, quieto: null };
  const ma = media(anterior);
  const dif = mu - ma;
  const sd = desviacion(ultimo.filter(Number.isFinite));
  return { ultimo: mu, anterior: ma, dif, quieto: Number.isFinite(dif) ? (Math.abs(dif) < sd || dif === 0) : null };
}

/** Cómo va la corrida, para decidir si merece la pena seguir. `semillas`: [[semilla, resultado]]. Devuelve el texto. */
export function vistazo(semillas, B, clavesCont) {
  const muertesClaves = MUERTES(clavesCont);
  const todas = [...semillas].sort((a, b) => a[0] - b[0]);
  const conMuertes = muertesClaves.filter((m, k) => todas.some(([, r]) => r.datos.anual.some((a) => a.muertes[k] > 0)));
  const lineas = [`Vistazo (bloques de ${B} años; «quieto» = la diferencia entre bloques, sin signo, es menor que la desviación de las medias anuales del último bloque)`];
  const quietoCampo = new Array(F).fill(0);
  const datosCampo = new Array(F).fill(0);
  const quietoMuertes = Object.fromEntries(conMuertes.map((m) => [m, 0]));
  for (const [semilla, r] of todas) {
    const anual = r.datos.anual;
    const ultima = anual.at(-1);
    const estado = r.extincion !== null ? `EXTINCIÓN en el día ${r.extincion}` : r.estado === 'tiempo' ? 'sin acabar' : r.estado === 'parada' ? 'parada anticipada' : 'acabada';
    lineas.push('', `Semilla ${semilla} · año ${ultima ? f(ultima.anio) : 0} · población ${ultima ? f(ultima.N, 4) : 0} · ${estado}`);
    if (!ultima || r.extincion !== null) continue;
    lineas.push(`  ${'campo'.padEnd(27)}${'últimos'.padStart(11)}${'anteriores'.padStart(11)}${'diferencia'.padStart(11)}  estado`);
    const fila = (nombre, serie, acumular) => {
      const b = bloques(serie, B);
      if (!Number.isFinite(b.ultimo)) return;
      lineas.push(`  ${nombre.padEnd(27)}${String(f(b.ultimo)).padStart(11)}${String(f(b.anterior)).padStart(11)}${String(f(b.dif)).padStart(11)}  ${b.quieto === null ? '—' : b.quieto ? 'quieto' : 'cambia'}`);
      acumular(b);
    };
    CAMPOS.forEach((c, k) => fila(c.nombre, anual.map((a) => a.medias[k]), (b) => { if (b.quieto !== null) datosCampo[k]++; if (b.quieto) quietoCampo[k]++; }));
    for (const m of conMuertes) {
      const k = muertesClaves.indexOf(m);
      fila(`${m}/1000·año`, anual.map((a) => (a.N > 0 ? (1000 * a.muertes[k]) / a.N : NaN)), (b) => { if (b.quieto) quietoMuertes[m]++; });
    }
  }
  lineas.push('', 'Semillas quietas en cada campo (entre las que tienen dos bloques completos):');
  CAMPOS.forEach((c, k) => { if (datosCampo[k] > 0) lineas.push(`  ${c.nombre.padEnd(27)}${quietoCampo[k]} de ${datosCampo[k]}`); });
  for (const m of conMuertes) lineas.push(`  ${`${m}/1000·año`.padEnd(27)}${quietoMuertes[m]}`);
  return lineas.join('\n');
}

function commitActual() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: dirname(fileURLToPath(import.meta.url)), encoding: 'utf8' }).trim();
  } catch { return 'desconocido'; }
}

/** Informe de texto: cabecera, resumen por semilla (con la media de los últimos años) y tiempos. */
function informe({ semillas, resultados, p, opciones }) {
  const { anios, media: nMedia, franjas, muestra } = opciones;
  const lineas = [
    `# tanda.mjs · commit ${commitActual()} · ${semillas.length} semillas, ${anios} años, muestra cada ${muestra} días`,
    `# Tablero simulado: ${p.columnas} × ${p.filas} (${p.columnas * p.filas} casillas), ${p.diasPorAnio} días por año, ${p.ciclosPorDia} ciclos por día`,
    '# Parámetros:',
    ...DEFINICIONES.map((d) => `#   ${d.clave}=${p[d.clave]}`),
    '',
  ];
  for (const s of semillas) {
    const r = resultados.get(s);
    const ultima = r.datos.anual.at(-1);
    lineas.push(`Semilla ${s} · ${r.extincion !== null ? `EXTINCIÓN en el día ${r.extincion} (año ${f(r.extincion / p.diasPorAnio)})` : `población final ${ultima ? f(ultima.N, 4) : 0}`}${r.estado === 'parada' ? ` · parada anticipada en el año ${f(r.dia / p.diasPorAnio)} de ${anios}` : ''}`);
    const grupos = new Map();
    for (const m of r.datos.recientes) {
      for (const g of m.grupos) {
        if (!grupos.has(g.grupo)) grupos.set(g.grupo, { n: [], medias: Array.from({ length: F }, () => []) });
        const acum = grupos.get(g.grupo);
        acum.n.push(g.n);
        g.medias.forEach((v, c) => acum.medias[c].push(v));
      }
    }
    for (const nombre of gruposDe(p, franjas)) {
      const g = grupos.get(nombre);
      if (!g) continue;
      const valores = CAMPOS.map((c, k) => [c.nombre, media(g.medias[k])]).filter(([, v]) => Number.isFinite(v));
      lineas.push(`  ${nombre} · ${f(media(g.n), 4)} organismos de media en los últimos ${nMedia} años`);
      lineas.push(`    ${valores.map(([n, v]) => `${n} ${f(v, 4)}`).join(' · ')}`);
    }
    lineas.push('');
  }
  lineas.push('Tiempo por año simulado, en segundos (según la máquina y su carga; lo único que cambia entre corridas partidas y de un tirón)');
  for (const s of semillas) {
    const t = resultados.get(s).segundosPorAnio;
    lineas.push(`  semilla ${s}: ${t.length} años, media ${f(media(t))} s, total ${f(t.reduce((a, b) => a + b, 0))} s`);
  }
  return `${lineas.join('\n')}\n`;
}

// ---------------------------------------------------------------------------
// Programa principal
// ---------------------------------------------------------------------------

async function principal() {
  const { parametros, opciones } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3, 4, 5, 6],
    anios: 40,
    muestra: 30,
    hilos: hilosPorDefecto(),
    franjas: 0,
    edades: 'no',
    media: 10,
    bloque: 0,
    estado: null,
    'limite-minutos': null,
    'parar-en': null,
    salida: null,
  });
  const { anios, muestra, hilos, franjas, estado, salida } = opciones;
  const edades = opciones.edades === 'si';
  const pararEn = opciones['parar-en'] === null ? null : Number(opciones['parar-en']);
  const minutos = opciones['limite-minutos'] === null ? null : Number(opciones['limite-minutos']);
  if (edades && !salida) { console.error('--edades necesita --salida.'); process.exit(1); }
  if (!(muestra >= 1)) { console.error(`--muestra no válida: ${muestra}`); process.exit(1); }
  const B = opciones.bloque > 0 ? opciones.bloque : Math.max(5, Math.round(anios / 10));
  const p = validar(parametros);
  const semillas = [...opciones.semillas].sort((a, b) => a - b);
  const claves = clavesDeContadores(crearMundo(parametros, 1));

  console.error(`# ${semillas.length} semillas, ${anios} años, muestra cada ${muestra} días, ${hilos} hilos${estado ? `, estado en ${estado}` : ''}`);
  console.error(['semilla', 'año', 'N'].map((t) => t.padStart(7)).join(' '));
  const r = await correr({
    archivo: fileURLToPath(import.meta.url), semillas, hilos, anios, pararEn, estado, limiteMinutos: minutos, parametros,
    opciones: { muestra, franjas, edades, media: opciones.media, campos: CAMPOS.map((c) => c.nombre) },
    trabajo: { muestra, franjas, edades, media: opciones.media },
    rastro: 0, vida: edades, acumulados: edades ? ['filas', 'edades'] : ['filas'],
    alProgreso: (m) => console.error([m.semilla, f(m.anio), m.N].map((t) => String(t).padStart(7)).join(' ')),
  });

  console.error(vistazo([...r.resultados, ...r.pendientes.filter((s) => s.dia !== null).map((s) => [s.semilla, s])], B, claves));
  if (r.pendientes.length > 0) {
    console.error(mensajePendientes(r, anios));
    process.exit(3);
  }
  const aviso = mensajeParadaAnticipada(r, pararEn, anios);
  if (aviso) console.error(aviso);

  const texto = informe({ semillas, resultados: r.resultados, p, opciones });
  if (salida) {
    mkdirSync(dirname(resolve(salida)), { recursive: true });
    const csv = [cabeceraCsv(claves), ...semillas.map((s) => r.resultados.get(s).textos.filas.replace(/\n$/, '')).filter(Boolean)];
    writeFileSync(`${salida}.csv`, `${csv.join('\n')}\n`);
    writeFileSync(`${salida}.txt`, texto);
    if (edades) {
      const filas = [CABECERA_EDADES, ...semillas.map((s) => r.resultados.get(s).textos.edades.replace(/\n$/, '')).filter(Boolean)];
      writeFileSync(`${salida}-edades.csv`, `${filas.join('\n')}\n`);
    }
    console.error(`Escrito ${salida}.csv, ${salida}.txt${edades ? ` y ${salida}-edades.csv` : ''}`);
  } else {
    console.log(texto);
  }
}

if (!isMainThread) {
  correrHilo(workerData, HOOKS);
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await principal();
}
