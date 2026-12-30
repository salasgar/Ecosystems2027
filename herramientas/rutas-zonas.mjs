// Rutas metabólicas con sustancias en el medio (experimento 32): ¿acaba cada zona con su
// propio metabolismo? Simula varias tablas de rutas, mundos y semillas y guarda una línea por
// simulación. El informe lo hace rutas-zonas-informe.mjs a partir de ellas.
//
//   node herramientas/rutas-zonas.mjs --parametros archivo.json --salida corridas.jsonl
//        [--tablas 23,60] [--mundos completo,uniforme,nutrientes,toxico] [--semillas 1,2]
//        [--anios 5] [--hilos 1] [clave=valor ...]
//
// Cada simulación para a los `anios` años contados desde el principio, o si se extingue. Si el
// archivo de salida ya tiene una simulación (misma tabla, mundo y semilla), no se repite: se
// puede cortar y volver a lanzar.
//
// Los mundos, a partir de los parámetros dados:
//   completo     medio = zonas: A o B según la mitad, y C además en el sur
//   uniforme     medio = uniforme: en todas partes, la mitad de cada sustancia (control)
//   nutrientes   como el completo, sin que entre C
//   toxico       como el completo, sin que entren A ni B
//
// ZONAS, en este orden: 0, noroeste (A); 1, nordeste (B); 2, suroeste (A y C); 3, sudeste (B y C).
// De cada organismo se calcula lo que le sobraría por ciclo viviendo en cada zona
// (margenEnMedio), y se guarda la MEDIANA de los de cada zona en cada zona. Mediana y no media:
// a un mutante sin manera de gastar el tóxico le faltarían unas 10 unidades por ciclo, y
// unos pocos recién nacidos así moverían la media de todos. En el mundo uniforme, donde todas las casillas
// son iguales, los márgenes se calculan en las zonas del completo: si no, la medida
// valdría siempre que no, por construcción.

import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { validar } from '../js/motor/parametros.js';
import { TOXICO, aporteEn, energiaNeta, margenEnMedio, medioEn, cuantasRutas, mascaraDe } from '../js/motor/rutas.js';
import { leerArgumentos } from './argumentos.mjs';

export const MUNDOS = {
  completo: { medio: 'zonas' },
  uniforme: { medio: 'uniforme' },
  nutrientes: { medio: 'zonas', aporteToxico: 0 },
  toxico: { medio: 'zonas', aporteNutriente: 0 },
};
/** Una casilla de cada zona en un tablero de 2 × 2. */
const CASILLAS = [[0, 0], [0, 1], [1, 0], [1, 1]];
export const OCUPADA = 20; // organismos a partir de los cuales una zona cuenta como ocupada

export const mediana = (v) => {
  if (v.length === 0) return null;
  const o = [...v].sort((a, b) => a - b);
  const k = o.length >> 1;
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
};

export const zonaDe = (mundo, i) => (mundo.fila[i] >= mundo.m / 2 ? 2 : 0) + (mundo.col[i] >= mundo.n / 2 ? 1 : 0);

/**
 * Cuántos organismos de cada zona pueden vivir en ella: les sobra energía en su casilla. Los
 * de la siembra, que son al azar, casi nunca pueden; sin este filtro llenarían las zonas ellos.
 * `vistos` guarda lo ya calculado de una llamada a otra: es un Map por mundo.
 */
export function viablesPorZona(mundo, vistos = new Map()) {
  const p = mundo.p;
  const n = [0, 0, 0, 0];
  for (let i = 0; i < mundo.N; i++) {
    const g = mundo.rutasDe[i];
    const z = zonaDe(mundo, i);
    let v = vistos.get(g);
    if (v === undefined) {
      v = CASILLAS.map(([f, c]) => margenEnMedio(p, mundo.tablaRutas, g, p.capacidadInicialMin, medioEn(p, f, c, 2, 2)) > 0);
      vistos.set(g, v);
    }
    if (v[z]) n[z]++;
  }
  return n;
}

/** Las medidas del estado final de un mundo. */
export function medirZonas(mundo) {
  const p = mundo.p;
  const deTabla = mascaraDe(p.numeroRutas);
  const enZonas = p.medio === 'uniforme' ? { ...p, medio: 'zonas' } : p;
  const hay = CASILLAS.map(([f, c]) => medioEn(enZonas, f, c, 2, 2));
  const sinToxico = { ...enZonas, aporteToxico: 0 };
  const vistos = new Map(); // genoma → lo que le sobraría en cada zona, y si gasta C
  const de = (g) => {
    let v = vistos.get(g);
    if (v === undefined) {
      const rutas = (g & deTabla) >>> 0;
      let gasta = false;
      for (let r = 0; r < p.numeroRutas; r++) if ((rutas >>> r) & 1 && mundo.tablaRutas.reactivo[r] === TOXICO) gasta = true;
      const margenes = hay.map((h) => margenEnMedio(enZonas, mundo.tablaRutas, g, p.capacidadInicialMin, h));
      // Lo que cambia su margen por que entre C (en el sur): si es mayor que 0, C le alimenta.
      const porC = hay.map((h, z) => margenes[z] - margenEnMedio(sinToxico, mundo.tablaRutas, g, p.capacidadInicialMin, h));
      const entraEn = (q, h) => energiaNeta(mundo.tablaRutas, rutas, p.ganancia / 2, p.capacidadRuta, undefined, aporteEn(q, h));
      const neta = hay.map((h) => entraEn(enZonas, h));
      const netaSinC = hay.map((h) => entraEn(sinToxico, h));
      vistos.set(g, v = { margenes, porC, gasta, neta, netaSinC });
    }
    return v;
  };
  const zonas = CASILLAS.map(() => ({ N: 0, margenes: CASILLAS.map(() => []), comen: 0, destruyen: 0, neta: 0, netaSinC: 0, rutas: 0, testigos: 0, genomas: new Map() }));
  for (let i = 0; i < mundo.N; i++) {
    const g = mundo.rutasDe[i];
    const z = zonaDe(mundo, i);
    const q = zonas[z];
    const { margenes, porC, gasta, neta, netaSinC } = de(g);
    const rutas = (g & deTabla) >>> 0;
    q.N++;
    margenes.forEach((v, k) => q.margenes[k].push(v));
    if (gasta) { if (porC[z] > 0) q.comen++; else q.destruyen++; }
    q.neta += neta[z];
    q.netaSinC += netaSinC[z];
    q.rutas += cuantasRutas(rutas);
    q.testigos += cuantasRutas(g) - cuantasRutas(rutas);
    q.genomas.set(rutas, (q.genomas.get(rutas) ?? 0) + 1);
  }
  return zonas.map((q) => ({
    N: q.N,
    margenes: q.margenes.map(mediana),
    comen: q.comen, destruyen: q.destruyen, neta: q.neta, netaSinC: q.netaSinC, rutas: q.rutas, testigos: q.testigos,
    genomas: [...q.genomas].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 3),
  }));
}

