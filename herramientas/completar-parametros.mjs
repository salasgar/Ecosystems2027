// Pone al día los parametros.json de todos los experimentos después de juntar dos ramas:
// quita las marcas de conflicto de git quedándose con las dos partes, y añade a cada ficha los
// parámetros que le falten, con su valor por defecto, detrás del que va antes en la tabla de
// js/motor/parametros.js. No cambia ningún valor ni el texto de las líneas que ya estaban.
//
//   node herramientas/completar-parametros.mjs [--mira]     (--mira: solo dice qué haría)
//
// Hay que haber resuelto antes los conflictos de js/motor/parametros.js. Termina con error si
// las dos partes de un conflicto dan valores distintos al mismo parámetro; esa ficha no se toca.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { DEFINICIONES } from '../js/motor/parametros.js';

const raiz = new URL('../experimentos/', import.meta.url);
const mira = process.argv.includes('--mira');
let mal = 0;
// También los de las subcarpetas (08-…/capacidades y 08-…/sustancias), que ninguna prueba mira.
const fichas = readdirSync(raiz, { recursive: true }).filter((r) => /^\d\d-.*\/parametros\.json$/.test(r)).sort();
for (const ficha of fichas) {
  const malAntes = mal;
  const carpeta = ficha.slice(0, -'/parametros.json'.length);
  const ruta = new URL(ficha, raiz);
  const lineas = readFileSync(ruta, 'utf8').split('\n').filter((l) => !/^(<{7}|={7}|>{7}|\|{7})/.test(l));
  const abre = lineas.findIndex((l) => /^\s*"parametros": \{/.test(l));
  const cierra = lineas.findIndex((l, k) => k > abre && /^\s*\}/.test(l));
  const valores = new Map(); // clave -> texto del valor, tal como estaba
  for (const l of lineas.slice(abre + 1, cierra)) {
    const m = /^\s*"(\w+)":\s*(.*?),?\s*$/.exec(l);
    if (!m) { if (l.trim()) { console.error(`${carpeta}: no entiendo la línea «${l}»`); mal++; } continue; }
    if (valores.has(m[1]) && valores.get(m[1]) !== m[2]) { console.error(`${carpeta}: ${m[1]} vale ${valores.get(m[1])} y ${m[2]}`); mal++; }
    valores.set(m[1], m[2]);
  }
  const orden = [...valores.keys()];
  const nuevos = [];
  DEFINICIONES.forEach((d, k) => {
    if (valores.has(d.clave)) return;
    const antes = k === 0 ? -1 : orden.indexOf(DEFINICIONES[k - 1].clave);
    orden.splice(antes + 1, 0, d.clave);
    valores.set(d.clave, JSON.stringify(d.defecto));
    nuevos.push(d.clave);
  });
  const sobran = orden.filter((c) => !DEFINICIONES.some((d) => d.clave === c));
  if (sobran.length) { console.error(`${carpeta}: sobran ${sobran.join(', ')}`); mal++; }
  const texto = [...lineas.slice(0, abre + 1), ...orden.map((c, k) => `    "${c}": ${valores.get(c)}${k < orden.length - 1 ? ',' : ''}`), ...lineas.slice(cierra)].join('\n');
  if (mal > malAntes) { console.error(`${carpeta}: no se escribe; hay que arreglarla a mano`); continue; }
  JSON.parse(texto);
  if (!mira) writeFileSync(ruta, texto);
  console.log(`${carpeta}: ${orden.length} parámetros${nuevos.length ? `, ${nuevos.length} añadidos` : ''}`);
}
process.exit(mal ? 1 : 0);
