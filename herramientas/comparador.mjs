// Comparador de experimentos: ¿un cambio del motor altera los experimentos que ya había?
//
// Con el `parametros.json` de cada carpeta de `experimentos/`, en 32 × 16, semilla 7 y 2 años, escribe una
// línea por experimento y campo del mundo: «experimento<TAB>campo<TAB>hash de sus valores». Se corre en
// dos árboles (por ejemplo, el de la rama y el de `origin/main`) y se comparan las salidas: tienen que
// coincidir todas las líneas de los experimentos y campos que estén en los dos.
//
//   node herramientas/comparador.mjs [--salida fichero] [--con fichero-del-otro-arbol] [--solo 02,06]
//
//   --con     compara con la salida de otro árbol: dice cuántas líneas tienen en común y cuáles difieren
//             (código 1 si alguna difiere). Lo que solo está en uno de los dos no cuenta.
//   --solo    solo los experimentos cuyo nombre empiece por alguno de estos prefijos.
//
// Un experimento que no se pueda correr en este árbol (parámetros que aún no existen) se avisa por la
// salida de errores y no escribe líneas.

import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearMundo, sembrar, CAMPOS_REALES, CAMPOS_ENTEROS } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { leerArgumentos } from './argumentos.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COLUMNAS = 32;
const FILAS = 16;
const SEMILLA = 7;
const ANIOS = 2;
// Arrays del mundo que son borradores del ciclo, no estado.
const BORRADORES = new Set(['muertos']);

const hash = (bytes) => createHash('sha1').update(bytes).digest('hex').slice(0, 16);
const bytesDe = (a, n) => new Uint8Array(a.buffer, a.byteOffset, n * a.BYTES_PER_ELEMENT);

/** Hash de cada campo del mundo: los de cada organismo (los N primeros), las rejillas y los contadores. */
export function huellasDelMundo(mundo) {
  const salida = new Map();
  salida.set('N', String(mundo.N));
  salida.set('t', String(mundo.t));
  for (const [c, v] of Object.entries(mundo.cont)) if (typeof v === 'number') salida.set(`cont.${c}`, String(v));
  const hechos = new Set();
  for (const c of [...CAMPOS_REALES, ...CAMPOS_ENTEROS]) { salida.set(c, hash(bytesDe(mundo[c], mundo.N))); hechos.add(c); }
  for (const [c, v] of Object.entries(mundo)) {
    if (hechos.has(c) || BORRADORES.has(c) || !ArrayBuffer.isView(v) || v instanceof DataView) continue;
    if (v.length === mundo.capacidad || (mundo.capacidad > 0 && v.length % mundo.capacidad === 0 && v.length > 0)) {
      salida.set(c, hash(bytesDe(v, (v.length / mundo.capacidad) * mundo.N)));
    } else if (v.length === mundo.n * mundo.m) {
      salida.set(c, hash(bytesDe(v, v.length)));
    }
  }
  return salida;
}

/** Carpetas de `experimentos/` con `parametros.json`. */
export function experimentos(raiz = RAIZ) {
  const dir = join(raiz, 'experimentos');
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'parametros.json')))
    .map((d) => d.name).sort();
}

/** Corre un experimento (2 años, 32 × 16, semilla 7) y devuelve sus líneas. */
export function lineasDe(nombre, raiz = RAIZ) {
  const archivo = JSON.parse(readFileSync(join(raiz, 'experimentos', nombre, 'parametros.json'), 'utf8'));
  const parametros = { ...(archivo.parametros ?? archivo), columnas: COLUMNAS, filas: FILAS };
  const mundo = crearMundo(parametros, SEMILLA);
  sembrar(mundo);
  const dias = mundo.p.diasPorAnio * ANIOS;
  for (let d = 0; d < dias; d++) avanzar(mundo, mundo.p.ciclosPorDia);
  return [...huellasDelMundo(mundo)].map(([campo, h]) => `${nombre}\t${campo}\t${h}`);
}

/** Compara dos salidas: líneas en común y las que difieren (mismo experimento y campo, otro hash). */
export function comparar(texto, otro) {
  const leer = (t) => new Map(t.split('\n').filter(Boolean).map((l) => { const [e, c, h] = l.split('\t'); return [`${e}\t${c}`, h]; }));
  const a = leer(texto);
  const b = leer(otro);
  let comunes = 0;
  const distintas = [];
  for (const [clave, h] of a) {
    if (!b.has(clave)) continue;
    comunes++;
    if (b.get(clave) !== h) distintas.push(clave.replace('\t', ' · '));
  }
  return { comunes, distintas };
}

async function principal() {
  const { opciones } = leerArgumentos(process.argv.slice(2), { salida: null, con: null, solo: null });
  const prefijos = opciones.solo ? opciones.solo.split(',') : null;
  const lineas = [];
  for (const nombre of experimentos()) {
    if (prefijos && !prefijos.some((p) => nombre.startsWith(p))) continue;
    try {
      lineas.push(...lineasDe(nombre));
    } catch (error) {
      console.error(`${nombre}: no se puede correr en este árbol (${error.message})`);
    }
  }
  const texto = `${lineas.join('\n')}\n`;
  if (opciones.salida) writeFileSync(opciones.salida, texto);
  else process.stdout.write(texto);
  if (opciones.con) {
    const { comunes, distintas } = comparar(texto, readFileSync(opciones.con, 'utf8'));
    console.error(`${comunes} líneas en común, ${distintas.length} distintas${distintas.length ? `:\n  ${distintas.join('\n  ')}` : ''}`);
    if (distintas.length) process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await principal();
