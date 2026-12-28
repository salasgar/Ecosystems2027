// Experimento 21, análisis POSTERIOR: hecho después de ver los datos de la tanda. No decide ningún
// criterio de la ficha. Lee las simulaciones que deja herramientas/fosiles.mjs.
//
//   node herramientas/posterior-fosiles.mjs --entrada /tmp/eco-exp21 --salida experimentos/21-fosiles-de-transicion/resultados
//
// Escribe posterior.txt (también por la salida estándar) y curvas.json, de donde salen las gráficas.
//  1. Fósiles por año en los tramos rápidos frente a los quietos: población y mortalidad juntas.
//  2. `golpe`: cuántos podían ya pagar el tóxico el día en que apareció.
//  3 y 4. `limite`: cuántos tenían ya resistencia cuando dejó de bastar la fotosíntesis máxima, y año y medio antes.
//  5. Cuánto depende el factor de la población de dónde empiezan las ventanas (lo pidió la revisión de las conclusiones).

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { juntar, repartir } from './medidas-fosiles.mjs';

const o = { entrada: '/tmp/eco-exp21', salida: null };
for (let k = 2; k < process.argv.length; k += 2) o[process.argv[k].replace(/^--/, '')] = process.argv[k + 1];
if (!o.salida) { console.error('Falta --salida carpeta'); process.exit(1); }

const texto = [];
const decir = (t = '') => { texto.push(t); console.log(t); };
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const error = (v) => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length); };
const pct = (v) => (100 * v).toLocaleString('es', { maximumFractionDigits: 1 });

// --- 1. De corridas.csv.
const [cabecera, ...filas] = readFileSync(join(o.salida, 'corridas.csv'), 'utf8').trim().split('\n').map((l) => l.split(';'));
const corridas = filas.map((f) => Object.fromEntries(f.map((v, k) => [cabecera[k], v])));
const num = (v) => Number(v.replace(',', '.'));
decir('1. Muertes por año en los tramos quietos, divididas por las de los rápidos (población × mortalidad), 90 días');
decir('   Media geométrica de las semillas que se salvan; entre paréntesis, el logaritmo ± su error típico');
for (const serie of ['mediano', 'chico', 'grande', 'ataque']) for (const rama of ['control', 'golpe', 'lenta', 'limite']) {
  const v = corridas.filter((c) => c.serie === serie && c.rama === rama && c.viva === '1').map((c) => num(c.pPob) + num(c.pMor));
  if (v.length > 1) decir(`   ${serie} · ${rama}: ×${Math.exp(media(v)).toFixed(3)} (${media(v).toFixed(3)} ± ${error(v).toFixed(3)}), ${v.length} semillas`);
}

// --- 2 y 3. De las simulaciones.
const curvas = {};
const sims = readdirSync(o.entrada).filter((f) => f.endsWith('.json.gz')).sort();
const medidas = {}; // de cada simulación que no se extingue, lo que hace falta para el punto 5
const casos = { golpe: [], limite: [], limite30: [] };
for (const archivo of sims) {
  if (!/-(golpe|limite)\.json\.gz$/.test(archivo)) continue;
  const d = JSON.parse(gunzipSync(readFileSync(join(o.entrada, archivo))));
  const A = d.parametros.diasPorAnio, casillas = d.parametros.columnas * d.parametros.filas;
  const F = d.caps.indexOf('fotosintesis'), R = d.caps.indexOf('toxico1');
  const parte = (k, vale) => { let n = 0, si = 0; const v = d.vivos[k] ?? []; for (let j = 0; j < v.length; j += 2) { n += v[j + 1]; if (vale(d.formas[v[j]])) si += v[j + 1]; } return { n, si }; };
  // Lo que cuenta en cada rama: en golpe (coste 1,5), fotosíntesis de 13 o 14 o la resistencia que la supla; en limite, resistencia.
  const c = d.coste / 2;
  const vale = d.rama === 'golpe' ? (f) => 2 * f[F] + c * f[R] > 14.14 + 14 * c : (f) => f[R] >= 1;
  const viva = d.serie.at(-1)[1] > 0;
  const enDia = (dia) => { let k = 0; while (k + 1 < d.serie.length && d.serie[k + 1][0] <= dia) k++; return k; };
  const corte = d.rama === 'golpe' ? d.inicio : 31.5 * A;
  const k0 = enDia(corte);
  const antes = parte(k0, vale);
  const bastante = parte(k0, (f) => f[R] >= 3).si; // resistencia con la que se vive al coste final, con fotosíntesis 14
  casos[d.rama].push({ serie: d.nombre, semilla: d.semilla, viva, n: antes.n, si: antes.si, bastante });
  if (d.rama === 'limite') { const t = parte(enDia(30 * A), vale); casos.limite30.push({ serie: d.nombre, semilla: d.semilla, viva, n: t.n, si: t.si, bastante: parte(enDia(30 * A), (f) => f[R] >= 3).si }); }
  if (viva) {
    const mediaDe = (k) => d.vivos.map((v) => { let q = 0, n = 0; for (let j = 0; j < v.length; j += 2) { q += v[j + 1] * d.formas[v[j]][k]; n += v[j + 1]; } return q / n; });
    if (d.nombre === 'mediano') medidas[archivo] = { serie: d.serie, foto: mediaDe(F), resis: mediaDe(R), A, tI: d.serie.findIndex((q) => q[0] >= d.inicio) };
    const x = (curvas[`${d.nombre}-${d.rama}`] ??= { anio: d.serie.map((s) => +(s[0] / A).toFixed(3)), poblacion: d.serie.map(() => 0), valen: d.serie.map(() => 0), semillas: 0 });
    x.semillas++;
    d.serie.forEach((s, k) => { const v = parte(k, vale); x.poblacion[k] += s[1] / casillas; x.valen[k] += v.si / v.n; });
  }
}
for (const x of Object.values(curvas)) for (const k of ['poblacion', 'valen']) x[k] = x[k].map((v) => +(100 * v / x.semillas).toFixed(2));
writeFileSync(join(o.salida, 'curvas.json'), JSON.stringify(curvas));

