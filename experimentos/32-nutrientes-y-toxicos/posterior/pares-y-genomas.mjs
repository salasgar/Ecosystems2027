// Análisis del experimento 32 hecho DESPUÉS de ver los datos (ver EXPERIMENTO.md, «Por qué falla el cálculo»).
// No cambia los criterios ni los veredictos: esos los da herramientas/rutas-zonas-informe.mjs.
//
//   node experimentos/32-nutrientes-y-toxicos/posterior/pares-y-genomas.mjs
//
// Para cada tabla: el mejor conjunto de hasta 5 rutas en cada zona; los pares de zonas en que, con esos conjuntos,
// cada uno gana en la suya (lo mismo que pide la medida 1); y, de lo simulado, en cuántas zonas ocupadas el genoma más
// corriente es justo ese mejor conjunto, qué zonas se quedan vacías y a cuántos cambios de ruta estaban de los vecinos.
import { readFileSync } from 'node:fs';
import { validar } from '../../../js/motor/parametros.js';
import { tablaDeRutas, margenEnMedio, medioEn, textoRuta, cuantasRutas } from '../../../js/motor/rutas.js';
import { paresAdaptados, ESPECIALISTAS, CONTRASTE } from '../../../herramientas/rutas-zonas-informe.mjs';

const aqui = (f) => new URL(`../${f}`, import.meta.url);
const leido = JSON.parse(readFileSync(aqui('parametros.json'), 'utf8'));
const base = leido.parametros ?? leido;
const corridas = readFileSync(aqui('resultados/corridas.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const ZONAS = ['A', 'B', 'A+C', 'B+C'], CASILLAS = [[0, 0], [0, 1], [1, 0], [1, 1]], OCUPADA = 20, MAX = 5;
const n2 = (x) => x.toFixed(2).replace('.', ',');
let iguales = 0, ocupadas = 0;

for (const t of [...ESPECIALISTAS, ...CONTRASTE]) {
  const p = validar({ ...base, rutas: 'si', semillaRutas: t, medio: 'zonas' });
  const tabla = tablaDeRutas(t, p.sustancias, p.numeroRutas);
  const hay = CASILLAS.map(([f, c]) => medioEn(p, f, c, 2, 2));
  const margen = (s, z) => margenEnMedio(p, tabla, s, p.capacidadInicialMin, hay[z]);
  const mejor = ZONAS.map(() => [-Infinity, 0]);
  const viables = ZONAS.map(() => []);
  (function recorrer(desde, k, s) {
    if (k > 0) for (let z = 0; z < 4; z++) { const v = margen(s, z); if (v > mejor[z][0] + 1e-9) mejor[z] = [v, s]; if (v > 0) viables[z].push(s); }
    if (k < MAX) for (let r = desde; r < p.numeroRutas; r++) recorrer(r + 1, k + 1, (s | (1 << r)) >>> 0);
  })(0, 0, 0);
  // Las mismas cuentas que con los datos, como si en cada zona solo viviera su mejor conjunto.
  const pares = paresAdaptados(mejor.map(([, s]) => ({ N: OCUPADA, margenes: ZONAS.map((_, z) => margen(s, z)) })));
  const S = corridas.filter((c) => c.tabla === t && c.mundo === 'completo');
  console.log(`\nTabla ${t} (${ESPECIALISTAS.includes(t) ? 'especialistas' : 'contraste'}) · pares esperados: ${pares.map(([a, b]) => `${ZONAS[a]} y ${ZONAS[b]}`).join('; ') || 'ninguno'} · pasan la medida 1: ${S.filter((c) => paresAdaptados(c.zonas).length > 0).length} de ${S.length} · con las cuatro zonas ocupadas: ${S.filter((c) => c.zonas.every((z) => z.N >= OCUPADA)).length}`);
  ZONAS.forEach((nombre, z) => {
    const llenas = S.filter((c) => c.zonas[z].N >= OCUPADA);
    const ig = llenas.filter((c) => c.zonas[z].genomas[0][0] === mejor[z][1]).length;
    iguales += ig; ocupadas += llenas.length;
    const rutas = [...Array(p.numeroRutas).keys()].filter((r) => (mejor[z][1] >>> r) & 1).map((r) => textoRuta(tabla, r)).join('; ');
    // Desde el genoma más corriente de la zona más poblada, a cuántos cambios de ruta está lo más cercano que puede vivir aquí.
    const lejos = S.filter((c) => c.zonas[z].N < OCUPADA).map((c) => {
      const s = c.zonas.filter((_, k) => k !== z).sort((a, b) => b.N - a.N)[0].genomas[0][0];
      return Math.min(...viables[z].map((v) => cuantasRutas((s ^ v) >>> 0)));
    });
    console.log(`  ${nombre.padEnd(4)} mejor: ${n2(mejor[z][0])} [${rutas}] · en las otras zonas ${ZONAS.map((_, k) => n2(margen(mejor[z][1], k))).join(' / ')} · viables: ${viables[z].length} · ocupada en ${llenas.length}; el más corriente es el mejor en ${ig}${lejos.length ? ` · vacía en ${lejos.length}, a ${lejos.join(', ')} cambios` : ''}`);
  });
}
console.log(`\nEn total, el genoma más corriente es el mejor calculado en ${iguales} de ${ocupadas} zonas ocupadas (${Math.round((100 * iguales) / ocupadas)} %).`);
