// Colonias (experimento 25): simula una serie (unos parámetros, varias semillas) y deja
// las medidas de cada semilla en un JSON. El informe lo hace herramientas/colonias-analisis.mjs.
//
//   node herramientas/colonias.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--anios 40] [--desde 0] [--hilos 6] [clave=valor ...]
//        --desde 0: las cohortes de recién nacidos se siguen a partir de ese año
//
// La semilla que ya tenga su JSON no se repite: se puede cortar y volver a lanzar. Junto al
// JSON queda el mundo final (SERIE-SEMILLA.eco, se abre en la app).
//
// Medidas (las definiciones, en la ficha):
//   cada 36 días  población, genes (con sus testigos), muertes por causa, tamaños de las colonias.
//   cada 108 días, desde el año `desde`: una cohorte. Se marcan los nacidos en 2 días (menos
//                 las hijas de otra ya marcada y quien muere en el ciclo en que nace) y se
//                 mira, 3, 10, 30 y 90 días después, cuáles viven y cuántos descendientes vivos tienen
//                 (ellos incluidos), por separado los que nacieron unidos y los sueltos y por
//                 décimas del apego de su madre. Dentro de una décima, quién nace unido lo decide
//                 un sorteo: es un experimento al azar dentro del mismo mundo y momento.
//                 Y las colonias de 5 o más de ese día: cuántas siguen. Una sigue si alguno de los que
//                 estaban en ella vive y está en una colonia de 5 o más (`siguen`, primera cifra) o de 2
//                 o más (segunda). La tercera cuenta también a los descendientes de los que estaban:
//                 no es la misma colonia, porque incluye las que fundan las hijas que nacen sueltas.
//
// Medir no gasta azar del mundo ni cambia nada. Misma semilla y parámetros, mismo resultado.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { crearMundo, sembrar, activarRastro } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { colonias } from '../js/motor/uniones.js';
import { guardarSimulacion } from '../js/motor/serializar.js';
import { leerArgumentos } from './argumentos.mjs';

const DIAS_MUESTRA = 36;
const TRAMOS_COHORTE = 3;            // muestras entre cohorte y cohorte
const DIAS_COHORTE = 2;              // días en los que se marcan recién nacidos
const HORIZONTES = [3, 10, 30, 90];  // días, contados desde que se deja de marcar
const CORTES = [1, 2, 5, 10, 20, 50, 100]; // tamaños de colonia: 1, 2-4, 5-9, 10-19, 20-49, 50-99, 100 o más
const GENES = ['apego', 'testigoApego', 'ataque', 'fotosintesis', 'defensa', 'neutra', 'vel', 'testigoVel', 'umbral', 'reserva', 'cap'];
const CUENTAS = ['nacimientos', 'nacidosUnidos', 'muertesDepredacion', 'muertesAzar', 'muertesInanicion', 'encuentros', 'defendidos',
  'cambiosLogrados', 'pasos'];

const red = (v, n = 5) => (Number.isFinite(v) ? Number(v.toPrecision(n)) : null);

