// Resume fidelidad-por-latitud.csv: fidelidad media por franja de latitud y año, por montaje.
//   node experimentos/03-herencia-del-rumbo/latitud/analiza.mjs experimentos/03-herencia-del-rumbo/latitud/fidelidad-por-latitud.csv
import { readFileSync } from 'node:fs';
const [cab, ...ls] = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => l.split(';'));
const num = (v) => Number(v.replace(',', '.'));
const B = 8, franjas = ['67,5-90 N', '45-67,5 N', '22,5-45 N', '0-22,5 N', '0-22,5 S', '22,5-45 S', '45-67,5 S', '67,5-90 S'];
const anios = [0, 10, 25, 50, 100, 150, 199];
for (const montaje of ['estaciones', 'sin-estaciones']) {
  console.log(`\n== ${montaje}: fidelidad media por franja (media de semillas; en cada semilla, censos del año ponderados por población)`);
  console.log(['año', ...franjas, 'total', 'rango semillas (total)'].join('\t'));
  for (const a of anios) {
    const porSemilla = new Map();
    for (const l of ls) {
      if (l[0] !== montaje || num(l[2]) !== a) continue;
      const s = l[1];
      if (!porSemilla.has(s)) porSemilla.set(s, { n: new Float64Array(B), f: new Float64Array(B) });
      const acc = porSemilla.get(s);
      for (let b = 0; b < B; b++) { const n = num(l[4 + b]); if (n > 0) { acc.n[b] += n; acc.f[b] += n * num(l[12 + b]); } }
    }
    const medias = Array.from({ length: B }, (_, b) => { const v = [...porSemilla.values()].filter((x) => x.n[b] > 0).map((x) => x.f[b] / x.n[b]); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : NaN; });
    const totales = [...porSemilla.values()].map((x) => x.f.reduce((p, q) => p + q, 0) / x.n.reduce((p, q) => p + q, 0));
    const tot = totales.reduce((p, q) => p + q, 0) / totales.length;
    console.log([a, ...medias.map((x) => x.toFixed(3)), tot.toFixed(3), `${Math.min(...totales).toFixed(3)}-${Math.max(...totales).toFixed(3)}`].join('\t'));
  }
}
