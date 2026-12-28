// Rutas metabólicas al azar (experimento 17): ¿se enciende la vida a partir de
// genomas al azar, dura sin siembra, y llegan ejecuciones distintas a la misma
// manera de vivir? Ejecuta varias tablas y semillas en paralelo y saca un informe.
//
//   node herramientas/rutas.mjs [--parametros archivo.json] [--tablas 4,7,14,88]
//        [--semillas 1,2,3,4,5,6] [--anios 20] [--despues 0] [--muestra 20]
//        [--hilos N] [--salida archivo.csv] [clave=valor ...]
//
//   --tablas   valores de `semillaRutas`
//   --anios    años que se espera, como mucho, a que acabe el arranque
//   --despues  años que sigue cada ejecución después de acabar su arranque
//   --muestra  cada cuántos días simulados se toma una muestra (para el CSV)
//
// Ejemplo: node herramientas/rutas.mjs --parametros experimentos/17-rutas-metabolicas/parametros.json --despues 20
//
// Cada ejecución para cuando llega a `despues` años después de su arranque, si
// pasan `anios` años sin que acabe el arranque o si la población se extingue.
//
// «Se enciende» quiere decir que acaba el arranque: 30 días seguidos sin reponer
// y con algún nacimiento. Los días se cuentan desde 0, como en el motor.
//
// La MANERA de una población es la manera mínima de vivir (rutas-maneras.mjs) que
// contiene más de la mitad de sus organismos; si hay varias, la que contienen más
// (a igualdad, la de más margen); si ninguna pasa de la mitad, «mezcla».
//
// Por la salida de errores va el seguimiento; por la estándar, el informe. Mismos
// parámetros, tablas y semillas dan el mismo informe: nada depende del reloj.

import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import { energiaNeta, cuantasRutas, textoRuta, mascaraDe } from '../js/motor/rutas.js';
import { manerasDe } from './rutas-maneras.mjs';
import { leerArgumentos, numeroCsv as num } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

const f = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))).replace('.', ',') : '—');
const entero = (v) => (Number.isFinite(v) ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '—');
const pct = (v) => (Number.isFinite(v) ? `${f(100 * v)} %` : '—');
export const mediana = (v) => {
  const o = v.filter(Number.isFinite).sort((a, b) => a - b);
  if (!o.length) return NaN;
  const k = o.length >> 1;
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
};
export const media = (v) => { const o = v.filter(Number.isFinite); return o.length ? o.reduce((a, b) => a + b, 0) / o.length : NaN; };

// ---------------------------------------------------------------------------
// Medidas de un instante (hilo de trabajo)
// ---------------------------------------------------------------------------

/**
 * Medidas del estado actual. `maneras` son las máscaras de las maneras mínimas de
 * la tabla, de más a menos margen; `netas` guarda la energía neta de cada genoma
 * ya visto, para no recalcularla.
 */