function simular({ parametros, semilla, anios, desde, serie }) {
  const m = crearMundo(parametros, semilla);
  sembrar(m);
  activarRastro(m, 2); // 0: marca de la cohorte; 1: marca de la colonia
  const con = m.uniones !== null;
  const D = m.p.ciclosPorDia;
  const A = m.p.diasPorAnio;
  const { rastro } = m;
  const muestras = [];
  const cohortes = [];
  const persistencia = [];
  let antes = { ...m.cont };

  const medir = (dia) => {
    const N = m.N;
    const x = { dia, N };
    for (const k of CUENTAS) x[k] = m.cont[k] - antes[k];
    antes = { ...m.cont };
    muestras.push(x);
    if (N === 0) return;
    for (const g of GENES) {
      if (!m[g]) continue;
      let s = 0;
      let s2 = 0;
      for (let i = 0; i < N; i++) { s += m[g][i]; s2 += m[g][i] ** 2; }
      x[g] = red(s / N);
      if (g === 'apego' || g === 'testigoApego') x[`${g}Desviacion`] = red(Math.sqrt(Math.max(0, s2 / N - (s / N) ** 2)));
    }
    if (!con) return;
    const h = new Array(10).fill(0);
    const ht = new Array(10).fill(0);
    for (let i = 0; i < N; i++) { h[Math.min(9, Math.floor(m.apego[i] * 10))]++; ht[Math.min(9, Math.floor(m.testigoApego[i] * 10))]++; }
    x.reparto = h;
    x.repartoTestigo = ht;
    const { colonia, tamanos } = colonias(m);
    const clases = new Array(CORTES.length).fill(0); // organismos que viven en colonias de cada clase
    let ponderado = 0;
    for (const t of tamanos) { let c = CORTES.length - 1; while (t < CORTES[c]) c--; clases[c] += t; ponderado += t * t; }
    x.clases = clases;
    x.mayor = tamanos.reduce((a, b) => Math.max(a, b), 0);
    x.tamanoVisto = red(ponderado / N); // tamaño medio de la colonia en la que vive un organismo
    // Capacidades de los unidos y de los sueltos en ese momento.
    const s = { unidos: [0, 0, 0, 0], sueltos: [0, 0, 0, 0] };
    for (let i = 0; i < N; i++) {
      const g = tamanos[colonia[i]] > 1 ? s.unidos : s.sueltos;
      g[0]++; g[1] += m.ataque[i]; g[2] += m.defensa[i]; g[3] += m.t - m.nacimiento[i];
    }
    for (const g of ['unidos', 'sueltos']) x[g] = { n: s[g][0], ataque: red(s[g][1] / s[g][0]), defensa: red(s[g][2] / s[g][0]), edadDias: red(s[g][3] / s[g][0] / D) };
  };

  /** Una cohorte: simula ella misma hasta 92 días después de `dia`, y mide las muestras que caigan en medio. */
  const seguir = (dia) => {
    const hasta = (d) => { // hasta el día d, parando a medir
      while (proxima <= d) { avanzar(m, proxima * D - m.t); medir(proxima); proxima += DIAS_MUESTRA; }
      avanzar(m, d * D - m.t);
    };
    rastro.fill(-1, 0, 2 * m.N);
    // Colonias de 5 o más: cada miembro, con el número de la suya.
    const grandes = [];
    const marcado = m.t; // quien nace a partir de este ciclo no estaba en ninguna
    {
      const { colonia, tamanos } = colonias(m);
      const numero = new Map();
      for (let i = 0; i < m.N; i++) {
        const c = colonia[i];
        if (tamanos[c] < 5) continue;
        if (!numero.has(c)) { numero.set(c, grandes.length); grandes.push(tamanos[c]); }
        rastro[2 * i + 1] = numero.get(c);
      }
    }
    const nacidos = []; // de cada uno: ciclo en que nació, si nació unido y la décima del apego de su madre
    for (let q = 0; q < DIAS_COHORTE * D; q++) {
      const t = m.t;
      avanzar(m, 1);
      for (let i = 0; i < m.N; i++) {
        if (m.nacimiento[i] !== t || rastro[2 * i] >= 0) continue; // o es hijo de uno ya marcado
        rastro[2 * i] = nacidos.length;
        nacidos.push([t, m.nacioUnido[i], Math.min(9, Math.floor(m.apegoMadre[i] * 10))]);
      }
    }
    // celdas[décima][unido] = [cuántos, (vivos, descendientes, descendientes²) en cada horizonte]
    const celdas = Array.from({ length: 10 }, () => [0, 1].map(() => new Array(1 + 3 * HORIZONTES.length).fill(0)));
    for (const [, u, d] of nacidos) celdas[d][u][0]++;
    const siguen = [];
    HORIZONTES.forEach((h, hh) => {
      hasta(dia + DIAS_COHORTE + h);
      const vivo = new Uint8Array(nacidos.length);
      const desc = new Int32Array(nacidos.length);
      for (let i = 0; i < m.N; i++) {
        const k = rastro[2 * i];
        if (k < 0) continue;
        desc[k]++;
        if (m.nacimiento[i] === nacidos[k][0]) vivo[k] = 1;
      }
      nacidos.forEach(([, u, d], k) => {
        const c = celdas[d][u];
        c[1 + 3 * hh] += vivo[k];
        c[2 + 3 * hh] += desc[k];
        c[3 + 3 * hh] += desc[k] ** 2;
      });
      const { colonia, tamanos } = colonias(m);
      const mejor = new Int32Array(grandes.length);   // con alguno de los que estaban
      const linaje = new Int32Array(grandes.length);  // con alguno de ellos o de sus descendientes
      for (let i = 0; i < m.N; i++) {
        const k = rastro[2 * i + 1];
        if (k < 0) continue;
        const t = tamanos[colonia[i]];
        linaje[k] = Math.max(linaje[k], t);
        if (m.nacimiento[i] < marcado) mejor[k] = Math.max(mejor[k], t);
      }
      siguen.push([mejor.filter((x) => x >= 5).length, mejor.filter((x) => x >= 2).length, linaje.filter((x) => x >= 5).length]);
    });
    cohortes.push({ dia, celdas });
    persistencia.push({ dia, colonias: grandes.length, siguen });
  };

  let proxima = DIAS_MUESTRA; // día de la próxima muestra
  let siguiente = Math.max(1, Math.ceil((desde * A) / DIAS_MUESTRA)) * DIAS_MUESTRA; // y de la próxima cohorte
  while (proxima <= anios * A) {
    const dia = proxima;
    avanzar(m, dia * D - m.t);
    medir(dia);
    proxima += DIAS_MUESTRA;
    if (m.N === 0) break;
    if (con && dia === siguiente && dia + DIAS_COHORTE + HORIZONTES.at(-1) <= anios * A) {
      seguir(dia);
      siguiente += TRAMOS_COHORTE * DIAS_MUESTRA;
    }
  }
  return {
    datos: { serie, semilla, anios, desde, parametros: m.p, horizontes: HORIZONTES, cortes: CORTES, finArranque: m.arranque.diaFin, muestras, cohortes, persistencia },
    eco: guardarSimulacion(m, null),
  };
}

