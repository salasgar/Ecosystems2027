// Huellas de los experimentos, para comprobar que un cambio en el motor no los altera:
// simula un rato cada `parametros.json` en un tablero pequeño y resume en un número todo
// el estado del mundo. Se ejecuta con el motor de dos árboles y se comparan las salidas.
//
//   node herramientas/huellas.mjs [--raiz CARPETA] [--anios 2] [--semilla 7] [--solo texto]
//
//   --raiz  árbol del repositorio del que se toman el motor y los parámetros (por defecto, este)
//   --solo  solo los experimentos cuya ruta contenga ese texto
//
// Cada línea: ruta · organismos · nacimientos · huella. Un solo hilo.

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, relative, resolve } from 'node:path';

const o = { raiz: fileURLToPath(new URL('..', import.meta.url)), anios: '2', semilla: '7', solo: '' };
for (let k = 2; k < process.argv.length; k += 2) {
  const nombre = process.argv[k].replace(/^--/, '');
  if (!(nombre in o) || process.argv[k + 1] === undefined) { console.error(`Opción desconocida o sin valor: ${process.argv[k]}`); process.exit(1); }
  o[nombre] = process.argv[k + 1];
}
const raiz = resolve(o.raiz);
const motor = (archivo) => import(pathToFileURL(join(raiz, 'js/motor', archivo)));
const { crearMundo, sembrar } = await motor('mundo.js');
const { avanzar } = await motor('ciclo.js');

/** Resumen de todos los arrays numéricos del mundo y de sus contadores, por orden de nombre. */
function huella(mundo) {
  const h = createHash('sha256');
  for (const campo of Object.keys(mundo).sort()) {
    const v = mundo[campo];
    if (ArrayBuffer.isView(v)) h.update(campo).update(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
  }
  return h.update(JSON.stringify(mundo.cont)).digest('hex').slice(0, 16);
}

const fichas = readdirSync(join(raiz, 'experimentos'), { recursive: true })
  .filter((r) => r.endsWith('parametros.json') && r.includes(o.solo)).sort();
for (const ficha of fichas) {
  const p = JSON.parse(readFileSync(join(raiz, 'experimentos', ficha), 'utf8')).parametros;
  const mundo = crearMundo({ ...p, columnas: 32, filas: 16 }, Number(o.semilla));
  sembrar(mundo);
  avanzar(mundo, Math.round(Number(o.anios) * p.diasPorAnio * p.ciclosPorDia));
  console.log(`${relative('.', ficha)} · ${mundo.N} · ${mundo.cont.nacimientos} · ${huella(mundo)}`);
}
