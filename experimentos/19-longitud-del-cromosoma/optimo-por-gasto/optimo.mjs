// Longitud a la que se queda el cromosoma según lo que cuesta cada letra (experimento 19). Un hilo, una simulación.
//   node optimo.mjs SALIDA.json SEMILLA GENERACIONES SEGUNDOS_MAX costeLetra=… longitudCromosoma=… mutacionLongitud=…
// Para que también se encienda con letras caras, las primeras 300 generaciones son gratis y en las 300 siguientes el
// gasto sube poco a poco hasta el suyo. Se mide en generaciones: nacimientos por organismo desde el fin del arranque.
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { crearMundo, sembrar, cambiarParametros } from '../../../js/motor/mundo.js';
import { avanzar } from '../../../js/motor/ciclo.js';
import { DEFINICIONES } from '../../../js/motor/parametros.js';
import { activas, nivelesDe } from '../../../js/motor/cromosoma.js';
import { repartoDelGenoma } from '../../../js/motor/genoma.js';

const [salida, semilla, generaciones, segundos, ...resto] = process.argv.slice(2);
// PARAMETROS=parametros.json para la regla nueva (mutacionLongitudCiclo=…); por defecto, los de la antigua, que es la de resultados/.
const p = JSON.parse(readFileSync(new URL(`../${process.env.PARAMETROS ?? 'parametros-por-letra.json'}`, import.meta.url))).parametros;
Object.assign(p, { mortalidad: 0.001, ganancia: 12, mutacionLetra: 0.001 });
for (const r of resto) {
  const [k, v] = r.split('=');
  if (typeof p[k] !== 'number' || v === '' || !Number.isFinite(Number(v))) throw new Error(`parámetro no válido: ${r}`);
  p[k] = Number(v);
}
const gasto = p.costeLetra;
const GRATIS = 300, SUBIDA = 300, CADA = 25;
const m = crearMundo({ ...p, costeLetra: 0 }, Number(semilla));
sembrar(m);
const caps = activas(m.p).filter((c) => c !== 'neutra');
const inicio = Date.now();
const filas = [];
let gen = 0, nacidos = 0, ciclos = 0, enMarcha = false, siguiente = 0, fin = null;
const medir = () => {
  const f = { gen, anio: ciclos / p.ciclosPorDia / p.diasPorAnio, N: m.N, letras: 0, utiles: 0, dobles: 0, coste: m.p.costeLetra };
  for (const c of caps) { f[c] = 0; f[`con_${c}`] = 0; }
  for (let i = 0; i < m.N; i++) {
    const r = repartoDelGenoma(m, i);
    f.letras += m.letras[i] / m.N;
    f.utiles += (r[1] + r[2] + r[3]) / m.N;
    f.dobles += (r[2] + r[3]) / m.N;
    const niveles = nivelesDe(m, i);
    for (const c of caps) { f[c] += niveles[c] / m.N; if (niveles[c] > 0) f[`con_${c}`] += 1 / m.N; }
  }
  for (const k in f) f[k] = Number(f[k].toPrecision(5));
  filas.push(f);
};
while (fin === null) {
  avanzar(m, 100);
  ciclos += 100;
  if (m.N === 0 && !m.arranque.activo) { fin = 'extinta'; break; }
  if (m.arranque.activo) nacidos = m.cont.nacimientos;
  else {
    enMarcha = true;
    gen += (m.cont.nacimientos - nacidos) / m.N;
    nacidos = m.cont.nacimientos;
    if (gen >= siguiente) {
      const toca = gasto * Math.min(1, Math.max(0, (gen - GRATIS) / SUBIDA));
      if (toca !== m.p.costeLetra) cambiarParametros(m, { costeLetra: toca }, DEFINICIONES);
      medir();
      siguiente = gen + CADA;
    }
    if (gen >= Number(generaciones)) fin = 'completa';
  }
  if ((Date.now() - inicio) / 1000 > Number(segundos)) fin = 'tope de tiempo';
}
writeFileSync(`${salida}.parcial`, JSON.stringify({ semilla: Number(semilla), generaciones: Number(generaciones), parametros: p, fin, enMarcha, segundos: Math.round((Date.now() - inicio) / 1000), filas }));
renameSync(`${salida}.parcial`, salida);
const z = filas[filas.length - 1];
console.log(`${salida.split('/').pop()} ${fin} ${Math.round((Date.now() - inicio) / 1000)} s · ${z ? `${Math.round(z.gen)} gen, ${z.letras} letras, ${z.utiles} útiles, N ${z.N}` : 'sin datos'}`);
