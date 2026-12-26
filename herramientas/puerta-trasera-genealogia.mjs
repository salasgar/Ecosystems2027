// Pasa la medida de la réplica de la «puerta trasera» (puerta-trasera-medida.mjs) a mundos ya simulados con
// herramientas/genealogia-cromosoma.mjs, como los del artículo «Callejones con puerta trasera». No simula nada.
//
//   node herramientas/puerta-trasera-genealogia.mjs carpeta [carpeta ...]
//
// Esas genealogías tienen una muestra cada 40 días: el camino es `caza` si el linaje sale sin el gen de la
// fotosíntesis en una muestra o más (en la réplica, con muestras cada 10 días, en tres seguidas).

import { readFileSync, openSync, readSync, closeSync } from 'node:fs';
import { join, basename } from 'node:path';
import { crearSeguidor, porCamino, CAMINOS } from './puerta-trasera-medida.mjs';

const pct = (x) => `${(100 * x).toFixed(1).replace('.', ',')} %`;
for (const carpeta of process.argv.slice(2)) {
  const J = JSON.parse(readFileSync(join(carpeta, 'indice.json'), 'utf8')), p = J.parametros, L = p.longitudCromosoma;
  const fd = Object.fromEntries(['genealogia', 'niveles', 'cromosomas'].map((n) => [n, openSync(join(carpeta, `${n}.bin`))]));
  const leer = (n, desde, largo) => { const b = new Uint8Array(largo); let k = 0; while (k < largo) { const x = readSync(fd[n], b, k, largo - k, desde + k); if (x === 0) break; k += x; } return b; };
  const seg = crearSeguidor(p, null, 1);
  let ini = 0, mejor = { total: 0 }, topadas = { max: 0 }, cinco = null;
  J.muestras.forEach(({ dia, N }, t) => {
    const niv = leer('niveles', 6 * ini, 6 * N), F = new Float64Array(N), A = new Float64Array(N), D = new Float64Array(N);
    for (let i = 0; i < N; i++) { F[i] = niv[6 * i] / 10; A[i] = niv[6 * i + 1] / 10; D[i] = niv[6 * i + 2] / 10; }
    // Los niveles van redondeados a décimas: para comparar la defensa con el techo sobra.
    const c = seg.muestra(t, { N, F, A, D, porNivel: 1, crom: leer('cromosomas', ini * L, N * L), L }, new Int32Array(leer('genealogia', 4 * ini, 4 * N).buffer));
    ini += N;
    if (N < 2000) return;
    const total = CAMINOS.reduce((s, k) => s + c.reales[k], 0) / N, anio = dia / p.diasPorAnio;
    if (c.topadas / N > topadas.max) topadas = { max: c.topadas / N, anio };
    if (total >= 0.05) cinco ??= anio;
    if (total > mejor.total) mejor = { total, anio, reales: CAMINOS.map((k) => c.reales[k] / N) };
  });
  for (const f of Object.values(fd)) closeSync(f);
  const a = (x) => x.toFixed(1).replace('.', ',');
  console.log(`== ${basename(carpeta)} · semilla ${J.semilla}: plantas topadas, máximo ${pct(topadas.max)}${topadas.anio ? ` (año ${a(topadas.anio)})` : ''}`);
  console.log(cinco === null ? `   no hay escape logrado (escapadas, máximo ${pct(mejor.total)})` : `   ESCAPE en el año ${a(cinco)}; máximo ${pct(mejor.total)} de la población en el año ${a(mejor.anio)}: ${CAMINOS.map((k, i) => `${k} ${pct(mejor.reales[i])}`).join(', ')}`);
  for (const x of [...seg.aperturas].filter((y) => y.maxReal >= 0.01).sort((y, z) => z.maxReal - y.maxReal).slice(0, 5)) {
    console.log(`   ${x.camino}: año ${a((J.muestras[x.t].dia) / p.diasPorAnio)}, mueve ${x.mueve}, fotosíntesis-defensa ${x.de.join('-')} (techo ${a(x.ref)}) → ${x.a.join('-')} (${a(x.techo)}); llega al ${pct(x.maxReal)}; ataque ${a(x.ataqueTopada)} de topada y ${a(x.ataqueAbrir)} al abrir`);
  }
  const n = porCamino(seg.aperturas, 'maxReal');
  console.log(`   aperturas, nacen / 0,1 % / 1 % / 5 %: ${CAMINOS.map((k) => `${k} ${n[k].join('/')}`).join(' · ')}`);
}
