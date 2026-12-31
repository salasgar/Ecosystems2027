// Aplica los criterios de PLAN-zonas-vacias.md. Uso: node experimentos/32-nutrientes-y-toxicos/posterior/zonas-vacias.mjs
import { readFileSync } from 'node:fs';
import { paresAdaptados, ESPECIALISTAS } from '../../../herramientas/rutas-zonas-informe.mjs';
const Z = ['A', 'B', 'A+C', 'B+C'], POBRES = [[23, 1], [60, 0], [87, 0], [87, 2], [168, 1], [203, 0]];
// Margen con el que se espera dejar justo una cría. La muerte al azar es la mortalidad por el número de vecinas.
const crias = (m, muerte) => Math.exp((-110 * muerte) / m) / (1 - Math.exp((-107 * muerte) / m));
const limite = (muerte) => { let a = 0.001, b = 9; while (b - a > 1e-7) { const c = (a + b) / 2; if (crias(c, muerte) > 1) b = c; else a = c; } return a.toFixed(2); };
for (const mu of [0.002, 0.0005]) console.log(`Mortalidad ${mu}: una cría de media con un margen de ${limite(mu)} (una vecina) o ${limite(2 * mu)} (dos).`);
for (const [nombre, f] of [['tanda', '../resultados/corridas.jsonl'], ['mortalidad 0,0005', 'mortalidad.jsonl'], ['25 años', 'largo.jsonl']]) {
  const C = readFileSync(new URL(f, import.meta.url), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((c) => c.mundo === 'completo' && ESPECIALISTAS.includes(c.tabla));
  const v = POBRES.map(([t, z]) => C.filter((c) => c.tabla === t && c.zonas[z].N >= 20).length);
  console.log(`\n${nombre}: zonas pobres ocupadas ${v.reduce((x, y) => x + y)} de 48 (${POBRES.map(([t, z], k) => `${t} ${Z[z]}: ${v[k]}`).join(', ')})`);
  for (const t of ESPECIALISTAS) { const S = C.filter((c) => c.tabla === t); console.log(`  tabla ${t}: pasan la medida 1 ${S.filter((c) => paresAdaptados(c.zonas).length).length} de ${S.length}; cuatro zonas ocupadas ${S.filter((c) => c.zonas.every((z) => z.N >= 20)).length}`); }
}
