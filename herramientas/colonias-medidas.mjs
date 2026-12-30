// Reduce los crudos del experimento 25 (los JSON y los mundos finales .eco de herramientas/colonias.mjs) a lo
// que usan colonias-analisis.mjs y colonias-posterior.mjs, para poder guardarlo en git y rehacer las cifras.
//
//   node herramientas/colonias-medidas.mjs [carpeta de crudos] [carpeta de salida]
//
// Los JSON reducidos se leen igual que los enteros. Se quitan las cuentas que no usa nadie (los cuadrados de los
// descendientes y las cohortes de los años 2 a 20) y se añade `porFila`: del último día, por cada fila del tablero,
// cuántos organismos hay y cuánto suman su apego y su testigo.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cargarSimulacion } from '../js/motor/serializar.js';

const [crudos = '/tmp/eco-cola/exp25-crudos', salida = '/tmp/eco-cola/exp25-medidas'] = process.argv.slice(2);
mkdirSync(salida, { recursive: true });
const MUESTRA = ['dia', 'N', 'nacimientos', 'muertesDepredacion', 'encuentros', 'defendidos', 'apego', 'testigoApego', 'ataque', 'fotosintesis', 'defensa', 'vel', 'testigoVel', 'clases', 'mayor', 'tamanoVisto', 'unidos', 'sueltos'];
let cuantos = 0;
for (const a of readdirSync(crudos).filter((x) => x.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(join(crudos, a), 'utf8'));
  const A = j.parametros.diasPorAnio;
  j.muestras = j.muestras.map((m) => Object.fromEntries(MUESTRA.filter((k) => k in m)
    .map((k) => [k, k === 'unidos' || k === 'sueltos' ? { n: m[k].n, defensa: m[k].defensa } : m[k]])));
  j.cohortes = j.cohortes.filter((c) => c.dia <= A || c.dia / A > j.anios - 10)
    .map((c) => ({ dia: c.dia, celdas: c.celdas.map((d) => d.map((v) => v.map((x, k) => (k > 0 && k % 3 === 0 ? 0 : x)))) }));
  const eco = join(crudos, a.replace(/json$/, 'eco'));
  if (existsSync(eco)) {
    const b = readFileSync(eco);
    const { mundo } = cargarSimulacion(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    const F = Array.from({ length: mundo.m }, () => [0, 0, 0]);
    for (let i = 0; i < mundo.N; i++) { const f = F[mundo.fila[i]]; f[0]++; f[1] += mundo.apego[i]; f[2] += mundo.testigoApego[i]; }
    j.porFila = F.map(([n, x, y]) => [n, Number(x.toFixed(4)), Number(y.toFixed(4))]);
  }
  writeFileSync(join(salida, a), JSON.stringify(j));
  cuantos++;
}
if (existsSync(join(crudos, 'previstas.txt'))) copyFileSync(join(crudos, 'previstas.txt'), join(salida, 'previstas.txt'));
console.log(`${cuantos} corridas en ${salida}`);
