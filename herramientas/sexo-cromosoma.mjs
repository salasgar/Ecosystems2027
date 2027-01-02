// Reproducción sexual en el cromosoma (experimento 23): ejecuta una serie (una combinación de
// parámetros y de siembra, con varias semillas) y guarda un JSON por semilla. No saca
// conclusiones: de eso se encarga analizar-sexo.mjs.
//
//   node herramientas/sexo-cromosoma.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--anios 20] [--muestra 20] [--hilos 6]
//        [--siembra azar|seguir|competencia|contacto|contacto-girado] [--estados CARPETA] [--origen SERIE]
//        [--guardar 1] [--giro 37] [clave=valor ...]
//
//   --siembra  azar              desde cero, con organismos al azar (la fase de arranque de siempre)
//              seguir            la población final de otra serie (`--origen`), misma semilla, reloj a cero
//              competencia       lo mismo, y en las letras que no usa nadie se escribe a la mitad de los
//                                organismos, al azar, el gen del sexo entero, y a la otra mitad, el que no hace nada
//              contacto          lo mismo, pero los de la mitad oeste llevan el que no hace nada y los de la
//                                este, el del sexo (con `sexo` = siempre o no, ninguno hace nada: son marcas)
//              contacto-girado   además, el cromosoma de los de la mitad este se gira `--giro` letras: tienen los
//                                mismos genes y los mismos niveles, pero en otros sitios
//   --estados  dónde se guardan y se buscan las poblaciones finales
//   --variantes 1: guarda además, en cada muestra, cuántos organismos tienen cada letra buena de las dos
//              capacidades útiles, cuántas parejas de letras buenas compiten y cuántas variantes mejores que la
//              media hay a la vez; y, en los cruces, si la pareja era mejor o peor que quien cría. No cambia la
//              simulación (añadido después de la tanda, para analizar-variantes.mjs)
//   --guardar  1: guarda la población final en `--estados`, para otras series
//
// Una semilla cuyo JSON ya existe no se repite: se puede cortar y volver a lanzar.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { NIVEL_MAXIMO, CIFRA_POR_NIVEL, leerCromosoma, nivelDe, posicionDe, nivelViable, distanciaGenetica } from '../js/motor/cromosoma.js';
import { secuenciaDelSexo } from '../js/motor/sexo.js';
import { estadoDeMundo, mundoDeEstado, empaquetar, desempaquetar } from '../js/motor/serializar.js';
import { leerArgumentos } from './argumentos.mjs';

const DOS32 = 4294967296;
const LARGO = 17;
/** Tramos de la distancia genética entre los dos progenitores de un cruce. */
export const TRAMOS = [0, 0.05, 0.1, 0.2, 0.3, 0.5, 1];

/** Primera letra de la ventana de 17 que menos organismos usan para la fotosíntesis o la reproducción. */
export function ventanaLibre(mundo) {
  const L = mundo.p.longitudCromosoma;
  const uso = new Int32Array(L);
  for (let i = 0; i < mundo.N; i++) {
    for (const nombre of ['fotosintesis', 'reproduccion']) {
      const pos = posicionDe(mundo.cromosoma, i * L, L, mundo.tablaCodigo[nombre]);
      if (pos >= 0) for (let k = 0; k < LARGO; k++) uso[(pos + k) % L]++;
    }
  }
  let mejor = 0;
  let menor = Infinity;
  for (let w = 0; w < L; w++) {
    let u = 0;
    for (let k = 0; k < LARGO; k++) u += uso[(w + k) % L];
    if (u < menor) { menor = u; mejor = w; }
  }
  return { ventana: mejor, usada: mundo.N ? menor / LARGO / mundo.N : 0 };
}

function escribir(mundo, i, desde, secuencia) {
  const L = mundo.p.longitudCromosoma;
  for (let k = 0; k < LARGO; k++) mundo.cromosoma[i * L + ((desde + k) % L)] = secuencia[k];
}

