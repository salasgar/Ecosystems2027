// node piloto.mjs NOMBRE SEGUNDOS SEMILLA clave=valor ...  Un hilo, tope de reloj. Mide en generaciones.
import { readFileSync, writeFileSync } from 'node:fs';
import { crearMundo, sembrar } from './motor/js/motor/mundo.js';
import { avanzar } from './motor/js/motor/ciclo.js';
import { activas, nivelesDe, letrasUtiles } from './motor/js/motor/cromosoma.js';
const [nombre, seg, semilla, ...resto] = process.argv.slice(2);
const base = JSON.parse(readFileSync(new URL('./motor/experimentos/19-longitud-del-cromosoma/parametros.json', import.meta.url))).parametros;
const p = { ...base, columnas: 32, filas: 16 };
let maxGen = Infinity;
for (const r of resto) { const [k, v] = r.split('='); if (k === 'maxGen') { maxGen = +v; continue; }
  if (!(k in base)) throw new Error('parámetro desconocido ' + k); if (typeof base[k] === 'number' && !Number.isFinite(Number(v))) throw new Error('valor no válido ' + r); p[k] = typeof base[k] === 'number' ? Number(v) : v; }
const m = crearMundo(p, +semilla); sembrar(m);
for (const r of resto) { const [k, v] = r.split('='); if (k !== 'maxGen' && String(m.p[k]) !== String(p[k])) throw new Error('no aplicado ' + r); }
const caps = activas(m.p); const t0 = Date.now(); const filas = [];
let nac = 0, gen = 0, fin = null, ciclos = 0, genArr = null;
const medir = () => { let s = 0, u = 0, max = 0; const con = {}, niv = {};
  for (let i = 0; i < m.N; i++) { const L = m.letras[i]; s += L; if (L > max) max = L; u += letrasUtiles(m, i, caps);
    const n = nivelesDe(m, i); for (const c of caps) { niv[c] = (niv[c] ?? 0) + n[c] / m.N; con[c] = (con[c] ?? 0) + (n[c] > 0 ? 1 / m.N : 0); } }
  return { gen: +gen.toFixed(1), anio: +(ciclos / p.ciclosPorDia / p.diasPorAnio).toFixed(2), N: m.N, letras: +(s / m.N).toFixed(1), max, utiles: +(u / m.N).toFixed(1),
    genes: +caps.filter((c) => c !== 'neutra').reduce((a, c) => a + con[c], 0).toFixed(2), con, niv }; };
let sig = 0;
while (true) {
  avanzar(m, 200); ciclos += 200;
  if (m.N === 0 && !m.arranque.activo) { fin = 'extinta'; break; }
  const k = m.cont.nacimientos; if (m.N > 0) gen += (k - nac) / m.N; nac = k;
  if (m.arranque.activo) { gen = 0; } else if (genArr === null) { genArr = ciclos; gen = 0; sig = 0; }
  if (genArr !== null && gen >= sig) { filas.push(medir()); sig = gen + 25; }
  if (gen >= maxGen) { fin = 'maxGen'; break; }
  if ((Date.now() - t0) / 1000 > +seg) { fin = 'tiempo'; break; }
}
if (m.N) filas.push(medir());
writeFileSync(new URL(`./res/${nombre}-s${semilla}.json`, import.meta.url), JSON.stringify({ nombre, semilla, resto, fin, genArr, filas }));
const a = filas[0], z = filas[filas.length - 1];
const ruta = filas.filter((_, i) => i % Math.max(1, Math.ceil(filas.length / 6)) === 0).map((f) => `${Math.round(f.gen)}g:${f.letras}`).join(' ');
console.log(`${nombre} s${semilla} fin=${fin} arranque=${genArr} | ${ruta} | final ${z ? `${z.gen}g ${z.anio}a N${z.N} L${z.letras} max${z.max} útiles ${z.utiles} genes ${z.genes}` : '-'}`
  + (z ? ' | ' + caps.map((c) => `${c.slice(0, 6)}${c.match(/\d$/) ? c.slice(-1) : ''} ${(100 * z.con[c]).toFixed(0)}%/${z.niv[c].toFixed(1)}`).join(' ') : ''));