const tabla = (rama, titulo, nota) => {
  decir(); decir(titulo); decir(nota);
  for (const serie of ['chico', 'mediano', 'grande', 'ataque']) for (const viva of [true, false]) {
    const v = casos[rama].filter((c) => c.serie === serie && c.viva === viva).sort((a, b) => b.si - a.si);
    if (!v.length) continue;
    decir(`   ${serie} · ${viva ? 'se salvan' : 'se extinguen'} (${v.length}): ${v.map((c) => `${c.si}/${c.n}`).join(' ')} · media ${pct(media(v.map((c) => (c.n ? c.si / c.n : 0))))} %`
      + (rama !== 'golpe' ? ` · con resistencia 3 o más: ${v.map((c) => c.bastante).join(' ')}` : ''));
  }
};
tabla('golpe', '2. golpe: organismos que ya cubrían gastos con el tóxico, el día en que apareció', '   Los que cumplen 2·f + c·r > 14,14 + 14·c, con c = 0,75; de todos los vivos');
tabla('limite', '3. limite: organismos con resistencia (nivel 1 o más) en el año 31,5', '   Ahí el coste llega a 1,98 y deja de bastar la fotosíntesis máxima sin resistencia');
tabla('limite30', '4. limite: lo mismo en el año 30, con el tablero aún lleno', '   El coste va por 1,8 y con fotosíntesis 14 todavía se vive sin resistencia');

// --- 5. La medida 1 con la rejilla de ventanas de 90 días corrida de 10 en 10 días (el 0 es la de la ficha) o de otra anchura.
const logaritmos = (rama, corrida, ancho) => sims.filter((n) => n.startsWith('mediano-') && n.endsWith(`-${rama}.json.gz`)).map((n) => medidas[n]).filter(Boolean).map((d) => {
  const { serie, foto, resis, A, tI } = d, T = serie.length, fin = serie[T - 1][0] / A - 1, v = [];
  const t0 = tI - Math.floor((5 * A) / 10 / ancho) * ancho + corrida;
  const muertos = (t) => serie[t][3] + serie[t][4] + serie[t][5];
  for (let t = t0; t + ancho < T && serie[t + ancho][0] / A <= fin; t += ancho) {
    let N = 0; for (let k = t + 1; k <= t + ancho; k++) N += serie[k][1] / ancho;
    v.push({ anios: (serie[t + ancho][0] - serie[t][0]) / A, N, muertes: muertos(t + ancho) - muertos(t), cambio: Math.abs(foto[t + ancho] - foto[t]) + Math.abs(resis[t + ancho] - resis[t]) });
  }
  v.sort((a, b) => b.cambio - a.cambio);
  const mitad = v.reduce((q, w) => q + w.cambio, 0) / 2;
  let q = 0, k = 0; while (q < mitad) q += v[k++].cambio;
  return repartir(juntar(v.slice(0, k)), juntar(v.slice(k))).partes;
});
const linea5 = (rotulo, p) => { const a = p.map((x) => x.poblacion), b = p.map((x) => x.poblacion + x.mortalidad);
  decir(`   ${rotulo}: población ×${Math.exp(media(a)).toFixed(3)} (${media(a).toFixed(3)} ± ${error(a).toFixed(3)}) · muertes por año ×${Math.exp(media(b)).toFixed(3)} (${media(b).toFixed(3)} ± ${error(b).toFixed(3)})`); };
decir(); decir('5. mediano: factor de la población según dónde empiezan las ventanas y cuánto duran');
for (const rama of ['golpe', 'limite']) {
  for (let c = 0; c < 9; c++) linea5(`${rama} · 90 días, corridas ${10 * c}`, logaritmos(rama, c, 9));
  for (const a of [3, 6, 18, 36]) linea5(`${rama} · ${10 * a} días`, logaritmos(rama, 0, a));
}
writeFileSync(join(o.salida, 'posterior.txt'), `${texto.join('\n')}\n`);
