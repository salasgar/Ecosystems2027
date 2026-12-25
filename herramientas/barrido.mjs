// Lanzador de lotes: ejecuta muchas simulaciones sin interfaz, variando
// parámetros, y resume cada una en una fila de un CSV.
//
//   node herramientas/barrido.mjs --varia clave=v1,v2,v3 [--varia otra=w1,w2,w3]
//        [--semillas 1,2,3] [--anios 15] [--media 5] [--salida archivo.csv]
//        [--hilos 6] [--barreras archivo.txt] [clave=valor ...]
//
// Con --barreras, el mapa de barreras del fichero en todas las simulaciones (sin él, o con
// «ninguna», no hay barreras). Si se varía columnas o filas, el fichero tiene que casar con todas.
//
// Las listas de --varia van emparejadas: la primera simulación usa el primer
// valor de cada una, la segunda el segundo, etc. (todas de la misma longitud).
// Los `clave=valor` sueltos son fijos para todo el lote. Cada combinación se
// repite con cada semilla. El resumen es la media de los últimos `--media` años.
//
// Ejemplo (duración del día con el año fijo en ciclos de reloj):
//   node herramientas/barrido.mjs --varia ciclosPorDia=50,100,200 \
//        --varia diasPorAnio=712,356,178 --semillas 1,2,3 --anios 15

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { Registro, avanzarConRegistro, ESCALARES } from '../js/motor/estadisticas.js';
import { definicion } from '../js/motor/parametros.js';
import { cargarBarrerasTexto } from '../js/motor/barreras.js';
import { cargarBarreras, anunciarBarreras, ponerBarreras, nombreDeBarreras } from './argumentos.mjs';

const IDX = Object.fromEntries(ESCALARES.map((nombre, i) => [nombre, i]));

/** Columnas del resumen, en orden. */
const COLUMNAS = [
  'extinguidaEnAnio', 'poblacionFinal',
  'ocupacionMedia', 'ocupacionMin', 'ocupacionMax',
  'velMediana', 'testigoVelMediana', 'inmoviles', 'casiInmoviles',
  'capMediana', 'umbralMediana', 'reservaMediana',
  'testigoCapMediana', 'testigoUmbralMediana', 'testigoReservaMediana',
  'nochesDeReserva',      // capacidad mediana / gasto de una noche en el ecuador
  'llenado',
  'movSobreIngreso', 'capacidadSobreIngreso', 'reproduccionSobreIngreso',
  'testigosSobreIngreso', // lo que cuestan los genes testigo / energía almacenada
  'desperdicioSobreLuz',  // luz que no cupo / luz recibida
  'desplSaltosMax', 'desplTotalMax', // grados, máximo del valor absoluto
  'fraccionMuertesAzar',
  'segundos',
];

