// Carroña (experimento 28): simula una serie (unos parámetros, varias semillas) y deja las
// medidas de cada semilla en un JSON. El informe lo hace herramientas/carrona-analisis.mjs.
//
//   node herramientas/carrona.mjs --parametros archivo.json --serie NOMBRE --salida CARPETA
//        [--semillas 1,2,3] [--anios 20] [--bifurca 0] [--enciende 0] [--hilos 6] [clave=valor ...]
//        --bifurca A: al llegar al año A se guarda el mundo entero; al acabar se vuelve a él,
//                     se pone fraccionCarrona = 0 y se simula otra vez hasta el final. Las dos
//                     ramas salen del mismo estado y del mismo azar. La segunda va en `sin`.
//        --enciende A: los primeros A años no queda carroña (fraccionCarrona = 0); después, la
//                     que digan los parámetros.
//
// La semilla que ya tenga su JSON no se repite: se puede cortar y volver a lanzar. Junto al
// JSON queda el mundo final (SERIE-SEMILLA.eco, se abre en la app).
//
// Cada 36 días se guarda (las definiciones, en la ficha):
//   N y las cuentas del tramo (nacimientos, muertes, energía que entra por cada vía);
//   media de cada gen; reparto de cada cifra en 20 tramos de 5 unidades (`h`);
//   de qué ha vivido cada organismo de un día o más (`dieta`): su vía principal es la que le
//   ha dado más de la mitad de lo que ha ingresado en su vida;
//   cuántos sacan de la carroña cada parte de lo que ingresan (`parteDeCarrona`), también de un
//   día o más: dos listas (G < 25 y G de 25 o más) de 21 cuentas: nada, y 20 tramos de un 5 %;
//   por tramos de la cifra carroñera (`porTramo`): cuántos hay, sus cifras y sus ingresos;
//   quién se come a quién (`capturas`), con b = G < 25 y a = G de 25 o más:
//   [b se come a b, a se come a b, b se come a a, a se come a a];
//   por franjas de latitud (8, de polo a polo): cuántos hay, sus cifras y sus ingresos, y
//   cuántos de ellos tienen G de 25 o más.
// Al principio de cada año se le pone a cada organismo una marca con el tramo de su cifra
// carroñera, que heredan sus crías: un año después dice de quién desciende cada uno (`linajes`).
//
// Medir no gasta azar del mundo ni cambia nada. Misma semilla y parámetros, mismo resultado.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { crearMundo, sembrar, cambiarParametros } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { carronaTotal, G_ALTA as CORTE } from '../js/motor/carrona.js'; // CORTE: «los demás» son los de cifra carroñera menor
import { DEFINICIONES } from '../js/motor/parametros.js';
import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
import { leerArgumentos } from './argumentos.mjs';

const DIAS_MUESTRA = 36;
const TRAMOS = 20;   // de 5 unidades
const FRANJAS = 8;   // de latitud
const CIFRAS = ['carronero', 'neutra', 'ataque', 'fotosintesis', 'defensa'];
const GENES = [...CIFRAS, 'vel', 'testigoVel', 'umbral', 'reserva', 'cap', 'energia'];
const CUENTAS = ['pasos', 'nacimientos', 'muertesDepredacion', 'muertesAzar', 'muertesInanicion', 'encuentros',
  'ingreso', 'ingresoPresas', 'ingresoCarrona', 'carronaGenerada', 'carronaDescompuesta', 'cambiosLogrados'];

const red = (v, n = 5) => (Number.isFinite(v) ? Number(v.toPrecision(n)) : null);
const tramo = (g) => Math.min(TRAMOS - 1, Math.floor((g * TRAMOS) / 100));