function girar(mundo, i, giro) {
  const L = mundo.p.longitudCromosoma;
  const v = mundo.cromosoma.slice(i * L, (i + 1) * L);
  for (let k = 0; k < L; k++) mundo.cromosoma[i * L + ((k + giro) % L)] = v[k];
}

/** El mundo de partida de una semilla. */
function preparar({ parametros, semilla, siembra, estados, origen, giro }) {
  if (siembra === 'azar') {
    const mundo = crearMundo(parametros, semilla);
    sembrar(mundo);
    return { mundo, siembra: null };
  }
  const bytes = readFileSync(join(estados, `${origen}-${semilla}.eco`));
  const e = desempaquetar(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  // Los mismos organismos con los parámetros nuevos, el reloj a cero y otro azar.
  e.p = parametros;
  for (const c of ['candidato', 'nacimiento', 'finTramo']) for (let i = 0; i < e.N; i++) e.campos[c][i] -= e.t;
  e.t = 0;
  e.diaVisto = -1;
  e.azar = crearAzar(1000 + semilla);
  e.arranque.activo = false;
  const mundo = mundoDeEstado(e);
  const sorteo = crearAzar(5000 + semilla);
  let info = null;
  if (siembra !== 'seguir') {
    const { ventana, usada } = ventanaLibre(mundo);
    const S = secuenciaDelSexo(mundo.tablaCodigo.sexo ? sinSexo(mundo.tablaCodigo) : mundo.tablaCodigo, mundo.p.semillaCodigo);
    const nada = mundo.tablaCodigo.neutra;
    info = { ventana, usada, giro: siembra === 'contacto-girado' ? giro : 0 };
    for (let i = 0; i < mundo.N; i++) {
      const este = mundo.col[i] >= mundo.n / 2;
      const conS = siembra === 'competencia' ? entero32(sorteo) < DOS32 / 2 : este;
      escribir(mundo, i, ventana, conS ? S : nada);
      if (siembra === 'contacto-girado' && este) girar(mundo, i, giro);
      if (siembra !== 'competencia') mundo.fundador[i] = este ? 1 : 0;
    }
  } else for (let i = 0; i < mundo.N; i++) mundo.fundador[i] = i;
  for (let i = 0; i < mundo.N; i++) leerCromosoma(mundo, i);
  return { mundo, siembra: info };
}
const sinSexo = ({ sexo, ...tabla }) => tabla;

function simular(tarea) {
  const { semilla, anios, muestra, siembra } = tarea;
  const { mundo, siembra: info } = preparar(tarea);
  const { p } = mundo;
  const L = p.longitudCromosoma;
  const seqS = mundo.tablaCodigo.sexo ?? secuenciaDelSexo(mundo.tablaCodigo, p.semillaCodigo);
  const azar = crearAzar(9000 + semilla); // de la herramienta: medir no toca el del mundo
  const viable = nivelViable(p, p.capacidadInicialMax);
  const contacto = siembra.startsWith('contacto');

  // --- Cruces: qué sale antes de mutar, según la distancia entre los progenitores y según si
  // los dos tienen los genes en los mismos sitios, solo cambia de sitio el de la reproducción, o cambia el
  // de la fotosíntesis (el único que puede dejar inviable a la cría).
  const casilla = () => ({ n: 0, inviables: 0, peores: 0, mejores: 0, cambio: 0 });
  const nuevaTabla = () => ({ mismos: TRAMOS.slice(1).map(casilla), otraR: TRAMOS.slice(1).map(casilla), otraF: TRAMOS.slice(1).map(casilla), noViables: casilla() });
  const cruces = { arranque: nuevaTabla(), despues: nuevaTabla() };
  const donde = (i, nombre) => posicionDe(mundo.cromosoma, i * L, L, mundo.tablaCodigo[nombre]);
  mundo.alCruzar = (i, k, j) => {
    const de = (x, nombre) => nivelDe(mundo.cromosoma, x * L, L, mundo.tablaCodigo[nombre]);
    const Fi = mundo.fotosintesis[i] / CIFRA_POR_NIVEL, Fk = mundo.fotosintesis[k] / CIFRA_POR_NIVEL, Fj = de(j, 'fotosintesis');
    const Ri = mundo.cria[i] / CIFRA_POR_NIVEL, Rk = mundo.cria[k] / CIFRA_POR_NIVEL, Rj = de(j, 'reproduccion');
    const t = cruces[mundo.arranque.activo ? 'arranque' : 'despues'];
    let c;
    if (Fi >= viable && Fk >= viable) {
      const d = distanciaGenetica(mundo, i, k);
      let q = 0;
      while (q < TRAMOS.length - 2 && d >= TRAMOS[q + 1]) q++;
      const F = donde(i, 'fotosintesis') === donde(k, 'fotosintesis');
      const R = donde(i, 'reproduccion') === donde(k, 'reproduccion');
      c = t[!F ? 'otraF' : !R ? 'otraR' : 'mismos'][q];
    } else c = t.noViables; // alguno de los dos ya era inviable
    c.n++;
    if (Fj < viable) c.inviables++;
    const sj = Fj + Rj;
    const si = Fi + Ri;
    const sk = Fk + Rk;
    if (tarea.variantes) {
      donantes.n++;
      donantes.diferencia += sk - si;
      if (sk > si + 1e-9) donantes.mejor++;
      if (sk < si - 1e-9) donantes.peor++;
      if (mundo.probSexo !== null) {
        if (de(k, 'sexo') > 0) donantes.parejaConGen++;
        if (de(j, 'sexo') === 0) donantes.criaSinGen++;
      }
    }
    if (sj < Math.min(si, sk) - 1e-9) c.peores++;
    if (sj > Math.max(si, sk) + 1e-9) c.mejores++;
    c.cambio += sj - (si + sk) / 2;
  };

  // La ventana en la que se escribieron el gen del sexo (S) y el que no hace nada (N).
  const cN = mundo.tablaCodigo.neutra;
  const enVentana = info ? (i, desde, secuencia, largo) => {
    let iguales = 0;
    for (let k = 0; k < largo; k++) if (mundo.cromosoma[i * L + ((desde + k) % L)] === secuencia[k]) iguales++;
    return iguales;
  } : null;
  // En el contacto, si lleva la marca de cada lado, aunque haya mutado: al menos 10 de sus 17 letras en el
  // sitio en que se escribió (la del este, girada si los de ese lado lo están). Puede llevar las dos o ninguna.
  const marcas = (i) => ({
    delEste: enVentana(i, info.ventana + info.giro, seqS, LARGO) >= 10,
    delOeste: enVentana(i, info.ventana, cN, LARGO) >= 10,
  });

  // Con --variantes: las 13 letras de nivel de la fotosíntesis y las 13 de la reproducción, cada una buena o
  // no según la secuencia de ahora, en la copia que se lee.
  const donantes = { n: 0, mejor: 0, peor: 0, diferencia: 0, parejaConGen: 0, criaSinGen: 0 };
  const variantes = () => {
    const N = mundo.N;
    const LETRAS = 26;
    const unas = new Int32Array(LETRAS); // organismos con cada letra buena
    const pares = new Int32Array(LETRAS * LETRAS); // organismos con cada dos a la vez
    const clases = new Map(); // nivel de las dos → organismos
    let total = 0;
    for (let i = 0; i < N; i++) {
      const tiene = [];
      ['fotosintesis', 'reproduccion'].forEach((nombre, q) => {
        const pos = donde(i, nombre);
        if (pos < 0) return;
        for (let k = 4; k < LARGO; k++) if (mundo.cromosoma[i * L + ((pos + k) % L)] === mundo.tablaCodigo[nombre][k]) tiene.push(q * 13 + k - 4);
      });
      for (const a of tiene) { unas[a]++; for (const b of tiene) if (b > a) pares[a * LETRAS + b]++; }
      const F = mundo.fotosintesis[i] / CIFRA_POR_NIVEL, R = mundo.cria[i] / CIFRA_POR_NIVEL;
      total += F + R;
      const clave = `${F.toFixed(2)}/${R.toFixed(2)}`;
      const c = clases.get(clave);
      if (c) c.n++; else clases.set(clave, { n: 1, suma: F + R });
    }
    let enJuego = 0, compiten = 0;
    const juega = (a) => unas[a] >= 0.05 * N && unas[a] <= 0.95 * N;
    for (let a = 0; a < LETRAS; a++) if (juega(a)) {
      enJuego++;
      // Compiten: cada una la tiene sin la otra el 5 % o más, y casi nadie (menos del 1 %) tiene las dos.
      for (let b = a + 1; b < LETRAS; b++) if (juega(b)) {
        const dos = pares[a * LETRAS + b];
        if (unas[a] - dos >= 0.05 * N && unas[b] - dos >= 0.05 * N && dos < 0.01 * N) compiten++;
      }
    }
    // Variantes mejores que la media: niveles distintos con el 1 % de los organismos o más, medio punto por encima.
    const mejores = [...clases.values()].filter((c) => c.n >= 0.01 * N && c.suma >= total / N + 0.5).length;
    return { letras: Array.from(unas, (x) => Number((x / N).toFixed(4))), enJuego, compiten, mejores };
  };

  const medir = () => {
    const N = mundo.N;
    const s = { F: 0, R: 0, nada: 0, sexo: 0, conS: 0, conN: 0, viables: 0, este: 0, flujo: 0, soloEste: 0, soloOeste: 0, ambas: 0, ninguna: 0, vS: 0, vN: 0 };
    const codigos = { F: 0, R: 0 };
    for (let i = 0; i < N; i++) {
      const F = mundo.fotosintesis[i] / CIFRA_POR_NIVEL;
      const R = mundo.cria[i] / CIFRA_POR_NIVEL;
      const nn = mundo.neutra[i] / CIFRA_POR_NIVEL;
      const S = nivelDe(mundo.cromosoma, i * L, L, seqS);
      s.F += F; s.R += R; s.nada += nn; s.sexo += S;
      if (F > 0) codigos.F++;
      if (R > 0) codigos.R++;
      if (F >= viable) s.viables++;
      if (S > 0) s.conS++;
      if (nn > 0) s.conN++;
      if (siembra === 'competencia') {
        if (enVentana(i, info.ventana, seqS, 4) === 4) s.vS++;
        if (enVentana(i, info.ventana, cN, 4) === 4) s.vN++;
      }
      if (contacto) {
        if (mundo.fundador[i] === 1) s.este++;
        const { delEste, delOeste } = marcas(i);
        s[delEste && delOeste ? 'ambas' : delEste ? 'soloEste' : delOeste ? 'soloOeste' : 'ninguna']++;
        if (mundo.fundador[i] === 1 ? delOeste : delEste) s.flujo++; // lleva la marca del otro lado
      }
    }
    for (const c of Object.keys(s)) s[c] = N ? s[c] / N : null;
    let d = 0;
    if (N > 1) for (let k = 0; k < 300; k++) d += distanciaGenetica(mundo, Math.floor((entero32(azar) / DOS32) * N), Math.floor((entero32(azar) / DOS32) * N));
    return {
      dia: Math.round(mundo.t / p.ciclosPorDia), N, ...s, codF: N ? codigos.F / N : null, codR: N ? codigos.R / N : null, distancia: N > 1 ? d / 300 : null,
      nacimientos: mundo.cont.nacimientos, sexuales: mundo.cont.nacimientosSexuales ?? 0,
      hambre: mundo.cont.muertesInanicion, azar: mundo.cont.muertesAzar, arranque: mundo.arranque.activo ? 1 : 0,
      ...(tarea.variantes && N > 0 ? variantes() : {}),
    };
  };

  const muestras = [medir()];
  const total = Math.round(anios * p.diasPorAnio);
  let extincion = null;
  for (let dia = 1; dia <= total; dia++) {
    avanzar(mundo, p.ciclosPorDia);
    if (mundo.N === 0 && !mundo.arranque.activo) extincion = dia;
    if (dia % muestra === 0 || dia === total || extincion !== null) muestras.push(medir());
    if (extincion !== null) break;
  }
  if (tarea.guardar && mundo.N > 0) {
    mkdirSync(tarea.estados, { recursive: true });
    writeFileSync(join(tarea.estados, `${tarea.serie}-${semilla}.eco`), new Uint8Array(empaquetar(estadoDeMundo(mundo))));
  }
  return {
    serie: tarea.serie, semilla, anios, muestra, siembra, origen: tarea.origen, giro: siembra === 'contacto-girado' ? tarea.giro : 0,
    parametros: p, viable, info, finArranque: mundo.arranque.activo ? null : mundo.arranque.diaFin, extincion, cruces, muestras,
    ...(tarea.variantes ? { donantes } : {}),
  };
}

if (!isMainThread) {
  parentPort.on('message', (tarea) => {
    const r = simular(tarea);
    const ruta = join(tarea.salida, `${tarea.serie}-${tarea.semilla}.json`);
    writeFileSync(`${ruta}.parcial`, JSON.stringify(r, (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toPrecision(6)) : v)));
    renameSync(`${ruta}.parcial`, ruta);
    const u = r.muestras[r.muestras.length - 1];
    parentPort.postMessage(`${r.serie} semilla ${r.semilla}: N ${u.N} F ${u.F?.toFixed(1)} R ${u.R?.toFixed(1)} conS ${u.conS?.toFixed(2)} conN ${u.conN?.toFixed(2)} sexuales ${u.sexuales}/${u.nacimientos} arranque ${r.finArranque}${r.extincion ? ` EXTINTA el día ${r.extincion}` : ''}`);
  });
} else if (process.argv[1] && fileURLToPath(import.meta.url).endsWith('sexo-cromosoma.mjs')) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    serie: '', salida: '', semillas: [1, 2, 3, 4, 5, 6], anios: 20, muestra: 20, hilos: 6,
    siembra: 'azar', estados: '/tmp/eco-cola/exp23-estados', origen: '', guardar: 0, giro: 37, variantes: 0,
  });
  if (!o.serie || !o.salida) { console.error('Faltan --serie y --salida.'); process.exit(1); }
  const p = crearMundo(parametros, 1).p;
  if (p.cromosoma !== 'si' || p.reproduccionCromosoma !== 'si' || p.mutacionLongitud > 0 || p.mutacionLongitudCiclo > 0) {
    console.error('Hacen falta cromosoma = si, reproduccionCromosoma = si y longitud fija.'); process.exit(1);
  }
  mkdirSync(o.salida, { recursive: true });
  const cola = o.semillas.filter((s) => !existsSync(join(o.salida, `${o.serie}-${s}.json`)));
  const inicio = Date.now();
  await Promise.all(Array.from({ length: Math.min(o.hilos, cola.length) }, () => new Promise((resolver, rechazar) => {
    const w = new Worker(fileURLToPath(import.meta.url));
    const siguiente = () => {
      if (!cola.length) { w.terminate().then(resolver); return; }
      w.postMessage({ ...o, parametros: p, semilla: cola.shift(), guardar: Boolean(o.guardar), variantes: Boolean(o.variantes) });
    };
    w.on('message', (texto) => { console.log(texto); siguiente(); });
    w.on('error', rechazar);
    siguiente();
  })));
  console.log(`# ${o.serie}: ${((Date.now() - inicio) / 1000).toFixed(0)} s`);
}
