// Experimento 21, análisis POSTERIOR: hecho después de ver los datos de la tanda. No decide ningún
// criterio de la ficha. Lee las simulaciones que deja herramientas/fosiles.mjs.
//
//   node herramientas/posterior-fosiles.mjs --entrada /tmp/eco-exp21 --salida experimentos/21-fosiles-de-transicion/resultados
//
// Escribe posterior.txt (también por la salida estándar) y curvas.json, de donde salen las gráficas.
//  1. Fósiles por año en los tramos rápidos frente a los quietos: población y mortalidad juntas.
//  2. `golpe`: cuántos podían ya pagar el tóxico el día en que apareció.
//  3 y 4. `limite`: cuántos tenían ya resistencia cuando dejó de bastar la fotosíntesis máxima, y año y medio antes.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';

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
writeFileSync(join(o.salida, 'posterior.txt'), `${texto.join('\n')}\n`);