/** Lleva el mundo hasta el año `anios` midiendo por el camino. */
function seguir(m, anios) {
  const D = m.p.ciclosPorDia;
  const A = m.p.diasPorAnio;
  const con = m.carrona !== null;
  const muestras = [];
  const linajes = [];
  let antes = { ...m.cont };
  let capturas = [0, 0, 0, 0];
  if (con) {
    m.alMorir = (i, t, hambre, x, comido, quien) => {
      if (!comido) return;
      capturas[(m.carronero[i] < CORTE ? 0 : 2) + (m.carronero[quien] < CORTE ? 0 : 1)]++;
    };
  }
  const medir = (dia) => {
    const { N } = m;
    const x = { dia, N };
    for (const k of CUENTAS) x[k] = red(m.cont[k] - antes[k], 8);
    antes = { ...m.cont };
    if (con) { x.capturas = capturas; capturas = [0, 0, 0, 0]; }
    muestras.push(x);
    if (N === 0) return;
    for (const g of GENES) {
      if (!m[g]) continue;
      let s = 0;
      for (let i = 0; i < N; i++) s += m[g][i];
      x[g] = red(s / N);
    }
    x.h = {};
    for (const g of CIFRAS) {
      if (!m[g]) continue;
      const h = new Array(TRAMOS).fill(0);
      for (let i = 0; i < N; i++) h[tramo(m[g][i])]++;
      x.h[g] = h;
    }
    if (!con) return;
    x.carronaEnTablero = red(carronaTotal(m));
    // Vía principal: 0 luz, 1 caza, 2 carroña, 3 ninguna pasa de la mitad. De cada grupo:
    // [cuántos, y sumas de G, sin efecto, A, F, D y edad en días; y cuántos han sacado más de la
    // mitad de todo lo ingresado de carroña que seguro que no era de presas suyas].
    const dieta = Array.from({ length: 4 }, () => new Array(8).fill(0));
    const franjas = Array.from({ length: FRANJAS }, () => new Array(7).fill(0));
    // De cada tramo de G: [cuántos, sumas de lo ingresado por luz, caza y carroña, y de A, F, D, sin efecto y energía;
    // y lo comido de carroña de presas propias, dudosas, de comidos por cualquiera y de comidos por alguien de G alta].
    const porTramo = Array.from({ length: TRAMOS }, () => new Array(13).fill(0));
    const via = new Int8Array(N).fill(-1);
    const partes = [new Array(TRAMOS + 1).fill(0), new Array(TRAMOS + 1).fill(0)];
    for (let i = 0; i < N; i++) {
      const l = m.luzGanada[i];
      const c = m.cazaDe[i];
      const s = m.carronaDe[i];
      const w = franjas[Math.floor((m.fila[i] * FRANJAS) / m.m)];
      w[0]++; w[1] += m.carronero[i]; w[2] += m.neutra[i]; w[3] += l; w[4] += c; w[5] += s;
      if (m.carronero[i] >= CORTE) w[6]++;
      const z = porTramo[tramo(m.carronero[i])];
      z[0]++; z[1] += l; z[2] += c; z[3] += s; z[4] += m.ataque[i]; z[5] += m.fotosintesis[i]; z[6] += m.defensa[i];
      z[7] += m.neutra[i]; z[8] += m.energia[i];
      z[9] += m.propiaDe[i]; z[10] += m.dudosaDe[i]; z[11] += m.restosDe[i]; z[12] += m.altosDe[i];
      if (m.t - m.nacimiento[i] < D) continue;
      const todo = l + c + s;
      const k = l > todo / 2 ? 0 : c > todo / 2 ? 1 : s > todo / 2 ? 2 : 3;
      via[i] = k;
      partes[m.carronero[i] < CORTE ? 0 : 1][s > 0 ? 1 + tramo((100 * s) / todo) : 0]++;
      const d = dieta[k];
      d[0]++; d[1] += m.carronero[i]; d[2] += m.neutra[i]; d[3] += m.ataque[i]; d[4] += m.fotosintesis[i];
      d[5] += m.defensa[i]; d[6] += (m.t - m.nacimiento[i]) / D;
      if (s - m.propiaDe[i] - m.dudosaDe[i] > todo / 2) d[7]++;
    }
    x.dieta = dieta.map((d) => d.map((v) => red(v, 6)));
    x.parteDeCarrona = partes;
    x.porTramo = porTramo.map((d) => (d[0] ? d.map((v) => red(v, 6)) : 0));
    x.franjas = franjas.map((d) => d.map((v) => red(v, 6)));
    // Vecinos de los que viven de la carroña: cuántos hay y cuántos son como ellos.
    const v = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      if (via[i] !== 2) continue;
      v[0]++;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const f = m.fila[i] + a;
        if ((a === 0 && b === 0) || f < 0 || f >= m.m) continue;
        const j = m.rejilla[f * m.n + ((m.col[i] + b + m.n) % m.n)];
        if (j < 0 || via[j] < 0) continue;
        v[1]++;
        if (via[j] === 2) v[2]++;
      }
    }
    x.vecinos = v;
  };
  const marcar = () => { for (let i = 0; i < m.N; i++) m.marcaCarrona[i] = tramo(m.carronero[i]); };

  if (con) marcar();
  const inicio = m.t;
  let siguienteAnio = Math.floor(m.t / (A * D)) + 1;
  for (let dia = (Math.floor(m.t / D / DIAS_MUESTRA) + 1) * DIAS_MUESTRA; dia <= anios * A; dia += DIAS_MUESTRA) {
    if (siguienteAnio * A <= dia) { // cambia el año antes de la próxima muestra
      avanzar(m, siguienteAnio * A * D - m.t);
      if (con) {
        const x = {};
        for (let i = 0; i < m.N; i++) { const k = `${m.marcaCarrona[i]}-${tramo(m.carronero[i])}`; x[k] = (x[k] ?? 0) + 1; }
        linajes.push({ anio: siguienteAnio, x, desde: red(inicio / D / A) });
        marcar();
      }
      siguienteAnio++;
    }
    avanzar(m, dia * D - m.t);
    medir(dia);
    if (m.N === 0) break;
  }
  return { muestras, linajes };
}

