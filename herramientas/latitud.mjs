// ¿Cómo cambian los genes con la latitud?
//
//   node herramientas/latitud.mjs --salida archivo.json [--semilla 1] [--anios 60]
//        [clave=valor ...]
//
// Simula `anios` años y mira a la población cuatro veces por año: en los dos
// solsticios y en los dos equinoccios. Agrupa los organismos por bandas de
// |latitud| (dos filas por hemisferio; con 64 filas, 5,625° cada banda, juntando
// norte y sur) y guarda, por periodos de 10 años, los cuartiles de cada gen y de
// cada gen testigo, la fracción de inmóviles y la ocupación por estación.
//
// La ocupación se cuenta por estación local: el invierno del norte y el del sur
// caen en fechas distintas y se suman cada uno en la suya.
//
// El archivo de salida se reescribe al acabar cada periodo, así que una simulación
// interrumpida deja guardado lo que llevaba. El seguimiento año a año va por la
// salida de errores. Las tablas se sacan después con resumen-latitud.mjs.

import { writeFileSync } from 'node:fs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { definicion } from '../js/motor/parametros.js';
import { esPrograma } from './programa.mjs';

// El cuerpo va sin sangrar para que se lea igual que cuando era el guion entero.
export async function programa(argumentos) {
let semilla = 1;
let anios = 60;
let salida = null;
const cambios = {};
for (let i = 0; i < argumentos.length; i++) {
  const a = argumentos[i];
  if (a === '--semilla') semilla = Number(argumentos[++i]);
  else if (a === '--anios') anios = Number(argumentos[++i]);
  else if (a === '--salida') salida = argumentos[++i];
  else if (a.includes('=')) {
    const [clave, valor] = a.split('=');
    if (!definicion(clave)) { console.error(`Parámetro desconocido: ${clave}`); process.exit(1); }
    cambios[clave] = definicion(clave).opciones ? valor : Number(valor);
  } else { console.error(`Argumento desconocido: ${a}`); process.exit(1); }
}
if (!salida) { console.error('Falta --salida archivo.json'); process.exit(1); }

const mundo = crearMundo(cambios, semilla);
sembrar(mundo);
const { filas: m, columnas: n, diasPorAnio: A, ciclosPorDia: D } = mundo.p;
const FILAS_POR_BANDA = 2;               // en cada hemisferio
const B = m / 2 / FILAS_POR_BANDA;       // número de bandas
const PERIODO = 10;                      // años que resume cada periodo
// Los genes y los testigos que tenga el motor. «testigo» es el único que había
// antes de que cada gen tuviera el suyo: así este mismo archivo, copiado a una
// versión anterior del repositorio, repite los resultados de entonces. Desde que
// los testigos de más son opcionales (testigos = cinco), con «uno» solo se mira
// el de la velocidad.
const conCinco = mundo.p.testigos === undefined || mundo.p.testigos === 'cinco';
const GENES = ['vel', 'cap', 'umbral', 'reserva',
  ...['testigo', 'testigoVel'].filter((g) => mundo[g]),
  ...(conCinco ? ['testigoCap', 'testigoUmbral', 'testigoReserva'].filter((g) => mundo[g]) : [])];

/** Banda de |latitud| de la fila f: 0 = la del ecuador. */
const banda = (f) => Math.floor((f < m / 2 ? m / 2 - 1 - f : f - m / 2) / FILAS_POR_BANDA);

function acumuladorVacio() {
  return {
    muestras: 0,
    genes: Object.fromEntries(GENES.map((g) => [g, Array.from({ length: B }, () => [])])),
    inmoviles: new Array(B).fill(0),
    total: new Array(B).fill(0),
    // Ocupación por estación local: 0 primavera, 1 verano, 2 otoño, 3 invierno.
    estacion: Array.from({ length: 4 }, () => new Array(B).fill(0)),
    capacidad: { N: Array.from({ length: B }, () => []), S: Array.from({ length: B }, () => []) },
  };
}

/** Anota la población actual. `cuarto` es la estación del hemisferio norte. */
function muestrear(ac, cuarto) {
  ac.muestras++;
  for (let i = 0; i < mundo.N; i++) {
    const f = mundo.fila[i];
    const b = banda(f);
    const norte = f < m / 2;
    for (const g of GENES) ac.genes[g][b].push(mundo[g][i]);
    (norte ? ac.capacidad.N : ac.capacidad.S)[b].push(mundo.cap[i]);
    ac.total[b]++;
    if (mundo.vel[i] === 0) ac.inmoviles[b]++;
    ac.estacion[norte ? cuarto : (cuarto + 2) % 4][b]++;
  }
}

const cuantil = (v, q) => (v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : null);

function resumir(ac) {
  const bandas = [];
  const casillasPorMuestra = 2 * FILAS_POR_BANDA * n; // las dos franjas de la banda
  const muestrasPorEstacion = ac.muestras / 4;
  for (let b = 0; b < B; b++) {
    const fila = {
      latMin: (b * FILAS_POR_BANDA * 180) / m,
      latMax: ((b + 1) * FILAS_POR_BANDA * 180) / m,
      n: ac.total[b],
      inmoviles: ac.total[b] ? ac.inmoviles[b] / ac.total[b] : null,
      ocupacion: ac.estacion.map((e) => e[b] / (casillasPorMuestra * Math.max(1, muestrasPorEstacion))),
    };
    for (const g of GENES) {
      const v = Float64Array.from(ac.genes[g][b]).sort();
      fila[g] = [cuantil(v, 0.25), cuantil(v, 0.5), cuantil(v, 0.75)];
      if (g === 'cap') fila.capMin = cuantil(v, 0.02);
    }
    for (const h of ['N', 'S']) {
      fila['cap' + h] = cuantil(Float64Array.from(ac.capacidad[h][b]).sort(), 0.5);
    }
    bandas.push(fila);
  }
  return { bandas };
}

const resultado = { semilla, cambios, anios, periodos: [] };
{
  // La población recién sembrada: una sola muestra, que se cuenta como si fueran
  // las cuatro del año para que la ocupación salga sobre el total de casillas.
  const ac = acumuladorVacio();
  muestrear(ac, 0);
  ac.muestras = 4;
  resultado.periodos.push({ nombre: 'inicio', ...resumir(ac) });
}

let ac = acumuladorVacio();
let ultimo = 0; // último año simulado
const t0 = performance.now();
for (let anio = 1; anio <= anios && mundo.N > 0; anio++) {
  for (let c = 1; c <= 4; c++) {
    // Con el año empezando en el equinoccio de marzo: c = 1 es el solsticio de junio,
    // 2 el equinoccio de septiembre, 3 el solsticio de diciembre y 4 el de marzo.
    const objetivo = ((anio - 1) * A + Math.round((c * A) / 4)) * D + mundo.p.diaInicial * D;
    avanzar(mundo, objetivo - mundo.t);
    muestrear(ac, c % 4);
  }
  ultimo = anio;
  if (anio % PERIODO === 0 || anio === anios) {
    resultado.periodos.push({ nombre: `años ${anio - ac.muestras / 4 + 1}-${anio}`, ...resumir(ac) });
    ac = acumuladorVacio();
    writeFileSync(salida, JSON.stringify(resultado));
  }
  console.error(`semilla ${semilla} año ${anio} N=${mundo.N} ${((performance.now() - t0) / 1000).toFixed(0)} s`);
}
// Si la población se ha extinguido a mitad de un periodo, lo medido de él también se guarda.
if (ac.muestras > 0) resultado.periodos.push({ nombre: `años ${ultimo - ac.muestras / 4 + 1}-${ultimo}`, ...resumir(ac) });
resultado.extinguida = mundo.N === 0;
resultado.cont = { ...mundo.cont };
writeFileSync(salida, JSON.stringify(resultado));
}

if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
