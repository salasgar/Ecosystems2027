// Informe del experimento 32, a partir de las simulaciones que guarda rutas-zonas.mjs.
// Aplica los criterios de experimentos/32-nutrientes-y-toxicos/EXPERIMENTO.md, fijados antes
// de simular, y no hace nada más.
//
//   node herramientas/rutas-zonas-informe.mjs corridas.jsonl [--detalle]

import { readFileSync } from 'node:fs';

export const ESPECIALISTAS = [23, 60, 87, 168, 203];
export const CONTRASTE = [2, 8, 14, 71, 81];
const ZONAS = ['A', 'B', 'A+C', 'B+C'];
const OCUPADA = 20; // organismos para que una zona cuente
const VENTAJA = 0.2; // parte de su margen que los de casa les sacan a los de la otra zona

/** Los de la zona `a` ganan en ella a los de la zona `b`: les sobra energía, y los otros pierden al menos el 20 % de ese margen. */
export function ganaEnCasa(zonas, a, b) {
  const casa = zonas[a].margenes[a], fuera = zonas[b].margenes[a];
  return casa > 0 && casa - fuera >= VENTAJA * casa - 1e-9; // el 1e-9, por el redondeo
}

/** Los pares de zonas ocupadas en que cada una gana en la suya. Si hay alguno, hay adaptación local. */
export function paresAdaptados(zonas) {
  const pares = [];
  for (let a = 0; a < zonas.length; a++) {
    for (let b = a + 1; b < zonas.length; b++) {
      if (zonas[a].N < OCUPADA || zonas[b].N < OCUPADA) continue;
      if (ganaEnCasa(zonas, a, b) && ganaEnCasa(zonas, b, a)) pares.push([a, b]);
    }
  }
  return pares;
}

/**
 * Lo que da una tabla. `completo` y `uniforme` son listas de sí o no, una por semilla. El
 * criterio es de 7 de 8 y 1 de 8: con otro número de semillas no hay veredicto.
 */
export function veredicto(completo, uniforme) {
  if (completo.length !== 8 || uniforme.length !== 8) return 'incompleta';
  const c = completo.filter(Boolean).length, u = uniforme.filter(Boolean).length;
  if (c <= 1) return 'no';
  return c >= 7 && u <= 1 ? 'sí' : 'a veces';
}

const num = (x, d = 2) => (x === null || x === undefined || Number.isNaN(x) ? '—' : x.toFixed(d).replace('.', ','));
const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);

if (process.argv[1]?.endsWith('rutas-zonas-informe.mjs')) {
  const archivo = process.argv[2];
  const corridas = readFileSync(archivo, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const de = (tabla, mundo) => corridas.filter((x) => x.tabla === tabla && x.mundo === mundo);
  const grupo = (t) => (ESPECIALISTAS.includes(t) ? 'especialistas' : CONTRASTE.includes(t) ? 'contraste' : 'otra');
  const tablas = [...new Set([...ESPECIALISTAS, ...CONTRASTE, ...corridas.map((x) => x.tabla)])].filter((t) => corridas.some((x) => x.tabla === t));
  const mundos = ['completo', 'uniforme', 'nutrientes', 'toxico'].filter((m) => corridas.some((x) => x.mundo === m));

  console.log('## Medidas 1 y 2: adaptación local (semillas que pasan / hechas)\n');
  console.log(`| Tabla | Grupo | ${mundos.join(' | ')} | Veredicto | Testigos (de 4) |\n|---|---|${mundos.map(() => '---|').join('')}---|---|`);
  const cuenta = {};
  for (const t of tablas) {
    const pasa = Object.fromEntries(['completo', 'uniforme', 'nutrientes', 'toxico'].map((m) => [m, de(t, m).map((x) => paresAdaptados(x.zonas).length > 0)]));
    let v = veredicto(pasa.completo, pasa.uniforme);
    const testigos = de(t, 'completo').filter((x) => x.N > 0).map((x) => x.zonas.reduce((a, z) => a + z.testigos, 0) / x.N);
    (cuenta[grupo(t)] ??= []).push(v);
    if (v === 'no' && media(testigos) > 1) v = 'no (sin interpretar: testigos)';
    console.log(`| ${t} | ${grupo(t)} | ${mundos.map((m) => `${pasa[m].filter(Boolean).length}/${pasa[m].length}`).join(' | ')} | ${v} | ${num(media(testigos))} |`);
  }
  const si = (g) => (cuenta[g] ?? []).filter((v) => v === 'sí').length;
  const completas = [...ESPECIALISTAS, ...CONTRASTE].every((t) => de(t, 'completo').length === 8 && de(t, 'uniforme').length === 8);
  console.log(`\n«Sí» en ${si('especialistas')} de ${ESPECIALISTAS.length} de especialistas y en ${si('contraste')} de ${CONTRASTE.length} de contraste: el cálculo ${!completas ? '—(faltan simulaciones)' : si('especialistas') >= 4 && si('contraste') <= 1 ? 'ACIERTA' : 'NO acierta'}.`);

  console.log('\n## Medidas 3 y 4: ocupación y tóxico (medias de las semillas que siguen vivas)\n');
  console.log('| Tabla | Mundo | Vivas | N en A | B | A+C | B+C | Día en que se ocupa A | B | A+C | B+C | Sur: energía de C | se lo come | lo destruye |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const t of tablas) for (const m of mundos) {
    const todas = de(t, m);
    if (todas.length === 0) continue;
    const vivas = todas.filter((x) => x.N > 0);
    const dia = (z) => { const d = vivas.map((x) => x.ocupada[z]).filter((v) => v !== null); return d.length ? `${num(media(d), 0)} (${d.length}/${vivas.length})` : 'nunca'; };
    // En el sur (o en todo el tablero, con «uniforme»: allí C está en todas partes), con las zonas del completo.
    const sur = vivas.map((x) => { const q = [x.zonas[2], x.zonas[3]]; const s = (k) => q[0][k] + q[1][k]; return { N: s('N'), comen: s('comen'), destruyen: s('destruyen'), neta: s('neta'), sin: s('netaSinC') }; }).filter((s) => s.N > 0);
    const conC = m === 'completo' || m === 'toxico';
    const pc = (v) => (conC ? `${num(100 * media(v), 0)} %` : '—');
    console.log(`| ${t} | ${m} | ${vivas.length}/${todas.length} | ${[0, 1, 2, 3].map((z) => num(media(vivas.map((x) => x.zonas[z].N)), 0)).join(' | ')} | ${[0, 1, 2, 3].map(dia).join(' | ')} | ${pc(sur.filter((s) => s.neta > 0).map((s) => (s.neta - s.sin) / s.neta))} | ${pc(sur.map((s) => s.comen / s.N))} | ${pc(sur.map((s) => s.destruyen / s.N))} |`);
  }

  if (process.argv.includes('--detalle')) {
    console.log('\n## Una a una\n');
    for (const x of corridas) {
      console.log(`tabla ${x.tabla}, ${x.mundo}, semilla ${x.semilla}: ${x.motivo}, N ${x.N}; pares: ${paresAdaptados(x.zonas).map(([a, b]) => `${ZONAS[a]} y ${ZONAS[b]}`).join('; ') || 'ninguno'}`);
      x.zonas.forEach((z, k) => { if (z.N > 0) console.log(`   ${ZONAS[k].padEnd(4)} N ${String(z.N).padStart(4)}  le sobraría en A, B, A+C, B+C: ${z.margenes.map((v) => num(v)).join('  ')}`); });
    }
  }
}