export function medir(mundo, maneras, netas) {
  const p = mundo.p;
  const N = mundo.N;
  const R = p.numeroRutas, T = p.rutasTestigo;
  const deTabla = mascaraDe(R);
  const luz = p.ganancia / 2;
  let viables = 0, sumaRutas = 0, sumaTestigos = 0;
  const conManera = new Array(maneras.length).fill(0);
  const conTestigo = new Array(T).fill(0);
  const conRuta = new Array(R).fill(0);
  const linajes = new Map();
  const genomas = new Map();
  for (let i = 0; i < N; i++) {
    const g = mundo.rutasDe[i];
    const rutas = (g & deTabla) >>> 0;
    let neta = netas.get(rutas);
    if (neta === undefined) { neta = energiaNeta(mundo.tablaRutas, rutas, luz, p.capacidadRuta); netas.set(rutas, neta); }
    if (neta - p.mantenimiento - p.costeCapacidad * mundo.cap[i] - p.costeRuta * cuantasRutas(g) > 0) viables++;
    sumaRutas += cuantasRutas(rutas);
    for (let r = 0; r < R; r++) if ((g >>> r) & 1) conRuta[r]++;
    for (let t = 0; t < T; t++) if ((g >>> (R + t)) & 1) { conTestigo[t]++; sumaTestigos++; }
    for (let k = 0; k < maneras.length; k++) if ((rutas & maneras[k]) === maneras[k]) conManera[k]++;
    linajes.set(mundo.fundador[i], (linajes.get(mundo.fundador[i]) ?? 0) + 1);
    genomas.set(rutas, (genomas.get(rutas) ?? 0) + 1);
  }
  // La manera de la población: la que contienen más de la mitad (la primera en caso de empate: van de más a menos margen).
  let manera = -1;
  for (let k = 0; k < maneras.length; k++) {
    if (2 * conManera[k] > N && (manera < 0 || conManera[k] > conManera[manera])) manera = k;
  }
  let mayor = 0;
  for (const cuenta of linajes.values()) if (cuenta > mayor) mayor = cuenta;
  let genoma = 0, cuentaGenoma = 0;
  for (const [g, cuenta] of genomas) if (cuenta > cuentaGenoma || (cuenta === cuentaGenoma && g < genoma)) { genoma = g; cuentaGenoma = cuenta; }
  const frac = (v) => (N > 0 ? v / N : NaN);
  return {
    N, viables: frac(viables), rutas: frac(sumaRutas), testigos: frac(sumaTestigos),
    manera, conManera: conManera.map(frac), conTestigo: conTestigo.map(frac), conRuta: conRuta.map(frac),
    fundadores: linajes.size, fraccionMayor: frac(mayor), genoma, fraccionGenoma: frac(cuentaGenoma), genomasDistintos: genomas.size,
    nacimientos: mundo.cont.nacimientos, repuestos: mundo.cont.repuestos, clonados: mundo.cont.clonados,
    arranque: mundo.arranque.activo,
  };
}

function simular({ parametros, semilla, anios, despues, muestra, maneras }) {
  const tabla = parametros.semillaRutas;
  const mundo = crearMundo(parametros, semilla);
  sembrar(mundo);
  const D = mundo.p.ciclosPorDia;
  const A = mundo.p.diasPorAnio;
  const limiteArranque = Math.round(anios * A);
  const diasDespues = Math.round(despues * A);
  const netas = new Map();
  const inicial = medir(mundo, maneras, netas);
  parentPort.postMessage({ tipo: 'muestra', tabla, semilla, dia: 0, ...inicial });
  let primerNacimiento = null; // día del primer nacimiento y organismos creados hasta entonces
  let extincion = null;
  let alAnio = null;           // medidas un año después de acabar el arranque
  let diasSimulados = 0;
  let motivo = 'sin encender';
  for (let dia = 0; ; dia++) {
    avanzar(mundo, D);
    diasSimulados = dia + 1;
    if (primerNacimiento === null && mundo.cont.nacimientos > 0) {
      primerNacimiento = { dia, creados: mundo.cont.repuestos + mundo.cont.clonados, alAzar: mundo.cont.repuestos };
    }
    const fin = mundo.arranque.diaFin;
    if (mundo.N === 0 && !mundo.arranque.activo) { extincion = dia; motivo = 'extinción'; }
    if (fin >= 0 && alAnio === null && diasSimulados >= fin + A) alAnio = medir(mundo, maneras, netas);
    let ultimo = extincion !== null;
    if (fin >= 0 && diasSimulados >= fin + diasDespues) { ultimo = true; if (extincion === null) motivo = 'fin'; }
    if (fin < 0 && diasSimulados >= limiteArranque) ultimo = true;
    if (diasSimulados % muestra === 0 || ultimo) parentPort.postMessage({ tipo: 'muestra', tabla, semilla, dia: diasSimulados, ...medir(mundo, maneras, netas) });
    if (diasSimulados % A === 0) parentPort.postMessage({ tipo: 'anio', tabla, semilla, anio: diasSimulados / A, N: mundo.N, arranque: mundo.arranque.activo });
    if (ultimo) break;
  }
  parentPort.postMessage({
    tipo: 'fin', tabla, semilla, motivo, extincion, diasSimulados,
    diaFinArranque: mundo.arranque.diaFin,
    viablesSembrados: Math.round(inicial.viables * inicial.N), sembrados: inicial.N,
    primerNacimiento,
    repuestos: mundo.cont.repuestos, clonados: mundo.cont.clonados, nacimientos: mundo.cont.nacimientos,
    alAnio, final: medir(mundo, maneras, netas),
  });
}

