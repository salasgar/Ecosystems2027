// Competencia por la luz (experimento 27): simula una serie (unos parámetros, varias semillas) y
// deja las medidas de cada semilla en un JSON. El informe lo hace herramientas/luz-analisis.mjs.
//
//   node herramientas/luz.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--anios 20] [--ventana 5] [--hilos 6] [clave=valor ...]
//
// La semilla que ya tenga su JSON no se repite: se puede cortar y volver a lanzar. Junto al
// JSON queda el mundo final (SERIE-SEMILLA.eco, se abre en la app).
//
// Medidas (las definiciones, en la ficha):
//   cada 36 días   población, energía, luz que llega, se captura y se aprovecha, nacimientos y muertes; media,
//                  desviación y reparto de los dos genes y sus testigos; parentesco dentro de la zona; parte que vive en los polos.
//                  Y los deciles del número sacado al nacer, de todos y del primero de cada zona: dicen cuánto pesa de verdad la suerte.
//   en los últimos `ventana` años, ciclo a ciclo: nacimientos, muertes y luz según el puesto en el orden y cuántos
//                  hay en la zona, y la selección de cada gen dentro de la zona y entre zonas (luz.js, activarMedidaLuz).
//
// Medir no gasta azar del mundo ni cambia nada. Misma semilla y parámetros, mismo resultado.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { crearMundo, sembrar, activarSeguimiento, energiaTotal } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { activarMedidaLuz, anotarMuerteLuz, GENES_LUZ } from '../js/motor/luz.js';
import { guardarSimulacion } from '../js/motor/serializar.js';
import { leerArgumentos } from './argumentos.mjs';

const DIAS_MUESTRA = 36;
const CUENTAS = ['pasos', 'nacimientos', 'muertesInanicion', 'muertesAzar', 'luzLlega', 'luzCapturada', 'luzAprovechada', 'gastoLuz', 'ingreso', 'reproduccion'];
const OTROS = ['cap', 'umbral', 'reserva', 'vel'];

const red = (v, n = 6) => (Number.isFinite(v) ? Number(v.toPrecision(n)) : null);

/**
 * Parentesco dentro de la zona, con un gen que no hace nada: la correlación de ese gen entre dos
 * organismos distintos de la misma zona, respecto a la población entera. 0: los de la zona se parecen
 * lo mismo que dos cualesquiera; 1: son iguales y distintos de los de fuera.
 */
function parecidoEnZona(m, gen) {
  const { N, celda } = m;
  const v = m[gen];
  const { zonaDe, zonas } = m.luz;
  let media = 0;
  for (let i = 0; i < N; i++) media += v[i] / N;
  const s = new Float64Array(zonas);
  const s2 = new Float64Array(zonas);
  const k = new Int32Array(zonas);
  let varianza = 0;
  for (let i = 0; i < N; i++) {
    const d = v[i] - media;
    const z = zonaDe[celda[i]];
    s[z] += d; s2[z] += d * d; k[z]++;
    varianza += (d * d) / N;
  }
  let suma = 0;
  let parejas = 0;
  for (let z = 0; z < zonas; z++) { suma += s[z] ** 2 - s2[z]; parejas += k[z] * (k[z] - 1); }
  return parejas > 0 && varianza > 0 ? suma / parejas / varianza : NaN;
}

/** Números del sorteo del que iría primero en cada zona habitada, con el orden que use el mundo. */
function sorteoDeLosPrimeros(m) {
  const { N, celda, sorteoLuz, altura, nacimiento, p } = m;
  const clave = (i) => (p.ordenLuz === 'altura' ? altura[i] + p.suerteAltura * sorteoLuz[i] : p.ordenLuz === 'edad' ? -nacimiento[i] : sorteoLuz[i]);
  const primero = new Int32Array(m.luz.zonas).fill(-1);
  for (let i = 0; i < N; i++) {
    const z = m.luz.zonaDe[celda[i]];
    const q = primero[z];
    if (q < 0 || clave(i) > clave(q) || (clave(i) === clave(q) && sorteoLuz[i] > sorteoLuz[q])) primero[z] = i;
  }
  return Float64Array.from([...primero].filter((i) => i >= 0), (i) => sorteoLuz[i]);
}

/** El mínimo, los nueve deciles y el máximo de una lista ya ordenada. */
const deciles = (v, cifras) => Array.from({ length: 11 }, (_, q) => red(v[Math.round((q / 10) * (v.length - 1))], cifras));