/** Ejecuta una simulación y devuelve su resumen. */
function simular({ parametros, semilla, anios, media, barreras }) {
  const inicio = performance.now();
  const mundo = crearMundo(parametros, semilla);
  ponerBarreras(mundo, barreras);
  sembrar(mundo);
  const A = mundo.p.diasPorAnio;
  const D = mundo.p.ciclosPorDia;
  const ventana = Math.min(media, anios) * A;
  // Capacidad de sobra para que la ventana final esté a resolución diaria.
  const registro = new Registro(mundo, {
    capacidad: 256,
    capacidadEscalares: Math.max(1024, 2 ** Math.ceil(Math.log2(anios * A + 2))),
  });
  let extinguidaEnAnio = NaN;
  for (let anio = 1; anio <= anios; anio++) {
    avanzarConRegistro(mundo, registro, A * D);
    if (mundo.N === 0) { extinguidaEnAnio = anio; break; }
  }
  const esc = registro.escalares;
  const k = esc.canales;
  const desde = Math.max(0, esc.longitud - ventana);
  const suma = {};
  const cuenta = {};
  let ocMin = Infinity, ocMax = -Infinity, saltosMax = 0, totalMax = 0;
  for (let j = desde; j < esc.longitud; j++) {
    for (const nombre of ESCALARES) {
      const v = esc.datos[j * k + IDX[nombre]];
      if (v === v) { suma[nombre] = (suma[nombre] ?? 0) + v; cuenta[nombre] = (cuenta[nombre] ?? 0) + 1; }
    }
    const oc = esc.datos[j * k + IDX.ocupacion];
    if (oc < ocMin) ocMin = oc;
    if (oc > ocMax) ocMax = oc;
    saltosMax = Math.max(saltosMax, Math.abs(esc.datos[j * k + IDX.desplSaltos]) || 0);
    totalMax = Math.max(totalMax, Math.abs(esc.datos[j * k + IDX.desplTotal]) || 0);
  }
  const m = (nombre) => (cuenta[nombre] ? suma[nombre] / cuenta[nombre] : NaN);
  const p = mundo.p;
  const gastoNoche = (D / 2) * (p.mantenimiento + p.costeCapacidad * m('capMediana'));
  const muertes = m('muertesAzar') + m('muertesInanicion');
  return {
    extinguidaEnAnio,
    poblacionFinal: mundo.N,
    ocupacionMedia: m('ocupacion'), ocupacionMin: ocMin, ocupacionMax: ocMax,
    velMediana: m('velMediana'), testigoVelMediana: m('testigoVelMediana'),
    testigoCapMediana: m('testigoCapMediana'), testigoUmbralMediana: m('testigoUmbralMediana'),
    testigoReservaMediana: m('testigoReservaMediana'),
    inmoviles: m('inmoviles'), casiInmoviles: m('casiInmoviles'),
    capMediana: m('capMediana'), umbralMediana: m('umbralMediana'), reservaMediana: m('reservaMediana'),
    nochesDeReserva: m('capMediana') / gastoNoche,
    llenado: m('llenado'),
    movSobreIngreso: m('movimiento') / m('ingreso'),
    capacidadSobreIngreso: m('gastoCapacidad') / m('ingreso'),
    reproduccionSobreIngreso: m('reproduccion') / m('ingreso'),
    testigosSobreIngreso: m('gastoTestigos') / m('ingreso'),
    desperdicioSobreLuz: m('desperdicio') / (m('desperdicio') + m('ingreso')),
    desplSaltosMax: saltosMax, desplTotalMax: totalMax,
    fraccionMuertesAzar: muertes > 0 ? m('muertesAzar') / muertes : NaN,
    segundos: (performance.now() - inicio) / 1000,
  };
}