// ---------------------------------------------------------------------------
// Programa principal
// ---------------------------------------------------------------------------

if (!isMainThread) {
  parentPort.on('message', (tarea) => {
    if (tarea === null) process.exit(0);
    simular(tarea);
  });
}

export async function programa(argumentos) {
  const { parametros: entrada, opciones: o } = leerArgumentos(argumentos, {
    tablas: [4, 7, 14, 88], semillas: [1, 2, 3, 4, 5, 6], anios: 20, despues: 0, muestra: 20,
    hilos: Math.max(1, Math.min(8, availableParallelism() - 1)), salida: null,
  });
  const base = validar({ ...entrada, rutas: 'si' });
  if (!(base.poblacionArranque > 0)) { console.error('Hace falta fase de arranque (poblacionArranque > 0).'); process.exit(1); }
  if (base.capacidadInicialMin !== base.capacidadInicialMax) console.error('Aviso: la capacidad de los organismos no es fija; la viabilidad se calcula con la mínima.');
  const R = base.numeroRutas, T = base.rutasTestigo;

  console.log('# Rutas metabólicas al azar (experimento 17)');
  console.log(`# tablero ${base.columnas} × ${base.filas}, población de arranque ${base.poblacionArranque}, luz ${f(base.ganancia / 2)} por ciclo, ` +
    `${base.sustancias} sustancias, ${R} rutas y ${T} testigos, capacidadRuta ${f(base.capacidadRuta)}, costeRuta ${f(base.costeRuta)}, ` +
    `mutacionRuta ${f(base.mutacionRuta)}, herenciaRutas ${base.herenciaRutas}, clonesArranque ${base.clonesArranque}`);
  console.log(`# tablas ${o.tablas.join(', ')}; semillas ${o.semillas.join(', ')}; años que se espera al arranque, como mucho: ${f(o.anios)}; años que sigue después: ${f(o.despues)}`);

  // Las maneras de vivir de cada tabla (cálculo, sin simular).
  const deTabla = new Map();
  for (const tabla of o.tablas) {
    console.error(`calculando las maneras de la tabla ${tabla}…`);
    deTabla.set(tabla, manerasDe({ ...base, semillaRutas: tabla }, base.capacidadInicialMin));
  }

  const tareas = [];
  for (const tabla of o.tablas) {
    for (const semilla of o.semillas) {
      tareas.push({
        parametros: { ...base, semillaRutas: tabla }, semilla, anios: o.anios, despues: o.despues, muestra: o.muestra,
        maneras: deTabla.get(tabla).maneras.map((m) => m.mascara),
      });
    }
  }
  const clave = (tabla, semilla) => `${tabla}|${semilla}`;
  const fines = new Map();
  const muestras = new Map(tareas.map((t) => [clave(t.parametros.semillaRutas, t.semilla), []]));
  let siguiente = 0;
  await new Promise((resuelve) => {
    let vivos = 0;
    for (let h = 0; h < Math.min(o.hilos, tareas.length); h++) {
      const w = new Worker(new URL(import.meta.url));
      vivos++;
      const dar = () => { w.postMessage(siguiente < tareas.length ? tareas[siguiente++] : null); };
      w.on('message', (m) => {
        if (m.tipo === 'muestra') muestras.get(clave(m.tabla, m.semilla)).push(m);
        else if (m.tipo === 'anio') console.error(`tabla ${m.tabla}, semilla ${m.semilla}: año ${m.anio}, N = ${m.N}${m.arranque ? ' (arranque)' : ''}`);
        else {
          fines.set(clave(m.tabla, m.semilla), m);
          console.error(`tabla ${m.tabla}, semilla ${m.semilla}: ${m.motivo} a los ${m.diasSimulados} días`);
          dar();
        }
      });
      w.on('error', (e) => { console.error(e); process.exit(1); });
      w.on('exit', () => { if (--vivos === 0) resuelve(); });
      dar();
    }
  });

  const A = base.diasPorAnio;
  const nombreManera = (k) => (k < 0 ? 'mezcla' : `M${k + 1}`);
  const todas = [];
  for (const tabla of o.tablas) {
    const { tabla: rutas, fraccion, viables, maneras, coincidencia } = deTabla.get(tabla);
    const sorteando = fraccion > 0 ? Math.LN2 / fraccion : NaN;
    console.log(`\n## Tabla ${tabla}`);
    console.log(`Organismos al azar viables: ${fraccion > 0 ? `1 de cada ${entero(1 / fraccion)}` : 'ninguno'} (${entero(viables)} subconjuntos de rutas). ` +
      `Sorteando haría falta crear ${entero(sorteando)} para dar con el primero (mediana).`);
    console.log(`Maneras mínimas de vivir: ${maneras.length}. Entre paréntesis, lo que le sobra por ciclo y la probabilidad de caer en ella por azar.`);
    maneras.forEach((m, k) => {
      const lista = [];
      for (let r = 0; r < R; r++) if ((m.mascara >>> r) & 1) lista.push(`${r}: ${textoRuta(rutas, r)}`);
      console.log(`  M${k + 1} (${f(m.margen)}; ${f(m.probabilidad)}): ${lista.join(' · ')}`);
    });
    console.log(`Dos ejecuciones caerían en la misma manera por azar con probabilidad ${f(coincidencia)}.`);

    const filas = o.semillas.map((s) => fines.get(clave(tabla, s)));
    console.log('\nsemilla;viables entre los sembrados;día del primer nacimiento;creados hasta entonces;de ellos, al azar;día en que acaba el arranque;al azar en total;clones en total;días simulados;final;N final;manera al año;la llevan;manera al final;la llevan;viables al final;rutas por organismo;testigos por organismo;linajes;genomas distintos');
    for (const x of filas) {
      const pn = x.primerNacimiento;
      console.log([
        x.semilla, x.viablesSembrados, pn ? pn.dia : '—', pn ? pn.creados : '—', pn ? pn.alAzar : '—',
        x.diaFinArranque >= 0 ? x.diaFinArranque : '—', x.repuestos, x.clonados, x.diasSimulados, x.motivo, x.final.N,
        x.alAnio ? nombreManera(x.alAnio.manera) : '—', x.alAnio && x.alAnio.manera >= 0 ? pct(x.alAnio.conManera[x.alAnio.manera]) : '—',
        x.final.N > 0 ? nombreManera(x.final.manera) : '—', x.final.manera >= 0 ? pct(x.final.conManera[x.final.manera]) : '—',
        pct(x.final.viables), f(x.final.rutas), f(x.final.testigos), x.final.fundadores, x.final.genomasDistintos,
      ].join(';'));
    }

    // Resumen de la tabla.
    const encendidas = filas.filter((x) => x.diaFinArranque >= 0);
    const conNacimiento = filas.filter((x) => x.primerNacimiento);
    const creados = mediana(conNacimiento.map((x) => x.primerNacimiento.creados));
    console.log(`\nSe encienden ${encendidas.length} de ${filas.length}. Primer nacimiento: en ${conNacimiento.length} de ${filas.length}; ` +
      `día ${f(mediana(conNacimiento.map((x) => x.primerNacimiento.dia)))} y ${entero(creados)} organismos creados (medianas)` +
      (conNacimiento.length < filas.length ? ', contando solo las que lo tienen' : '') + '. ' +
      `Sorteando, ${entero(sorteando)}: se crean ${f(creados / sorteando)} veces los que harían falta sorteando` +
      (creados < sorteando ? ` (1 de cada ${f(sorteando / creados)})` : '') + '.');
    if (o.despues > 0) {
      const duran = encendidas.filter((x) => x.motivo === 'fin' && x.final.N > 0);
      console.log(`Siguen vivas al cabo del tiempo fijado después del arranque (años: ${f(o.despues)}): ${duran.length} de ${encendidas.length}.`);
      for (const [rotulo, de] of [['Un año después', (x) => x.alAnio], ['Al final', (x) => (x.motivo === 'fin' ? x.final : null)]]) {
        const estados = encendidas.map(de).filter((e) => e && e.N > 0);
        const cuenta = new Map();
        for (const e of estados) cuenta.set(e.manera, (cuenta.get(e.manera) ?? 0) + 1);
        const reparto = [...cuenta].sort((a, b) => (a[0] < 0) - (b[0] < 0) || a[0] - b[0]).map(([k, c]) => `${nombreManera(k)} × ${c}`).join(', ');
        let parejas = 0, iguales = 0;
        for (let a = 0; a < estados.length; a++) {
          for (let b = a + 1; b < estados.length; b++) { parejas++; if (estados[a].manera >= 0 && estados[a].manera === estados[b].manera) iguales++; }
        }
        console.log(`${rotulo}: ${reparto || '—'}. Parejas de ejecuciones con la misma manera: ${iguales} de ${parejas}` +
          (parejas ? ` (${f(iguales / parejas)}; por azar, ${f(coincidencia)})` : '') +
          `. En la de más margen (M1): ${cuenta.get(0) ?? 0} de ${estados.length}.`);
      }
      const finales = duran.map((x) => x.final);
      if (finales.length) {
        const rutasManera = media(duran.map((x) => (x.final.manera >= 0 ? cuantasRutas(maneras[x.final.manera].mascara) : NaN)));
        console.log(`Al final llevan de media ${f(media(finales.map((e) => e.rutas)))} rutas de la tabla (su manera pide ${f(rutasManera)}) y ${f(media(finales.map((e) => e.testigos)))} testigos de ${T}.`);
        const porTestigo = [];
        for (let t = 0; t < T; t++) porTestigo.push(`t${t} ${pct(media(finales.map((e) => e.conTestigo[t])))}`);
        console.log(`Fracción de la población que lleva cada testigo (media de las ejecuciones): ${porTestigo.join(', ')}.`);
        // Rutas de la tabla que lleva más de la mitad de la población en alguna ejecución.
        const comunes = [];
        for (let r = 0; r < R; r++) {
          const veces = finales.filter((e) => e.conRuta[r] > 0.5).length;
          if (veces > 0) comunes.push(`${r} (${textoRuta(rutas, r)}) en ${veces}`);
        }
        console.log(`Rutas que lleva más de la mitad de la población, y en cuántas ejecuciones: ${comunes.join('; ')}.`);
      }
    }
    todas.push({ tabla, filas, sorteando, creados, encendidas: encendidas.length });
  }

  console.log('\n## Resumen');
  console.log('tabla;se encienden;creados hasta el primer nacimiento (mediana);harían falta sorteando;cociente');
  for (const t of todas) console.log([t.tabla, `${t.encendidas} de ${t.filas.length}`, entero(t.creados), entero(t.sorteando), f(t.creados / t.sorteando)].join(';'));

  if (o.salida) {
    const lineas = [['tabla', 'semilla', 'dia', 'anio', 'N', 'viables', 'rutas', 'testigos', 'manera', 'fraccionManera', 'linajes', 'fraccionLinajeMayor',
      'genomasDistintos', 'fraccionGenomaMayor', 'nacimientos', 'repuestos', 'clonados', 'arranque'].join(';')];
    for (const tabla of o.tablas) {
      for (const s of o.semillas) {
        for (const m of muestras.get(clave(tabla, s))) {
          lineas.push([tabla, s, m.dia, num(m.dia / A), m.N, num(m.viables), num(m.rutas), num(m.testigos), m.N > 0 ? nombreManera(m.manera) : '',
            m.manera >= 0 ? num(m.conManera[m.manera]) : '', m.fundadores, num(m.fraccionMayor), m.genomasDistintos, num(m.fraccionGenoma),
            m.nacimientos, m.repuestos, m.clonados, m.arranque ? 1 : 0].join(';'));
        }
      }
    }
    writeFileSync(o.salida, `${lineas.join('\n')}\n`);
    console.error(`Escrito ${o.salida}`);
  }
}

if (isMainThread && esPrograma(import.meta.url)) await programa(process.argv.slice(2));
