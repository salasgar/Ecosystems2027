// Mide dos cosas que las estadísticas de la app no dan juntas:
//   - la muerte al azar frente a la inanición (por organismo y año, y qué parte
//     de las muertes es al azar), con las vecinas ocupadas medias que implica;
//   - qué parte de su energía gasta un organismo al criar (reserva dada + coste),
//     comparada con la energía que tiene en ese momento, con su capacidad y con
//     su umbral.
// Cada semilla corre en su propio hilo. Se resumen los últimos `--medir` años.
//
//   node herramientas/muertes-y-cria.mjs [--parametros archivo.json]
//        [--semillas 1,2,3] [--anios 10] [--medir 3] [--barreras archivo.txt|ninguna] [clave=valor ...]
//
// Barreras: las del --barreras, o el barreras.txt junto al --parametros (si lo hay); se ponen
// con la función de la copia del motor.
//
// Ejemplo: node herramientas/muertes-y-cria.mjs --parametros
//          experimentos/01-coste-de-moverse/parametros.json ganancia=2.1
//
// El motor no anota la energía del progenitor al criar. Para no tocarlo, esta
// herramienta copia js/motor/ a una carpeta temporal, añade a la copia una
// llamada justo antes de que nazca la cría y simula con la copia. La llamada no
// usa el generador aleatorio, así que la simulación es la misma que con el motor
// sin tocar.
// No sirve para la cadena trófica: la semilla se paga antes de nacer, y aquí saldría la
// energía de después de pagar.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { leerArgumentos, ponerBarreras, nombreDeBarreras, cifras } from './argumentos.mjs';

const LINEA_CRIA = '          if (destino >= 0) {\n              {';
const ANCLA = `${LINEA_CRIA}
                const j = N++;`;
const GANCHO = `${LINEA_CRIA}
                if (globalThis.__cria) globalThis.__cria(E, dada, coste, C, umbral[i]);
                const j = N++;`;

/** Copia el motor a una carpeta temporal con el gancho de la cría. Devuelve la carpeta. */
function motorConGancho() {
  const carpeta = mkdtempSync(join(tmpdir(), 'motor-cria-'));
  cpSync(fileURLToPath(new URL('../js/motor/', import.meta.url)), carpeta, { recursive: true });
  const ruta = join(carpeta, 'ciclo.js');
  const texto = readFileSync(ruta, 'utf8');
  if (texto.split(ANCLA).length !== 2) {
    throw new Error('No encuentro en ciclo.js el punto donde nace la cría: el motor ha cambiado.');
  }
  writeFileSync(ruta, texto.replace(ANCLA, GANCHO));
  return carpeta;
}

function cuantiles(valores) {
  const v = Float64Array.from(valores).sort();
  const q = (p) => v[Math.floor(p * (v.length - 1))];
  let suma = 0;
  for (const x of v) suma += x;
  return { media: suma / v.length, p10: q(0.1), mediana: q(0.5), p90: q(0.9) };
}