if (isMainThread) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3, 4, 5, 6, 7, 8], anios: 40, desde: 0, hilos: 6, serie: 'prueba', salida: '/tmp/eco-cola/exp25-crudos',
  });
  mkdirSync(o.salida, { recursive: true });
  const pendientes = o.semillas.filter((s) => !existsSync(join(o.salida, `${o.serie}-${s}.json`)));
  const inicio = Date.now();
  let fallos = 0;
  await Promise.all(Array.from({ length: Math.min(o.hilos, pendientes.length) }, async () => {
    while (pendientes.length) {
      const semilla = pendientes.shift();
      try {
        const r = await new Promise((bien, mal) => {
          const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios: o.anios, desde: o.desde, serie: o.serie } });
          w.once('message', bien);
          w.once('error', mal);
        });
        const base = join(o.salida, `${o.serie}-${semilla}`);
        writeFileSync(`${base}.eco`, new Uint8Array(r.eco));
        writeFileSync(`${base}.json.tmp`, JSON.stringify(r.datos));
        renameSync(`${base}.json.tmp`, `${base}.json`);
        const u = r.datos.muestras.at(-1);
        console.log(`${o.serie} semilla ${semilla}: año ${red(u.dia / r.datos.parametros.diasPorAnio, 3)}, N ${u.N}, apego ${u.apego ?? '—'} (testigo ${u.testigoApego ?? '—'}) · ${Math.round((Date.now() - inicio) / 1000)} s`);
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