function simular({ parametros, tabla, mundo: nombre, semilla, anios }) {
  const mundo = crearMundo(validar({ ...parametros, semillaRutas: tabla, ...MUNDOS[nombre] }), semilla);
  sembrar(mundo);
  const dias = Math.round(anios * mundo.p.diasPorAnio);
  const ocupada = [null, null, null, null]; // primer día en que en cada zona hay 20 o más que pueden vivir en ella
  const vistos = new Map();
  const porAnio = [];
  let motivo = 'fin';
  let dia = 0;
  const contar = () => { const v = [0, 0, 0, 0]; for (let i = 0; i < mundo.N; i++) v[zonaDe(mundo, i)]++; return v; };
  while (dia < dias) {
    avanzar(mundo, mundo.p.ciclosPorDia);
    dia++;
    if (ocupada.includes(null)) viablesPorZona(mundo, vistos).forEach((v, z) => { if (ocupada[z] === null && v >= OCUPADA) ocupada[z] = dia; });
    if (dia % mundo.p.diasPorAnio === 0) porAnio.push(contar());
    if (mundo.N === 0 && !mundo.arranque.activo) { motivo = 'extinción'; break; }
  }
  if (mundo.arranque.activo) motivo = 'sin encender';
  parentPort.postMessage({
    tabla, mundo: nombre, semilla, anios, motivo, dias: dia, diaFinArranque: mundo.arranque.diaFin, N: mundo.N,
    nacimientos: mundo.cont.nacimientos, ocupada, porAnio, zonas: medirZonas(mundo),
  });
}

if (!isMainThread && parentPort) {
  parentPort.on('message', (tarea) => { if (tarea === null) process.exit(0); simular(tarea); });
} else if (process.argv[1]?.endsWith('rutas-zonas.mjs')) {
  const { parametros, opciones: o } = leerArgumentos(process.argv.slice(2), {
    tablas: [23, 60, 87, 168, 203, 2, 8, 14, 71, 81], semillas: [1, 2, 3, 4, 5, 6, 7, 8], mundos: 'completo,uniforme,nutrientes,toxico',
    anios: 5, hilos: 1, salida: null,
  });
  if (!o.salida) { console.error('Falta --salida archivo.jsonl'); process.exit(1); }
  const mundos = o.mundos.split(',');
  for (const m of mundos) if (!(m in MUNDOS)) { console.error(`Mundo desconocido: ${m}`); process.exit(1); }
  const clave = (x) => `${x.tabla}|${x.mundo}|${x.semilla}`;
  const hechas = new Set();
  if (existsSync(o.salida)) {
    for (const l of readFileSync(o.salida, 'utf8').split('\n')) {
      if (l === '') continue;
      try { hechas.add(clave(JSON.parse(l))); } catch { console.error('Una línea a medias en el archivo de salida: esa simulación se repite.'); }
    }
  }
  // Por semillas: si se corta, hay de todas las tablas y mundos.
  const tareas = [];
  for (const semilla of o.semillas) for (const tabla of o.tablas) for (const mundo of mundos) tareas.push({ parametros: { ...parametros, rutas: 'si' }, tabla, mundo, semilla, anios: o.anios });
  const faltan = tareas.filter((t) => !hechas.has(clave(t)));
  console.error(`${tareas.length} simulaciones; ya hechas, ${tareas.length - faltan.length}`);
  let siguiente = 0;
  for (let h = 0; h < Math.min(o.hilos, faltan.length); h++) {
    const w = new Worker(new URL(import.meta.url));
    const dar = () => w.postMessage(siguiente < faltan.length ? faltan[siguiente++] : null);
    w.on('message', (x) => {
      appendFileSync(o.salida, `${JSON.stringify(x)}\n`);
      console.error(`tabla ${x.tabla}, ${x.mundo}, semilla ${x.semilla}: ${x.motivo}, N ${x.N} (${x.zonas.map((z) => z.N).join(', ')})`);
      dar();
    });
    w.on('error', (e) => { console.error(e); process.exit(1); });
    dar();
  }
}