async function simular({ carpeta, parametros, semilla, anios, medir, barreras }) {
  const url = (m) => pathToFileURL(join(carpeta, m)).href;
  const { crearMundo, sembrar } = await import(url('mundo.js'));
  const { Registro, avanzarConRegistro, ESCALARES } = await import(url('estadisticas.js'));
  const { cargarBarrerasTexto } = await import(url('barreras.js'));
  const IDX = Object.fromEntries(ESCALARES.map((n, i) => [n, i]));

  const mundo = crearMundo(parametros, semilla);
  ponerBarreras(mundo, barreras, cargarBarrerasTexto);
  sembrar(mundo);
  const registro = new Registro(mundo, { capacidad: 1 << 16 });
  const A = mundo.p.diasPorAnio;
  const D = mundo.p.ciclosPorDia;
  const mu = mundo.p.mortalidad;

  const gastoE = [], dadaE = [], gastoC = [], sobreUmbral = [];
  let midiendo = false;
  globalThis.__cria = (E, dada, coste, C, U) => {
    if (!midiendo) return;
    gastoE.push((dada + coste) / E);
    dadaE.push(dada / E);
    gastoC.push((dada + coste) / C);
    sobreUmbral.push(E / U);
  };

  for (let anio = 1; anio <= anios; anio++) {
    midiendo = anio > anios - medir;
    avanzarConRegistro(mundo, registro, A * D);
    if (mundo.N === 0) return { semilla, extincion: anio };
  }

  const e = registro.escalares;
  const k = e.canales;
  const desde = Math.max(0, e.longitud - medir * A);
  let azar = 0, inanicion = 0, poblacion = 0, dias = 0;
  for (let j = desde; j < e.longitud; j++) {
    const v = (n) => e.datos[j * k + IDX[n]];
    azar += v('muertesAzar');
    inanicion += v('muertesInanicion');
    poblacion += v('poblacion');
    dias++;
  }
  const pobMedia = poblacion / dias;
  const organismoAnios = pobMedia * dias / A;
  return {
    semilla,
    pobMedia,
    azarPorAnio: azar / organismoAnios,
    inanicionPorAnio: inanicion / organismoAnios,
    fraccionAzar: azar / (azar + inanicion),
    // La tasa por ciclo es μ · (vecinas ocupadas): de ahí la media de vecinas.
    vecinas: azar / (poblacion * D) / mu,
    crias: gastoE.length,
    gastoE: cuantiles(gastoE),
    dadaE: cuantiles(dadaE),
    gastoC: cuantiles(gastoC),
    sobreUmbral: cuantiles(sobreUmbral),
  };
}

if (isMainThread) {
  const { parametros, opciones, barreras } = leerArgumentos(process.argv.slice(2), {
    semillas: [1, 2, 3], anios: 10, medir: 3,
  });
  const { semillas, anios, medir } = opciones;
  const carpeta = motorConGancho();
  const resultados = await Promise.all(semillas.map((semilla) => new Promise((resolver, fallar) => {
    const w = new Worker(fileURLToPath(import.meta.url), {
      workerData: { carpeta, parametros, semilla, anios, medir, barreras: barreras?.texto ?? null },
    });
    w.once('message', resolver);
    w.once('error', fallar);
  })));
  rmSync(carpeta, { recursive: true, force: true });

  const pct = (x) => `${cifras(100 * x)} %`;
  const fila = (nombre, c, f = pct) =>
    `  ${nombre.padEnd(33)} media ${f(c.media).padStart(8)}  p10 ${f(c.p10).padStart(8)}  mediana ${f(c.mediana).padStart(8)}  p90 ${f(c.p90).padStart(8)}`;
  console.log(`# ${JSON.stringify(parametros)}  barreras: ${nombreDeBarreras(barreras)}`);
  console.log(`# ${anios} años; se miden los últimos ${medir}.`);
  for (const r of resultados) {
    console.log(`\n## semilla ${r.semilla}`);
    if (r.extincion) { console.log(`Extinción en el año ${r.extincion}.`); continue; }
    console.log(`Población media: ${Math.round(r.pobMedia)}`);
    console.log(`Muertes por organismo y año: al azar ${cifras(r.azarPorAnio)}, por inanición ${cifras(r.inanicionPorAnio)}`);
    console.log(`Parte de las muertes que es al azar: ${pct(r.fraccionAzar)}`);
    console.log(`Vecinas ocupadas medias (de 8): ${cifras(r.vecinas)}`);
    console.log(`Crías medidas: ${r.crias}`);
    console.log(fila('Gasto / energía al criar', r.gastoE));
    console.log(fila('Reserva dada / energía al criar', r.dadaE));
    console.log(fila('Gasto / capacidad', r.gastoC));
    console.log(fila('Energía al criar / umbral', r.sobreUmbral, (x) => cifras(x)));
  }
} else {
  parentPort.postMessage(await simular(workerData));
}