if (!isMainThread) {
  parentPort.postMessage(simular(workerData));
} else {
  const argumentos = process.argv.slice(2);
  let semillas = [1];
  let anios = 15;
  let media = 5;
  let salida = null;
  let hilos = Math.max(1, Math.min(availableParallelism() - 2, 6));
  let archivoBarreras = null;
  const fijos = {};
  const varia = [];
  const valorDe = (clave, texto) => {
    if (!definicion(clave)) { console.error(`Parámetro desconocido: ${clave}`); process.exit(1); }
    return definicion(clave).opciones ? texto : Number(texto);
  };
  for (let i = 0; i < argumentos.length; i++) {
    const a = argumentos[i];
    if (a === '--semillas') semillas = argumentos[++i].split(',').map(Number);
    else if (a === '--anios') anios = Number(argumentos[++i]);
    else if (a === '--media') media = Number(argumentos[++i]);
    else if (a === '--salida') salida = argumentos[++i];
    else if (a === '--hilos') hilos = Number(argumentos[++i]);
    else if (a === '--barreras') archivoBarreras = argumentos[++i];
    else if (a === '--varia') {
      const [clave, lista] = argumentos[++i].split('=');
      varia.push({ clave, valores: lista.split(',').map((t) => valorDe(clave, t)) });
    } else if (a.includes('=')) {
      const [clave, texto] = a.split('=');
      fijos[clave] = valorDe(clave, texto);
    } else {
      console.error(`Argumento no reconocido: ${a}`);
      process.exit(1);
    }
  }
  if (varia.length === 0) { console.error('Falta al menos un --varia clave=v1,v2,…'); process.exit(1); }
  const combinaciones = varia[0].valores.length;
  if (varia.some((v) => v.valores.length !== combinaciones)) {
    console.error('Todas las listas de --varia tienen que tener la misma longitud.');
    process.exit(1);
  }

  const variaTablero = varia.some((v) => v.clave === 'columnas' || v.clave === 'filas');
  const barreras = archivoBarreras && archivoBarreras !== 'ninguna'
    ? cargarBarreras(archivoBarreras, fijos, !variaTablero)
    : null;
  anunciarBarreras(barreras);

  const trabajos = [];
  for (let c = 0; c < combinaciones; c++) {
    const variados = Object.fromEntries(varia.map((v) => [v.clave, v.valores[c]]));
    for (const semilla of semillas) {
      trabajos.push({ variados, semilla, parametros: { ...fijos, ...variados }, anios, media, barreras: barreras?.texto ?? null });
    }
  }

  const clavesVariadas = varia.map((v) => v.clave);
  const resultados = new Array(trabajos.length);
  let siguiente = 0;
  let hechos = 0;
  const inicio = performance.now();
  console.error(`${trabajos.length} simulaciones de ${anios} años en ${hilos} hilos…`);

  await new Promise((resolver) => {
    const lanzar = () => {
      if (siguiente >= trabajos.length) {
        if (hechos === trabajos.length) resolver();
        return;
      }
      const indice = siguiente++;
      const trabajo = trabajos[indice];
      const hilo = new Worker(fileURLToPath(import.meta.url), { workerData: trabajo });
      hilo.once('message', (resumen) => {
        resultados[indice] = resumen;
        hechos++;
        const que = clavesVariadas.map((c) => `${c}=${trabajo.variados[c]}`).join(' ');
        console.error(`  [${hechos}/${trabajos.length}] ${que} semilla=${trabajo.semilla}` +
          `${Number.isNaN(resumen.extinguidaEnAnio) ? '' : `  EXTINGUIDA en el año ${resumen.extinguidaEnAnio}`}  (${resumen.segundos.toFixed(0)} s)`);
        lanzar();
      });
      hilo.once('error', (error) => { console.error(error); process.exit(1); });
    };
    for (let h = 0; h < hilos; h++) lanzar();
  });

  // CSV para hoja de cálculo en español: «;» y coma decimal.
  const num = (v) => (Number.isFinite(v) ? String(Number(v.toPrecision(6))).replace('.', ',') : '');
  const filas = [[...clavesVariadas, 'semilla', ...COLUMNAS, 'barreras'].join(';')];
  trabajos.forEach((trabajo, i) => {
    filas.push([
      ...clavesVariadas.map((c) => (typeof trabajo.variados[c] === 'number' ? num(trabajo.variados[c]) : trabajo.variados[c])),
      trabajo.semilla,
      ...COLUMNAS.map((c) => num(resultados[i][c])),
      nombreDeBarreras(barreras),
    ].join(';'));
  });
  const csv = filas.join('\n') + '\n';
  if (salida) {
    writeFileSync(salida, csv);
    console.error(`Escrito ${salida}`);
  }

  // Tabla legible: media de las semillas de cada combinación.
  const f = (v, n = 3) => (Number.isFinite(v) ? String(Number(v.toPrecision(n))) : '—');
  const ver = ['ocupacionMedia', 'velMediana', 'testigoVelMediana', 'inmoviles', 'capMediana', 'nochesDeReserva',
    'umbralMediana', 'reservaMediana', 'movSobreIngreso', 'desplSaltosMax'];
  console.log([...clavesVariadas, 'extintas', ...ver].map((c) => c.padStart(15)).join(''));
  for (let c = 0; c < combinaciones; c++) {
    const grupo = trabajos.map((t, i) => ({ t, r: resultados[i] })).slice(c * semillas.length, (c + 1) * semillas.length);
    const vivas = grupo.filter((g) => Number.isNaN(g.r.extinguidaEnAnio));
    const mediaDe = (col) => (vivas.length ? vivas.reduce((s, g) => s + g.r[col], 0) / vivas.length : NaN);
    console.log([
      ...clavesVariadas.map((cl) => String(grupo[0].t.variados[cl])),
      `${grupo.length - vivas.length}/${grupo.length}`,
      ...ver.map((col) => f(mediaDe(col))),
    ].map((t) => t.padStart(15)).join(''));
  }
  console.error(`Total: ${((performance.now() - inicio) / 1000).toFixed(0)} s`);
  if (!salida) process.stdout.write(`\n${csv}`);
}