function simular({ parametros, semilla, anios, ventana, serie }) {
  const inicio = Date.now();
  const m = crearMundo(parametros, semilla);
  sembrar(m);
  const con = m.luz !== null;
  const D = m.p.ciclosPorDia;
  const A = m.p.diasPorAnio;
  const muestras = [];
  let antes = { ...m.cont };
  const medir = (dia) => {
    const N = m.N;
    const x = { dia, N, energia: red(energiaTotal(m)) };
    for (const k of CUENTAS) x[k] = red(m.cont[k] - antes[k], 9);
    antes = { ...m.cont };
    muestras.push(x);
    if (N === 0) return;
    for (const g of OTROS) { let s = 0; for (let i = 0; i < N; i++) s += m[g][i]; x[g] = red(s / N); }
    // Parte de la población que vive en la primera y en la última franja de zonas: los polos tienen menos vecinas y
    // por eso menos muerte al azar. Repartidos por igual serían 2 · ladoZona / filas.
    { const L = m.p.ladoZona; let s = 0; for (let i = 0; i < N; i++) if (m.fila[i] < L || m.fila[i] >= m.m - L) s++; x.enPolos = red(s / N); }
    if (!con) return;
    for (const g of GENES_LUZ) {
      const v = Float64Array.from(m[g].subarray(0, N)).sort();
      let s = 0;
      let s2 = 0;
      for (const a of v) { s += a; s2 += a * a; }
      x[g] = red(s / N);
      x[`${g}Desviacion`] = red(Math.sqrt(Math.max(0, s2 / N - (s / N) ** 2)));
      // Y, para la captura, cuántos hay en cada décima.
      x[`${g}Deciles`] = deciles(v, 4);
      if (!g.endsWith('ltura')) {
        const h = new Array(10).fill(0);
        for (const a of v) h[Math.min(9, Math.floor(a * 10))]++;
        x[`${g}Reparto`] = h;
      }
    }
    x.sorteoDeciles = deciles(Float64Array.from(m.sorteoLuz.subarray(0, N)).sort(), 6);
    x.sorteoPrimeroDeciles = deciles(sorteoDeLosPrimeros(m).sort(), 6);
    x.parentesco = red((parecidoEnZona(m, 'testigoCaptura') + parecidoEnZona(m, 'testigoAltura')) / 2);
  };
  const dias = Math.floor((anios * A) / DIAS_MUESTRA) * DIAS_MUESTRA;
  const desde = Math.ceil(((anios - ventana) * A) / DIAS_MUESTRA) * DIAS_MUESTRA;
  let medida = null;
  let pasosAntes = 0;
  let diasMedidos = 0;
  for (let dia = DIAS_MUESTRA; dia <= dias && m.N > 0; dia += DIAS_MUESTRA) {
    if (con && medida === null && dia > desde) {
      medida = activarMedidaLuz(m);
      activarSeguimiento(m, (i) => anotarMuerteLuz(m, i));
      pasosAntes = m.cont.pasos;
    }
    avanzar(m, dia * D - m.t);
    medir(dia);
    if (medida !== null) diasMedidos += DIAS_MUESTRA;
  }
  const datos = { serie, semilla, anios, ventana, parametros: m.p, segundos: (Date.now() - inicio) / 1000, muestras };
  if (medida !== null) {
    datos.medida = {
      anios: diasMedidos / A,
      poblacion: red((m.cont.pasos - pasosAntes) / (diasMedidos * D)),
      dentro: Array.from(medida.dentro, (v) => red(v)),
      entre: Array.from(medida.entre, (v) => red(v)),
      // Solo las posiciones con alguien: [cuántos en la zona, puesto, presencia, nacimientos, muertes, capturada, aprovechada].
      puestos: [],
    };
    const lado = m.luz.mayor + 1;
    medida.presencia.forEach((v, d) => {
      if (v > 0) datos.medida.puestos.push([Math.floor(d / lado), d % lado, v, medida.nacimientos[d], medida.muertes[d], red(medida.capturada[d]), red(medida.aprovechada[d])]);
    });
  }
  return { datos, eco: guardarSimulacion(m, null) };
}

if (isMainThread) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3, 4, 5, 6, 7, 8], anios: 20, ventana: 5, hilos: 6, serie: 'prueba', salida: '/tmp/eco-cola/exp27-crudos',
  });
  mkdirSync(o.salida, { recursive: true });
  const pendientes = o.semillas.filter((s) => !existsSync(join(o.salida, `${o.serie}-${s}.json`)));
  let fallos = 0;
  await Promise.all(Array.from({ length: Math.min(o.hilos, pendientes.length) }, async () => {
    while (pendientes.length) {
      const semilla = pendientes.shift();
      try {
        const r = await new Promise((bien, mal) => {
          const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios: o.anios, ventana: o.ventana, serie: o.serie } });
          w.once('message', bien);
          w.once('error', mal);
        });
        const base = join(o.salida, `${o.serie}-${semilla}`);
        writeFileSync(`${base}.eco`, new Uint8Array(r.eco));
        writeFileSync(`${base}.json.tmp`, JSON.stringify(r.datos));
        renameSync(`${base}.json.tmp`, `${base}.json`);
        const u = r.datos.muestras.at(-1);
        console.log(`${o.serie} semilla ${semilla}: año ${red(u.dia / r.datos.parametros.diasPorAnio, 3)}, N ${u.N}, captura ${u.captura ?? '—'} (testigo ${u.testigoCaptura ?? '—'}), altura ${u.altura ?? '—'} (testigo ${u.testigoAltura ?? '—'}), aprovechada ${red(u.luzAprovechada / u.luzLlega, 3)} · ${Math.round(r.datos.segundos)} s`);
      } catch (e) {
        fallos++;
        console.error(`${o.serie} semilla ${semilla}: ERROR ${e.stack}`);
      }
    }
  }));
  process.exit(fallos ? 1 : 0);
} else {
  parentPort.postMessage(simular(workerData));
}