function simular({ parametros, semilla, anios, bifurca, enciende, serie }) {
  const m = crearMundo(enciende > 0 ? { ...parametros, fraccionCarrona: 0 } : parametros, semilla);
  sembrar(m);
  const p = { ...m.p };
  let r;
  let sin = null;
  if (bifurca > 0 && m.carrona !== null) {
    const a = seguir(m, bifurca);
    avanzar(m, bifurca * p.diasPorAnio * p.ciclosPorDia - m.t);
    const guardado = guardarSimulacion(m, null);
    const b = seguir(m, anios);
    r = { muestras: [...a.muestras, ...b.muestras], linajes: [...a.linajes, ...b.linajes] };
    const otro = cargarSimulacion(guardado).mundo;
    cambiarParametros(otro, { fraccionCarrona: 0 }, DEFINICIONES);
    sin = seguir(otro, anios);
  } else if (enciende > 0) {
    const a = seguir(m, enciende);
    avanzar(m, enciende * p.diasPorAnio * p.ciclosPorDia - m.t);
    cambiarParametros(m, { fraccionCarrona: parametros.fraccionCarrona ?? 1 }, DEFINICIONES);
    const b = seguir(m, anios);
    r = { muestras: [...a.muestras, ...b.muestras], linajes: [...a.linajes, ...b.linajes] };
  } else r = seguir(m, anios);
  return {
    datos: { serie, semilla, anios, bifurca, enciende, parametros: { ...m.p }, finArranque: m.arranque.diaFin, ...r, sin },
    eco: guardarSimulacion(m, null),
  };
}

if (isMainThread) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3, 4, 5, 6], anios: 20, bifurca: 0, enciende: 0, hilos: 6, serie: 'prueba', salida: '/tmp/eco-cola/exp28-crudos',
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
          const w = new Worker(fileURLToPath(import.meta.url), { workerData: { parametros, semilla, anios: o.anios, bifurca: o.bifurca, enciende: o.enciende, serie: o.serie } });
          w.once('message', bien);
          w.once('error', mal);
        });
        const base = join(o.salida, `${o.serie}-${semilla}`);
        writeFileSync(`${base}.eco`, new Uint8Array(r.eco));
        writeFileSync(`${base}.json.tmp`, JSON.stringify(r.datos));
        renameSync(`${base}.json.tmp`, `${base}.json`);
        const u = r.datos.muestras.at(-1);
        console.log(`${o.serie} semilla ${semilla}: año ${red(u.dia / r.datos.parametros.diasPorAnio, 3)}, N ${u.N}, G ${u.carronero} sin efecto ${u.neutra} A ${u.ataque} F ${u.fotosintesis} D ${u.defensa} · viven de la carroña ${u.dieta ? u.dieta[2][0] : '—'} · ${Math.round((Date.now() - inicio) / 1000)} s`);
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
