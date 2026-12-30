// Capturas del mapa en PNG, tal como lo pinta la app, para las descripciones de los
// experimentos. Simula sin dibujar y, al llegar a cada fecha pedida, guarda el mapa
// coloreado con el modo elegido (los mismos de «Color» en la app), sin sombrear la noche.
//
//   node herramientas/capturas.mjs --parametros experimentos/02-dos-especies/parametros.json \
//        --semilla 1 --fechas 30.25,30.75 --color especie --escala 4 \
//        --salida experimentos/02-dos-especies/imagenes/mapa [--barreras archivo.txt|ninguna] [clave=valor ...]
//
// Barreras: las del --barreras, o el barreras.txt junto al --parametros (si lo hay).
// --fechas: años (con decimales) en que se hace cada captura, contados como en el eje
//   de las gráficas de la app: 30,25 es el día 89 del año 30 (solsticio de junio).
// --semilla: por defecto, la de la ficha si --parametros la trae; si no, 1.
// --escala: píxeles de la imagen por casilla.
// Escribe <salida>-<fecha>.png por cada fecha, y por la salida estándar una línea con la
// población de cada una.

import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { campoConRgb } from '../js/trabajador/capacidades.js';
import { MODOS_SUELO, campoDeSuelo } from '../js/trabajador/suelo.js';
import { MODOS_TRUEQUE, campoDeTrueque } from '../js/trabajador/trueque.js';
import { MODOS_CARRONA, campoDeCarrona } from '../js/trabajador/carrona.js';
import { MODOS_RECURSOS, campoDeRecursos } from '../js/trabajador/recursos.js';
import { avanzar } from '../js/motor/ciclo.js';
import { Mapa, ESCALAS } from '../js/ui/mapa.js';
import { fondoSustancias } from '../js/ui/capacidades.js';
import { leerArgumentos, ponerBarreras } from './argumentos.mjs';

const argumentos = process.argv.slice(2);
const { parametros, opciones, barreras } = leerArgumentos(argumentos, {
  semilla: -1, fechas: [10], color: 'vel', escala: 4, salida: 'mapa',
});
let semilla = opciones.semilla;
if (semilla < 0) {
  const i = argumentos.indexOf('--parametros');
  const ficha = i >= 0 ? JSON.parse(readFileSync(argumentos[i + 1], 'utf8')) : {};
  semilla = Number.isFinite(ficha.semilla) ? ficha.semilla : 1;
}
const escala = ESCALAS[opciones.color];
if (!escala) { console.error(`Color desconocido: ${opciones.color}`); process.exit(1); }

// ---------------------------------------------------------------- PNG mínimo

const TABLA_CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLA_CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function trozo(tipo, datos) {
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([largo, cuerpo, crc]);
}

/** PNG RGB de ancho × alto a partir de RGBA, ampliado `k` veces sin suavizar. */
function png(rgba, ancho, alto, k) {
  const A = ancho * k;
  const filas = Buffer.alloc((A * 3 + 1) * alto * k);
  let o = 0;
  for (let y = 0; y < alto * k; y++) {
    filas[o++] = 0; // sin filtro
    const fy = Math.floor(y / k);
    for (let x = 0; x < A; x++) {
      const i = (fy * ancho + Math.floor(x / k)) * 4;
      filas[o++] = rgba[i];
      filas[o++] = rgba[i + 1];
      filas[o++] = rgba[i + 2];
    }
  }
  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(A, 0);
  cabecera.writeUInt32BE(alto * k, 4);
  cabecera[8] = 8; // bits por canal
  cabecera[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    trozo('IHDR', cabecera),
    trozo('IDAT', deflateSync(filas, { level: 9 })),
    trozo('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- Simulación

// Lienzo de mentira: Mapa solo usa createImageData y putImageData.
let ultimaImagen = null;
const lienzo = {
  width: 0,
  height: 0,
  style: {},
  parentElement: null,
  getContext: () => ({
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: (imagen) => { ultimaImagen = imagen; },
  }),
};

const mundo = crearMundo(parametros, semilla);
ponerBarreras(mundo, barreras?.texto);
sembrar(mundo);
const mapa = new Mapa(lienzo);
mapa.configurar(mundo.n, mundo.m);
mapa.fondo = fondoSustancias(mundo.p, mundo.n, mundo.m); // casillas vacías teñidas, si hay tóxicos o nutrientes
const cicloDeFecha = (anios) => Math.round(anios * mundo.p.diasPorAnio * mundo.p.ciclosPorDia);
const valores = new Float32Array(mundo.n * mundo.m);
const sinNoche = new Float32Array(mundo.m).fill(Infinity);

for (const fecha of [...opciones.fechas].sort((a, b) => a - b)) {
  const objetivo = cicloDeFecha(fecha);
  while (mundo.t < objetivo && mundo.N > 0) {
    avanzar(mundo, Math.min(objetivo - mundo.t, mundo.p.ciclosPorDia));
  }
  if (MODOS_TRUEQUE.includes(opciones.color)) campoDeTrueque(mundo, opciones.color, valores);
  else if (MODOS_SUELO.includes(opciones.color)) campoDeSuelo(mundo, opciones.color, valores);
  else if (MODOS_CARRONA.includes(opciones.color)) campoDeCarrona(mundo, opciones.color, valores);
  else if (MODOS_RECURSOS.includes(opciones.color)) campoDeRecursos(mundo, opciones.color, valores);
  else campoConRgb(mundo, opciones.color, valores); // como campo, y además el modo 'rgb' del experimento 6
  mapa.dibujar(valores, sinNoche, 0, escala, mundo.nBarreras > 0 ? mundo.barrera : null);
  const archivo = `${opciones.salida}-${String(fecha).replace('.', '_')}.png`;
  writeFileSync(archivo, png(ultimaImagen.data, mundo.n, mundo.m, opciones.escala));
  let recuento = '';
  if (escala.categorias) {
    // Casillas de cada color (con la cadena trófica, el animal tapa a la planta).
    const n = new Array(escala.categorias.length).fill(0);
    for (const v of valores) if (v === v) n[v]++;
    recuento = `; ${escala.categorias.map((c, i) => `${c.nombre}: ${n[i]}`).join(', ')}`;
  }
  console.log(`${archivo}: año ${fecha}, ciclo ${mundo.t}, ${mundo.N} organismos${recuento}`);
}
