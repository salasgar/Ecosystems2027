// Genealogía de una simulación con cromosoma (experimento 8, segunda parte): simula y
// guarda, cada pocos días, quién desciende de quién y qué capacidades tiene cada uno.
// Lo analiza después herramientas/analizar-genealogia.mjs. Medir no cambia la
// simulación: el rastro de linaje no gasta azar.
//
//   node herramientas/genealogia-cromosoma.mjs --parametros archivo.json --salida carpeta
//        [--semilla 1] [--anios 20] [--muestra 40] [clave=valor ...]
//
// Escribe en la carpeta:
//   indice.json      parámetros, semilla y, por muestra, el día, N, los contadores del motor y
//                    quién se ha comido a quién hasta entonces
//   genealogia.bin   por muestra: Int32 × N, el número que tenía en la muestra anterior el
//                    antepasado de cada organismo (−1: sembrado, repuesto o clonado después)
//   niveles.bin      por muestra: Uint16 × 6N, los seis niveles × escalaNiveles (en indice.json)
//                    (fotosíntesis, ataque, defensa, movilidad, reproducción, sin efecto)
//   celdas.bin       por muestra: Int32 × N, la casilla de cada organismo
//   cromosomas.bin   por muestra: Uint8 × N·L, las letras
//   fundadores.bin   por muestra: Int32 × N, el organismo sorteado del que desciende cada uno

import { openSync, writeSync, closeSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';
import { nivelesDe, CIFRA_POR_NIVEL } from '../js/motor/cromosoma.js';
import { umbralesPorFila } from './viable.mjs';
import { leerArgumentos } from './argumentos.mjs';
import { esPrograma } from './programa.mjs';

export const ESCALA_NIVELES = 100; // centésimas: con décimas se confundían niveles a un lado y otro del umbral
export const CAPS = ['fotosintesis', 'ataque', 'defensa', 'movilidad', 'reproduccion', 'neutra'];

// El cuerpo va sin sangrar para que se lea igual que cuando era el guion entero.
export async function programa(argumentos) {
const { parametros, opciones } = leerArgumentos(argumentos, { semilla: 1, anios: 20, muestra: 40, salida: null });
const { semilla, anios, muestra, salida } = opciones;
if (!salida) { console.error('Falta --salida carpeta'); process.exit(1); }
mkdirSync(salida, { recursive: true });

const mundo = crearMundo(parametros, semilla);
if (mundo.cromosoma === null) { console.error('Hace falta cromosoma = si.'); process.exit(1); }
if (mundo.cambiaLongitud) throw new Error('genealogia-cromosoma supone que la longitud del cromosoma es fija: mutacionLongitud tiene que ser 0.');
if (mundo.ataques !== null) console.error('Aviso: solo se guarda y se analiza el primer tipo de ataque.');
sembrar(mundo);
const p = mundo.p;
// Rastro de una sola anotación por organismo: su número en la última muestra. Con
// Int32Array en vez del Int16Array de activarRastro, porque hay más de 32 767 organismos.
mundo.rastroLargo = 1;
mundo.rastro = new Int32Array(mundo.capacidad).fill(-1);

// Quién se come a quién, acumulado desde el principio. Atacante: 0, sin el código de la
// fotosíntesis; 1, con él pero sin cubrir gastos; 2, cubre gastos con la luz. Por cada
// uno, presas y energía ganada, y presas según la parte entera de su nivel de defensa.
const umbralFila = umbralesPorFila(p, p.capacidadInicialMax); // con luz por latitud, cada fila el suyo
const caza = { presas: [0, 0, 0], energia: [0, 0, 0], defensa: [0, 1, 2].map(() => Array(15).fill(0)) };
mundo.alMorir = (j, t, a, b, comido, i, gana) => {
  if (comido !== true) return;
  const f = mundo.fotosintesis[i] / CIFRA_POR_NIVEL;
  const k = f === 0 ? 0 : f <= umbralFila[mundo.fila[i]] ? 1 : 2;
  caza.presas[k]++;
  caza.energia[k] += gana;
  caza.defensa[k][Math.floor(mundo.defensa[j] / CIFRA_POR_NIVEL + 1e-9)]++;
};

const archivos = Object.fromEntries(['genealogia', 'niveles', 'celdas', 'cromosomas', 'fundadores'].map((n) => [n, openSync(join(salida, `${n}.bin`), 'w')]));
const escribir = (nombre, v) => {
  const b = Buffer.from(v.buffer, v.byteOffset, v.byteLength);
  for (let k = 0; k < b.length;) k += writeSync(archivos[nombre], b, k);
};
const muestras = [];
function guardar(dia) {
  const N = mundo.N;
  const niveles = new Uint16Array(6 * N);
  for (let i = 0; i < N; i++) {
    const v = nivelesDe(mundo, i);
    for (let k = 0; k < 6; k++) niveles[6 * i + k] = Math.round(ESCALA_NIVELES * (v[CAPS[k]] ?? 0));
  }
  escribir('genealogia', mundo.rastro.slice(0, N));
  escribir('niveles', niveles);
  escribir('celdas', mundo.celda.slice(0, N));
  escribir('cromosomas', mundo.cromosoma.slice(0, N * p.longitudCromosoma));
  escribir('fundadores', mundo.fundador.slice(0, N));
  for (let i = 0; i < N; i++) mundo.rastro[i] = i;
  muestras.push({ dia, N, arranque: mundo.arranque.activo, ...mundo.cont, caza: structuredClone(caza) });
}

const dias = Math.round(anios * p.diasPorAnio);
const t0 = Date.now();
guardar(0);
for (let dia = 0; dia < dias && (mundo.N > 0 || mundo.arranque.activo);) {
  const paso = Math.min(muestra, dias - dia);
  avanzar(mundo, paso * p.ciclosPorDia);
  dia += paso;
  guardar(dia);
  writeFileSync(join(salida, 'indice.json'), JSON.stringify({ semilla, anios, muestra, caps: CAPS, escalaNiveles: ESCALA_NIVELES, fundadores: true, parametros: p, muestras }));
  process.stderr.write(`año ${(dia / p.diasPorAnio).toFixed(2)} · ${mundo.N} organismos · ${Math.round((Date.now() - t0) / 1000)} s\n`);
}
for (const f of Object.values(archivos)) closeSync(f);
}

if (esPrograma(import.meta.url)) await programa(process.argv.slice(2));
