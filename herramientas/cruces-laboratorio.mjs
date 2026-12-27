// Cruces de laboratorio del experimento 23: con las poblaciones finales de una serie, cruza
// organismos al azar sin simular nada y mira qué sale antes de mutar.
//
//   node herramientas/cruces-laboratorio.mjs [--estados /tmp/eco-cola/exp23-estados] [--origen origen-no]
//        [--cruces 2000] [--salida CARPETA/resultados]
//
//   dentro    los dos progenitores, de la misma población
//   girada    lo mismo, con el cromosoma del segundo girado de 0 a 74 letras: los mismos genes en otros sitios
//   entre     cada uno de una población distinta (de otra semilla: otra historia)
//
// Además (añadido después de la tanda), en las poblaciones finales de `--origen` y de `--otras`: cuántas de sus 17
// letras comparten los genes de la fotosíntesis y la reproducción.
//
// Escribe laboratorio.txt y laboratorio.json.

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mundoDeEstado, desempaquetar } from '../js/motor/serializar.js';
import { crearAzar, entero32 } from '../js/motor/azar.js';
import { nivelDe, nivelViable, posicionDe } from '../js/motor/cromosoma.js';
import { recombinar } from '../js/motor/sexo.js';
import { leerArgumentos } from './argumentos.mjs';

const { opciones: o } = leerArgumentos(process.argv.slice(2), {
  estados: '/tmp/eco-cola/exp23-estados', origen: 'origen-no', otras: 'origen-siempre', cruces: 2000,
  salida: fileURLToPath(new URL('../experimentos/23-sexo-en-el-cromosoma/resultados', import.meta.url)),
});
const est = crearAzar(23);
const alAzar = (n) => Math.floor((entero32(est) / 4294967296) * n);
const leer = (serie) => {
  const v = [];
  for (let s = 1; s <= 99; s++) {
    const ruta = join(o.estados, `${serie}-${s}.eco`);
    if (!existsSync(ruta)) continue;
    const b = readFileSync(ruta);
    v.push({ s, mundo: mundoDeEstado(desempaquetar(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))) });
  }
  return v;
};
const poblaciones = leer(o.origen);
const L = poblaciones[0].mundo.p.longitudCromosoma;
const { fotosintesis, reproduccion } = poblaciones[0].mundo.tablaCodigo;
const viable = nivelViable(poblaciones[0].mundo.p, poblaciones[0].mundo.p.capacidadInicialMax);
const crom = new Uint8Array(3 * L); // progenitor, pareja y cría

/** Cruza `veces` parejas de organismos viables de las dos poblaciones; la segunda, girada `giro` letras. */
function cruzar(a, b, giro, veces) {
  const r = { n: 0, inviables: 0, peores: 0, mejores: 0, distancia: 0 };
  while (r.n < veces) {
    const i = alAzar(a.N), j = alAzar(b.N);
    for (let k = 0; k < L; k++) { crom[k] = a.cromosoma[i * L + k]; crom[L + ((k + giro) % L)] = b.cromosoma[j * L + k]; crom[2 * L + k] = crom[k]; }
    const F = [0, 1].map((q) => nivelDe(crom, q * L, L, fotosintesis));
    if (F[0] < viable || F[1] < viable) continue;
    const suma = [0, 1].map((q) => F[q] + nivelDe(crom, q * L, L, reproduccion));
    for (let k = 0; k < L; k++) if (crom[k] !== crom[L + k]) r.distancia++;
    recombinar(crom, 2 * L, L, L, est);
    const f = nivelDe(crom, 2 * L, L, fotosintesis);
    const s = f + nivelDe(crom, 2 * L, L, reproduccion);
    r.n++;
    if (f < viable) r.inviables++;
    if (s < Math.min(...suma) - 1e-9) r.peores++;
    if (s > Math.max(...suma) + 1e-9) r.mejores++;
  }
  for (const k of ['inviables', 'peores', 'mejores']) r[k] /= r.n;
  r.distancia /= r.n * L;
  return r;
}
const media = (v) => v.reduce((x, y) => x + y, 0) / v.length;
const error = (v) => { const m = media(v); return Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / (v.length - 1) / v.length); };
const pct = (v) => `${(100 * media(v)).toFixed(1).replace('.', ',')} ± ${(100 * error(v)).toFixed(1).replace('.', ',')} %`;
const fila = (nombre, rs) => `${nombre} | ${pct(rs.map((r) => r.distancia))} | ${pct(rs.map((r) => r.inviables))} | ${pct(rs.map((r) => r.peores))} | ${pct(rs.map((r) => r.mejores))}`;

const dentro = poblaciones.map((q) => cruzar(q.mundo, q.mundo, 0, o.cruces));
const girada = Array.from({ length: L }, (_, giro) => poblaciones.map((q) => cruzar(q.mundo, q.mundo, giro, Math.ceil(o.cruces / 5))));
const entre = [];
for (let a = 0; a < poblaciones.length; a++) for (let b = 0; b < poblaciones.length; b++) if (a !== b) {
  entre.push({ a: poblaciones[a].s, b: poblaciones[b].s, ...cruzar(poblaciones[a].mundo, poblaciones[b].mundo, 0, Math.ceil(o.cruces / 5)) });
}
// Dónde tiene cada población sus dos genes (el sitio más repetido).
const sitios = poblaciones.map(({ s, mundo }) => {
  const moda = (sec) => { const c = new Map(); for (let i = 0; i < mundo.N; i++) { const p = posicionDe(mundo.cromosoma, i * L, L, sec); c.set(p, (c.get(p) ?? 0) + 1); } const [p, n] = [...c].sort((x, y) => y[1] - x[1])[0]; return { sitio: p, parte: n / mundo.N }; };
  return { s, F: moda(fotosintesis), R: moda(reproduccion) };
});
/** Letras que comparten los dos genes: media de los organismos que tienen los dos y fracción que comparte alguna. */
const solape = ({ s, mundo }) => {
  let n = 0, letras = 0, alguna = 0;
  for (let i = 0; i < mundo.N; i++) {
    const [a, b] = [fotosintesis, reproduccion].map((sec) => posicionDe(mundo.cromosoma, i * L, L, sec));
    if (a < 0 || b < 0) continue;
    const d = Math.min((a - b + L) % L, (b - a + L) % L);
    n++;
    letras += Math.max(0, 17 - d);
    if (d < 17) alguna++;
  }
  return { s, letras: letras / n, alguna: alguna / n };
};
const solapes = [o.origen, o.otras].map((serie) => [serie, leer(serie).map(solape)]);
const conDecimal = (v) => `${media(v).toFixed(2).replace('.', ',')} ± ${error(v).toFixed(2).replace('.', ',')}`;
const lineas = [
  `# Cruces de laboratorio con las poblaciones finales de ${o.origen} (${poblaciones.length} semillas), antes de mutar. Media de las semillas (o de las parejas de semillas) ± error típico.`,
  'progenitores | distancia genética | inviables | peores que los dos | mejores que los dos',
  fila('de la misma población', dentro),
  fila('de la misma, el segundo girado de 17 a 58 letras', girada.slice(17, 59).flat()),
  fila('de poblaciones de semillas distintas', entre),
  '', `Las parejas de semillas no son independientes: el error de la última línea se queda corto.`,
  '', 'cruces entre semillas distintas, según a cuántas letras tengan el gen de la fotosíntesis (el sitio más repetido; añadido después de la tanda)',
  'distancia | parejas de semillas, cruzadas en los dos sentidos | inviables | peores que los dos',
  ...[['mismo sitio', 0, 0], ['de 1 a 16 letras', 1, 16], ['17 o más', 17, L]].map(([nombre, a, b]) => {
    const v = entre.filter((r) => { const [p, q] = [r.a, r.b].map((s) => sitios.find((x) => x.s === s).F.sitio); const d = Math.min((p - q + L) % L, (q - p + L) % L); return d >= a && d <= b; });
    return v.length ? `${nombre} | ${v.length / 2} | ${(100 * media(v.map((r) => r.inviables))).toFixed(1).replace('.', ',')} % | ${(100 * media(v.map((r) => r.peores))).toFixed(1).replace('.', ',')} %` : `${nombre} | 0`;
  }),
  '', 'serie | letras que comparten los dos genes (de 17; añadido después de la tanda) | organismos en los que comparten alguna | letras, semilla a semilla',
  ...solapes.filter(([, v]) => v.length > 1).map(([serie, v]) => `${serie} | ${conDecimal(v.map((x) => x.letras))} | ${pct(v.map((x) => x.alguna))} | ${v.map((x) => x.letras.toFixed(1).replace('.', ',')).join(' ')}`),
  '', 'giro (letras) | inviables | peores que los dos', ...girada.map((rs, g) => `${g} | ${pct(rs.map((r) => r.inviables))} | ${pct(rs.map((r) => r.peores))}`),
  '', 'semilla | sitio de la fotosíntesis (parte de la población) | sitio de la reproducción',
  ...sitios.map((q) => `${q.s} | ${q.F.sitio} (${q.F.parte.toFixed(2)}) | ${q.R.sitio} (${q.R.parte.toFixed(2)})`),
];
mkdirSync(o.salida, { recursive: true });
writeFileSync(join(o.salida, 'laboratorio.txt'), `${lineas.join('\n')}\n`);
writeFileSync(join(o.salida, 'laboratorio.json'), `${JSON.stringify({ giros: girada.map((rs) => ({ inviables: media(rs.map((r) => r.inviables)), peores: media(rs.map((r) => r.peores)), mejores: media(rs.map((r) => r.mejores)) })), entre, sitios, solapes: Object.fromEntries(solapes) })}\n`);
console.log(lineas.slice(0, 17).join('\n'));
